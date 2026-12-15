"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  Eye,
  Pencil,
  FileText,
  IndianRupee,
  CalendarDays,
  User,
} from "lucide-react";

// Table Core Components
import TableShell from "./core/TableShell";
import RowActions from "./core/RowActions";

// Helpers
const getCustomerName = (application) => {
  const customer = application.customer;

  if (!customer) return "Unknown Customer";

  return (
    [customer.firstName, customer.lastName].filter(Boolean).join(" ") ||
    customer.name ||
    "Unknown Customer"
  );
};

const getCustomerPhone = (application) =>
  application.customer?.phone || application.customer?.mobile || "—";

const getApplicationId = (application) =>
  application.applicationId ||
  application.applicationNumber ||
  application._id ||
  "—";

const getLoanType = (application) => application.loanType || "—";

const getStatus = (application) => application.status || "UNKNOWN";

const getAmount = (application) => Number(application.requestedAmount || 0);

const getCreatedDate = (application) =>
  application.createdAt ? new Date(application.createdAt).getTime() : 0;

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const statusStyles = {
  DRAFT: "bg-muted text-muted-foreground",
  SUBMITTED: "bg-blue-500/10 text-blue-600",
  UNDER_REVIEW: "bg-yellow-500/10 text-yellow-700",
  APPROVED: "bg-primary/10 text-primary",
  REJECTED: "bg-destructive/10 text-destructive",
  CANCELLED: "bg-muted text-muted-foreground",
  DISBURSED: "bg-purple-500/10 text-purple-600",
};

const statusLabels = {
  DRAFT: "Draft",
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under Review",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  CANCELLED: "Cancelled",
  DISBURSED: "Disbursed",
  UNKNOWN: "Unknown",
};

export default function LoanApplicationsTable({
  rows = [],
  loading = false,
  error = null,
  onRefresh,
}) {
  // ==========================================
  // FILTER CONFIGURATION
  // ==========================================

  const filters = useMemo(
    () => [
      {
        key: "status",
        placeholder: "All Statuses",
        showIcon: true,
        options: [
          {
            label: "Draft",
            value: "DRAFT",
          },
          {
            label: "Submitted",
            value: "SUBMITTED",
          },
          {
            label: "Under Review",
            value: "UNDER_REVIEW",
          },
          {
            label: "Approved",
            value: "APPROVED",
          },
          {
            label: "Rejected",
            value: "REJECTED",
          },
          {
            label: "Cancelled",
            value: "CANCELLED",
          },
          {
            label: "Disbursed",
            value: "DISBURSED",
          },
        ],
        match: (application, value) => getStatus(application) === value,
      },
      {
        key: "loanType",
        placeholder: "All Loan Types",
        showIcon: false,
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
            label: "Group Loan",
            value: "GROUP",
          },
        ],
        match: (application, value) => getLoanType(application) === value,
      },
    ],
    [],
  );

  // ==========================================
  // TABLE COLUMNS
  // ==========================================

  const columns = useMemo(
    () => [
      // Application ID
      {
        key: "applicationId",
        header: "Application ID",
        sortable: true,
        sortValue: getApplicationId,

        render: (application) => (
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-primary/10 p-2 text-primary">
              <FileText size={17} />
            </div>

            <span className="whitespace-nowrap text-sm font-semibold text-primary">
              {getApplicationId(application)}
            </span>
          </div>
        ),
      },

      // Customer
      {
        key: "customer",
        header: "Customer",
        sortable: true,
        sortValue: getCustomerName,

        render: (application) => (
          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
              <User size={17} />
            </div>

            <div className="min-w-0">
              <p className="whitespace-nowrap text-sm font-semibold text-foreground">
                {getCustomerName(application)}
              </p>

              <p className="mt-1 whitespace-nowrap text-xs text-muted-foreground">
                {getCustomerPhone(application)}
              </p>
            </div>
          </div>
        ),
      },

      // Loan Type
      {
        key: "loanType",
        header: "Loan Type",
        sortable: true,
        sortValue: getLoanType,

        render: (application) => (
          <span className="inline-flex whitespace-nowrap rounded-lg bg-secondary px-2.5 py-1.5 text-xs font-medium text-secondary-foreground">
            {getLoanType(application)}
          </span>
        ),
      },

      // Requested Amount
      {
        key: "requestedAmount",
        header: "Requested Amount",
        sortable: true,
        sortValue: getAmount,

        render: (application) => (
          <div className="flex items-center gap-1 whitespace-nowrap text-sm font-semibold text-foreground">
            <IndianRupee size={14} />
            {getAmount(application).toLocaleString("en-IN")}
          </div>
        ),
      },

      // Tenure
      {
        key: "tenure",
        header: "Tenure",
        sortable: true,
        sortValue: (application) => Number(application.tenure || 0),

        render: (application) => (
          <span className="whitespace-nowrap text-sm text-muted-foreground">
            {application.tenure || "—"} {application.tenureUnit || ""}
          </span>
        ),
      },

      // Status
      {
        key: "status",
        header: "Status",
        sortable: true,
        sortValue: getStatus,

        render: (application) => {
          const status = getStatus(application);

          return (
            <span
              className={`
                inline-flex items-center gap-1.5
                whitespace-nowrap rounded-full
                px-3 py-1.5 text-xs font-medium
                ${statusStyles[status] || "bg-muted text-muted-foreground"}
              `}
            >
              <span className="size-1.5 rounded-full bg-current" />

              {statusLabels[status] || status.replaceAll("_", " ")}
            </span>
          );
        },
      },

      // Created Date
      {
        key: "createdAt",
        header: "Created Date",
        sortable: true,
        sortValue: getCreatedDate,

        render: (application) => (
          <div className="flex items-center gap-2 whitespace-nowrap text-xs text-muted-foreground">
            <CalendarDays size={14} />
            {formatDate(application.createdAt)}
          </div>
        ),
      },

      // Actions
      {
        key: "actions",
        header: "Actions",
        className: "text-right",

        render: (application) => (
          <RowActions
            row={application}
            actions={[
              {
                key: "view",
                label: "View Application",
                icon: Eye,
                onClick: (row) => {
                  window.location.href = `/dashboard/loan-applications/${row._id}`;
                },
              },
              {
                key: "edit",
                label: "Edit Application",
                icon: Pencil,
                hidden: (row) => row.status !== "DRAFT",
                onClick: (row) => {
                  window.location.href = `/dashboard/loan-applications/${row._id}/edit`;
                },
              },
            ]}
          />
        ),
      },
    ],
    [],
  );

  return (
    <TableShell
      title="All Loan Applications"
      description="View, search and manage registered loan applications"
      rows={rows}
      columns={columns}
      filters={filters}
      loading={loading}
      error={error}
      onRefresh={onRefresh}
      initialPageSize={10}
      itemLabel="applications"
      rowKey={(application) => application._id || application.applicationId}
      searchKeys={[
        getApplicationId,
        getCustomerName,
        getCustomerPhone,
        "loanType",
        "status",
      ]}
      searchPlaceholder="Search application ID, customer, phone..."
    />
  );
}
