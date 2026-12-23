"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";

import {
  Eye,
  Pencil,
  Power,
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
} from "lucide-react";

// Core Table Components
import TableShell from "./core/TableShell";
import RowActions from "./core/RowActions";

// ============================================
// FORMAT CURRENCY
// ============================================

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

// ============================================
// FORMAT DATE
// ============================================

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// ============================================
// CUSTOMER FULL NAME
// ============================================

const getFullName = (customer) =>
  [customer.firstName, customer.lastName].filter(Boolean).join(" ") ||
  "Unknown Customer";

const loanTypeLabels = {
  PERSONAL: "Personal Loan",
  VEHICLE: "Vehicle Loan",
  GROUP: "Group Loan (JLG)",
};

// ============================================
// CUSTOMER TABLE COMPONENT
// ============================================

export default function CustomersTable({
  rows = [],
  loading = false,
  error = "",
  onRefresh,
  onEdit,
  onStatusChange,
  onVerifyKyc, // NEW
  updatingId = null,
  editLoading = false,
  modalOpen = false,
}) {
  const router = useRouter();

  // ==========================================
  // TABLE FILTERS
  // ==========================================

  const filters = useMemo(
    () => [
      {
        key: "isActive",
        placeholder: "All Statuses",

        options: [
          {
            label: "Active",
            value: "true",
          },
          {
            label: "Inactive",
            value: "false",
          },
        ],

        match: (row, value) => {
          if (!value || value === "all") {
            return true;
          }

          return String(row.isActive) === value;
        },
      },
    ],
    [],
  );

  // ==========================================
  // TABLE COLUMNS
  // ==========================================

  const columns = useMemo(
    () => [
      // ======================================
      // CUSTOMER NAME
      // ======================================

      {
        key: "customer",
        header: "Customer",
        label: "Customer",
        sortable: true,

        sortValue: (row) => getFullName(row),

        render: (row) => (
          <div className="flex min-w-[190px] items-center gap-3">
            {/* CUSTOMER AVATAR */}

            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold text-primary">
              {row.firstName?.[0]?.toUpperCase()}

              {row.lastName?.[0]?.toUpperCase()}
            </div>

            {/* CUSTOMER INFORMATION */}

            <div className="min-w-0">
              <p className="font-semibold text-foreground">
                {getFullName(row)}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                {row.customerId || "—"}
              </p>
            </div>
          </div>
        ),
      },

      // ======================================
      // CONTACT INFORMATION
      // ======================================

      {
        key: "phone",
        header: "Contact",
        label: "Contact",

        render: (row) => (
          <div className="min-w-[170px] space-y-1">
            <p className="flex items-center gap-2 text-sm text-foreground">
              <Phone size={13} className="shrink-0 text-muted-foreground" />

              {row.phone || "—"}
            </p>

            {row.email && (
              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                <Mail size={13} className="shrink-0" />

                <span className="max-w-[160px] truncate" title={row.email}>
                  {row.email}
                </span>
              </p>
            )}
          </div>
        ),
      },

      // ======================================
      // LOCATION
      // ======================================

      {
        key: "city",
        header: "Location",
        label: "Location",
        sortable: true,

        render: (row) => (
          <div className="flex min-w-[140px] items-center gap-2 text-sm">
            <MapPin size={14} className="shrink-0 text-muted-foreground" />

            <span className="text-foreground">
              {[row.city, row.state].filter(Boolean).join(", ") || "—"}
            </span>
          </div>
        ),
      },

      // ======================================
      // MONTHLY INCOME
      // ======================================

      {
        key: "monthlyIncome",
        header: "Monthly Income",
        label: "Monthly Income",
        sortable: true,

        sortValue: (row) => Number(row.monthlyIncome) || 0,

        render: (row) => (
          <span className="whitespace-nowrap font-semibold text-foreground">
            {row.monthlyIncome != null
              ? formatCurrency(row.monthlyIncome)
              : "—"}
          </span>
        ),
      },

      // ======================================
      // LOAN TYPE
      // ======================================

      {
        key: "loanType",
        header: "Loan Type",
        label: "Loan Type",
        sortable: true,

        sortValue: (row) => row.loanProductId?.loanType || "",

        render: (row) => {
          const loanType = row.loanProductId?.loanType;

          return (
            <span className="whitespace-nowrap text-sm font-semibold text-foreground">
              {loanTypeLabels[loanType] || loanType || "â€”"}
            </span>
          );
        },
      },

      // ======================================
      // CUSTOMER STATUS
      // ======================================

      {
        key: "isActive",
        header: "Status",
        label: "Status",
        sortable: true,

        sortValue: (row) => (row.isActive ? 1 : 0),

        render: (row) => (
          <span
            className={`
              inline-flex items-center gap-1.5
              whitespace-nowrap rounded-full
              px-3 py-1.5 text-xs font-semibold
              ${
                row.isActive
                  ? "bg-primary/10 text-primary"
                  : "bg-destructive/10 text-destructive"
              }
            `}
          >
            <span
              className={`
                size-1.5 rounded-full
                ${row.isActive ? "bg-primary" : "bg-destructive"}
              `}
            />

            {row.isActive ? "Active" : "Inactive"}
          </span>
        ),
      },

      // ======================================
      // CREATED DATE
      // ======================================

      {
        key: "createdAt",
        header: "Created",
        label: "Created",
        sortable: true,

        sortValue: (row) => new Date(row.createdAt || 0).getTime() || 0,

        render: (row) => (
          <span className="whitespace-nowrap text-sm text-muted-foreground">
            {formatDate(row.createdAt)}
          </span>
        ),
      },

      // ======================================
      // ROW ACTIONS
      // ======================================

      {
        key: "actions",
        header: "Actions",
        label: "Actions",
        sortable: false,

        cellClassName: "text-right",

        render: (row) => {
          const customerId = row._id || row.id;

          return (
            <RowActions
              actions={[
                {
                  key: "view",
                  label: "View Customer",
                  icon: Eye,

                  disabled: !customerId,

                  onClick: () =>
                    router.push(`/dashboard/customers/${customerId}`),
                },
                {
                  key: "edit",

                  label: editLoading ? "Loading Customer..." : "Edit Customer",

                  icon: Pencil,

                  disabled: editLoading || modalOpen || !customerId,

                  onClick: () => onEdit?.(row),
                },

                ...(onVerifyKyc
                  ? [
                      {
                        key: "verify-kyc",
                        label: "Verify KYC",
                        icon: ShieldCheck,
                        disabled: !customerId || modalOpen || editLoading,
                        onClick: () => onVerifyKyc(row),
                      },
                    ]
                  : []),
                {
                  key: "status",

                  label: row.isActive ? "Deactivate" : "Activate",

                  icon: Power,

                  destructive: row.isActive,

                  disabled: updatingId !== null || !customerId,

                  onClick: () => onStatusChange?.(row),
                },
              ]}
            />
          );
        },
      },
    ],
    [
      router,
      onEdit,
      onStatusChange,
      onVerifyKyc,
      updatingId,
      editLoading,
      modalOpen,
    ],
  );

  // ==========================================
  // TABLE ROWS
  // ==========================================

  const tableRows = useMemo(
    () =>
      rows.map((customer) => ({
        ...customer,
        fullName: getFullName(customer),
      })),
    [rows],
  );

  // ==========================================
  // REUSABLE TABLE SHELL
  // ==========================================

  return (
    <TableShell
      title="All Customers"
      description="View and manage registered customers."
      rows={tableRows}
      columns={columns}
      filters={filters}
      loading={loading}
      error={error}
      onRefresh={onRefresh}
      initialPageSize={10}
      itemLabel="customers"
      rowKey="_id"
      searchKeys={[
        "customerId",
        "fullName",
        "firstName",
        "lastName",
        "phone",
        "email",
        "city",
        "state",
      ]}
      searchPlaceholder="Search name, phone, email or customer ID..."
    />
  );
}
