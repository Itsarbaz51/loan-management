"use client";

import { useEffect, useCallback, useSyncExternalStore } from "react";

import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

// ============================================
// CONFIGURATION
// ============================================

const PROFILE_REFRESH_INTERVAL = 30000;
const EMPTY_PERMISSIONS = [];

// ============================================
// INITIAL AUTH STATE
// ============================================

const initialState = {
  user: null,
  isLoading: true,
  isLoggingIn: false,
  isLoggingOut: false,
  error: null,
};

// ============================================
// GLOBAL AUTH STORE
// ============================================

let authState = initialState;

let initialized = false;
let profilePromise = null;
let authVersion = 0;

let syncTimer = null;

const listeners = new Set();

// ============================================
// UPDATE AUTH STATE
// ============================================

const setAuthState = (updates) => {
  authState = {
    ...authState,
    ...updates,
  };

  listeners.forEach((listener) => listener());
};

// ============================================
// RESPONSE HELPERS
// ============================================

const getData = (response) => {
  return response?.data ?? response;
};

const getErrorMessage = (error) => {
  return error?.message || "Something went wrong";
};

const isAuthBusy = () => {
  return authState.isLoggingIn || authState.isLoggingOut;
};

// ============================================
// GET LOGGED-IN EMPLOYEE PROFILE
// ============================================

const getProfile = async ({ silent = false } = {}) => {
  if (isAuthBusy()) {
    return {
      success: false,
      message: "Authentication request in progress",
    };
  }

  // Prevent duplicate profile requests

  if (profilePromise) {
    return profilePromise;
  }

  const currentVersion = authVersion;

  if (!silent) {
    setAuthState({
      isLoading: true,
      error: null,
    });
  }

  const request = (async () => {
    try {
      const response = await api("/auth/me", {
        method: "GET",
      });

      const data = getData(response);

      if (!data?.user) {
        throw new Error("Invalid profile response");
      }

      // Ignore outdated responses

      if (currentVersion !== authVersion) {
        return {
          success: false,
          message: "Authentication state changed",
        };
      }

      setAuthState({
        user: data.user,
        error: null,
      });

      return {
        success: true,
        user: data.user,
      };
    } catch (error) {
      const message = getErrorMessage(error);

      if (currentVersion === authVersion) {
        const unauthorized = [401, 403].includes(error.status);

        if (unauthorized) {
          setAuthState({
            user: null,
            error: null,
          });
        } else if (!silent) {
          setAuthState({
            user: null,
            error: message,
          });
        }

        // Background network errors should not
        // unnecessarily log out the employee.
      }

      return {
        success: false,
        message,
      };
    } finally {
      if (currentVersion === authVersion) {
        initialized = true;

        if (authState.isLoading) {
          setAuthState({
            isLoading: false,
          });
        }
      }
    }
  })();

  profilePromise = request;

  try {
    return await request;
  } finally {
    if (profilePromise === request) {
      profilePromise = null;
    }
  }
};

// ============================================
// BACKGROUND PERMISSION SYNCHRONIZATION
// ============================================

const syncProfile = () => {
  if (
    typeof window === "undefined" ||
    !initialized ||
    !authState.user ||
    isAuthBusy() ||
    document.visibilityState !== "visible"
  ) {
    return;
  }

  getProfile({
    silent: true,
  });
};

const startProfileSync = () => {
  if (typeof window === "undefined" || syncTimer !== null) {
    return;
  }

  syncTimer = window.setInterval(syncProfile, PROFILE_REFRESH_INTERVAL);

  window.addEventListener("focus", syncProfile);

  window.addEventListener("auth:permissions-changed", syncProfile);

  document.addEventListener("visibilitychange", syncProfile);
};

const stopProfileSync = () => {
  if (typeof window === "undefined") return;

  if (syncTimer !== null) {
    window.clearInterval(syncTimer);
    syncTimer = null;
  }

  window.removeEventListener("focus", syncProfile);

  window.removeEventListener("auth:permissions-changed", syncProfile);

  document.removeEventListener("visibilitychange", syncProfile);
};

// ============================================
// SUBSCRIBE TO AUTH STATE
// ============================================

const subscribe = (listener) => {
  listeners.add(listener);

  if (listeners.size === 1) {
    startProfileSync();
  }

  return () => {
    listeners.delete(listener);

    if (listeners.size === 0) {
      stopProfileSync();
    }
  };
};

// ============================================
// GET AUTH SNAPSHOT
// ============================================

const getSnapshot = () => authState;

const getServerSnapshot = () => initialState;

// ============================================
// LOGIN
// ============================================

const login = async (credentials) => {
  if (isAuthBusy()) {
    return {
      success: false,
      message: "Authentication request in progress",
    };
  }

  authVersion++;
  profilePromise = null;

  setAuthState({
    isLoggingIn: true,
    isLoading: false,
    error: null,
  });

  try {
    const identifier = (
      credentials.identifier ||
      credentials.email ||
      ""
    ).trim();

    if (!identifier || !credentials.password) {
      throw new Error("Email/Phone and password are required");
    }

    const response = await api("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        identifier,
        password: credentials.password,
      }),
    });

    const data = getData(response);

    if (!data?.user) {
      throw new Error("Invalid login response");
    }

    // Verify cookie-based login session

    const profileResponse = await api("/auth/me", {
      method: "GET",
    });

    const profileData = getData(profileResponse);

    if (!profileData?.user) {
      throw new Error("Unable to verify login session");
    }

    initialized = true;

    setAuthState({
      user: profileData.user,
      error: null,
    });

    return {
      success: true,
      message: data.message || response.message || "Login successful",
      user: profileData.user,
    };
  } catch (error) {
    const message = getErrorMessage(error);

    initialized = true;

    setAuthState({
      user: null,
      error: message,
    });

    return {
      success: false,
      message,
    };
  } finally {
    setAuthState({
      isLoggingIn: false,
    });
  }
};

// ============================================
// LOGOUT
// ============================================

const logoutUser = async () => {
  if (isAuthBusy()) {
    return {
      success: false,
      message: "Authentication request in progress",
    };
  }

  authVersion++;
  profilePromise = null;

  setAuthState({
    isLoggingOut: true,
    isLoading: false,
    error: null,
  });

  try {
    const response = await api("/auth/logout", {
      method: "POST",
    });

    const data = getData(response);

    initialized = true;

    setAuthState({
      user: null,
      error: null,
    });

    return {
      success: true,
      message: data?.message || response?.message || "Logout successful",
    };
  } catch (error) {
    const message = getErrorMessage(error);

    setAuthState({
      error: message,
    });

    return {
      success: false,
      message,
    };
  } finally {
    setAuthState({
      isLoggingOut: false,
    });
  }
};

// ============================================
// CLEAR ERROR
// ============================================

const clearError = () => {
  setAuthState({
    error: null,
  });
};

// ============================================
// MANUAL PERMISSION REFRESH
// ============================================

const refreshPermissions = () => {
  return getProfile({
    silent: true,
  });
};

// ============================================
// MAIN AUTH HOOK
// ============================================

export const useAuth = () => {
  const router = useRouter();

  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // ==========================================
  // INITIALIZE AUTHENTICATION
  // ==========================================

  useEffect(() => {
    if (!initialized && !isAuthBusy()) {
      getProfile();
    }
  }, []);

  // ==========================================
  // LOGOUT WITH REDIRECTION
  // ==========================================

  const logout = useCallback(async () => {
    const result = await logoutUser();

    if (result.success) {
      router.replace("/login");
    }

    return result;
  }, [router]);

  // ==========================================
  // EMPLOYEE DETAILS
  // ==========================================

  const user = state.user;

  const role = user?.role ?? null;

  const permissions = Array.isArray(user?.permissions)
    ? user.permissions
    : EMPTY_PERMISSIONS;

  // ==========================================
  // ROLE VALIDATION
  // ==========================================

  const hasRole = (requiredRole) => {
    return role === requiredRole;
  };

  const hasAnyRole = (roles = []) => {
    return roles.includes(role);
  };

  // ==========================================
  // PERMISSION VALIDATION
  // ==========================================

  const hasPermission = (permission) => {
    return permissions.includes(permission);
  };

  const hasAnyPermission = (requiredPermissions = []) => {
    return requiredPermissions.some((permission) =>
      permissions.includes(permission),
    );
  };

  const hasAllPermissions = (requiredPermissions = []) => {
    return requiredPermissions.every((permission) =>
      permissions.includes(permission),
    );
  };

  // ==========================================
  // RETURN AUTHENTICATION DATA
  // ==========================================

  return {
    // Employee details

    user,
    role,
    permissions,
    employeeId: user?.employeeId ?? null,

    // Authentication status

    isAuthenticated: Boolean(user),
    isLoading: state.isLoading,
    isLoggingIn: state.isLoggingIn,
    isLoggingOut: state.isLoggingOut,

    // Error handling

    error: state.error,
    clearError,

    // Authentication methods

    login,
    logout,
    getProfile,
    refreshPermissions,

    // Authorization methods

    hasRole,
    hasAnyRole,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
  };
};

export default useAuth;
