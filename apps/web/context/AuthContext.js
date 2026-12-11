"use client";

import { createContext, useContext, useEffect, useState } from "react";

import { api, setAccessToken, clearAccessToken } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const initialize = async () => {
      try {
        const result = await api("/auth/refresh", {
          method: "POST",
        });

        setAccessToken(result.accessToken);

        if (mounted) setUser(result.user);
      } catch {
        clearAccessToken();

        if (mounted) setUser(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    initialize();

    return () => {
      mounted = false;
    };
  }, []);

  const login = async (credentials) => {
    const result = await api("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });

    setAccessToken(result.accessToken);
    setUser(result.user);

    return result;
  };

  const logout = async () => {
    try {
      await api("/auth/logout", {
        method: "POST",
      });
    } finally {
      clearAccessToken();
      setUser(null);
      window.location.href = "/login";
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("AuthProvider is missing");
  }

  return context;
};
