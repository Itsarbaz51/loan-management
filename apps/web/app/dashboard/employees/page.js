"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  Pencil,
  Power,
  RefreshCw,
  BriefcaseBusiness,
  UserCheck,
  UserX,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { api } from "@/lib/api";
import EmployeeForm from "@/components/employees/EmployeeForm";

const PAGE_SIZE = 8;

const roles = [
  "LOAN_MANAGER",
  "LOAN_OFFICER",
  "VERIFICATION_OFFICER",
  "CREDIT_MANAGER",
  "APPROVING_AUTHORITY",
  "DISBURSEMENT_OFFICER",
  "ACCOUNTS_OFFICER",
];

const formatRole = (role = "") =>
  role
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const loadEmployees = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await api("/employees");
      setEmployees(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Unable to load employees.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const activeEmployees = employees.filter(
    (employee) => employee.isActive,
  ).length;

  const inactiveEmployees = employees.length - activeEmployees;

  const uniqueRoles = new Set(employees.map((employee) => employee.role)).size;

  const summaryCards = [
    {
      title: "Total Employees",
      value: employees.length,
      icon: Users,
      color: "bg-primary/10 text-primary",
    },
    {
      title: "Active Employees",
      value: activeEmployees,
      icon: UserCheck,
      color: "bg-primary/10 text-primary",
    },
    {
      title: "Inactive Employees",
      value: inactiveEmployees,
      icon: "inactive",
      color: "bg-destructive/10 text-destructive",
    },
    {
      title: "Employee Roles",
      value: uniqueRoles,
      icon: BriefcaseBusiness,
      color: "bg-chart-2/10 text-chart-2",
    },
  ];

  const filteredEmployees = useMemo(() => {
    return employees.filter((employee) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        !searchText ||
        employee.name?.toLowerCase().includes(searchText) ||
        employee.email?.toLowerCase().includes(searchText) ||
        employee.phone?.toLowerCase().includes(searchText) ||
        employee.employeeId?.toLowerCase().includes(searchText);

      const matchesRole = roleFilter === "ALL" || employee.role === roleFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && employee.isActive) ||
        (statusFilter === "INACTIVE" && !employee.isActive);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [employees, search, roleFilter, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredEmployees.length / PAGE_SIZE),
  );

  const paginatedEmployees = filteredEmployees.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  useEffect(() => {
    setPage(1);
  }, [search, roleFilter, statusFilter]);

  const openAddModal = () => {
    setSelectedEmployee(null);
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (employee) => {
    setSelectedEmployee(employee);
    setFormError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (formSaving) return;

    setModalOpen(false);
    setSelectedEmployee(null);
    setFormError("");
  };

  const handleEmployeeSubmit = async (data) => {
    try {
      setFormSaving(true);
      setFormError("");

      if (selectedEmployee) {
        const employeeId = selectedEmployee._id || selectedEmployee.id;

        await api(`/employees/${employeeId}`, {
          method: "PATCH",
          body: JSON.stringify(data),
        });
      } else {
        await api("/employees", {
          method: "POST",
          body: JSON.stringify(data),
        });
      }

      setModalOpen(false);
      setSelectedEmployee(null);

      await loadEmployees();
    } catch (err) {
      setFormError(err.message || "Unable to save employee details.");
    } finally {
      setFormSaving(false);
    }
  };

  const handleStatusChange = async (employee) => {
    const employeeId = employee._id || employee.id;
    const action = employee.isActive ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${employee.name}?`,
    );

    if (!confirmed) return;

    try {
      setUpdatingId(employeeId);
      setError("");

      await api(`/employees/${employeeId}`, {
        method: "PATCH",
        body: JSON.stringify({
          isActive: !employee.isActive,
        }),
      });

      await loadEmployees();
    } catch (err) {
      setError(err.message || "Unable to update employee status.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <>
      <div className="space-y-7 pb-8 text-foreground">
        {/* Page Heading */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
              <span>Management</span>
              <span>/</span>
              <span className="font-semibold text-primary">Employees</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Employee Management
            </h1>

            <p className="mt-1 text-sm text-muted-foreground">
              Manage your workforce, employee accounts and access roles.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/15 transition hover:opacity-90 active:scale-[0.98]"
          >
            <UserPlus size={18} />
            Add Employee
          </button>
        </section>

        {/* Summary Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => {
            const Icon = card.icon === "inactive" ? UserX : card.icon;

            return (
              <div
                key={card.title}
                className="rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      {card.title}
                    </p>

                    <h2 className="mt-3 text-3xl font-bold text-card-foreground">
                      {loading ? "—" : card.value}
                    </h2>
                  </div>

                  <div className={`rounded-xl p-3 ${card.color}`}>
                    <Icon size={23} />
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* Error */}
        {error && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
            <span>{error}</span>

            <button onClick={loadEmployees} className="font-semibold underline">
              Retry
            </button>
          </div>
        )}

        {/* Employee Table */}
        <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-border p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <h2 className="text-lg font-bold text-card-foreground">
                All Employees
              </h2>

              <p className="mt-1 text-xs text-muted-foreground">
                View and manage registered employees
              </p>
            </div>

            <button
              onClick={loadEmployees}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-accent hover:text-accent-foreground disabled:opacity-50"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 gap-3 border-b border-border bg-muted/50 p-5 lg:grid-cols-[1fr_220px_190px]">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />

              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, phone or employee ID..."
                className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-ring focus:ring-4 focus:ring-ring/10"
              />
            </div>

            <div className="relative">
              <SlidersHorizontal
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="h-11 w-full appearance-none rounded-xl border border-input bg-background pl-10 pr-3 text-sm text-foreground outline-none focus:border-ring focus:ring-4 focus:ring-ring/10"
              >
                <option value="ALL">All Roles</option>

                {roles.map((role) => (
                  <option key={role} value={role}>
                    {formatRole(role)}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-11 rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-ring focus:ring-4 focus:ring-ring/10"
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-muted">
                <tr className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-6 py-4">Employee</th>
                  <th className="px-6 py-4">Employee ID</th>
                  <th className="px-6 py-4">Contact</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {loading ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="p-12 text-center text-sm text-muted-foreground"
                    >
                      Loading employee records...
                    </td>
                  </tr>
                ) : paginatedEmployees.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="p-12 text-center">
                      <Users
                        size={34}
                        className="mx-auto text-muted-foreground/50"
                      />

                      <p className="mt-3 text-sm font-semibold text-card-foreground">
                        No employees found
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        Try changing your search or filters.
                      </p>
                    </td>
                  </tr>
                ) : (
                  paginatedEmployees.map((employee) => {
                    const employeeId = employee._id || employee.id;

                    const initials = (employee.name || "Employee")
                      .split(" ")
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((word) => word[0])
                      .join("")
                      .toUpperCase();

                    return (
                      <tr
                        key={employeeId}
                        className="transition hover:bg-accent/50"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                              {initials}
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-card-foreground">
                                {employee.name}
                              </p>

                              <p className="mt-1 flex items-center gap-1 truncate text-xs text-muted-foreground">
                                <Mail size={12} />
                                {employee.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-xs font-semibold text-muted-foreground">
                          {employee.employeeId || "-"}
                        </td>

                        <td className="px-6 py-4">
                          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Phone
                              size={13}
                              className="text-muted-foreground"
                            />
                            {employee.phone || "-"}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <span className="inline-flex rounded-lg bg-secondary px-2.5 py-1.5 text-xs font-medium text-secondary-foreground">
                            {formatRole(employee.role)}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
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

                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(employee)}
                              title="Edit Employee"
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary transition hover:bg-primary hover:text-primary-foreground"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              type="button"
                              title={
                                employee.isActive
                                  ? "Deactivate Employee"
                                  : "Activate Employee"
                              }
                              disabled={updatingId === employeeId}
                              onClick={() => handleStatusChange(employee)}
                              className={`flex h-9 w-9 items-center justify-center rounded-lg border transition disabled:opacity-50 ${
                                employee.isActive
                                  ? "border-destructive/20 bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                                  : "border-primary/20 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground"
                              }`}
                            >
                              <Power
                                size={16}
                                className={
                                  updatingId === employeeId
                                    ? "animate-pulse"
                                    : ""
                                }
                              />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col justify-between gap-3 border-t border-border px-5 py-4 sm:flex-row sm:items-center sm:px-6">
            <p className="text-xs text-muted-foreground">
              Showing{" "}
              <span className="font-semibold text-card-foreground">
                {filteredEmployees.length === 0
                  ? 0
                  : (page - 1) * PAGE_SIZE + 1}
                {" - "}
                {Math.min(page * PAGE_SIZE, filteredEmployees.length)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-card-foreground">
                {filteredEmployees.length}
              </span>{" "}
              employees
            </p>

            <div className="flex items-center gap-3">
              <button
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs font-medium text-muted-foreground transition hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={15} />
                Previous
              </button>

              <span className="text-xs font-semibold text-card-foreground">
                {page} / {totalPages}
              </span>

              <button
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs font-medium text-muted-foreground transition hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* ADD / EDIT EMPLOYEE MODAL */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-foreground/50 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              closeModal();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="employee-modal-title"
            className="flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
          >
            {/* Modal Header */}
            <div className="relative shrink-0 overflow-hidden border-b border-border bg-primary px-5 py-5 text-primary-foreground sm:px-7">
              <div className="absolute -right-8 -top-12 h-40 w-40 rounded-full bg-white/10" />
              <div className="absolute -bottom-16 right-24 h-32 w-32 rounded-full bg-white/10" />

              <div className="relative flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/20 bg-white/15">
                    {selectedEmployee ? (
                      <Pencil size={23} />
                    ) : (
                      <UserPlus size={23} />
                    )}
                  </div>

                  <div>
                    <h2
                      id="employee-modal-title"
                      className="text-lg font-bold sm:text-xl"
                    >
                      {selectedEmployee ? "Edit Employee" : "Add New Employee"}
                    </h2>

                    <p className="mt-1 text-xs text-primary-foreground/80">
                      {selectedEmployee
                        ? "Update employee information and role."
                        : "Create an employee account and assign a role."}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={formSaving}
                  aria-label="Close modal"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-white/10 transition hover:bg-white/20 disabled:opacity-50"
                >
                  <X size={19} />
                </button>
              </div>
            </div>

            {/* Modal Form */}
            <div className="overflow-y-auto p-5 sm:p-7">
              {formError && (
                <div className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  <p>{formError}</p>

                  <button
                    type="button"
                    onClick={() => setFormError("")}
                    aria-label="Dismiss error"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}

              <div className="mb-6 flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3">
                <span className="h-2 w-2 rounded-full bg-primary" />

                <p className="text-xs font-medium text-card-foreground">
                  {selectedEmployee
                    ? `Editing ${selectedEmployee.name}`
                    : "Enter employee account details"}
                </p>
              </div>

              <EmployeeForm
                key={selectedEmployee?._id || selectedEmployee?.id || "new"}
                initialData={selectedEmployee}
                onSubmit={handleEmployeeSubmit}
                loading={formSaving}
                onCancel={closeModal}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
