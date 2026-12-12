"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import Sidebar from "../../components/layout/Sidebar";
import Header from "../../components/layout/Header";

import useAuth from "@/hook/useAuth";

export default function DashboardLayout({ children }) {
  const router = useRouter();

  const {
    user,
    isLoading,
    isAuthenticated,
    isRefreshing,
  } = useAuth();

  const loading = isLoading || isRefreshing;


  useEffect(() => {
    if (loading) return;

    if (!isAuthenticated || !user) {
      router.replace("/login");
      return;
    }

    // Check Admin role
    if (user.role !== "ADMIN") {
      router.replace("/login");
    }
  }, [user, loading, isAuthenticated, router]);



  if (loading || !user || user.role !== "ADMIN") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">

          <div className="w-9 h-9 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />

          <p className="text-sm text-slate-500 mt-4">
            Loading dashboard...
          </p>

        </div>
      </div>
    );
  }


  return (
    <div className="min-h-screen flex bg-[#f8f9fc]">

      {/* Sidebar */}
      <Sidebar />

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