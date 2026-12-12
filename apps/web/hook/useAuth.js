"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

import {
    api,
    setAccessToken,
    clearAccessToken,
} from "@/lib/api";


const getData = (response) => response?.data ?? response;


export const useAuth = () => {
    const router = useRouter();

    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoggingIn, setIsLoggingIn] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError] = useState(null);


    const refreshToken = useCallback(async () => {
        setIsRefreshing(true);
        setError(null);

        try {
            const response = await api("/auth/refresh", {
                method: "POST",
            });

            const data = getData(response);

            if (!data?.accessToken || !data?.user) {
                throw new Error("Invalid refresh response");
            }

            setAccessToken(data.accessToken);
            setUser(data.user);

            return data;
        } catch (err) {
            if ([401, 403].includes(err.status)) {
                clearAccessToken();
                setUser(null);
            }

            setError(err.message);

            throw err;
        } finally {
            setIsRefreshing(false);
        }
    }, []);


    useEffect(() => {
        const initializeAuth = async () => {
            setIsLoading(true);

            try {
                await refreshToken();
            } catch (err) {
                if ([401, 403].includes(err.status)) {
                    setError(null);
                }
            } finally {
                setIsLoading(false);
            }
        };

        initializeAuth();
    }, [refreshToken]);


    const login = async (credentials) => {
        setIsLoggingIn(true);
        setError(null);

        try {
            const response = await api("/auth/login", {
                method: "POST",
                body: JSON.stringify({
                    email: credentials.email,
                    password: credentials.password,
                }),
            });

            const data = getData(response);

            if (!data?.accessToken || !data?.user) {
                throw new Error("Invalid login response");
            }

            setAccessToken(data.accessToken);
            setUser(data.user);

            return {
                success: true,
                message: data.message || "Login successful",
                user: data.user,
            };
        } catch (err) {
            setError(err.message);

            return {
                success: false,
                message: err.message,
            };
        } finally {
            setIsLoggingIn(false);
        }
    };


    const getProfile = async () => {
        setIsLoading(true);
        setError(null);

        try {
            let response;

            try {
                response = await api("/auth/me", {
                    method: "GET",
                });
            } catch (err) {
                if (err.status !== 401) throw err;

                await refreshToken();

                response = await api("/auth/me", {
                    method: "GET",
                });
            }

            const data = getData(response);

            setUser(data.user);

            return {
                success: true,
                user: data.user,
            };
        } catch (err) {
            setError(err.message);

            return {
                success: false,
                message: err.message,
            };
        } finally {
            setIsLoading(false);
        }
    };


    const logout = async () => {
        setIsLoggingOut(true);
        setError(null);

        try {
            let response;

            try {
                response = await api("/auth/logout", {
                    method: "POST",
                });
            } catch (err) {
                if (err.status !== 401) throw err;

                await refreshToken();

                response = await api("/auth/logout", {
                    method: "POST",
                });
            }

            clearAccessToken();
            setUser(null);

            router.replace("/login");

            return {
                success: true,
                message: response.message || "Logout successful",
            };
        } catch (err) {
            setError(err.message);

            return {
                success: false,
                message: err.message,
            };
        } finally {
            setIsLoggingOut(false);
        }
    };


    const role = user?.role ?? null;

    const permissions = Array.isArray(user?.permissions)
        ? user.permissions
        : [];

    const hasRole = (requiredRole) => {
        return role === requiredRole;
    };

    const hasAnyRole = (roles = []) => {
        return roles.includes(role);
    };

    const hasPermission = (permission) => {
        return permissions.includes(permission);
    };

    const hasAnyPermission = (requiredPermissions = []) => {
        return requiredPermissions.some((permission) =>
            permissions.includes(permission)
        );
    };

    const hasAllPermissions = (requiredPermissions = []) => {
        return requiredPermissions.every((permission) =>
            permissions.includes(permission)
        );
    };


    const clearError = () => {
        setError(null);
    };


    return {
        // Employee details
        user,
        role,
        permissions,
        employeeId: user?.employeeId ?? null,

        // Authentication status
        isAuthenticated: Boolean(user),
        isLoading,
        isLoggingIn,
        isLoggingOut,
        isRefreshing,

        // Error
        error,
        clearError,

        // Authentication methods
        login,
        logout,
        getProfile,
        refreshToken,

        // Authorization methods
        hasRole,
        hasAnyRole,
        hasPermission,
        hasAnyPermission,
        hasAllPermissions,
    };
};

export default useAuth;