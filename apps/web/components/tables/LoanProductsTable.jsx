"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";

import {
  Eye,
  Pencil,
  Power,
} from "lucide-react";

// Core Table Components
import TableShell from "./core/TableShell";
import RowActions from "./core/RowActions";

// ============================================
// CURRENCY FORMATTER
// ============================================

const currency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

// ============================================
// LOAN TYPE LABELS
// ============================================

const loanTypeLabels = {
  PERSONAL: "Personal Loan",
  VEHICLE: "Vehicle Loan",
  GROUP: "Group Loan (JLG)",
};

// ============================================
// LOAN TYPE STYLES
// ============================================

const loanTypeStyles = {
  PERSONAL: "bg-primary/10 text-primary",
  VEHICLE: "bg-accent text-accent-foreground",
  GROUP: "bg-secondary text-secondary-foreground",
};

// ============================================
// LOAN PRODUCTS TABLE
// ============================================

export default function LoanProductsTable({
  rows = [],
  loading = false,
  error = "",
  onRefresh,
  onEdit,
  onStatusChange,
}) {
  const router = useRouter();

  // ==========================================
  // TABLE FILTERS
  // ==========================================

  const filters = useMemo(
    () => [
      {
        key: "loanType",
        placeholder: "All Loan Types",
        options: [
          {
            label: "Personal Loan",
            value: "PERSONAL",
          },
          {
            label: "Vehicle Loan",
            value: "VEHICLE",
          },
          {
            label: "Group Loan (JLG)",
            value: "GROUP",
          },
        ],
      },
      {
        key: "isActive",
        placeholder: "All Statuses",
        options: [
          {
            label: "Active",
            value: "active",
          },
          {
            label: "Inactive",
            value: "inactive",
          },
        ],
        match: (row, value) =>
          value === "active"
            ? row.isActive === true
            : row.isActive === false,
      },
    ],
    []
  );

  // ==========================================
  // TABLE COLUMNS
  // ==========================================

  const columns = useMemo(
    () => [
      // ======================================
      // PRODUCT NAME
      // ======================================

      {
        key: "productName",
        label: "Product Name",
        sortable: true,

        render: (row) => (
          <div>
            <p className="font-semibold text-foreground">
              {row.productName || "—"}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              {row.productCode || "—"}
            </p>
          </div>
        ),
      },

      // ======================================
      // LOAN TYPE
      // ======================================

      {
        key: "loanType",
        label: "Loan Type",
        sortable: true,

        render: (row) => (
          <div>
            <span
              className={`
                inline-flex whitespace-nowrap
                rounded-full px-3 py-1.5
                text-xs font-semibold
                ${
                  loanTypeStyles[row.loanType] ||
                  "bg-muted text-muted-foreground"
                }
              `}
            >
              {loanTypeLabels[row.loanType] ||
                row.loanType ||
                "—"}
            </span>

            {row.loanType === "GROUP" && (
              <p className="mt-1 text-xs text-muted-foreground">
                Joint Liability
              </p>
            )}
          </div>
        ),
      },

      // ======================================
      // LOAN AMOUNT
      // ======================================

      {
        key: "minLoanAmount",
        label: "Loan Amount",
        sortable: true,

        sortValue: (row) =>
          Number(row.minLoanAmount) || 0,

        render: (row) => (
          <div className="whitespace-nowrap">
            <p className="text-sm font-semibold text-foreground">
              {currency(row.minLoanAmount)}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              to {currency(row.maxLoanAmount)}
            </p>
          </div>
        ),
      },

      // ======================================
      // INTEREST RATE
      // ======================================

      {
        key: "interestRate",
        label: "Interest Rate",
        sortable: true,

        sortValue: (row) =>
          Number(row.interestRate) || 0,

        render: (row) => (
          <div>
            <p className="text-sm font-semibold text-foreground">
              {row.interestRate != null
                ? `${row.interestRate}%`
                : "—"}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              {row.interestType || "—"}
            </p>
          </div>
        ),
      },

      // ======================================
      // LOAN TENURE
      // ======================================

      {
        key: "minTenure",
        label: "Tenure",
        sortable: true,

        sortValue: (row) =>
          Number(row.minTenure) || 0,

        render: (row) => (
          <div className="whitespace-nowrap">
            <p className="text-sm font-medium text-foreground">
              {row.minTenure ?? "—"} -{" "}
              {row.maxTenure ?? "—"}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              {row.tenureUnit || "MONTH"}
            </p>
          </div>
        ),
      },

      // ======================================
      // PRODUCT STATUS
      // ======================================

      {
        key: "isActive",
        label: "Status",
        sortable: true,

        sortValue: (row) =>
          row.isActive ? 1 : 0,

        render: (row) => (
          <span
            className={`
              inline-flex items-center gap-1.5
              whitespace-nowrap rounded-full
              px-2.5 py-1.5
              text-xs font-semibold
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
                ${
                  row.isActive
                    ? "bg-primary"
                    : "bg-destructive"
                }
              `}
            />

            {row.isActive ? "Active" : "Inactive"}
          </span>
        ),
      },

      // ======================================
      // ROW ACTIONS
      // ======================================

      {
        key: "actions",
        label: "Actions",
        sortable: false,

        render: (row) => (
          <RowActions
            actions={[
              {
                key: "view",
                label: "View Details",
                icon: Eye,

                onClick: () =>
                  router.push(
                    `/dashboard/loan-products/${row._id}`
                  ),
              },
              {
                key: "edit",
                label: "Edit Product",
                icon: Pencil,

                onClick: () => onEdit?.(row),
              },
              {
                key: "status",
                label: row.isActive
                  ? "Deactivate"
                  : "Activate",

                icon: Power,

                destructive: row.isActive,

                onClick: () =>
                  onStatusChange?.(row),
              },
            ]}
          />
        ),
      },
    ],
    [router, onEdit, onStatusChange]
  );

  // ==========================================
  // REUSABLE TABLE SHELL
  // ==========================================

  return (
    <TableShell
      title="All Loan Products"
      description="View and manage all configured loan schemes."
      rows={rows}
      columns={columns}
      filters={filters}
      loading={loading}
      error={error}
      onRefresh={onRefresh}
      initialPageSize={8}
      itemLabel="products"
      rowKey="_id"
      searchKeys={[
        "productName",
        "productCode",
        "loanType",
      ]}
      searchPlaceholder="Search product name or code..."
    />
  );
}