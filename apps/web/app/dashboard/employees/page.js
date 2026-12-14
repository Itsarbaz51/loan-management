"use client";

import {
  useEffect,
  useState,
  useCallback,
} from "react";

import {
  Users,
  UserPlus,
  BriefcaseBusiness,
  UserCheck,
  UserX,
} from "lucide-react";

// API
import { api } from "@/lib/api";

// UI Components
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

// Model Component
import EmployeeModel from "@/components/model/EmployeeModel";

// Table Component
import EmployeesTable from "@/components/tables/EmployeesTable";

const PAGE_SIZE = 8;

export default function EmployeesPage() {
  // ==========================================
  // STATES
  // ==========================================

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);

  const [selectedEmployee, setSelectedEmployee] =
    useState(null);

  const [updatingId, setUpdatingId] = useState(null);

  // ==========================================
  // FETCH EMPLOYEES
  // ==========================================

  const loadEmployees = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await api("/employees");

      setEmployees(
        Array.isArray(result.data)
          ? result.data
          : []
      );

    } catch (err) {

      setError(
        err?.message || "Unable to load employees."
      );

    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  // ==========================================
  // EMPLOYEE STATISTICS
  // ==========================================

  const activeEmployees = employees.filter(
    (employee) => employee.isActive
  ).length;

  const inactiveEmployees =
    employees.length - activeEmployees;

  const uniqueRoles = new Set(
    employees
      .map((employee) =>
        typeof employee.role === "object"
          ? employee.role?.name
          : employee.role
      )
      .filter(Boolean)
  ).size;

  // ==========================================
  // SUMMARY CARDS
  // ==========================================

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
      icon: UserX,
      color: "bg-destructive/10 text-destructive",
    },
    {
      title: "Employee Roles",
      value: uniqueRoles,
      icon: BriefcaseBusiness,
      color: "bg-secondary text-secondary-foreground",
    },
  ];

  // ==========================================
  // OPEN ADD EMPLOYEE MODEL
  // ==========================================

  const openAddModal = () => {
    setSelectedEmployee(null);
    setModalOpen(true);
  };

  // ==========================================
  // OPEN EDIT EMPLOYEE MODEL
  // ==========================================

  const openEditModal = (employee) => {
    setSelectedEmployee(employee);
    setModalOpen(true);
  };

  // ==========================================
  // CLOSE EMPLOYEE MODEL
  // ==========================================

  const closeModal = () => {
    setModalOpen(false);
    setSelectedEmployee(null);
  };

  // ==========================================
  // ACTIVATE / DEACTIVATE EMPLOYEE
  // ==========================================

  const handleStatusChange = async (employee) => {
    if (updatingId !== null) return;

    const employeeId =
      employee._id || employee.id;

    if (!employeeId) {
      setError("Employee ID is missing.");
      return;
    }

    const action = employee.isActive
      ? "deactivate"
      : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${employee.name}?`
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

      setError(
        err?.message ||
          "Unable to update employee status."
      );

    } finally {
      setUpdatingId(null);
    }
  };

  // ==========================================
  // PAGE UI
  // ==========================================

  return (
    <>

      <div className="space-y-7 pb-8 text-foreground">

        {/* ================================== */}
        {/* PAGE HEADER */}
        {/* ================================== */}

        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

          <div>

            {/* BREADCRUMB */}

            <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">

              <span>Management</span>

              <span>/</span>

              <span className="font-semibold text-primary">
                Employees
              </span>

            </div>

            {/* PAGE TITLE */}

            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Employee Management
            </h1>

            <p className="mt-1 text-sm text-muted-foreground">
              Manage your workforce, employee accounts
              and access roles.
            </p>

          </div>

          {/* ADD EMPLOYEE BUTTON */}

          <Button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3"
          >
            <UserPlus size={18} />

            Add Employee
          </Button>

        </section>

        {/* ================================== */}
        {/* SUMMARY CARDS */}
        {/* ================================== */}

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          {summaryCards.map((card) => {
            const Icon = card.icon;

            return (
              <Card
                key={card.title}
                className="rounded-2xl p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >

                <div className="flex items-center justify-between gap-4">

                  <div>

                    <p className="text-sm font-medium text-muted-foreground">
                      {card.title}
                    </p>

                    <h2 className="mt-3 text-3xl font-bold text-card-foreground">
                      {loading ? "—" : card.value}
                    </h2>

                  </div>

                  <div
                    className={`shrink-0 rounded-xl p-3 ${card.color}`}
                  >
                    <Icon size={23} />
                  </div>

                </div>

              </Card>
            );
          })}

        </section>

        {/* ================================== */}
        {/* PAGE ERROR */}
        {/* ================================== */}

        {error && (
          <Alert variant="destructive">

            <div className="flex items-center justify-between gap-3">

              <span>{error}</span>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={loadEmployees}
                disabled={loading}
              >
                Retry
              </Button>

            </div>

          </Alert>
        )}

        {/* ================================== */}
        {/* EMPLOYEES TABLE COMPONENT */}
        {/* ================================== */}

        <EmployeesTable
          employees={employees}
          loading={loading}
          error={error}
          onRefresh={loadEmployees}
          onEdit={openEditModal}
          onToggleStatus={handleStatusChange}
          updatingId={updatingId}
          pageSize={PAGE_SIZE}
        />

      </div>

      {/* ==================================== */}
      {/* EMPLOYEE MODEL COMPONENT */}
      {/* ==================================== */}

      {modalOpen && (
        <EmployeeModel
          key={
            selectedEmployee?._id ||
            selectedEmployee?.id ||
            "new"
          }
          open={modalOpen}
          initialData={selectedEmployee}
          onClose={closeModal}
          onSuccess={loadEmployees}
        />
      )}

    </>
  );
}