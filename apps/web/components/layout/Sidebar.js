"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Users,
  Wallet,
  FileText,
  Settings,
  ShieldCheck,
  Landmark,
  Menu,
  X,
  ChevronRight,
  Headset,
  CarFront,
  ShieldAlert,
} from "lucide-react";

import { useAuth } from "@/hook/useAuth";

// ============================================
// MAIN MENU
// ============================================

const mainMenu = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    permission: "dashboard:read",
  },
  {
    name: "Employees",
    href: "/dashboard/employees",
    icon: Users,
    permission: "users:read",
  },
  {
    name: "Loan Products",
    href: "/dashboard/loan-products",
    icon: Wallet,
    permission: "loanProducts:read",
  },
  {
    name: "Customer",
    href: "/dashboard/customers",
    icon: Wallet,
    permission: "customers:read",
  },
  {
    name: "Applications",
    href: "/dashboard/loan-applications",
    icon: FileText,
    permission: "loanApplications:read",
  },
  {
    name: "Vehicle Management",
    href: "/dashboard/vehicles",
    icon: CarFront,
    permission: "vehicles:read",
  },
];

// ============================================
// ADMINISTRATION MENU
// ============================================

const administrationMenu = [
  // {
  //   name: "Roles & Permissions",
  //   href: "/dashboard/roles",
  //   icon: ShieldCheck,
  //   permission: "roles:manage",
  //   adminOnly: true,
  // },
  {
    name: "Company Settings",
    href: "/dashboard/settings",
    icon: Settings,
    permission: "settings:manage",
  },
];

// ============================================
// SIDEBAR COMPONENT
// ============================================

export default function Sidebar() {
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);

  const { user, permissions, isLoading, isAuthenticated } = useAuth();

  // ============================================
  // EMPLOYEE PERMISSIONS
  // ============================================

  const employeePermissions = useMemo(() => {
    return new Set(Array.isArray(permissions) ? permissions : []);
  }, [permissions]);

  const role = typeof user?.role === "object" ? user.role?.name : user?.role;

  // ============================================
  // FILTER MENU ITEMS
  // ============================================

  const visibleMainMenu = useMemo(() => {
    return mainMenu.filter((item) => employeePermissions.has(item.permission));
  }, [employeePermissions]);

  const visibleAdministrationMenu = useMemo(() => {
    return administrationMenu.filter((item) => {
      if (item.adminOnly && role !== "ADMIN") {
        return false;
      }

      return employeePermissions.has(item.permission);
    });
  }, [employeePermissions, role]);

  // ============================================
  // DEFAULT ALLOWED ROUTE
  // ============================================

  const defaultRoute =
    visibleMainMenu[0]?.href || visibleAdministrationMenu[0]?.href || null;

  const hasMenuAccess =
    visibleMainMenu.length > 0 || visibleAdministrationMenu.length > 0;

  // ============================================
  // ACTIVE ROUTE
  // ============================================

  const isActive = (href) =>
    pathname === href ||
    (href !== "/dashboard" && pathname.startsWith(`${href}/`));

  // ============================================
  // RENDER MENU
  // ============================================

  const renderMenu = (items) =>
    items.map((item) => {
      const Icon = item.icon;

      const active = isActive(item.href);

      return (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => setMobileOpen(false)}
          aria-current={active ? "page" : undefined}
          className={`
            group relative flex items-center
            justify-between rounded-xl px-3.5 py-3
            text-sm font-medium transition-all duration-200
            ${
              active
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/15"
                : "text-muted-foreground hover:bg-primary/10 hover:text-foreground"
            }
          `}
        >
          <span className="flex items-center gap-3">
            <Icon
              size={19}
              strokeWidth={active ? 2.4 : 1.9}
              className="shrink-0"
            />

            {item.name}
          </span>

          {active && <ChevronRight size={16} strokeWidth={2.5} />}
        </Link>
      );
    });

  // ============================================
  // LOGO CONTENT
  // ============================================

  const logoContent = (
    <>
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/20">
        <Landmark size={22} strokeWidth={2.2} />
      </div>

      <div>
        <h2 className="text-base font-bold tracking-tight text-sidebar-foreground">
          MicroFinance
        </h2>

        <p className="text-[11px] font-medium text-muted-foreground">
          Management System
        </p>
      </div>
    </>
  );

  // ============================================
  // AUTH INITIALIZATION
  // ============================================

  if (isLoading || !isAuthenticated) {
    return null;
  }

  // ============================================
  // SIDEBAR UI
  // ============================================

  return (
    <>
      {/* MOBILE MENU BUTTON */}

      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-40 flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-primary/20 transition hover:opacity-90 lg:hidden"
        aria-label="Open navigation menu"
        aria-expanded={mobileOpen}
      >
        <Menu size={21} />
      </button>

      {/* MOBILE OVERLAY */}

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden"
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex w-64
          shrink-0 flex-col bg-sidebar
          text-sidebar-foreground transition-transform
          duration-300 lg:sticky lg:top-0
          lg:h-screen lg:translate-x-0
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* LOGO */}

        <div className="flex h-20 items-center justify-between px-5">
          {defaultRoute ? (
            <Link
              href={defaultRoute}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3"
            >
              {logoContent}
            </Link>
          ) : (
            <div className="flex items-center gap-3">{logoContent}</div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground lg:hidden"
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* NAVIGATION */}

        <nav className="flex-1 space-y-8 overflow-y-auto px-4 py-7">
          {/* MAIN MENU */}

          {visibleMainMenu.length > 0 && (
            <div>
              <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground">
                Main Menu
              </p>

              <div className="space-y-1.5">{renderMenu(visibleMainMenu)}</div>
            </div>
          )}

          {/* ADMINISTRATION MENU */}

          {visibleAdministrationMenu.length > 0 && (
            <div>
              <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground">
                Administration
              </p>

              <div className="space-y-1.5">
                {renderMenu(visibleAdministrationMenu)}
              </div>
            </div>
          )}

          {/* NO PERMISSIONS ASSIGNED */}

          {!hasMenuAccess && (
            <div className="rounded-xl border border-border bg-muted/40 p-4 text-center">
              <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
                <ShieldAlert size={21} />
              </div>

              <h3 className="text-sm font-semibold text-foreground">
                No Access Assigned
              </h3>

              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                You do not have access to any modules. Please contact your
                administrator.
              </p>
            </div>
          )}
        </nav>

        {/* HELP SECTION */}

        <div className="p-4">
          <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-primary/10 p-4">
            <div className="absolute -right-5 -top-6 h-20 w-20 rounded-full bg-primary/10 blur-xl" />

            <div className="relative">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                <Headset size={19} />
              </div>

              <h3 className="text-sm font-bold text-foreground">Need Help?</h3>

              <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                Manage your microfinance operations from one place.
              </p>
            </div>
          </div>

          <p className="mt-4 text-center text-[10px] font-medium tracking-wide text-muted-foreground">
            MicroFinance Management System
          </p>
        </div>
      </aside>
    </>
  );
}
