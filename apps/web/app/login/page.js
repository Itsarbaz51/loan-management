"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

import {
  Landmark,
  Lock,
  Mail,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
} from "lucide-react";

import useAuth from "@/hook/useAuth";

export default function LoginPage() {
  const router = useRouter();

  // ============================================
  // AUTHENTICATION HOOK
  // ============================================

  const {
    user,
    login,
    logout,
    isAuthenticated,
    isLoading,
    isLoggingIn,
    isLoggingOut,
    error,
    clearError,
  } = useAuth();

  // ============================================
  // FORM STATES
  // ============================================

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [roleError, setRoleError] = useState("");

  const loading =
    isLoading ||
    isLoggingIn ||
    isLoggingOut;

  const isAdmin =
    isAuthenticated && user?.role === "ADMIN";

  // ============================================
  // REDIRECT ALREADY LOGGED-IN ADMIN
  // ============================================

  useEffect(() => {
    if (loading) return;

    if (isAdmin) {
      router.replace("/dashboard");
    }
  }, [loading, isAdmin, router]);

  // ============================================
  // CLEAR FORM ERRORS
  // ============================================

  const resetErrors = () => {
    clearError();
    setRoleError("");
  };

  // ============================================
  // HANDLE LOGIN
  // ============================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading || isAdmin) return;

    resetErrors();

    if (!email.trim() || !password) {
      setRoleError("Email and password are required");
      return;
    }

    try {
      const result = await login({
        email: email.trim(),
        password,
      });

      // Check login response
      if (!result?.success) {
        setRoleError(
          result?.message || "Login failed"
        );

        return;
      }

      // Only ADMIN can access dashboard
      if (result.user?.role !== "ADMIN") {
        const logoutResult = await logout();

        setPassword("");

        setRoleError(
          logoutResult.success
            ? "Admin access required"
            : "Admin access required. Unable to end session."
        );

        return;
      }

      // Clear password after successful login
      setPassword("");

      // Redirect to dashboard
      router.replace("/dashboard");
    } catch (error) {
      setRoleError(
        error?.message || "Something went wrong"
      );
    }
  };

  // ============================================
  // LOGIN UI
  // ============================================

  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4 sm:p-6">

      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6 sm:p-8">

        {/* Logo */}
        <div className="flex justify-center mb-5">
          <div className="bg-blue-700 text-white p-4 rounded-xl">
            <Landmark size={32} />
          </div>
        </div>

        {/* Heading */}
        <h1 className="text-2xl font-bold text-center text-slate-900">
          MicroFinance
        </h1>

        <p className="text-center text-slate-500 mt-2 mb-8">
          Super Admin Login
        </p>

        {/* Login Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          {/* Email Field */}
          <div>

            <label
              htmlFor="email"
              className="text-sm font-medium text-slate-700"
            >
              Email Address
            </label>

            <div className="relative mt-2">

              <Mail
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                size={19}
              />

              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                disabled={loading || isAdmin}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  resetErrors();
                }}
                className="w-full border border-slate-200 rounded-lg py-3 pl-10 pr-3 outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60 transition"
                placeholder="admin@example.com"
              />

            </div>

          </div>

          {/* Password Field */}
          <div>

            <label
              htmlFor="password"
              className="text-sm font-medium text-slate-700"
            >
              Password
            </label>

            <div className="relative mt-2">

              <Lock
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                size={19}
              />

              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                maxLength={100}
                autoComplete="current-password"
                disabled={loading || isAdmin}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  resetErrors();
                }}
                className="w-full border border-slate-200 rounded-lg py-3 pl-10 pr-12 outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60 transition"
                placeholder="Enter password"
              />

              {/* Show / Hide Password */}
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setShowPassword((previous) => !previous);
                }}
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 disabled:opacity-50"
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>

            </div>

          </div>

          {/* Error Message */}
          {(error || roleError) && (
            <div
              role="alert"
              className="flex items-start gap-2 text-red-600 bg-red-50 border border-red-100 p-3 rounded-lg text-sm"
            >

              <AlertCircle
                size={18}
                className="shrink-0 mt-0.5"
              />

              <span className="wrap-break-word">
                {roleError || error}
              </span>

            </div>
          )}

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading || isAdmin}
            className="w-full flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-800 text-white py-3 rounded-lg font-semibold disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >

            {(loading || isAdmin) && (
              <Loader2
                size={19}
                className="animate-spin"
              />
            )}

            {isLoading
              ? "Checking session..."
              : isLoggingIn
              ? "Signing in..."
              : isLoggingOut
              ? "Please wait..."
              : isAdmin
              ? "Opening dashboard..."
              : "Sign In"}

          </button>

        </form>

        {/* Footer */}
        <p className="text-center text-xs text-slate-400 mt-8">
          Secure Centralized Microfinance Platform
        </p>

      </div>

    </main>
  );
}