"use client";

import { useEffect, useCallback, useSyncExternalStore } from "react";

import { useRouter } from "next/navigation";

import { api } from "@/lib/api";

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
// SUBSCRIBE TO AUTH STATE
// ============================================

const subscribe = (listener) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

// ============================================
// GET AUTH SNAPSHOT
// ============================================

const getSnapshot = () => authState;

const getServerSnapshot = () => initialState;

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

const getProfile = async () => {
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

  setAuthState({
    isLoading: true,
    error: null,
  });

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

        setAuthState({
          user: null,
          error: unauthorized ? null : message,
        });
      }

      return {
        success: false,
        message,
      };
    } finally {
      if (currentVersion === authVersion) {
        initialized = true;

        setAuthState({
          isLoading: false,
        });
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
// LOGIN
// ============================================

const login = async (credentials) => {
  if (isAuthBusy()) {
    return {
      success: false,
      message: "Authentication request in progress",
    };
  }

  // Invalidate old profile requests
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

  // Invalidate old profile requests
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

    // Backend clears HttpOnly cookie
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

  const permissions = Array.isArray(user?.permissions) ? user.permissions : [];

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

    // Authorization methods
    hasRole,
    hasAnyRole,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
  };
};

export default useAuth;
