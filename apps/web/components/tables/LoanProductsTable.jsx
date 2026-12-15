"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Eye,
  Pencil,
  Power,
  Package,
  CarFront,
  Users,
  IndianRupee,
} from "lucide-react";

import TableShell from "./core/TableShell";
import RowActions from "./core/RowActions";

const currency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const loanTypeLabels = {
  PERSONAL: "Personal Loan",
  VEHICLE: "Vehicle Loan",
  GROUP: "Group Loan (JLG)",
};

const loanTypeStyles = {
  PERSONAL: "bg-primary/10 text-primary",
  VEHICLE: "bg-accent text-accent-foreground",
  GROUP: "bg-secondary text-secondary-foreground",
};

export default function LoanProductsTable({
  rows = [],
  loading = false,
  error = "",
  onRefresh,
  onEdit,
  onStatusChange,
}) {
  const router = useRouter();

  const filters = useMemo(
    () => [
      {
        key: "loanType",
        placeholder: "All Loan Types",
        options: [
          { label: "Personal Loan", value: "PERSONAL" },
          { label: "Vehicle Loan", value: "VEHICLE" },
          { label: "Group Loan (JLG)", value: "GROUP" },
        ],
      },
      {
        key: "isActive",
        placeholder: "All Statuses",
        options: [
          { label: "Active", value: "active" },
          { label: "Inactive", value: "inactive" },
        ],
        match: (row, value) =>
          value === "active" ? row.isActive === true : row.isActive === false,
      },
    ],
    [],
  );

  const columns = useMemo(
    () => [
      {
        key: "productName",
        label: "Product",
        sortable: true,
        render: (row) => (
          <div>
            <p className="font-semibold text-foreground">{row.productName}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {row.productCode}
            </p>
          </div>
        ),
      },
      {
        key: "loanType",
        label: "Loan Type",
        sortable: true,
        render: (row) => (
          <div>
            <span
              className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
                loanTypeStyles[row.loanType] || "bg-muted text-muted-foreground"
              }`}
            >
              {loanTypeLabels[row.loanType] || row.loanType}
            </span>

            {row.loanType === "GROUP" && (
              <p className="mt-1 text-xs text-muted-foreground">
                Joint Liability
              </p>
            )}
          </div>
        ),
      },
      {
        key: "minLoanAmount",
        label: "Loan Amount",
        sortValue: (row) => row.minLoanAmount || 0,
        render: (row) => (
          <div>
            <p className="text-sm font-semibold text-foreground">
              {currency(row.minLoanAmount)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              to {currency(row.maxLoanAmount)}
            </p>
          </div>
        ),
      },
      {
        key: "interestRate",
        label: "Interest",
        sortValue: (row) => row.interestRate || 0,
        render: (row) => (
          <div>
            <p className="text-sm font-semibold text-foreground">
              {row.interestRate}%
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {row.interestType}
            </p>
          </div>
        ),
      },
      {
        key: "minTenure",
        label: "Tenure",
        sortValue: (row) => row.minTenure || 0,
        render: (row) => (
          <div>
            <p className="text-sm font-medium text-foreground">
              {row.minTenure} - {row.maxTenure}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {row.tenureUnit || "MONTH"}
            </p>
          </div>
        ),
      },
      {
        key: "isActive",
        label: "Status",
        sortable: true,
        sortValue: (row) => (row.isActive ? 1 : 0),
        render: (row) => (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold ${
              row.isActive
                ? "bg-primary/10 text-primary"
                : "bg-destructive/10 text-destructive"
            }`}
          >
            <span
              className={`size-1.5 rounded-full ${
                row.isActive ? "bg-primary" : "bg-destructive"
              }`}
            />
            {row.isActive ? "Active" : "Inactive"}
          </span>
        ),
      },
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
                  router.push(`/dashboard/loan-products/${row._id}`),
              },
              {
                key: "edit",
                label: "Edit Product",
                icon: Pencil,
                onClick: () => onEdit(row),
              },
              {
                key: "status",
                label: row.isActive ? "Deactivate" : "Activate",
                icon: Power,
                destructive: row.isActive,
                onClick: () => onStatusChange(row),
              },
            ]}
          />
        ),
      },
    ],
    [router, onEdit, onStatusChange],
  );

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
      searchKeys={["productName", "productCode", "loanType"]}
      searchPlaceholder="Search product name or code..."
    />
  );
}
