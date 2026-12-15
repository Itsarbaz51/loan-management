"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import {
  ArrowLeft,
  Pencil,
  RefreshCw,
  Package,
  IndianRupee,
  CalendarDays,
  CarFront,
  Users,
  CheckCircle2,
  XCircle,
  Loader2,
  FileText,
  Settings2,
  UserRound,
  ShieldCheck,
  Wallet,
  BriefcaseBusiness,
  Building2,
} from "lucide-react";

import { api } from "@/lib/api";

import Button from "@/components/ui/Button";
import Card, {
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/Card";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const formatLabel = (value) =>
  value !== undefined && value !== null && value !== ""
    ? value
        .toString()
        .toLowerCase()
        .replaceAll("_", " ")
        .replace(/\b\w/g, (char) => char.toUpperCase())
    : "N/A";

const formatPercentage = (value) =>
  value !== undefined && value !== null && value !== "" ? `${value}%` : "N/A";

const formatBoolean = (value) =>
  value === true ? "Required" : value === false ? "Not Required" : "N/A";

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "N/A";

const Detail = ({ label, value }) => (
  <div className="rounded-xl border border-border bg-background p-4">
    <p className="text-xs font-medium text-muted-foreground">{label}</p>

    <p className="mt-2 break-words text-sm font-semibold text-foreground">
      {value ?? "N/A"}
    </p>
  </div>
);

const SectionHeader = ({ icon: Icon, title, description }) => (
  <CardHeader>
    <CardTitle className="flex items-center gap-2">
      <Icon size={20} className="text-primary" />
      {title}
    </CardTitle>

    <CardDescription className="mt-1">{description}</CardDescription>
  </CardHeader>
);

const extractProduct = (response) => {
  const data = response?.data ?? response;

  return (
    data?.data?.loanProduct ??
    data?.data?.product ??
    data?.data ??
    data?.loanProduct ??
    data?.product ??
    data
  );
};

export default function LoanProductDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const id = params?.id;

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Fetch Product Details
  const fetchProduct = useCallback(async () => {
    if (!id) return;

    try {
      setLoading(true);
      setError("");

      const response = await api(`/loan-products/${id}`);

      const productData = extractProduct(response);

      if (!productData?._id) {
        throw new Error("Loan product details not found.");
      }

      setProduct(productData);
    } catch (err) {
      setError(err.message || "Unable to load loan product.");
      setProduct(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  // Activate / Deactivate Product
  const handleStatusToggle = async () => {
    if (!product || updatingStatus) return;

    const nextStatus = !product.isActive;

    try {
      setUpdatingStatus(true);
      setError("");

      await api(`/loan-products/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          isActive: nextStatus,
        }),
      });

      setProduct((previous) => ({
        ...previous,
        isActive: nextStatus,
      }));
    } catch (err) {
      setError(err.message || "Unable to update product status.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Loading
  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="size-8 animate-spin text-primary" />

          <p className="text-sm text-muted-foreground">
            Loading loan product details...
          </p>
        </div>
      </div>
    );
  }

  // Error
  if (error && !product) {
    return (
      <div className="mx-auto max-w-3xl py-10">
        <Card>
          <CardContent className="py-10 text-center">
            <XCircle className="mx-auto size-12 text-destructive" />

            <h2 className="mt-4 text-lg font-semibold text-foreground">
              Unable to load loan product
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">{error}</p>

            <div className="mt-6 flex justify-center gap-3">
              <Button
                variant="outline"
                onClick={() => router.push("/dashboard/loan-products")}
              >
                <ArrowLeft size={16} />
                Back to Products
              </Button>

              <Button onClick={fetchProduct}>
                <RefreshCw size={16} />
                Retry
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!product) return null;

  const personal = product.personalConfig || {};
  const vehicle = product.vehicleConfig || {};
  const group = product.groupConfig || {};

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
            <Link
              href="/dashboard/loan-products"
              className="hover:text-primary"
            >
              Loan Products
            </Link>

            <span>/</span>

            <span className="text-foreground">Details</span>
          </div>

          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
            {product.productName}
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Complete loan product information and eligibility configurations.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => router.push("/dashboard/loan-products")}
          >
            <ArrowLeft size={16} />
            Back
          </Button>

          <Button onClick={() => router.push("/dashboard/loan-products")}>
            <Pencil size={16} />
            Edit Product
          </Button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Product Overview */}
      <Card>
        <SectionHeader
          icon={Package}
          title="Product Overview"
          description="Basic information about this loan product."
        />

        <CardContent className="grid grid-cols-1 gap-4 pt-0 sm:grid-cols-2 lg:grid-cols-3">
          <Detail label="Product Name" value={product.productName} />

          <Detail label="Product Code" value={product.productCode} />

          <Detail label="Loan Type" value={formatLabel(product.loanType)} />

          <Detail
            label="Description"
            value={product.description || "No description available"}
          />

          <Detail label="Created At" value={formatDate(product.createdAt)} />

          <Detail label="Last Updated" value={formatDate(product.updatedAt)} />

          <Detail
            label="Created By"
            value={
              product.createdBy?.name || product.createdBy?.employeeId || "N/A"
            }
          />

          <Detail
            label="Updated By"
            value={
              product.updatedBy?.name || product.updatedBy?.employeeId || "N/A"
            }
          />

          <Detail
            label="Product Status"
            value={product.isActive ? "Active" : "Inactive"}
          />
        </CardContent>
      </Card>

      {/* Loan Amount & Interest */}
      <Card>
        <SectionHeader
          icon={IndianRupee}
          title="Loan Amount & Interest"
          description="Loan limits and interest calculation configuration."
        />

        <CardContent className="grid grid-cols-1 gap-4 pt-0 sm:grid-cols-2 lg:grid-cols-3">
          <Detail
            label="Minimum Loan Amount"
            value={formatCurrency(product.minLoanAmount)}
          />

          <Detail
            label="Maximum Loan Amount"
            value={formatCurrency(product.maxLoanAmount)}
          />

          <Detail
            label="Interest Rate"
            value={formatPercentage(product.interestRate)}
          />

          <Detail
            label="Interest Type"
            value={formatLabel(product.interestType)}
          />
        </CardContent>
      </Card>

      {/* Tenure & Repayment */}
      <Card>
        <SectionHeader
          icon={CalendarDays}
          title="Tenure & Repayment"
          description="Loan duration, repayment frequency and grace period."
        />

        <CardContent className="grid grid-cols-1 gap-4 pt-0 sm:grid-cols-2 lg:grid-cols-3">
          <Detail label="Minimum Tenure" value={product.minTenure} />

          <Detail label="Maximum Tenure" value={product.maxTenure} />

          <Detail label="Tenure Unit" value={formatLabel(product.tenureUnit)} />

          <Detail
            label="Repayment Frequency"
            value={formatLabel(product.repaymentFrequency)}
          />

          <Detail
            label="Grace Period"
            value={`${product.gracePeriodDays ?? 0} Days`}
          />
        </CardContent>
      </Card>

      {/* Fees & Penalties */}
      <Card>
        <SectionHeader
          icon={Wallet}
          title="Fees & Penalties"
          description="Processing charges and late payment penalty configuration."
        />

        <CardContent className="grid grid-cols-1 gap-4 pt-0 sm:grid-cols-2 lg:grid-cols-3">
          <Detail
            label="Processing Fee Type"
            value={formatLabel(product.processingFee?.type)}
          />

          <Detail
            label="Processing Fee Value"
            value={
              product.processingFee?.type === "FIXED"
                ? formatCurrency(product.processingFee?.value)
                : formatPercentage(product.processingFee?.value)
            }
          />

          <Detail
            label="Late Payment Penalty Type"
            value={formatLabel(product.latePaymentPenalty?.type)}
          />

          <Detail
            label="Late Payment Penalty Value"
            value={
              product.latePaymentPenalty?.type === "FIXED"
                ? formatCurrency(product.latePaymentPenalty?.value)
                : formatPercentage(product.latePaymentPenalty?.value)
            }
          />
        </CardContent>
      </Card>

      {/* Personal Loan Configuration */}
      {product.loanType === "PERSONAL" && (
        <Card>
          <SectionHeader
            icon={UserRound}
            title="Personal Loan Eligibility Configuration"
            description="Age, income, employment and bank statement requirements."
          />

          <CardContent className="space-y-5 pt-0">
            {/* Age */}
            <div>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                <UserRound size={17} className="text-primary" />
                Age Eligibility
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Detail
                  label="Minimum Age"
                  value={
                    personal.minAge !== undefined
                      ? `${personal.minAge} Years`
                      : "N/A"
                  }
                />

                <Detail
                  label="Maximum Age"
                  value={
                    personal.maxAge !== undefined
                      ? `${personal.maxAge} Years`
                      : "N/A"
                  }
                />
              </div>
            </div>

            {/* Income */}
            <div>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                <IndianRupee size={17} className="text-primary" />
                Income & Repayment Eligibility
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Detail
                  label="Minimum Monthly Income"
                  value={
                    personal.minMonthlyIncome !== undefined
                      ? formatCurrency(personal.minMonthlyIncome)
                      : "N/A"
                  }
                />

                <Detail
                  label="Maximum Existing EMI Ratio"
                  value={formatPercentage(personal.maxExistingEmiRatio)}
                />
              </div>
            </div>

            {/* Employment */}
            <div>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                <BriefcaseBusiness size={17} className="text-primary" />
                Employment Eligibility
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Detail
                  label="Minimum Employment Duration"
                  value={
                    personal.minEmploymentMonths !== undefined
                      ? `${personal.minEmploymentMonths} Months`
                      : "N/A"
                  }
                />
              </div>
            </div>

            {/* Bank Statement */}
            <div>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                <Building2 size={17} className="text-primary" />
                Bank Statement Requirements
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Detail
                  label="Bank Statement Required"
                  value={formatBoolean(personal.bankStatementRequired)}
                />

                <Detail
                  label="Bank Statement Duration"
                  value={
                    personal.bankStatementMonths !== undefined
                      ? `${personal.bankStatementMonths} Months`
                      : "N/A"
                  }
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Vehicle Loan Configuration */}
      {product.loanType === "VEHICLE" && (
        <Card>
          <SectionHeader
            icon={CarFront}
            title="Vehicle Loan Configuration"
            description="Vehicle categories, condition, down payment and LTV limits."
          />

          <CardContent className="grid grid-cols-1 gap-4 pt-0 sm:grid-cols-2 lg:grid-cols-3">
            <Detail
              label="Vehicle Categories"
              value={
                Array.isArray(vehicle.vehicleCategories)
                  ? vehicle.vehicleCategories.map(formatLabel).join(", ") ||
                    "N/A"
                  : "N/A"
              }
            />

            <Detail
              label="Vehicle Condition"
              value={formatLabel(vehicle.vehicleCondition)}
            />

            <Detail
              label="Minimum Down Payment"
              value={formatPercentage(vehicle.minDownPaymentPercentage)}
            />

            <Detail
              label="Maximum Loan-to-Value (LTV)"
              value={formatPercentage(vehicle.maxLtvPercentage)}
            />

            <Detail
              label="Maximum Used Vehicle Age"
              value={
                vehicle.maxUsedVehicleAgeYears !== undefined
                  ? `${vehicle.maxUsedVehicleAgeYears} Years`
                  : "N/A"
              }
            />
          </CardContent>
        </Card>
      )}

      {/* Group Loan Configuration */}
      {product.loanType === "GROUP" && (
        <Card>
          <SectionHeader
            icon={Users}
            title="Group Loan Configuration (JLG)"
            description="Group membership, loan limits and joint liability requirements."
          />

          <CardContent className="space-y-5 pt-0">
            <div>
              <h3 className="mb-3 text-sm font-semibold text-foreground">
                Group Members
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Detail
                  label="Minimum Group Members"
                  value={group.minGroupMembers}
                />

                <Detail
                  label="Maximum Group Members"
                  value={group.maxGroupMembers}
                />
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-semibold text-foreground">
                Loan Limits
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Detail
                  label="Maximum Loan Per Member"
                  value={formatCurrency(group.maxLoanPerMember)}
                />

                <Detail
                  label="Maximum Group Loan Amount"
                  value={formatCurrency(group.maxGroupLoanAmount)}
                />
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-semibold text-foreground">
                Liability & Guarantee
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Detail
                  label="Liability Type"
                  value={formatLabel(group.liabilityType)}
                />

                <Detail
                  label="Member Guarantee"
                  value={formatBoolean(group.memberGuaranteeRequired)}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Status Management */}
      <Card>
        <SectionHeader
          icon={ShieldCheck}
          title="Product Status Management"
          description="Manage whether this loan product is available for new applications."
        />

        <CardContent className="flex flex-col justify-between gap-4 pt-0 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              {product.isActive ? (
                <CheckCircle2 size={19} className="text-primary" />
              ) : (
                <XCircle size={19} className="text-destructive" />
              )}

              <p className="font-semibold text-foreground">
                {product.isActive ? "Product is Active" : "Product is Inactive"}
              </p>
            </div>

            <p className="mt-1 text-sm text-muted-foreground">
              {product.isActive
                ? "This product is currently available for new loan applications."
                : "This product is currently disabled for new loan applications."}
            </p>
          </div>

          <Button
            variant={product.isActive ? "destructive" : "primary"}
            onClick={handleStatusToggle}
            loading={updatingStatus}
            disabled={updatingStatus}
          >
            <ShieldCheck size={16} />
            {product.isActive ? "Deactivate Product" : "Activate Product"}
          </Button>
        </CardContent>
      </Card>

      {/* Bottom Actions */}
      <div className="flex flex-wrap justify-between gap-3 border-t border-border pt-5">
        <Button
          variant="outline"
          onClick={() => router.push("/dashboard/loan-products")}
        >
          <ArrowLeft size={16} />
          Back to Loan Products
        </Button>

        <Button onClick={() => router.push("/dashboard/loan-products")}>
          <Pencil size={16} />
          Edit Product
        </Button>
      </div>
    </div>
  );
}
