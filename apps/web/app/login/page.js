"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Landmark, Lock, Mail } from "lucide-react";
import useAuth from "@/hook/useAuth";


export default function LoginPage() {
  const router = useRouter();

  // Authentication Hook
  const {
    login,
    logout,
    isLoggingIn,
    isLoggingOut,
    error,
    clearError,
  } = useAuth();

  // Form States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [roleError, setRoleError] = useState("");

  const loading = isLoggingIn || isLoggingOut;

  // ============================================
  // HANDLE LOGIN
  // ============================================

  const handleSubmit = async (e) => {
  e.preventDefault();

  clearError();
  setRoleError("");

  try {
    const result = await login({
      email: email.trim(),
      password,
    });

    console.log("Login Response:", result);

    if (!result?.success) {
      setRoleError(result?.message || "Login failed");
      return;
    }

    if (result.user?.role !== "ADMIN") {
      await logout();
      setRoleError("Admin access required");
      return;
    }

    // Login successful - Redirect to Dashboard
    router.replace("/dashboard");

  } catch (err) {
    setRoleError(err.message || "Something went wrong");
  }
};

  // ============================================
  // LOGIN UI
  // ============================================

  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center p-5">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-8">

        {/* Logo */}
        <div className="flex justify-center mb-5">
          <div className="bg-blue-700 text-white p-4 rounded-xl">
            <Landmark size={32} />
          </div>
        </div>

        {/* Heading */}
        <h1 className="text-2xl font-bold text-center">
          MicroFinance
        </h1>

        <p className="text-center text-slate-500 mt-2 mb-8">
          Super Admin Login
        </p>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="text-sm font-medium"
            >
              Email Address
            </label>

            <div className="relative mt-2">
              <Mail
                className="absolute left-3 top-3 text-slate-400"
                size={19}
              />

              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                disabled={loading}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearError();
                  setRoleError("");
                }}
                className="w-full border rounded-lg py-3 pl-10 pr-3 outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60"
                placeholder="admin@example.com"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="text-sm font-medium"
            >
              Password
            </label>

            <div className="relative mt-2">
              <Lock
                className="absolute left-3 top-3 text-slate-400"
                size={19}
              />

              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                disabled={loading}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearError();
                  setRoleError("");
                }}
                className="w-full border rounded-lg py-3 pl-10 pr-3 outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60"
                placeholder="Enter password"
              />
            </div>
          </div>

          {/* Error Message */}
          {(error || roleError) && (
            <p
              role="alert"
              className="text-red-600 bg-red-50 p-3 rounded-lg text-sm"
            >
              {roleError || error}
            </p>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-700 hover:bg-blue-800 text-white py-3 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? "Signing in..." : "Sign In"}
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