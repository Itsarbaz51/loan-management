
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Edit,
  RefreshCw,
  User,
  FileText,
  IndianRupee,
  CalendarDays,
  BriefcaseBusiness,
  CarFront,
  Users,
  AlertCircle,
} from "lucide-react";

import { api } from "@/lib/api";

const statusStyles = {
  DRAFT: "bg-gray-100 text-gray-700",
  SUBMITTED: "bg-blue-100 text-blue-700",
  UNDER_REVIEW: "bg-yellow-100 text-yellow-700",
  APPROVED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-600",
  DISBURSED: "bg-purple-100 text-purple-700",
};

const formatLabel = (value) => {
  if (!value) return "N/A";

  return String(value)
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const formatCurrency = (value) => {
  if (value === undefined || value === null || value === "") {
    return "N/A";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value));
};

const formatDate = (value) => {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "N/A";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getCustomerName = (customer) => {
  if (!customer) return "N/A";

  const name = [
    customer.firstName,
    customer.middleName,
    customer.lastName,
  ]
    .filter(Boolean)
    .join(" ");

  return name || customer.name || "N/A";
};

function DetailItem({ label, value }) {
  return (
    <div className="space-y-1">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-sm font-medium text-gray-900 break-words">
        {value ?? "N/A"}
      </p>
    </div>
  );
}

function SectionCard({ title, icon: Icon, children }) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-4">
        <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
          <Icon size={19} />
        </div>

        <h2 className="font-semibold text-gray-900">{title}</h2>
      </div>

      <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 lg:grid-cols-3">
        {children}
      </div>
    </section>
  );
}

export default function LoanApplicationDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const applicationId = params?.id;

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchApplication = useCallback(async () => {
    if (!applicationId) return;

    try {
      setLoading(true);
      setError("");

      const response = await api(
        `/loan-application/${applicationId}`
      );

      const applicationData = response?.data ?? response;

      setApplication(applicationData);
    } catch (err) {
      setError(
        err?.message || "Unable to load loan application details."
      );
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    fetchApplication();
  }, [fetchApplication]);

  if (loading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <div className="flex items-center gap-3 text-gray-600">
          <RefreshCw className="animate-spin" size={20} />
          <span>Loading application details...</span>
        </div>
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="space-y-5">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft size={18} />
          Back
        </button>

        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
          <AlertCircle
            className="mx-auto mb-3 text-red-500"
            size={32}
          />

          <h2 className="font-semibold text-red-800">
            Application Not Found
          </h2>

          <p className="mt-2 text-sm text-red-600">
            {error || "Application details could not be found."}
          </p>

          <button
            onClick={fetchApplication}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const customer = application.customer || {};
  const loanProduct = application.loanProduct || {};

  const financialDetails = application.financialDetails || {};
  const vehicleDetails = application.vehicleDetails || {};
  const groupDetails = application.groupDetails || {};

  const status = application.status || "DRAFT";

  const canEdit = status === "DRAFT";

  return (
    <div className="space-y-6 pb-8">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
        <Link
          href="/dashboard"
          className="hover:text-blue-600"
        >
          Dashboard
        </Link>

        <span>/</span>

        <Link
          href="/dashboard/loan-applications"
          className="hover:text-blue-600"
        >
          Loan Applications
        </Link>

        <span>/</span>

        <span className="font-medium text-gray-900">
          Application Details
        </span>
      </div>

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <button
            onClick={() =>
              router.push("/dashboard/loan-applications")
            }
            className="mt-1 rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50"
          >
            <ArrowLeft size={19} />
          </button>

          <div>
            <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
              Application Details
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Application ID:{" "}
              <span className="font-medium text-gray-800">
                {application.applicationNumber ||
                  application.applicationId ||
                  application._id}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={fetchApplication}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          {canEdit && (
            <Link
              href={`/dashboard/loan-applications/${application._id}/edit`}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Edit size={16} />
              Edit Application
            </Link>
          )}
        </div>
      </div>

      {/* Application Summary */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-gray-500">Loan Application</p>

            <h2 className="mt-1 text-lg font-bold text-gray-900">
              {loanProduct.name ||
                loanProduct.productName ||
                formatLabel(application.loanType)}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Created on {formatDate(application.createdAt)}
            </p>
          </div>

          <div>
            <span
              className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
                statusStyles[status] ||
                "bg-gray-100 text-gray-700"
              }`}
            >
              {formatLabel(status)}
            </span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 border-t border-gray-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <DetailItem
            label="Requested Amount"
            value={formatCurrency(application.requestedAmount)}
          />

          <DetailItem
            label="Loan Type"
            value={formatLabel(
              application.loanType || loanProduct.loanType
            )}
          />

          <DetailItem
            label="Tenure"
            value={
              application.tenure
                ? `${application.tenure} ${formatLabel(
                    application.tenureUnit
                  )}`
                : "N/A"
            }
          />

          <DetailItem
            label="Repayment Frequency"
            value={formatLabel(application.repaymentFrequency)}
          />
        </div>
      </div>

      {/* Customer Details */}
      <SectionCard title="Customer Information" icon={User}>
        <DetailItem
          label="Customer Name"
          value={getCustomerName(customer)}
        />

        <DetailItem
          label="Customer ID"
          value={customer.customerId || customer._id}
        />

        <DetailItem
          label="Email"
          value={customer.email}
        />

        <DetailItem
          label="Mobile Number"
          value={customer.mobile || customer.phone}
        />

        <DetailItem
          label="Gender"
          value={formatLabel(customer.gender)}
        />

        <DetailItem
          label="Date of Birth"
          value={formatDate(customer.dateOfBirth)}
        />
      </SectionCard>

      {/* Loan Details */}
      <SectionCard title="Loan Information" icon={IndianRupee}>
        <DetailItem
          label="Loan Product"
          value={loanProduct.name || loanProduct.productName}
        />

        <DetailItem
          label="Requested Amount"
          value={formatCurrency(application.requestedAmount)}
        />

        <DetailItem
          label="Loan Purpose"
          value={application.purpose}
        />

        <DetailItem
          label="Tenure"
          value={
            application.tenure
              ? `${application.tenure} ${formatLabel(
                  application.tenureUnit
                )}`
              : "N/A"
          }
        />

        <DetailItem
          label="Repayment Frequency"
          value={formatLabel(application.repaymentFrequency)}
        />

        <DetailItem
          label="Application Status"
          value={formatLabel(status)}
        />
      </SectionCard>

      {/* Personal Loan Details */}
      {application.loanType === "PERSONAL" && (
        <SectionCard
          title="Financial Information"
          icon={BriefcaseBusiness}
        >
          <DetailItem
            label="Monthly Income"
            value={formatCurrency(financialDetails.monthlyIncome)}
          />

          <DetailItem
            label="Existing EMI"
            value={formatCurrency(financialDetails.existingEmi)}
          />

          <DetailItem
            label="Employment Duration"
            value={
              financialDetails.employmentMonths != null
                ? `${financialDetails.employmentMonths} Months`
                : "N/A"
            }
          />
        </SectionCard>
      )}

      {/* Vehicle Loan Details */}
      {application.loanType === "VEHICLE" && (
        <SectionCard title="Vehicle Information" icon={CarFront}>
          <DetailItem
            label="Vehicle Category"
            value={formatLabel(vehicleDetails.vehicleCategory)}
          />

          <DetailItem
            label="Vehicle Condition"
            value={formatLabel(vehicleDetails.vehicleCondition)}
          />

          <DetailItem
            label="Make"
            value={vehicleDetails.make}
          />

          <DetailItem
            label="Model"
            value={vehicleDetails.model}
          />

          <DetailItem
            label="Variant"
            value={vehicleDetails.variant}
          />

          <DetailItem
            label="Manufacturing Year"
            value={vehicleDetails.manufacturingYear}
          />

          <DetailItem
            label="Registration Number"
            value={vehicleDetails.registrationNumber}
          />

          <DetailItem
            label="Chassis Number"
            value={vehicleDetails.chassisNumber}
          />

          <DetailItem
            label="Engine Number"
            value={vehicleDetails.engineNumber}
          />

          <DetailItem
            label="Invoice Value"
            value={formatCurrency(vehicleDetails.invoiceValue)}
          />

          <DetailItem
            label="Down Payment"
            value={formatCurrency(vehicleDetails.downPayment)}
          />

          <DetailItem
            label="Dealer Name"
            value={vehicleDetails.dealerName}
          />
        </SectionCard>
      )}

      {/* Group Loan Details */}
      {application.loanType === "GROUP" && (
        <SectionCard title="Group Information" icon={Users}>
          <DetailItem
            label="Group Name"
            value={groupDetails.groupName}
          />

          <DetailItem
            label="Group Code"
            value={groupDetails.groupCode}
          />

          <DetailItem
            label="Group Purpose"
            value={groupDetails.groupPurpose}
          />

          <DetailItem
            label="Liability Type"
            value={formatLabel(groupDetails.liabilityType)}
          />

          <DetailItem
            label="Total Group Loan Amount"
            value={formatCurrency(groupDetails.totalGroupLoanAmount)}
          />

          <DetailItem
            label="Total Members"
            value={groupDetails.members?.length ?? 0}
          />
        </SectionCard>
      )}

      {/* Application Timeline */}
      <SectionCard title="Application Timeline" icon={CalendarDays}>
        <DetailItem
          label="Created At"
          value={formatDate(application.createdAt)}
        />

        <DetailItem
          label="Last Updated"
          value={formatDate(application.updatedAt)}
        />

        <DetailItem
          label="Submitted At"
          value={formatDate(application.submittedAt)}
        />

        <DetailItem
          label="Reviewed At"
          value={formatDate(application.reviewedAt)}
        />

        <DetailItem
          label="Approved At"
          value={formatDate(application.approvedAt)}
        />

        <DetailItem
          label="Rejected At"
          value={formatDate(application.rejectedAt)}
        />
      </SectionCard>

      {/* Remarks */}
      {(application.remarks || application.rejectionReason) && (
        <SectionCard title="Remarks & Notes" icon={FileText}>
          {application.remarks && (
            <DetailItem
              label="Remarks"
              value={application.remarks}
            />
          )}

          {application.rejectionReason && (
            <DetailItem
              label="Rejection Reason"
              value={application.rejectionReason}
            />
          )}
        </SectionCard>
      )}
    </div>
  );
}
