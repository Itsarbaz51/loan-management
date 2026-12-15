"use client";

import { useEffect, useState } from "react";
import {
  User,
  MapPin,
  BriefcaseBusiness,
  ShieldCheck,
  Landmark,
  FileText,
  Camera,
  Upload,
  Wallet,
} from "lucide-react";

import { api } from "@/lib/api";

import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";

const initialForm = {
  firstName: "",
  lastName: "",
  fatherName: "",
  dateOfBirth: "",
  gender: "",
  phone: "",
  alternatePhone: "",
  email: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  occupation: "",
  monthlyIncome: "0",

  loanProductId: "",

  panNumber: "",
  aadhaarReference: "",

  accountHolderName: "",
  bankName: "",
  accountNumber: "",
  confirmAccountNumber: "",
  ifscCode: "",
  bankVerificationStatus: "PENDING",
};

const documentFields = [
  { key: "photograph", label: "Customer Photograph", accept: "image/*" },
  { key: "panDocument", label: "PAN Document", accept: ".pdf,image/*" },
  {
    key: "aadhaarDocument",
    label: "Aadhaar KYC Document",
    accept: ".pdf,image/*",
  },
  { key: "addressProof", label: "Address Proof", accept: ".pdf,image/*" },
  {
    key: "salarySlips",
    label: "Salary Slips",
    accept: ".pdf,image/*",
    multiple: true,
  },
  { key: "incomeProof", label: "Income Proof", accept: ".pdf,image/*" },
  {
    key: "bankStatement",
    label: "Bank Statement",
    accept: ".pdf,image/*",
    multiple: true,
  },
  {
    key: "employmentProof",
    label: "Employment / Business Proof",
    accept: ".pdf,image/*",
  },
];

export default function CustomerForm({
  onSubmit,
  submitting = false,
  submitLabel = "Create Customer",
  onCancel,
  initialData,
}) {
  const [form, setForm] = useState({
    ...initialForm,
    ...initialData,
    loanProductId:
      typeof initialData?.loanProductId === "object"
        ? initialData?.loanProductId?._id || ""
        : initialData?.loanProductId || "",
    dateOfBirth: initialData?.dateOfBirth
      ? new Date(initialData.dateOfBirth).toISOString().split("T")[0]
      : "",
    gender: initialData?.gender || "",
    monthlyIncome: String(initialData?.monthlyIncome ?? 0),
    accountNumber: initialData?.accountNumber || "",
    confirmAccountNumber: initialData?.accountNumber || "",
  });

  const [documents, setDocuments] = useState({});
  const [errors, setErrors] = useState({});

  // Loan Products
  const [loanProducts, setLoanProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productError, setProductError] = useState("");

  // =====================================
  // FETCH ACTIVE LOAN PRODUCTS
  // =====================================

  useEffect(() => {
    const fetchLoanProducts = async () => {
      try {
        setLoadingProducts(true);
        setProductError("");

        const response = await api("/loan-products?isActive=true");

        const data = response?.data ?? response;

        const products = Array.isArray(data)
          ? data
          : (data?.loanProducts ?? data?.products ?? data?.data ?? []);

        setLoanProducts(
          products.filter((product) => product.isActive !== false),
        );
      } catch (err) {
        console.error("Loan products fetch error:", err);
        setProductError(err.message || "Unable to load loan products.");
      } finally {
        setLoadingProducts(false);
      }
    };

    fetchLoanProducts();
  }, []);

  // =====================================
  // FORM CHANGE
  // =====================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const handleSelectChange = (name, value) => {
    const selectedValue =
      typeof value === "string" ? value : (value?.target?.value ?? "");

    setForm((prev) => ({
      ...prev,
      [name]: selectedValue,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // =====================================
  // FILE CHANGE
  // =====================================

  const handleFileChange = (e, key) => {
    const files = Array.from(e.target.files || []);

    setDocuments((prev) => ({
      ...prev,
      [key]: e.target.multiple ? files : files[0] || null,
    }));
  };

  // =====================================
  // VALIDATION
  // =====================================

  const validateForm = () => {
    const newErrors = {};

    if (form.firstName.trim().length < 2) {
      newErrors.firstName = "First name must contain at least 2 characters.";
    }

    if (!form.lastName.trim()) {
      newErrors.lastName = "Last name is required.";
    }

    if (!form.loanProductId) {
      newErrors.loanProductId = "Please select a loan product.";
    }

    if (!/^\+?[0-9]{10,15}$/.test(form.phone.trim())) {
      newErrors.phone = "Enter a valid phone number.";
    }

    if (
      form.alternatePhone &&
      !/^\+?[0-9]{10,15}$/.test(form.alternatePhone.trim())
    ) {
      newErrors.alternatePhone = "Enter a valid alternate number.";
    }

    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Enter a valid email address.";
    }

    if (form.address.trim().length < 5) {
      newErrors.address = "Address must contain at least 5 characters.";
    }

    if (form.city.trim().length < 2) {
      newErrors.city = "Enter a valid city.";
    }

    if (form.state.trim().length < 2) {
      newErrors.state = "Enter a valid state.";
    }

    if (!/^[0-9]{6}$/.test(form.pincode.trim())) {
      newErrors.pincode = "Enter a valid 6-digit pincode.";
    }

    if (
      form.monthlyIncome === "" ||
      Number(form.monthlyIncome) < 0 ||
      !Number.isFinite(Number(form.monthlyIncome))
    ) {
      newErrors.monthlyIncome = "Enter a valid monthly income.";
    }

    if (
      form.panNumber &&
      !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(form.panNumber.toUpperCase())
    ) {
      newErrors.panNumber = "Enter a valid PAN number.";
    }

    if (
      form.ifscCode &&
      !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(form.ifscCode.toUpperCase())
    ) {
      newErrors.ifscCode = "Enter a valid IFSC code.";
    }

    if (
      form.accountNumber &&
      form.accountNumber !== form.confirmAccountNumber
    ) {
      newErrors.confirmAccountNumber = "Account numbers do not match.";
    }

    if (form.dateOfBirth && new Date(form.dateOfBirth) > new Date()) {
      newErrors.dateOfBirth = "Date of birth cannot be in the future.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // =====================================
  // SUBMIT
  // =====================================

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const payload = {
      ...form,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      fatherName: form.fatherName.trim(),
      phone: form.phone.trim(),
      alternatePhone: form.alternatePhone.trim(),
      email: form.email.trim().toLowerCase(),
      address: form.address.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: form.pincode.trim(),
      occupation: form.occupation.trim(),
      loanProductId: form.loanProductId,
      dateOfBirth: form.dateOfBirth || null,
      gender: form.gender || null,
      monthlyIncome: Number(form.monthlyIncome || 0),
      panNumber: form.panNumber.trim().toUpperCase(),
      ifscCode: form.ifscCode.trim().toUpperCase(),
      documents,
    };

    delete payload.confirmAccountNumber;

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* CUSTOMER ID */}
      {initialData?.customerId && (
        <Card className="p-5">
          <p className="text-sm text-muted-foreground">Customer ID</p>
          <h2 className="mt-1 text-xl font-bold text-primary">
            {initialData.customerId}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            System-generated customer identification number.
          </p>
        </Card>
      )}

      {/* PERSONAL INFORMATION */}
      <Section
        icon={<User size={20} />}
        title="Personal Information"
        description="Enter the customer's basic personal details."
      >
        <Field label="First Name *" error={errors.firstName}>
          <Input
            name="firstName"
            value={form.firstName}
            onChange={handleChange}
            placeholder="Enter first name"
          />
        </Field>

        <Field label="Last Name *" error={errors.lastName}>
          <Input
            name="lastName"
            value={form.lastName}
            onChange={handleChange}
            placeholder="Enter last name"
          />
        </Field>

        <Field label="Father's Name">
          <Input
            name="fatherName"
            value={form.fatherName}
            onChange={handleChange}
            placeholder="Enter father's name"
          />
        </Field>

        <Field label="Date of Birth" error={errors.dateOfBirth}>
          <Input
            type="date"
            name="dateOfBirth"
            value={form.dateOfBirth}
            onChange={handleChange}
          />
        </Field>

        <Field label="Gender">
          <Select
            name="gender"
            value={form.gender}
            onChange={(value) => handleSelectChange("gender", value)}
            options={[
              { label: "Select Gender", value: "" },
              { label: "Male", value: "MALE" },
              { label: "Female", value: "FEMALE" },
              { label: "Other", value: "OTHER" },
            ]}
          />
        </Field>

        <Field label="Occupation">
          <Input
            name="occupation"
            value={form.occupation}
            onChange={handleChange}
            placeholder="Salaried / Business / Self-employed"
          />
        </Field>
      </Section>

      {/* LOAN PRODUCT SELECTION */}
      <Section
        icon={<Wallet size={20} />}
        title="Loan Information"
        description="Select the loan product the customer wants to apply for."
      >
        <div className="md:col-span-2 lg:col-span-3">
          <Field label="Loan Product *" error={errors.loanProductId}>
            <Select
              name="loanProductId"
              value={form.loanProductId}
              onChange={(value) => handleSelectChange("loanProductId", value)}
              options={[
                {
                  label: loadingProducts
                    ? "Loading loan products..."
                    : "Select Loan Product",
                  value: "",
                },
                ...loanProducts.map((product) => ({
                  label: `${product.productName} (${product.loanType})`,
                  value: product._id,
                })),
              ]}
              disabled={loadingProducts || loanProducts.length === 0}
            />

            {loadingProducts && (
              <p className="mt-2 text-xs text-muted-foreground">
                Fetching available loan products...
              </p>
            )}

            {!loadingProducts && productError && (
              <p className="mt-2 text-xs text-red-500">{productError}</p>
            )}

            {!loadingProducts && !productError && loanProducts.length === 0 && (
              <p className="mt-2 text-xs text-amber-600">
                No active loan products available. Please create or activate a
                loan product first.
              </p>
            )}
          </Field>
        </div>
      </Section>

      {/* CONTACT AND ADDRESS */}
      <Section
        icon={<MapPin size={20} />}
        title="Contact & Address Information"
        description="Enter customer contact and residential address."
      >
        <Field label="Mobile Number *" error={errors.phone}>
          <Input
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="Enter mobile number"
          />
        </Field>

        <Field label="Alternate Mobile" error={errors.alternatePhone}>
          <Input
            name="alternatePhone"
            value={form.alternatePhone}
            onChange={handleChange}
            placeholder="Alternate number"
          />
        </Field>

        <Field label="Email Address" error={errors.email}>
          <Input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter email"
          />
        </Field>

        <div className="md:col-span-2 lg:col-span-3">
          <Field label="Residential Address *" error={errors.address}>
            <Input
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="House number, street, area..."
            />
          </Field>
        </div>

        <Field label="City *" error={errors.city}>
          <Input
            name="city"
            value={form.city}
            onChange={handleChange}
            placeholder="Jaipur"
          />
        </Field>

        <Field label="State *" error={errors.state}>
          <Input
            name="state"
            value={form.state}
            onChange={handleChange}
            placeholder="Rajasthan"
          />
        </Field>

        <Field label="Pincode *" error={errors.pincode}>
          <Input
            name="pincode"
            value={form.pincode}
            onChange={handleChange}
            placeholder="6-digit pincode"
          />
        </Field>
      </Section>

      {/* FINANCIAL INFORMATION */}
      <Section
        icon={<BriefcaseBusiness size={20} />}
        title="Financial & Employment Information"
        description="Enter income and employment details."
      >
        <Field label="Monthly Income (₹) *" error={errors.monthlyIncome}>
          <Input
            type="number"
            min="0"
            name="monthlyIncome"
            value={form.monthlyIncome}
            onChange={handleChange}
            placeholder="35000"
          />
        </Field>
      </Section>

      {/* KYC INFORMATION */}
      <Section
        icon={<ShieldCheck size={20} />}
        title="KYC Information"
        description="Enter customer identity verification details."
      >
        <Field label="PAN Number" error={errors.panNumber}>
          <Input
            name="panNumber"
            value={form.panNumber}
            onChange={handleChange}
            placeholder="ABCDE1234F"
            maxLength={10}
          />
        </Field>

        <Field label="Aadhaar KYC Reference / Details">
          <Input
            name="aadhaarReference"
            value={form.aadhaarReference}
            onChange={handleChange}
            placeholder="Enter secure KYC reference"
          />
        </Field>
      </Section>

      {/* BANK DETAILS */}
      <Section
        icon={<Landmark size={20} />}
        title="Bank Account Information"
        description="Enter bank account details for verification."
      >
        <Field label="Account Holder Name">
          <Input
            name="accountHolderName"
            value={form.accountHolderName}
            onChange={handleChange}
            placeholder="Account holder name"
          />
        </Field>

        <Field label="Bank Name">
          <Input
            name="bankName"
            value={form.bankName}
            onChange={handleChange}
            placeholder="Enter bank name"
          />
        </Field>

        <Field label="Account Number">
          <Input
            name="accountNumber"
            value={form.accountNumber}
            onChange={handleChange}
            placeholder="Enter account number"
          />
        </Field>

        <Field
          label="Confirm Account Number"
          error={errors.confirmAccountNumber}
        >
          <Input
            name="confirmAccountNumber"
            value={form.confirmAccountNumber}
            onChange={handleChange}
            placeholder="Re-enter account number"
          />
        </Field>

        <Field label="IFSC Code" error={errors.ifscCode}>
          <Input
            name="ifscCode"
            value={form.ifscCode}
            onChange={handleChange}
            placeholder="ABCD0123456"
            maxLength={11}
          />
        </Field>

        <Field label="Verification Status">
          <Select
            name="bankVerificationStatus"
            value={form.bankVerificationStatus}
            onChange={(value) =>
              handleSelectChange("bankVerificationStatus", value)
            }
            options={[
              { label: "Pending", value: "PENDING" },
              { label: "Verified", value: "VERIFIED" },
              { label: "Rejected", value: "REJECTED" },
            ]}
          />
        </Field>
      </Section>

      {/* DOCUMENT UPLOAD */}
      <Section
        icon={<FileText size={20} />}
        title="Customer Documents"
        description="Upload relevant customer documents in PDF or image format."
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 md:col-span-2 lg:col-span-3">
          {documentFields.map((doc) => (
            <div
              key={doc.key}
              className="rounded-xl border border-border bg-background p-4"
            >
              <div className="mb-3 flex items-center gap-2">
                {doc.key === "photograph" ? (
                  <Camera size={18} className="text-primary" />
                ) : (
                  <Upload size={18} className="text-primary" />
                )}

                <p className="text-sm font-medium text-foreground">
                  {doc.label}
                </p>
              </div>

              <input
                type="file"
                accept={doc.accept}
                multiple={doc.multiple || false}
                onChange={(e) => handleFileChange(e, doc.key)}
                className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-2 file:text-primary hover:file:bg-primary/20"
              />

              {documents[doc.key] && (
                <p className="mt-2 text-xs text-green-600">
                  {Array.isArray(documents[doc.key])
                    ? `${documents[doc.key].length} file(s) selected`
                    : documents[doc.key].name}
                </p>
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* ACTIONS */}
      <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </Button>

        <Button type="submit" disabled={submitting || loadingProducts}>
          {submitting ? "Saving Customer..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}

function Section({ icon, title, description, children }) {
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

      <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2 lg:grid-cols-3">
        {children}
      </div>
    </Card>
  );
}

function Field({ label, error, children }) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-foreground">
        {label}
      </label>

      {children}

      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
