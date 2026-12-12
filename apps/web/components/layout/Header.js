"use client";

import { useState } from "react";

import {
  LogOut,
  ChevronDown,
  Loader2,
} from "lucide-react";

import useAuth from "@/hook/useAuth";

export default function Header() {

  // ============================================
  // AUTHENTICATION HOOK
  // ============================================

  const {
    user,
    role,
    logout,
    isLoggingOut,
  } = useAuth();

  const [logoutError, setLogoutError] = useState("");

  // ============================================
  // USER INITIALS
  // ============================================

  const initials = (user?.name || "Admin")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  // ============================================
  // HANDLE LOGOUT
  // ============================================

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setLogoutError("");

    try {
      const result = await logout();

      if (!result?.success) {
        setLogoutError(
          result?.message || "Logout failed"
        );
      }
    } catch (error) {
      setLogoutError(
        error?.message || "Something went wrong"
      );
    }
  };

  // ============================================
  // HEADER UI
  // ============================================

  return (
    <header className="sticky top-0 z-30 flex h-19 items-center justify-between gap-3 border-b border-slate-100 bg-white px-4 pl-16 sm:px-6 sm:pl-20 lg:pl-6">

      {/* Left Section */}
      <div className="min-w-0">

        <h2 className="truncate text-base font-bold text-slate-900 sm:mt-1 sm:text-lg">
          Head Office
        </h2>

        <p className="hidden text-xs text-slate-400 sm:block">
          Centralized Management
        </p>

      </div>

      {/* Right Section */}
      <div className="flex items-center gap-2 sm:gap-4">

        {/* Divider */}
        <div className="hidden h-9 w-px bg-slate-200 sm:block" />

        {/* Admin Profile */}
        <div className="hidden items-center gap-2 sm:flex">

          {/* Profile Avatar */}
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
            {initials}
          </div>

          {/* Employee Details */}
          <div className="max-w-32">

            <p className="truncate text-sm font-semibold text-slate-800">
              {user?.name || "Administrator"}
            </p>

            <p className="text-xs text-slate-400">
              {role || "ADMIN"}
            </p>

          </div>

          <ChevronDown
            size={15}
            className="text-slate-400"
          />

        </div>

        {/* Logout Button */}
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          title={isLoggingOut ? "Logging out..." : "Logout"}
          aria-label={isLoggingOut ? "Logging out" : "Logout"}
          className="flex h-10 items-center justify-center gap-2 rounded-lg border border-red-100 px-3 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
        >

          {isLoggingOut ? (
            <Loader2
              size={17}
              className="animate-spin"
            />
          ) : (
            <LogOut size={17} />
          )}

          <span className="hidden lg:inline">
            {isLoggingOut ? "Logging out..." : "Logout"}
          </span>

        </button>

      </div>

      {/* Logout Error */}
      {logoutError && (
        <div
          role="alert"
          className="absolute right-4 top-full mt-2 max-w-[calc(100vw-2rem)] rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600 shadow-md sm:max-w-sm"
        >
          {logoutError}
        </div>
      )}

    </header>
  );
}