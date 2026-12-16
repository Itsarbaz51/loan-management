"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

import Sidebar from "../../components/layout/Sidebar";
import Header from "../../components/layout/Header";

import useAuth from "@/hook/useAuth";


const routePermissions = [
  {
    path: "/dashboard",
    permission: "dashboard:read",
  },
  {
    path: "/dashboard/employees/create",
    permission: "users:create",
  },
  {
    path: "/dashboard/employees/new",
    permission: "users:create",
  },
  {
    path: "/dashboard/employees/edit",
    permission: "users:update",
  },
  {
    path: "/dashboard/employees",
    permission: "users:read",
  },
  {
    path: "/dashboard/loan-products/create",
    permission: "loanProducts:create",
  },
  {
    path: "/dashboard/loan-products/new",
    permission: "loanProducts:create",
  },
  {
    path: "/dashboard/loan-products/edit",
    permission: "loanProducts:update",
  },
  {
    path: "/dashboard/loan-products",
    permission: "loanProducts:read",
  },
  {
    path: "/dashboard/customers/create",
    permission: "customers:create",
  },
  {
    path: "/dashboard/customers/new",
    permission: "customers:create",
  },
  {
    path: "/dashboard/customers/edit",
    permission: "customers:update",
  },
  {
    path: "/dashboard/customers",
    permission: "customers:read",
  },
  {
    path: "/dashboard/loan-applications/create",
    permission: "loanApplications:create",
  },
  {
    path: "/dashboard/loan-applications/new",
    permission: "loanApplications:create",
  },
  {
    path: "/dashboard/loan-applications/edit",
    permission: "loanApplications:update",
  },
  {
    path: "/dashboard/loan-applications",
    permission: "loanApplications:read",
  },
  {
    path: "/dashboard/roles",
    permission: "roles:manage",
  },
  {
    path: "/dashboard/settings",
    permission: "settings:manage",
  },
];


const getRequiredPermission = (pathname) => {
  const matchedRoute = routePermissions.find((route) => {
    return pathname === route.path || pathname.startsWith(`${route.path}/`);
  });

  return matchedRoute?.permission ?? null;
};


function AuthLoading({ message }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div role="status" className="px-4 text-center">
        <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

        <p className="mt-4 text-sm text-slate-500">{message}</p>
      </div>
    </div>
  );
}


export default function DashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();

  const {
    user,
    permissions,
    isLoading,
    isLoggingIn,
    isLoggingOut,
    isAuthenticated,
  } = useAuth();


  const loading = isLoading || isLoggingIn || isLoggingOut;

  
  const requiredPermission = getRequiredPermission(pathname);

  const hasAccess =
    Boolean(requiredPermission) && permissions.includes(requiredPermission);

  
  useEffect(() => {
    if (loading) return;

    if (!isAuthenticated || !user) {
      router.replace("/login");
      return;
    }

    if (!hasAccess) {
      router.replace("/dashboard");
    }
  }, [loading, isAuthenticated, user, hasAccess, router]);

  if (loading) {
    return (
      <AuthLoading
        message={
          isLoggingOut
            ? "Logging out..."
            : isLoggingIn
              ? "Signing in..."
              : "Checking session..."
        }
      />
    );
  }



  if (!isAuthenticated || !user || !hasAccess) {
    return (
      <AuthLoading
        message={
          !isAuthenticated
            ? "Redirecting to login..."
            : "Checking page permissions..."
        }
      />
    );
  }


  return (
    <div className="flex min-h-screen bg-[#f8f9fc]">
      <Sidebar />

    
      <div className="flex min-w-0 flex-1 flex-col">
       
        <Header />

        <main className="flex-1 p-4 sm:p-6 xl:p-7">
          <div className="mx-auto max-w-[1600px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
