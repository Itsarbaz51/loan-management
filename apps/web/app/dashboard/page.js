
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  UserCheck,
  UserX,
  UserPlus,
  ArrowUpRight,
  ArrowRight,
  BriefcaseBusiness,
  ShieldCheck,
  RefreshCw,
  CircleCheck,
  Clock3,
  Building2,
  Wallet,
  FileText,
  ChartNoAxesCombined,
  Activity,
} from "lucide-react";

import { api } from "../../lib/api";

const quickActions = [
  {
    title: "Add Employee",
    description: "Create a new staff account",
    href: "/dashboard/employees/new",
    icon: UserPlus,
  },
  {
    title: "Loan Products",
    description: "Manage available loan schemes",
    href: "/dashboard/products",
    icon: Wallet,
  },
  {
    title: "Applications",
    description: "Review loan applications",
    href: "/dashboard/applications",
    icon: FileText,
  },
  {
    title: "Departments",
    description: "Manage office departments",
    href: "/dashboard/departments",
    icon: Building2,
  },
];

const formatRole = (role = "") =>
  role
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

export default function DashboardPage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await api("/employees");
      const allUsers = Array.isArray(result.data) ? result.data : [];

      setEmployees(allUsers.filter((user) => user.role !== "ADMIN"));
    } catch (err) {
      setError(err.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const active = employees.filter((e) => e.isActive).length;
  const inactive = employees.length - active;

  const roles = employees.reduce((acc, employee) => {
    const role = employee.role || "OTHER";
    acc[role] = (acc[role] || 0) + 1;
    return acc;
  }, {});

  const roleData = Object.entries(roles).sort(
    (a, b) => b[1] - a[1]
  );

  const activePercentage = employees.length
    ? Math.round((active / employees.length) * 100)
    : 0;

  const stats = [
    {
      title: "Total Employees",
      value: employees.length,
      subtitle: "Registered staff members",
      icon: Users,
    },
    {
      title: "Active Employees",
      value: active,
      subtitle: "Currently active accounts",
      icon: UserCheck,
    },
    {
      title: "Inactive Employees",
      value: inactive,
      subtitle: "Deactivated accounts",
      icon: UserX,
    },
    {
      title: "Assigned Roles",
      value: roleData.length,
      subtitle: "Different staff roles",
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="space-y-7 pb-8 text-foreground">

      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-primary/20 bg-primary p-6 text-primary-foreground shadow-lg sm:p-8">
        <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-primary-foreground/10" />
        <div className="absolute -bottom-24 right-40 h-52 w-52 rounded-full bg-primary-foreground/10" />

        <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-1.5 text-xs font-medium">
              <span className="h-2 w-2 rounded-full bg-primary-foreground" />
              Management Overview
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome to Admin Dashboard
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 opacity-85">
              Manage your microfinance operations, employees and
              business activities from one centralized workspace.
            </p>
          </div>

          <Link
            href="/dashboard/employees"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-background px-5 py-3 text-sm font-semibold text-primary shadow-md transition hover:opacity-90 active:scale-95"
          >
            <UserPlus size={18} />
            Manage Employees
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>

      {/* Error */}
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          <span>{error}</span>
          <button
            onClick={loadDashboard}
            className="font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Section Heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">
            Workforce Overview
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Employee account statistics and workforce activity
          </p>
        </div>

        <button
          onClick={loadDashboard}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium transition hover:border-primary hover:text-primary disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="absolute left-0 top-0 h-1 w-full bg-primary" />

              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </p>

                  <h3 className="mt-3 text-3xl font-bold tracking-tight text-card-foreground">
                    {loading ? "—" : stat.value.toLocaleString()}
                  </h3>
                </div>

                <div className="rounded-xl bg-primary/10 p-3 text-primary">
                  <Icon size={23} />
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 border-t border-border pt-4">
                <CircleCheck size={14} className="text-primary" />
                <span className="text-xs text-muted-foreground">
                  {stat.subtitle}
                </span>
              </div>
            </div>
          );
        })}
      </section>

      {/* Analytics */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-5">

        {/* Employee Status */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm xl:col-span-3">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-bold">
                Employee Account Status
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Active and inactive employee accounts
              </p>
            </div>

            <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
              <ChartNoAxesCombined size={20} />
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">
                  Active Employees
                </span>
                <UserCheck size={20} className="text-primary" />
              </div>

              <p className="mt-4 text-4xl font-bold text-foreground">
                {loading ? "—" : active}
              </p>

              <p className="mt-2 text-xs text-muted-foreground">
                Accounts currently active
              </p>
            </div>

            <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">
                  Inactive Employees
                </span>
                <UserX size={20} className="text-destructive" />
              </div>

              <p className="mt-4 text-4xl font-bold text-foreground">
                {loading ? "—" : inactive}
              </p>

              <p className="mt-2 text-xs text-muted-foreground">
                Accounts currently inactive
              </p>
            </div>
          </div>

          <div className="mt-7">
            <div className="mb-2 flex justify-between text-xs">
              <span className="font-medium text-muted-foreground">
                Active employee ratio
              </span>
              <span className="font-bold">
                {loading ? "—" : `${activePercentage}%`}
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${activePercentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Role Distribution */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm xl:col-span-2">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-bold">
                Role Distribution
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Employee allocation by role
              </p>
            </div>

            <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
              <BriefcaseBusiness size={20} />
            </div>
          </div>

          <div className="mt-7 space-y-5">
            {loading ? (
              <p className="text-sm text-muted-foreground">
                Loading role information...
              </p>
            ) : roleData.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No employee roles available.
              </p>
            ) : (
              roleData.slice(0, 5).map(([role, count]) => {
                const percentage = employees.length
                  ? (count / employees.length) * 100
                  : 0;

                return (
                  <div key={role}>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <span className="truncate text-xs font-medium text-muted-foreground">
                        {formatRole(role)}
                      </span>
                      <span className="text-xs font-bold">
                        {count}
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <Link
            href="/dashboard/employees"
            className="mt-7 flex items-center justify-between border-t border-border pt-4 text-sm font-semibold text-primary transition hover:opacity-75"
          >
            View all employees
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* Recent Employees */}
      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5 sm:p-6">
          <div>
            <h3 className="font-bold">
              Recent Employees
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Latest registered members of your organization
            </p>
          </div>

          <Link
            href="/dashboard/employees"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-2 text-xs font-semibold text-primary transition hover:bg-primary/20"
          >
            View All
            <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead className="bg-muted/60">
              <tr className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                <th className="px-6 py-4">Employee</th>
                <th className="px-6 py-4">Employee ID</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Phone</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td colSpan="5" className="p-10 text-center text-sm text-muted-foreground">
                    Loading employee records...
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-10 text-center text-sm text-muted-foreground">
                    No employee records found.
                  </td>
                </tr>
              ) : (
                employees.slice(0, 5).map((employee) => (
                  <tr
                    key={employee._id || employee.id}
                    className="transition hover:bg-primary/5"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                          {(employee.name || "E")
                            .split(" ")
                            .filter(Boolean)
                            .slice(0, 2)
                            .map((word) => word[0])
                            .join("")
                            .toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">
                            {employee.name}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {employee.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-xs font-medium text-muted-foreground">
                      {employee.employeeId || "-"}
                    </td>

                    <td className="px-6 py-4 text-xs text-muted-foreground">
                      {formatRole(employee.role)}
                    </td>

                    <td className="px-6 py-4 text-xs text-muted-foreground">
                      {employee.phone || "-"}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold ${
                          employee.isActive
                            ? "bg-primary/10 text-primary"
                            : "bg-destructive/10 text-destructive"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            employee.isActive
                              ? "bg-primary"
                              : "bg-destructive"
                          }`}
                        />
                        {employee.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Quick Actions */}
      <section>
        <div className="mb-5">
          <h3 className="text-lg font-bold">
            Quick Actions
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Shortcuts to frequently used management modules
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.title}
                href={action.href}
                className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:-translate-y-1 hover:border-primary hover:shadow-md"
              >
                <div className="shrink-0 rounded-xl bg-primary/10 p-3 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon size={22} />
                </div>

                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-bold">
                    {action.title}
                  </h4>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    {action.description}
                  </p>
                </div>

                <ArrowUpRight
                  size={17}
                  className="shrink-0 text-muted-foreground transition group-hover:text-primary"
                />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-5 text-xs text-muted-foreground">
        <span>MicroFinance Management System</span>
        <span className="inline-flex items-center gap-1.5">
          <Activity size={13} />
          Admin Workspace
          <Clock3 size={13} className="ml-1" />
        </span>
      </div>
    </div>
  );
}
