"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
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
} from "lucide-react";

import { api } from "@/lib/api";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Spinner from "@/components/ui/Spinner";

export default function CustomerDetailsPage() {
  const router = useRouter();
  const params = useParams();

  const customerId = params.id;

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCustomer = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api(`/customers/${customerId}`);

      setCustomer(response?.data ?? null);
    } catch (err) {
      setError(err.message || "Unable to fetch customer details.");
      setCustomer(null);
    } finally {
      setLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    if (customerId) fetchCustomer();
  }, [customerId, fetchCustomer]);

  const formatDate = (date) => {
    if (!date) return "Not provided";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const formatCurrency = (amount) => {
    return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
  };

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

  if (error || !customer) {
    return (
      <div className="space-y-5">
        <Button
          variant="outline"
          onClick={() => router.push("/dashboard/customers")}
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
              {error || "The requested customer could not be found."}
            </p>
          </div>

          <Button onClick={fetchCustomer} className="gap-2">
            <RefreshCw size={16} />
            Try Again
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
            <button
              onClick={() => router.push("/dashboard/customers")}
              className="hover:text-primary"
            >
              Customers
            </button>
            <span>/</span>
            <span className="font-medium text-primary">Customer Details</span>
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
            onClick={() => router.push("/dashboard/customers")}
            className="gap-2"
          >
            <ArrowLeft size={17} />
            Back
          </Button>

          <Button
            onClick={() =>
              router.push(`/dashboard/customers/${customer._id}/edit`)
            }
            className="gap-2"
          >
            <Pencil size={17} />
            Edit Customer
          </Button>
        </div>
      </div>

      {/* CUSTOMER PROFILE HEADER */}
      <Card className="overflow-hidden">
        <div className="h-2 bg-primary" />

        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-2xl font-bold text-primary">
              {customer.firstName?.[0]?.toUpperCase()}
              {customer.lastName?.[0]?.toUpperCase()}
            </div>

            <div>
              <h2 className="text-xl font-bold text-foreground">
                {customer.firstName} {customer.lastName}
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Customer ID: {customer.customerId}
              </p>

              <div className="mt-2">
                <StatusBadge active={customer.isActive} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5 sm:text-right">
            <div>
              <p className="text-xs text-muted-foreground">Monthly Income</p>
              <p className="mt-1 text-lg font-bold text-foreground">
                {formatCurrency(customer.monthlyIncome)}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted-foreground">Registered On</p>
              <p className="mt-1 text-sm font-semibold text-foreground">
                {formatDate(customer.createdAt)}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* PERSONAL INFORMATION */}
      <InfoSection
        title="Personal Information"
        description="Basic identity and personal details."
        icon={<User size={19} />}
      >
        <InfoItem
          icon={<UserRound />}
          label="First Name"
          value={customer.firstName}
        />

        <InfoItem
          icon={<UserRound />}
          label="Last Name"
          value={customer.lastName}
        />

        <InfoItem
          icon={<User />}
          label="Father's Name"
          value={customer.fatherName}
        />

        <InfoItem
          icon={<CalendarDays />}
          label="Date of Birth"
          value={formatDate(customer.dateOfBirth)}
        />

        <InfoItem icon={<User />} label="Gender" value={customer.gender} />
      </InfoSection>

      {/* CONTACT INFORMATION */}
      <InfoSection
        title="Contact Information"
        description="Customer's contact details."
        icon={<Phone size={19} />}
      >
        <InfoItem
          icon={<Phone />}
          label="Primary Mobile"
          value={customer.phone}
        />

        <InfoItem
          icon={<Phone />}
          label="Alternate Mobile"
          value={customer.alternatePhone}
        />

        <InfoItem
          icon={<Mail />}
          label="Email Address"
          value={customer.email}
        />
      </InfoSection>

      {/* ADDRESS INFORMATION */}
      <InfoSection
        title="Address Information"
        description="Residential and location details."
        icon={<MapPin size={19} />}
      >
        <div className="md:col-span-2">
          <InfoItem
            icon={<MapPin />}
            label="Full Address"
            value={customer.address}
          />
        </div>

        <InfoItem icon={<MapPin />} label="City" value={customer.city} />

        <InfoItem icon={<MapPin />} label="State" value={customer.state} />

        <InfoItem icon={<Hash />} label="Pincode" value={customer.pincode} />
      </InfoSection>

      {/* FINANCIAL INFORMATION */}
      <InfoSection
        title="Financial Information"
        description="Occupation and income details."
        icon={<BriefcaseBusiness size={19} />}
      >
        <InfoItem
          icon={<BriefcaseBusiness />}
          label="Occupation"
          value={customer.occupation}
        />

        <InfoItem
          icon={<IndianRupee />}
          label="Monthly Income"
          value={formatCurrency(customer.monthlyIncome)}
        />
      </InfoSection>

      {/* RECORD INFORMATION */}
      <InfoSection
        title="Record Information"
        description="Customer record creation and update details."
        icon={<Hash size={19} />}
      >
        <InfoItem
          icon={<CalendarDays />}
          label="Created At"
          value={formatDate(customer.createdAt)}
        />

        <InfoItem
          icon={<CalendarDays />}
          label="Last Updated"
          value={formatDate(customer.updatedAt)}
        />

        <InfoItem
          icon={<User />}
          label="Created By"
          value={customer.createdBy?.name}
        />

        <InfoItem
          icon={<User />}
          label="Last Updated By"
          value={customer.updatedBy?.name}
        />
      </InfoSection>
    </div>
  );
}

/* INFORMATION SECTION */

function InfoSection({ title, description, icon, children }) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-3 border-b border-border p-5">
        <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
          {icon}
        </div>

        <div>
          <h2 className="font-semibold text-foreground">{title}</h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 p-5 sm:grid-cols-2 lg:grid-cols-3">
        {children}
      </div>
    </Card>
  );
}

/* INFORMATION ITEM */

function InfoItem({ icon, label, value }) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <div className="mt-0.5 rounded-lg bg-muted p-2 text-muted-foreground">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>

        <p className="mt-1 break-words text-sm font-semibold text-foreground">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

/* STATUS BADGE */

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
          active ? "bg-emerald-500" : "bg-gray-400"
        }`}
      />

      {active ? "Active Customer" : "Inactive Customer"}
    </span>
  );
}
