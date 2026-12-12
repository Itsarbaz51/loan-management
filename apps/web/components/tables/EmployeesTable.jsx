"use client";

import { useMemo } from "react";
import { Mail, Phone, Pencil, Power } from "lucide-react";

// Table Core Components
import TableShell from "./core/TableShell";
import RowActions from "./core/RowActions";

// Existing UI Components
import Avatar from "../ui/Avatar";

// Employee Helpers
const getName = (employee) =>
  employee.name || employee.fullName || "Unknown";

const getRole = (employee) =>
  typeof employee.role === "object"
    ? employee.role?.name || "Unassigned"
    : employee.role || "Unassigned";

const getPhone = (employee) =>
  employee.phone || employee.mobile || "—";

const getStatus = (employee) => {
  if (typeof employee.isActive === "boolean") {
    return employee.isActive ? "active" : "inactive";
  }

  const status = String(
    employee.status || "unknown"
  ).toLowerCase();

  return ["active", "inactive"].includes(status)
    ? status
    : "unknown";
};

export default function EmployeesTable({
  employees = [],
  loading = false,
  error = null,
  onRefresh,
  onEdit,
  onToggleStatus,
  pageSize = 10,
}) {
  // Dynamic Role Options
  const roleOptions = useMemo(
    () =>
      [...new Set(employees.map(getRole))]
        .sort()
        .map((role) => ({
          label: role,
          value: role,
        })),
    [employees]
  );

  // Filter Configuration
  const filters = useMemo(
    () => [
      {
        key: "role",
        placeholder: "All Roles",
        options: roleOptions,
        showIcon: true,
        match: (employee, value) =>
          getRole(employee) === value,
      },
      {
        key: "status",
        placeholder: "All Status",
        showIcon: false,
        options: [
          { label: "Active", value: "active" },
          { label: "Inactive", value: "inactive" },
        ],
        match: (employee, value) =>
          getStatus(employee) === value,
      },
    ],
    [roleOptions]
  );

  // Table Columns
  const columns = useMemo(
    () => [
      // Employee Name & Email
      {
        key: "name",
        header: "Employee",
        sortable: true,
        sortValue: getName,

        render: (employee) => (
          <div className="flex items-center gap-3">
            <Avatar
              src={employee.avatar || employee.profileImage}
              name={getName(employee)}
              className="size-10 bg-primary/10 text-primary"
            />

            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">
                {getName(employee)}
              </p>

              <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Mail size={12} className="shrink-0" />
                <span>{employee.email || "—"}</span>
              </div>
            </div>
          </div>
        ),
      },

      // Employee ID
      {
        key: "employeeId",
        header: "Employee ID",
        sortable: true,
        cellClassName:
          "whitespace-nowrap text-xs text-muted-foreground",
      },

      // Contact Number
      {
        key: "phone",
        header: "Contact",
        sortable: true,
        sortValue: getPhone,

        render: (employee) => (
          <div className="flex items-center gap-2 whitespace-nowrap text-xs text-muted-foreground">
            <Phone size={13} />
            <span>{getPhone(employee)}</span>
          </div>
        ),
      },

      // Employee Role
      {
        key: "role",
        header: "Role",
        sortable: true,
        sortValue: getRole,

        render: (employee) => (
          <span className="inline-flex whitespace-nowrap rounded-lg bg-secondary px-2.5 py-1.5 text-xs font-medium text-secondary-foreground">
            {getRole(employee)}
          </span>
        ),
      },

      // Employee Status
      {
        key: "status",
        header: "Status",
        sortable: true,
        sortValue: getStatus,

        render: (employee) => {
          const status = getStatus(employee);

          const statusStyles = {
            active: "bg-primary/10 text-primary",
            inactive: "bg-destructive/10 text-destructive",
            unknown: "bg-muted text-muted-foreground",
          };

          const statusLabels = {
            active: "Active",
            inactive: "Inactive",
            unknown: "Unknown",
          };

          return (
            <span
              className={`
                inline-flex items-center gap-1.5
                whitespace-nowrap rounded-full
                px-3 py-1.5 text-xs font-medium
                ${statusStyles[status]}
              `}
            >
              <span className="size-1.5 rounded-full bg-current" />
              {statusLabels[status]}
            </span>
          );
        },
      },

      // Row Actions
      {
        key: "actions",
        header: "Actions",
        className: "text-right",

        render: (employee) => (
          <RowActions
            row={employee}
            actions={[
              {
                key: "edit",
                label: "Edit Employee",
                icon: Pencil,
                hidden: () => !onEdit,
                onClick: onEdit,
              },
              {
                key: "toggle-status",
                label:
                  getStatus(employee) === "active"
                    ? "Deactivate Employee"
                    : "Activate Employee",

                icon: Power,
                destructive:
                  getStatus(employee) === "active",

                hidden: () => !onToggleStatus,

                disabled: (row) =>
                  getStatus(row) === "unknown",

                onClick: onToggleStatus,
              },
            ]}
          />
        ),
      },
    ],
    [onEdit, onToggleStatus]
  );

  return (
    <TableShell
      title="All Employees"
      description="View and manage registered employees"
      rows={employees}
      columns={columns}
      filters={filters}
      loading={loading}
      error={error}
      onRefresh={onRefresh}
      initialPageSize={pageSize}
      itemLabel="employees"
      rowKey={(employee) =>
        employee._id ||
        employee.id ||
        employee.employeeId
      }
      searchKeys={[
        getName,
        "email",
        "phone",
        "mobile",
        "employeeId",
      ]}
      searchPlaceholder="Search name, email, phone or employee ID..."
    />
  );
}