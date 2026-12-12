"use client";

import { useEffect, useState } from "react";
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
  value
    ? value
        .toString()
        .toLowerCase()
        .replaceAll("_", " ")
        .replace(/\b\w/g, (char) => char.toUpperCase())
    : "N/A";

const Detail = ({ label, value }) => (
  <div className="rounded-xl border border-border bg-background p-4">
    <p className="text-xs font-medium text-muted-foreground">{label}</p>
    <p className="mt-2 text-sm font-semibold text-foreground">
      {value ?? "N/A"}
    </p>
  </div>
);

export default function LoanProductDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id;

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api(`/loan-products/${id}`);
      const data = response?.data ?? response;

      const productData = data?.loanProduct ?? data?.product ?? data;

      if (!productData || !productData._id) {
        throw new Error("Loan product details not found.");
      }

      setProduct(productData);
    } catch (err) {
      setError(err.message || "Unable to load loan product.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchProduct();
  }, [id]);

  const handleStatusToggle = async () => {
    if (!product || updatingStatus) return;

    const nextStatus = !product.isActive;

    try {
      setUpdatingStatus(true);
      setError("");

      await api(`/loan-products/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: nextStatus }),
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

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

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
              <Button variant="outline" onClick={() => router.back()}>
                Go Back
              </Button>
              <Button onClick={fetchProduct}>
                <RefreshCw size={16} className="mr-2" />
                Retry
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!product) return null;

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
            View loan product information and configurations.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft size={16} className="mr-2" />
            Back
          </Button>

          <Button
            onClick={() => router.push(`/dashboard/loan-products/${id}/edit`)}
          >
            <Pencil size={16} className="mr-2" />
            Edit Product
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Product Overview */}
      <Card>
        <CardHeader>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Package size={20} className="text-primary" />
                Product Overview
              </CardTitle>
              <CardDescription className="mt-1">
                Basic information about this loan product.
              </CardDescription>
            </div>

            <span
              className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                product.isActive
                  ? "bg-emerald-500/10 text-emerald-600"
                  : "bg-destructive/10 text-destructive"
              }`}
            >
              {product.isActive ? (
                <CheckCircle2 size={14} />
              ) : (
                <XCircle size={14} />
              )}
              {product.isActive ? "Active" : "Inactive"}
            </span>
          </div>
        </CardHeader>

        <CardContent className="grid grid-cols-1 gap-4 pt-0 sm:grid-cols-2 lg:grid-cols-3">
          <Detail label="Product Name" value={product.productName} />
          <Detail label="Product Code" value={product.productCode} />
          <Detail label="Loan Type" value={formatLabel(product.loanType)} />
          <Detail
            label="Description"
            value={product.description || "No description available"}
          />
          <Detail
            label="Created At"
            value={
              product.createdAt
                ? new Date(product.createdAt).toLocaleDateString("en-IN")
                : "N/A"
            }
          />
          <Detail
            label="Last Updated"
            value={
              product.updatedAt
                ? new Date(product.updatedAt).toLocaleDateString("en-IN")
                : "N/A"
            }
          />
        </CardContent>
      </Card>

      {/* Loan Amount & Interest */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IndianRupee size={20} className="text-primary" />
            Loan Amount & Interest
          </CardTitle>
          <CardDescription>
            Eligible loan amount and interest calculation.
          </CardDescription>
        </CardHeader>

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
            value={`${product.interestRate ?? 0}%`}
          />
          <Detail
            label="Interest Type"
            value={formatLabel(product.interestType)}
          />
        </CardContent>
      </Card>

      {/* Tenure & Repayment */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarDays size={20} className="text-primary" />
            Tenure & Repayment
          </CardTitle>
          <CardDescription>
            Loan duration and repayment schedule.
          </CardDescription>
        </CardHeader>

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
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings2 size={20} className="text-primary" />
            Fees & Penalties
          </CardTitle>
          <CardDescription>
            Processing charges and late payment penalties.
          </CardDescription>
        </CardHeader>

        <CardContent className="grid grid-cols-1 gap-4 pt-0 sm:grid-cols-2">
          <Detail
            label="Processing Fee Type"
            value={formatLabel(product.processingFee?.type)}
          />
          <Detail
            label="Processing Fee Value"
            value={
              product.processingFee?.type === "FIXED"
                ? formatCurrency(product.processingFee?.value)
                : `${product.processingFee?.value ?? 0}%`
            }
          />
          <Detail
            label="Late Penalty Type"
            value={formatLabel(product.latePaymentPenalty?.type)}
          />
          <Detail
            label="Late Penalty Value"
            value={
              product.latePaymentPenalty?.type === "FIXED"
                ? formatCurrency(product.latePaymentPenalty?.value)
                : `${product.latePaymentPenalty?.value ?? 0}%`
            }
          />
        </CardContent>
      </Card>

      {/* Vehicle Configuration */}
      {product.loanType === "VEHICLE" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CarFront size={20} className="text-primary" />
              Vehicle Loan Configuration
            </CardTitle>
            <CardDescription>
              Supported vehicle categories and down payment.
            </CardDescription>
          </CardHeader>

          <CardContent className="grid grid-cols-1 gap-4 pt-0 sm:grid-cols-2">
            <Detail
              label="Vehicle Categories"
              value={
                product.vehicleConfig?.vehicleCategories
                  ?.map(formatLabel)
                  .join(", ") || "N/A"
              }
            />
            <Detail
              label="Minimum Down Payment"
              value={`${product.vehicleConfig?.minDownPaymentPercentage ?? 0}%`}
            />
          </CardContent>
        </Card>
      )}

      {/* Group Configuration */}
      {product.loanType === "GROUP" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users size={20} className="text-primary" />
              Group Loan – Joint Liability Group
            </CardTitle>
            <CardDescription>
              Group membership and joint liability configuration.
            </CardDescription>
          </CardHeader>

          <CardContent className="grid grid-cols-1 gap-4 pt-0 sm:grid-cols-2 lg:grid-cols-3">
            <Detail
              label="Minimum Group Members"
              value={product.groupConfig?.minGroupMembers}
            />
            <Detail
              label="Maximum Group Members"
              value={product.groupConfig?.maxGroupMembers}
            />
            <Detail
              label="Maximum Loan Per Member"
              value={formatCurrency(product.groupConfig?.maxLoanPerMember)}
            />
            <Detail
              label="Maximum Group Loan Amount"
              value={formatCurrency(product.groupConfig?.maxGroupLoanAmount)}
            />
            <Detail
              label="Liability Type"
              value={formatLabel(product.groupConfig?.liabilityType)}
            />
            <Detail
              label="Member Guarantee"
              value={
                product.groupConfig?.memberGuaranteeRequired
                  ? "Required"
                  : "Not Required"
              }
            />
          </CardContent>
        </Card>
      )}

      {/* Status Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText size={20} className="text-primary" />
            Product Status
          </CardTitle>
          <CardDescription>
            Manage whether this loan product is available for use.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col justify-between gap-4 pt-0 sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold text-foreground">
              {product.isActive ? "Product is Active" : "Product is Inactive"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {product.isActive
                ? "This product is currently available."
                : "This product is currently disabled."}
            </p>
          </div>

          <Button
            variant={product.isActive ? "destructive" : "primary"}
            onClick={handleStatusToggle}
            loading={updatingStatus}
            disabled={updatingStatus}
          >
            {product.isActive ? "Deactivate Product" : "Activate Product"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
