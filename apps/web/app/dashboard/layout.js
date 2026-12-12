"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import Sidebar from "../../components/layout/Sidebar";
import Header from "../../components/layout/Header";

import useAuth from "@/hook/useAuth";

export default function DashboardLayout({ children }) {
  const router = useRouter();

  // ============================================
  // AUTHENTICATION HOOK
  // ============================================

  const {
    user,
    isLoading,
    isLoggingIn,
    isLoggingOut,
    isAuthenticated,
  } = useAuth();

  // ============================================
  // AUTHENTICATION STATUS
  // ============================================

  const loading =
    isLoading ||
    isLoggingIn ||
    isLoggingOut;

  const isAdmin =
    isAuthenticated && user?.role === "ADMIN";

  // ============================================
  // PROTECT DASHBOARD ROUTES
  // ============================================

  useEffect(() => {
    // Wait for authentication check
    if (loading) return;

    // Redirect unauthenticated or non-admin user
    if (!isAdmin) {
      router.replace("/login");
    }
  }, [loading, isAdmin, router]);

  // ============================================
  // LOADING SCREEN
  // ============================================

  if (loading || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">

        <div
          role="status"
          className="text-center px-4"
        >

          {/* Loading Spinner */}
          <div className="w-9 h-9 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />

          {/* Loading Message */}
          <p className="text-sm text-slate-500 mt-4">

            {isLoggingOut
              ? "Logging out..."
              : isLoggingIn
              ? "Signing in..."
              : isLoading
              ? "Checking session..."
              : "Redirecting to login..."}

          </p>

        </div>

      </div>
    );
  }

  // ============================================
  // DASHBOARD LAYOUT
  // ============================================

  return (
    <div className="min-h-screen flex bg-[#f8f9fc]">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Dashboard Section */}
      <div className="flex-1 min-w-0 flex flex-col">

        {/* Header */}
        <Header />

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 xl:p-7">

          <div className="max-w-[1600px] mx-auto">
            {children}
          </div>

        </main>

      </div>

    </div>
  );
}