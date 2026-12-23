"use client";

import { useEffect } from "react";

import { useRouter, usePathname } from "next/navigation";

import { ShieldAlert, LogOut, RefreshCw } from "lucide-react";

import Sidebar from "../../components/layout/Sidebar";
import Header from "../../components/layout/Header";

import useAuth from "@/hook/useAuth";

// ============================================
// ROUTE PERMISSIONS
// ============================================

const routePermissions = [
  // Dashboard

  {
    path: "/dashboard",
    permission: "dashboard:read",
    exact: true,
  },

  // Employees

  {
    path: "/dashboard/employees/create",
    permission: "users:create",
    adminOnly: true,
  },
  {
    path: "/dashboard/employees/new",
    permission: "users:create",
    adminOnly: true,
  },
  {
    path: "/dashboard/employees/edit",
    permission: "users:update",
    adminOnly: true,
  },
  {
    path: "/dashboard/employees",
    permission: "users:read",
  },

  // Loan Products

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

  // Customers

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

  // Loan Applications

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

  // Vehicle Management

  {
    path: "/dashboard/vehicles",
    permission: "vehicles:read",
  },

  // Roles & Permissions

  {
    path: "/dashboard/roles",
    permission: "roles:manage",
    adminOnly: true,
  },

  // Company Settings

  {
    path: "/dashboard/settings",
    permission: "settings:manage",
  },
];

// ============================================
// AVAILABLE LANDING ROUTES
// ============================================

const landingRoutes = [
  "/dashboard",
  "/dashboard/employees",
  "/dashboard/loan-products",
  "/dashboard/customers",
  "/dashboard/loan-applications",
  "/dashboard/vehicles",
  "/dashboard/roles",
  "/dashboard/settings",
];

// ============================================
// SORT SPECIFIC ROUTES FIRST
// ============================================

const sortedRoutes = [...routePermissions].sort(
  (a, b) => b.path.length - a.path.length,
);

// ============================================
// GET MATCHED ROUTE
// ============================================

const getMatchedRoute = (pathname) => {
  if (!pathname) return null;

  return (
    sortedRoutes.find((route) => {
      if (route.exact) {
        return pathname === route.path;
      }

      return pathname === route.path || pathname.startsWith(`${route.path}/`);
    }) ?? null
  );
};

// ============================================
// CHECK ROUTE ACCESS
// ============================================

const canAccessRoute = (route, permissions, role) => {
  if (!route) return false;

  if (route.adminOnly && role !== "ADMIN") {
    return false;
  }

  return permissions.includes(route.permission);
};

// ============================================
// GET FIRST ALLOWED ROUTE
// ============================================

const getFirstAllowedRoute = (permissions, role) => {
  return (
    landingRoutes.find((path) => {
      const route = getMatchedRoute(path);

      return canAccessRoute(route, permissions, role);
    }) ?? null
  );
};

// ============================================
// AUTH LOADING COMPONENT
// ============================================

function AuthLoading({ message }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div role="status" className="px-4 text-center">
        <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-primary border-t-transparent" />

        <p className="mt-4 text-sm text-muted-foreground">{message}</p>
      </div>
    </div>
  );
}

// ============================================
// ACCESS DENIED COMPONENT
// ============================================

function AccessDenied({ onLogout, onRefresh, isLoggingOut }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-5">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <div className="mx-auto mb-5 flex size-20 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <ShieldAlert size={38} />
        </div>

        <h1 className="text-2xl font-bold text-foreground">Access Denied</h1>

        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          You do not have permission to access any available dashboard modules.
          Please contact your administrator to request access.
        </p>

        <div className="mt-7 flex flex-col gap-3">
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition hover:opacity-90"
          >
            <RefreshCw size={17} />
            Refresh Permissions
          </button>

          <button
            type="button"
            onClick={onLogout}
            disabled={isLoggingOut}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-medium text-foreground transition hover:bg-muted"
          >
            <LogOut size={17} />

            {isLoggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================
// DASHBOARD LAYOUT
// ============================================

export default function DashboardLayout({ children }) {
  const router = useRouter();

  const pathname = usePathname();

  const {
    user,
    role,
    permissions,
    isLoading,
    isLoggingIn,
    isLoggingOut,
    isAuthenticated,
    logout,
    refreshPermissions,
  } = useAuth();

  // ==========================================
  // AUTHENTICATION STATUS
  // ==========================================

  const loading = isLoading || isLoggingIn || isLoggingOut;

  // ==========================================
  // CURRENT ROUTE ACCESS
  // ==========================================

  const matchedRoute = getMatchedRoute(pathname);

  const hasAccess = canAccessRoute(matchedRoute, permissions, role);

  // ==========================================
  // DEFAULT ALLOWED ROUTE
  // ==========================================

  const firstAllowedRoute = getFirstAllowedRoute(permissions, role);

  // ==========================================
  // AUTHENTICATION & AUTHORIZATION GUARD
  // ==========================================

  useEffect(() => {
    if (loading) return;

    if (!isAuthenticated || !user) {
      router.replace("/login");
      return;
    }

    if (!hasAccess && firstAllowedRoute && pathname !== firstAllowedRoute) {
      router.replace(firstAllowedRoute);
    }
  }, [
    loading,
    isAuthenticated,
    user,
    hasAccess,
    firstAllowedRoute,
    pathname,
    router,
  ]);

  // ==========================================
  // LOADING STATE
  // ==========================================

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

  // ==========================================
  // UNAUTHENTICATED USER
  // ==========================================

  if (!isAuthenticated || !user) {
    return <AuthLoading message="Redirecting to login..." />;
  }

  // ==========================================
  // NO MODULE ACCESS
  // ==========================================

  if (!hasAccess && !firstAllowedRoute) {
    return (
      <AccessDenied
        onLogout={logout}
        onRefresh={refreshPermissions}
        isLoggingOut={isLoggingOut}
      />
    );
  }

  // ==========================================
  // REDIRECT UNAUTHORIZED ROUTE
  // ==========================================

  if (!hasAccess) {
    return <AuthLoading message="Redirecting to an authorized page..." />;
  }

  // ==========================================
  // DASHBOARD UI
  // ==========================================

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
