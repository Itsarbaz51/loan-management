"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  useParams,
  useRouter,
} from "next/navigation";

import {
  ArrowLeft,
  Pencil,
  User,
  Phone,
  Mail,
  MapPin,
  BriefcaseBusiness,
  CalendarDays,
  IndianRupee,
  UserRound,
  Hash,
  RefreshCw,
  FolderOpen,
  FileText,
  ImageIcon,
  Eye,
  X,
  ExternalLink,
  CheckCircle2,
  Clock3,
  ShieldCheck,
  CreditCard,
  Landmark,
  FileCheck2,
  AlertCircle,
} from "lucide-react";

import { api } from "@/lib/api";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Spinner from "@/components/ui/Spinner";

// ============================================
// DOCUMENT CONFIGURATION
// ============================================

const DOCUMENT_TYPES = [
  {
    key: "photograph",
    label: "Customer Photograph",
    icon: UserRound,
  },
  {
    key: "panDocument",
    label: "PAN Card",
    icon: CreditCard,
  },
  {
    key: "aadhaarDocument",
    label: "Aadhaar Card",
    icon: ShieldCheck,
  },
  {
    key: "addressProof",
    label: "Address Proof",
    icon: MapPin,
  },
  {
    key: "salarySlips",
    label: "Salary Slip",
    icon: FileText,
  },
  {
    key: "incomeProof",
    label: "Income Proof",
    icon: IndianRupee,
  },
  {
    key: "bankStatement",
    label: "Bank Statement",
    icon: Landmark,
  },
  {
    key: "employmentProof",
    label: "Employment Proof",
    icon: BriefcaseBusiness,
  },
];

// ============================================
// HELPER FUNCTIONS
// ============================================

function formatDate(date) {
  if (!date) return "Not provided";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not provided";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatCurrency(amount) {
  if (amount === null || amount === undefined) {
    return "Not provided";
  }

  return `₹${Number(amount).toLocaleString("en-IN")}`;
}

function formatFileSize(bytes) {
  if (!bytes || bytes < 0) return "0 KB";

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isImage(file) {
  return file?.mimeType?.startsWith("image/");
}

function isPDF(file) {
  return file?.mimeType === "application/pdf";
}

function getSafeUrl(url) {
  try {
    const parsed = new URL(url);

    if (parsed.protocol !== "https:") {
      return null;
    }

    return parsed.href;
  } catch {
    return null;
  }
}

function maskAadhaar(value) {
  if (!value) return "Not provided";

  return `XXXX XXXX ${String(value).slice(-4)}`;
}

function maskPAN(value) {
  if (!value) return "Not provided";

  return `XXXXXX${String(value).slice(-4)}`;
}

// ============================================
// NORMALIZE DOCUMENTS
// ============================================

function getCustomerDocuments(documents = {}) {
  return DOCUMENT_TYPES.flatMap((type) => {
    const value = documents?.[type.key];

    const files = Array.isArray(value)
      ? value.filter((file) => file?.url)
      : value?.url
      ? [value]
      : [];

    // Document not uploaded
    if (!files.length) {
      return [
        {
          ...type,
          id: `${type.key}-missing`,
          file: null,
          uploaded: false,
        },
      ];
    }

    // Single and multiple documents
    return files.map((file, index) => ({
      ...type,

      id:
        file.fileId ||
        `${type.key}-${index}`,

      label:
        files.length > 1
          ? `${type.label} ${index + 1}`
          : type.label,

      file,

      uploaded: true,
    }));
  });
}

// ============================================
// CUSTOMER DETAILS PAGE
// ============================================

export default function CustomerDetailsPage() {
  const router = useRouter();
  const params = useParams();

  const customerId = params.id;

  // ==========================================
  // STATES
  // ==========================================

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedDocument, setSelectedDocument] =
    useState(null);

  // ==========================================
  // FETCH CUSTOMER
  // ==========================================

  const fetchCustomer = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api(
        `/customers/${customerId}`
      );

      setCustomer(response?.data ?? null);
    } catch (err) {
      setError(
        err.message ||
          "Unable to fetch customer details."
      );

      setCustomer(null);
    } finally {
      setLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    if (customerId) {
      fetchCustomer();
    }
  }, [customerId, fetchCustomer]);

  // ==========================================
  // DOCUMENT DATA
  // ==========================================

  const documents = getCustomerDocuments(
    customer?.documents
  );

  const uploadedDocuments = documents.filter(
    (document) => document.uploaded
  );

  const missingDocuments = documents.filter(
    (document) => !document.uploaded
  );

  const photograph =
    customer?.documents?.photograph;

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">

        <Spinner />

        <p className="text-sm text-muted-foreground">
          Loading customer details...
        </p>

      </div>
    );
  }

  // ==========================================
  // ERROR STATE
  // ==========================================

  if (error || !customer) {
    return (
      <div className="space-y-5">

        <Button
          variant="outline"
          onClick={() =>
            router.push("/dashboard/customers")
          }
          className="gap-2"
        >
          <ArrowLeft size={17} />
          Back to Customers
        </Button>

        <Card className="flex flex-col items-center justify-center gap-4 p-10 text-center">

          <div className="rounded-full bg-red-500/10 p-4 text-red-500">
            <User size={30} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Customer Not Found
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              {error ||
                "The requested customer could not be found."}
            </p>
          </div>

          <Button
            onClick={fetchCustomer}
            className="gap-2"
          >
            <RefreshCw size={16} />
            Try Again
          </Button>

        </Card>

      </div>
    );
  }

  // ==========================================
  // MAIN PAGE
  // ==========================================

  return (
    <div className="min-w-0 space-y-6 pb-8">

      {/* ====================================
          PAGE HEADER
      ==================================== */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>

          <div className="mb-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">

            <button
              onClick={() =>
                router.push("/dashboard/customers")
              }
              className="hover:text-primary"
            >
              Customers
            </button>

            <span>/</span>

            <span className="font-medium text-primary">
              Customer Details
            </span>

          </div>

          <h1 className="text-2xl font-bold text-foreground">
            Customer Details
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            View complete customer profile and account information.
          </p>

        </div>

        <div className="flex flex-wrap gap-2">

          <Button
            variant="outline"
            onClick={() =>
              router.push("/dashboard/customers")
            }
            className="gap-2"
          >
            <ArrowLeft size={17} />
            Back
          </Button>

          <Button
            onClick={() =>
              router.push(
                `/dashboard/customers/${customer._id}/edit`
              )
            }
            className="gap-2"
          >
            <Pencil size={17} />
            Edit Customer
          </Button>

        </div>

      </div>

      {/* ====================================
          CUSTOMER PROFILE HEADER
      ==================================== */}

      <Card className="overflow-hidden">

        <div className="h-2 bg-primary" />

        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">

          <div className="flex min-w-0 items-center gap-4">

            {/* Profile Photograph */}

            <button
              type="button"
              disabled={!getSafeUrl(photograph?.url)}
              onClick={() =>
                setSelectedDocument({
                  label: "Customer Photograph",
                  file: photograph,
                })
              }
              className="group relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-border bg-primary/10 sm:h-24 sm:w-24"
              aria-label="View customer photograph"
            >

              <div className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-primary">

                {customer.firstName?.[0]?.toUpperCase()}
                {customer.lastName?.[0]?.toUpperCase()}

              </div>

              {getSafeUrl(photograph?.url) && (
                <>
                  <img
                    src={getSafeUrl(photograph.url)}
                    alt="Customer photograph"
                    referrerPolicy="no-referrer"
                    className="relative h-full w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display =
                        "none";
                    }}
                  />

                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-white opacity-0 transition group-hover:opacity-100">
                    <Eye size={22} />
                  </div>
                </>
              )}

            </button>

            <div className="min-w-0">

              <h2 className="break-words text-xl font-bold text-foreground">
                {customer.firstName} {customer.lastName}
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Customer ID: {customer.customerId}
              </p>

              <div className="mt-2 flex flex-wrap gap-2">

                <StatusBadge
                  active={customer.isActive}
                />

                <VerificationBadge
                  status={customer.kycStatus}
                  prefix="KYC"
                />

              </div>

            </div>

          </div>

          <div className="grid grid-cols-2 gap-5 border-t border-border pt-4 sm:border-0 sm:pt-0 sm:text-right">

            <div>

              <p className="text-xs text-muted-foreground">
                Monthly Income
              </p>

              <p className="mt-1 text-lg font-bold text-foreground">
                {formatCurrency(customer.monthlyIncome)}
              </p>

            </div>

            <div>

              <p className="text-xs text-muted-foreground">
                Registered On
              </p>

              <p className="mt-1 text-sm font-semibold text-foreground">
                {formatDate(customer.createdAt)}
              </p>

            </div>

          </div>

        </div>

      </Card>

      {/* ====================================
          PERSONAL INFORMATION
      ==================================== */}

      <InfoSection
        title="Personal Information"
        description="Basic identity and personal details."
        icon={<User size={19} />}
      >

        <InfoItem
          icon={<UserRound size={18} />}
          label="First Name"
          value={customer.firstName}
        />

        <InfoItem
          icon={<UserRound size={18} />}
          label="Last Name"
          value={customer.lastName}
        />

        <InfoItem
          icon={<User size={18} />}
          label="Father's Name"
          value={customer.fatherName}
        />

        <InfoItem
          icon={<CalendarDays size={18} />}
          label="Date of Birth"
          value={formatDate(customer.dateOfBirth)}
        />

        <InfoItem
          icon={<User size={18} />}
          label="Gender"
          value={customer.gender}
        />

      </InfoSection>

      {/* ====================================
          CONTACT INFORMATION
      ==================================== */}

      <InfoSection
        title="Contact Information"
        description="Customer's contact details."
        icon={<Phone size={19} />}
      >

        <InfoItem
          icon={<Phone size={18} />}
          label="Primary Mobile"
          value={customer.phone}
        />

        <InfoItem
          icon={<Phone size={18} />}
          label="Alternate Mobile"
          value={customer.alternatePhone}
        />

        <InfoItem
          icon={<Mail size={18} />}
          label="Email Address"
          value={customer.email}
        />

      </InfoSection>

      {/* ====================================
          ADDRESS INFORMATION
      ==================================== */}

      <InfoSection
        title="Address Information"
        description="Residential and location details."
        icon={<MapPin size={19} />}
      >

        <div className="sm:col-span-2">

          <InfoItem
            icon={<MapPin size={18} />}
            label="Full Address"
            value={customer.address}
          />

        </div>

        <InfoItem
          icon={<MapPin size={18} />}
          label="City"
          value={customer.city}
        />

        <InfoItem
          icon={<MapPin size={18} />}
          label="State"
          value={customer.state}
        />

        <InfoItem
          icon={<Hash size={18} />}
          label="Pincode"
          value={customer.pincode}
        />

      </InfoSection>

      {/* ====================================
          FINANCIAL INFORMATION
      ==================================== */}

      <InfoSection
        title="Financial Information"
        description="Occupation and income details."
        icon={<BriefcaseBusiness size={19} />}
      >

        <InfoItem
          icon={<BriefcaseBusiness size={18} />}
          label="Occupation"
          value={customer.occupation}
        />

        <InfoItem
          icon={<IndianRupee size={18} />}
          label="Monthly Income"
          value={formatCurrency(customer.monthlyIncome)}
        />

      </InfoSection>

      {/* ====================================
          KYC INFORMATION
      ==================================== */}

      <InfoSection
        title="KYC Information"
        description="Customer identity and verification details."
        icon={<ShieldCheck size={19} />}
      >

        <InfoItem
          icon={<CreditCard size={18} />}
          label="PAN Number"
          value={maskPAN(customer.panNumber)}
        />

        <InfoItem
          icon={<CreditCard size={18} />}
          label="Aadhaar Reference"
          value={maskAadhaar(customer.aadhaarReference)}
        />

        <InfoItem
          icon={<ShieldCheck size={18} />}
          label="KYC Status"
          value={
            <VerificationBadge
              status={customer.kycStatus}
            />
          }
        />

      </InfoSection>

      {/* ====================================
          BANK INFORMATION
      ==================================== */}

      <InfoSection
        title="Bank Account Information"
        description="Customer banking and verification details."
        icon={<Landmark size={19} />}
      >

        <InfoItem
          icon={<UserRound size={18} />}
          label="Account Holder Name"
          value={customer.accountHolderName}
        />

        <InfoItem
          icon={<Landmark size={18} />}
          label="Bank Name"
          value={customer.bankName}
        />

        <InfoItem
          icon={<CreditCard size={18} />}
          label="Account Number"
          value={
            customer.accountNumberLast4
              ? `XXXX XXXX ${customer.accountNumberLast4}`
              : null
          }
        />

        <InfoItem
          icon={<Hash size={18} />}
          label="IFSC Code"
          value={customer.ifscCode}
        />

        <InfoItem
          icon={<ShieldCheck size={18} />}
          label="Bank Verification"
          value={
            <VerificationBadge
              status={customer.bankVerificationStatus}
            />
          }
        />

      </InfoSection>

      {/* ====================================
          LOAN PRODUCT INFORMATION
      ==================================== */}

      <InfoSection
        title="Loan Product Information"
        description="Associated loan product details."
        icon={<IndianRupee size={19} />}
      >

        <InfoItem
          icon={<FileCheck2 size={18} />}
          label="Product Name"
          value={customer.loanProductId?.productName}
        />

        <InfoItem
          icon={<Hash size={18} />}
          label="Product Code"
          value={customer.loanProductId?.productCode}
        />

        <InfoItem
          icon={<IndianRupee size={18} />}
          label="Loan Type"
          value={customer.loanProductId?.loanType}
        />

      </InfoSection>

      {/* ====================================
          CUSTOMER DOCUMENTS
      ==================================== */}

      <Card className="overflow-hidden">

        {/* Documents Header */}

        <div className="flex flex-col gap-4 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-center gap-3">

            <div className="shrink-0 rounded-xl bg-primary/10 p-3 text-primary">
              <FolderOpen size={22} />
            </div>

            <div>

              <h2 className="font-semibold text-foreground">
                Customer Documents
              </h2>

              <p className="text-sm text-muted-foreground">
                Identity, KYC and financial documents.
              </p>

            </div>

          </div>

          <span className="w-fit rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">

            {uploadedDocuments.length} Files Uploaded

          </span>

        </div>

        <div className="space-y-5 p-4 sm:p-5">

          {/* Document Statistics */}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

            <DocumentStat
              icon={<FolderOpen size={20} />}
              label="Document Types"
              value={DOCUMENT_TYPES.length}
              color="blue"
            />

            <DocumentStat
              icon={<CheckCircle2 size={20} />}
              label="Uploaded Files"
              value={uploadedDocuments.length}
              color="green"
            />

            <DocumentStat
              icon={<Clock3 size={20} />}
              label="Missing Types"
              value={missingDocuments.length}
              color="amber"
            />

          </div>

          {/* Documents Grid */}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">

            {documents.map((document) => (
              <DocumentCard
                key={document.id}
                document={document}
                onView={() =>
                  setSelectedDocument(document)
                }
              />
            ))}

          </div>

        </div>

      </Card>

      {/* ====================================
          RECORD INFORMATION
      ==================================== */}

      <InfoSection
        title="Record Information"
        description="Customer record creation and update details."
        icon={<Hash size={19} />}
      >

        <InfoItem
          icon={<CalendarDays size={18} />}
          label="Created At"
          value={formatDate(customer.createdAt)}
        />

        <InfoItem
          icon={<CalendarDays size={18} />}
          label="Last Updated"
          value={formatDate(customer.updatedAt)}
        />

        <InfoItem
          icon={<User size={18} />}
          label="Created By"
          value={customer.createdBy?.name}
        />

        <InfoItem
          icon={<User size={18} />}
          label="Last Updated By"
          value={customer.updatedBy?.name}
        />

      </InfoSection>

      {/* ====================================
          DOCUMENT PREVIEW MODAL
      ==================================== */}

      {selectedDocument && (
        <DocumentPreview
          document={selectedDocument}
          onClose={() =>
            setSelectedDocument(null)
          }
        />
      )}

    </div>
  );
}

// ============================================
// INFORMATION SECTION COMPONENT
// ============================================

function InfoSection({
  title,
  description,
  icon,
  children,
}) {
  return (
    <Card className="overflow-hidden">

      <div className="flex items-center gap-3 border-b border-border p-5">

        <div className="shrink-0 rounded-xl bg-primary/10 p-2.5 text-primary">
          {icon}
        </div>

        <div className="min-w-0">

          <h2 className="font-semibold text-foreground">
            {title}
          </h2>

          <p className="text-sm text-muted-foreground">
            {description}
          </p>

        </div>

      </div>

      <div className="grid grid-cols-1 gap-6 p-5 sm:grid-cols-2 lg:grid-cols-3">
        {children}
      </div>

    </Card>
  );
}

// ============================================
// INFORMATION ITEM COMPONENT
// ============================================

function InfoItem({ icon, label, value }) {
  return (
    <div className="flex min-w-0 items-start gap-3">

      <div className="mt-0.5 shrink-0 rounded-lg bg-muted p-2 text-muted-foreground">
        {icon}
      </div>

      <div className="min-w-0">

        <p className="text-xs font-medium text-muted-foreground">
          {label}
        </p>

        <div className="mt-1 break-words text-sm font-semibold text-foreground">
          {value === null ||
          value === undefined ||
          value === ""
            ? "Not provided"
            : value}
        </div>

      </div>

    </div>
  );
}

// ============================================
// CUSTOMER STATUS BADGE
// ============================================

function StatusBadge({ active }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
        active
          ? "bg-emerald-500/10 text-emerald-600"
          : "bg-muted text-muted-foreground"
      }`}
    >

      <span
        className={`h-1.5 w-1.5 rounded-full ${
          active
            ? "bg-emerald-500"
            : "bg-gray-400"
        }`}
      />

      {active
        ? "Active Customer"
        : "Inactive Customer"}

    </span>
  );
}

// ============================================
// VERIFICATION STATUS BADGE
// ============================================

function VerificationBadge({ status, prefix }) {
  const normalizedStatus =
    status?.toUpperCase() || "UNKNOWN";

  const styles = {
    VERIFIED:
      "bg-emerald-50 text-emerald-700",

    APPROVED:
      "bg-emerald-50 text-emerald-700",

    PENDING:
      "bg-amber-50 text-amber-700",

    REJECTED:
      "bg-red-50 text-red-700",

    FAILED:
      "bg-red-50 text-red-700",

    UNKNOWN:
      "bg-slate-100 text-slate-600",
  };

  const color =
    styles[normalizedStatus] ||
    styles.UNKNOWN;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${color}`}
    >

      <span className="h-1.5 w-1.5 rounded-full bg-current" />

      {prefix ? `${prefix}: ` : ""}

      {normalizedStatus.replaceAll("_", " ")}

    </span>
  );
}

// ============================================
// DOCUMENT STATISTICS COMPONENT
// ============================================

function DocumentStat({
  icon,
  label,
  value,
  color,
}) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-xl border border-border p-3 sm:flex-row sm:items-center sm:p-4">

      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colors[color]}`}
      >
        {icon}
      </div>

      <div className="min-w-0">

        <p className="text-xs text-muted-foreground">
          {label}
        </p>

        <p className="mt-1 text-xl font-bold text-foreground">
          {value}
        </p>

      </div>

    </div>
  );
}

// ============================================
// DOCUMENT CARD COMPONENT
// ============================================

function DocumentCard({
  document,
  onView,
}) {
  const Icon = document.icon;

  const file = document.file;

  const url = getSafeUrl(file?.url);

  const [imageError, setImageError] =
    useState(false);

  useEffect(() => {
    setImageError(false);
  }, [url]);

  // ==========================================
  // MISSING DOCUMENT
  // ==========================================

  if (!document.uploaded) {
    return (
      <div className="flex min-h-[280px] flex-col overflow-hidden rounded-xl border border-dashed border-border bg-muted/20">

        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-5">

          <div className="rounded-2xl bg-muted p-4 text-muted-foreground">
            <Icon size={28} />
          </div>

          <p className="text-center text-sm text-muted-foreground">
            No document uploaded
          </p>

        </div>

        <div className="border-t border-border p-4">

          <h3 className="text-sm font-semibold text-foreground">
            {document.label}
          </h3>

          <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">

            <Clock3 size={12} />

            Not Uploaded

          </span>

        </div>

      </div>
    );
  }

  // ==========================================
  // UPLOADED DOCUMENT
  // ==========================================

  return (
    <div className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-background transition hover:shadow-md">

      {/* Document Thumbnail */}

      <button
        type="button"
        onClick={onView}
        disabled={!url}
        aria-label={`Preview ${document.label}`}
        className="relative flex h-44 w-full items-center justify-center overflow-hidden bg-slate-100 sm:h-48"
      >

        {isImage(file) && url && !imageError ? (

          <img
            src={url}
            alt={document.label}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="h-full w-full object-contain p-2 transition-transform duration-300 group-hover:scale-105"
          />

        ) : isPDF(file) ? (

          <div className="flex flex-col items-center gap-2">

            <div className="rounded-2xl bg-red-100 p-4 text-red-600">
              <FileText size={36} />
            </div>

            <span className="text-xs font-semibold text-red-600">
              PDF Document
            </span>

          </div>

        ) : (

          <div className="flex flex-col items-center gap-2 text-slate-400">

            <ImageIcon size={36} />

            <span className="text-xs">
              Preview unavailable
            </span>

          </div>

        )}

        {/* File Type */}

        <span className="absolute left-2.5 top-2.5 rounded-md bg-white/95 px-2 py-1 text-[10px] font-bold uppercase text-slate-600 shadow-sm">

          {isPDF(file)
            ? "PDF"
            : file?.mimeType?.split("/")[1] ||
              "FILE"}

        </span>

        {/* Hover Preview */}

        {url && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">

            <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-slate-800 shadow-lg">

              <Eye size={16} />

              Preview

            </div>

          </div>
        )}

      </button>

      {/* Document Information */}

      <div className="flex flex-1 flex-col p-4">

        <div className="flex items-start justify-between gap-2">

          <h3 className="break-words text-sm font-bold text-foreground">
            {document.label}
          </h3>

          <CheckCircle2
            size={17}
            className="shrink-0 text-emerald-500"
          />

        </div>

        <p
          title={file?.originalName}
          className="mt-1 truncate text-xs text-muted-foreground"
        >
          {file?.originalName || "Document"}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">

          <span className="flex items-center gap-1">
            <FileText size={13} />
            {formatFileSize(file?.size)}
          </span>

          <span className="flex items-center gap-1">
            <CalendarDays size={13} />
            {formatDate(file?.uploadedAt)}
          </span>

        </div>

        <div className="mt-3">

          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">

            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />

            Uploaded

          </span>

        </div>

        {/* Document Actions */}

        <div className="mt-auto pt-4">

          <div className="flex items-center gap-2 border-t border-border pt-3">

            <button
              type="button"
              onClick={onView}
              disabled={!url}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary/10 px-3 py-2.5 text-xs font-semibold text-primary transition hover:bg-primary/20 disabled:opacity-50"
            >

              <Eye size={16} />

              View Document

            </button>

            {url && (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                referrerPolicy="no-referrer"
                title="Open in new tab"
                aria-label={`Open ${document.label} in new tab`}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >

                <ExternalLink size={16} />

              </a>
            )}

          </div>

        </div>

      </div>

    </div>
  );
}

// ============================================
// DOCUMENT PREVIEW MODAL
// ============================================

function DocumentPreview({
  document,
  onClose,
}) {
  const file = document?.file;

  const url = getSafeUrl(file?.url);

  const [imageError, setImageError] =
    useState(false);

  // ==========================================
  // CLOSE ON ESCAPE & LOCK BODY SCROLL
  // ==========================================

  useEffect(() => {
    const previousOverflow =
      window.document.body.style.overflow;

    const previousFocus =
      window.document.activeElement;

    window.document.body.style.overflow =
      "hidden";

    const dialog = window.document.getElementById(
      "customer-document-dialog"
    );

    dialog?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }

      // Keep keyboard focus inside the modal
      if (event.key === "Tab" && dialog) {
        const elements = Array.from(
          dialog.querySelectorAll(
            'button:not([disabled]), a[href], iframe, [tabindex="0"]'
          )
        );

        if (!elements.length) {
          event.preventDefault();
          return;
        }

        const first = elements[0];
        const last = elements[elements.length - 1];

        const active =
          window.document.activeElement;

        if (
          event.shiftKey &&
          (active === first || active === dialog)
        ) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          active === last
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.document.body.style.overflow =
        previousOverflow;

      window.removeEventListener(
        "keydown",
        handleKeyDown
      );

      previousFocus?.focus?.();
    };
  }, [onClose]);

  if (!file || !url) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4">

        <div
          id="customer-document-dialog"
          role="dialog"
          aria-modal="true"
          aria-label="Document unavailable"
          tabIndex={-1}
          className="w-full max-w-sm rounded-xl bg-white p-6 text-center"
        >

          <AlertCircle
            size={35}
            className="mx-auto text-red-500"
          />

          <p className="mt-3 text-sm text-slate-600">
            Document is unavailable.
          </p>

          <button
            type="button"
            onClick={onClose}
            className="mt-4 rounded-lg bg-slate-900 px-5 py-2 text-sm text-white"
          >
            Close
          </button>

        </div>

      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-2 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >

      <div
        id="customer-document-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="document-preview-title"
        tabIndex={-1}
        onClick={(event) =>
          event.stopPropagation()
        }
        className="flex max-h-[95dvh] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl outline-none sm:rounded-2xl"
      >

        {/* Modal Header */}

        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 p-3 sm:p-5">

          <div className="flex min-w-0 items-center gap-3">

            <div className="hidden shrink-0 rounded-xl bg-blue-50 p-3 text-blue-600 sm:block">
              <FileText size={22} />
            </div>

            <div className="min-w-0">

              <h2
                id="document-preview-title"
                className="truncate text-sm font-bold text-slate-900 sm:text-lg"
              >
                {document.label}
              </h2>

              <p className="mt-1 truncate text-xs text-slate-500">
                {file.originalName || "Document"}
              </p>

            </div>

          </div>

          <div className="flex shrink-0 items-center gap-2">

            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              referrerPolicy="no-referrer"
              aria-label="Open document in new tab"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
            >
              <ExternalLink size={18} />
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close document preview"
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-red-50 hover:text-red-600"
            >
              <X size={20} />
            </button>

          </div>

        </div>

        {/* Preview Content */}

        <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-slate-100 p-2 sm:p-5">

          {isImage(file) && !imageError ? (

            <img
              src={url}
              alt={document.label}
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="max-h-[65dvh] max-w-full rounded-lg object-contain"
            />

          ) : isPDF(file) ? (

            <iframe
              src={url}
              title={document.label}
              referrerPolicy="no-referrer"
              className="h-[65dvh] w-full rounded-lg border-0 bg-white"
            />

          ) : (

            <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4 p-5 text-center">

              <FileText
                size={48}
                className="text-slate-400"
              />

              <p className="text-sm text-slate-600">
                Preview is not available for this document.
              </p>

              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                referrerPolicy="no-referrer"
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white"
              >

                <ExternalLink size={16} />

                Open Document

              </a>

            </div>

          )}

        </div>

        {/* Modal Footer */}

        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-slate-200 p-3 sm:p-5">

          <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">

            <span className="flex items-center gap-1.5">
              <FileText size={15} />
              {formatFileSize(file.size)}
            </span>

            <span className="flex items-center gap-1.5">
              <CalendarDays size={15} />
              {formatDate(file.uploadedAt)}
            </span>

          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Close Preview
          </button>

        </div>

      </div>

    </div>
  );
}