"use client";

import { useEffect, useId, useState } from "react";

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
  X,
  Save,
  UserPlus,
} from "lucide-react";

// API
import { api } from "@/lib/api";

// UI Components
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";

// ============================================
// INITIAL FORM DATA
// ============================================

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
  requestedAmount: "",

  panNumber: "",
  aadhaarReference: "",

  accountHolderName: "",
  bankName: "",
  accountNumber: "",
  confirmAccountNumber: "",
  ifscCode: "",
  bankVerificationStatus: "PENDING",
};

// ============================================
// DOCUMENT FIELDS
// ============================================

const documentFields = [
  {
    key: "photograph",
    label: "Customer Photograph",
    accept: "image/*",
  },
  {
    key: "panDocument",
    label: "PAN Document",
    accept: ".pdf,image/*",
  },
  {
    key: "aadhaarDocument",
    label: "Aadhaar KYC Document",
    accept: ".pdf,image/*",
  },
  {
    key: "addressProof",
    label: "Address Proof",
    accept: ".pdf,image/*",
  },
  {
    key: "salarySlips",
    label: "Salary Slips",
    accept: ".pdf,image/*",
    multiple: true,
  },
  {
    key: "incomeProof",
    label: "Income Proof",
    accept: ".pdf,image/*",
  },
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

// ============================================
// SELECT OPTIONS
// ============================================

const genderOptions = [
  { label: "Select Gender", value: "" },
  { label: "Male", value: "MALE" },
  { label: "Female", value: "FEMALE" },
  { label: "Other", value: "OTHER" },
];

const bankStatusOptions = [
  { label: "Pending", value: "PENDING" },
  { label: "Verified", value: "VERIFIED" },
  { label: "Rejected", value: "REJECTED" },
];

// ============================================
// INPUT STYLE
// ============================================

const inputClass = "h-11 w-full min-w-0 rounded-xl text-sm";

// ============================================
// FORMAT DATE
// ============================================

function formatDate(value) {
  if (!value) return "";

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? "" : date.toISOString().split("T")[0];
}

function calculateAge(dateOfBirth) {
  if (!dateOfBirth) return "";

  const dob = new Date(`${dateOfBirth}T00:00:00`);

  if (Number.isNaN(dob.getTime())) return "";

  const today = new Date();

  let age = today.getFullYear() - dob.getFullYear();

  const hasBirthdayPassed =
    today.getMonth() > dob.getMonth() ||
    (today.getMonth() === dob.getMonth() && today.getDate() >= dob.getDate());

  if (!hasBirthdayPassed) {
    age--;
  }

  return age;
}

// ============================================
// GET INITIAL FORM DATA
// ============================================

function getInitialForm(data) {
  const values = Object.fromEntries(
    Object.entries(initialForm).map(([key, value]) => [
      key,
      data?.[key] ?? value,
    ]),
  );

  return {
    ...values,

    loanProductId:
      typeof data?.loanProductId === "object"
        ? data.loanProductId?._id || data.loanProductId?.id || ""
        : data?.loanProductId || "",

    dateOfBirth: formatDate(data?.dateOfBirth),

    monthlyIncome: String(data?.monthlyIncome ?? 0),

    requestedAmount:
      data?.requestedAmount === null || data?.requestedAmount === undefined
        ? ""
        : String(data.requestedAmount),

    accountNumber: String(data?.accountNumber ?? ""),

    confirmAccountNumber: String(data?.accountNumber ?? ""),
  };
}

// ============================================
// CUSTOMER FORM COMPONENT
// ============================================

export default function CustomerForm({
  initialData = null,
  onSubmit,
  submitting = false,
  submitLabel,
  onCancel,
}) {
  const isEdit = Boolean(initialData);

  // ==========================================
  // FORM STATES
  // ==========================================

  const [form, setForm] = useState(() => getInitialForm(initialData));

  const [documents, setDocuments] = useState({});
  const [errors, setErrors] = useState({});

  // ==========================================
  // LOAN PRODUCT STATES
  // ==========================================

  const [loanProducts, setLoanProducts] = useState([]);

  const [loadingProducts, setLoadingProducts] = useState(true);

  const [productError, setProductError] = useState("");

  // ==========================================
  // FETCH ACTIVE LOAN PRODUCTS
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    const fetchLoanProducts = async () => {
      try {
        setLoadingProducts(true);
        setProductError("");

        const response = await api("/loan-products?isActive=true");

        if (response?.success === false) {
          throw new Error(response.message || "Unable to fetch loan products.");
        }

        const data = response?.data ?? response;

        const products = Array.isArray(data)
          ? data
          : (data?.loanProducts ?? data?.products ?? data?.data ?? []);

        const activeProducts = Array.isArray(products)
          ? products.filter((product) => product.isActive !== false)
          : [];

        if (!cancelled) {
          setLoanProducts(activeProducts);
        }
      } catch (err) {
        if (!cancelled) {
          setProductError(err?.message || "Unable to load loan products.");
        }
      } finally {
        if (!cancelled) {
          setLoadingProducts(false);
        }
      }
    };

    fetchLoanProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  // ==========================================
  // HANDLE INPUT CHANGE
  // ==========================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };

  // ==========================================
  // HANDLE SELECT CHANGE
  // ==========================================

  const handleSelectChange = (name, value) => {
    const selectedValue =
      typeof value === "string" ? value : (value?.target?.value ?? "");

    setForm((previous) => ({
      ...previous,
      [name]: selectedValue,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };

  // ==========================================
  // HANDLE FILE CHANGE
  // ==========================================

  const handleFileChange = (event, key) => {
    const files = Array.from(event.target.files || []);

    setDocuments((previous) => ({
      ...previous,
      [key]: event.target.multiple ? files : files[0] || null,
    }));
  };

  // ==========================================
  // FORM VALIDATION
  // ==========================================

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

    const selectedLoanProduct = loanProducts.find(
      (product) => (product._id || product.id) === form.loanProductId,
    );

    const requestedAmount = Number(form.requestedAmount);

    if (
      form.requestedAmount === "" ||
      !Number.isFinite(requestedAmount) ||
      requestedAmount <= 0
    ) {
      newErrors.requestedAmount = "Enter a valid requested amount.";
    } else if (selectedLoanProduct) {
      const minimumAmount = Number(selectedLoanProduct.minLoanAmount);
      const maximumAmount = Number(selectedLoanProduct.maxLoanAmount);

      if (requestedAmount < minimumAmount || requestedAmount > maximumAmount) {
        newErrors.requestedAmount = `Requested amount must be between ₹${minimumAmount.toLocaleString("en-IN")} and ₹${maximumAmount.toLocaleString("en-IN")}.`;
      }
    }

    if (!/^\+?[0-9]{10,15}$/.test(form.phone.trim())) {
      newErrors.phone = "Enter a valid mobile number.";
    }

    if (
      form.alternatePhone &&
      !/^\+?[0-9]{10,15}$/.test(form.alternatePhone.trim())
    ) {
      newErrors.alternatePhone = "Enter a valid alternate number.";
    }

    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      newErrors.email = "Enter a valid email address.";
    }

    if (form.address.trim().length < 5) {
      newErrors.address = "Enter a valid residential address.";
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
      !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(form.panNumber.trim().toUpperCase())
    ) {
      newErrors.panNumber = "Enter a valid PAN number.";
    }

    if (
      form.ifscCode &&
      !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(form.ifscCode.trim().toUpperCase())
    ) {
      newErrors.ifscCode = "Enter a valid IFSC code.";
    }

    if (form.accountNumber.trim() !== form.confirmAccountNumber.trim()) {
      newErrors.confirmAccountNumber = "Account numbers do not match.";
    }

    // Date of Birth & Minimum Age Validation

    if (!form.dateOfBirth) {
      newErrors.dateOfBirth = "Date of birth is required.";
    } else {
      const dob = new Date(`${form.dateOfBirth}T00:00:00`);

      const today = new Date();

      if (Number.isNaN(dob.getTime())) {
        newErrors.dateOfBirth = "Enter a valid date of birth.";
      } else if (dob > today) {
        newErrors.dateOfBirth = "Date of birth cannot be in the future.";
      } else {
        const age = calculateAge(form.dateOfBirth);

        if (age < 18) {
          newErrors.dateOfBirth = "Customer must be at least 18 years old.";
        }
      }
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // ==========================================
  // HANDLE FORM SUBMIT
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting || loadingProducts) return;

    if (!isEdit && (productError || loanProducts.length === 0)) {
      return;
    }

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

      monthlyIncome: Number(form.monthlyIncome || 0),

      loanProductId: form.loanProductId,
      requestedAmount: Number(form.requestedAmount),

      dateOfBirth: form.dateOfBirth || null,
      gender: form.gender || null,

      panNumber: form.panNumber.trim().toUpperCase(),

      aadhaarReference: form.aadhaarReference.trim(),

      accountHolderName: form.accountHolderName.trim(),

      bankName: form.bankName.trim(),

      accountNumber: form.accountNumber.trim(),

      ifscCode: form.ifscCode.trim().toUpperCase(),

      documents,
    };

    delete payload.confirmAccountNumber;

    await onSubmit(payload);
  };

  // ==========================================
  // LOAN PRODUCT OPTIONS
  // ==========================================

  const loanProductOptions = [
    {
      label: loadingProducts
        ? "Loading loan products..."
        : "Select Loan Product",
      value: "",
    },

    ...loanProducts.map((product) => ({
      label: `${product.productName} (${product.loanType})`,
      value: product._id || product.id,
    })),
  ];

  // Preserve Existing Product During Edit

  if (
    isEdit &&
    form.loanProductId &&
    !loanProductOptions.some((option) => option.value === form.loanProductId)
  ) {
    loanProductOptions.push({
      label: initialData?.loanProductId?.productName || "Existing Loan Product",

      value: form.loanProductId,
    });
  }

  const selectedLoanProduct =
    loanProducts.find(
      (product) => (product._id || product.id) === form.loanProductId,
    ) ||
    (typeof initialData?.loanProductId === "object" &&
    (initialData.loanProductId?._id || initialData.loanProductId?.id) ===
      form.loanProductId
      ? initialData.loanProductId
      : null);

  // ==========================================
  // COMMON INPUT PROPS
  // ==========================================

  const fieldProps = {
    form,
    errors,
    onChange: handleChange,
    disabled: submitting,
  };

  // ==========================================
  // CUSTOMER FORM UI
  // ==========================================

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full min-w-0 space-y-6"
      noValidate
    >
      <fieldset
        disabled={submitting}
        className="
          w-full min-w-0 space-y-6
          disabled:opacity-70
        "
      >
        {/* ================================== */}
        {/* CUSTOMER ID */}
        {/* ================================== */}

        {initialData?.customerId && (
          <Card className="w-full p-5">
            <p className="text-sm text-muted-foreground">Customer ID</p>

            <h2 className="mt-1 text-xl font-bold text-primary">
              {initialData.customerId}
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              System-generated customer identification number.
            </p>
          </Card>
        )}

        {/* ================================== */}
        {/* PERSONAL INFORMATION */}
        {/* ================================== */}

        <Section
          icon={User}
          title="Personal Information"
          description="Enter the customer's basic personal details."
        >
          <FormInput
            {...fieldProps}
            name="firstName"
            label="First Name *"
            placeholder="Enter first name"
            autoComplete="given-name"
            required
          />

          <FormInput
            {...fieldProps}
            name="lastName"
            label="Last Name *"
            placeholder="Enter last name"
            autoComplete="family-name"
            required
          />

          <FormInput
            {...fieldProps}
            name="fatherName"
            label="Father's Name"
            placeholder="Enter father's name"
          />

          <FormInput
            {...fieldProps}
            name="dateOfBirth"
            label="Date of Birth"
            type="date"
          />

          <div className="min-w-0">
            <label className="mb-2 block text-sm font-medium text-foreground">
              Age
            </label>

            <input
              type="text"
              value={
                form.dateOfBirth
                  ? `${calculateAge(form.dateOfBirth)} Years`
                  : ""
              }
              placeholder="Automatically calculated"
              readOnly
              className="
      h-11 w-full rounded-xl
      border border-border
      bg-muted/50 px-3
      text-sm text-foreground
      outline-none cursor-not-allowed
    "
            />

            <p className="mt-1 text-xs text-muted-foreground">
              Minimum eligible age: 18 years
            </p>
          </div>

          <FormSelect
            name="gender"
            label="Gender"
            value={form.gender}
            options={genderOptions}
            error={errors.gender}
            disabled={submitting}
            onChange={(value) => handleSelectChange("gender", value)}
          />

          <FormInput
            {...fieldProps}
            name="occupation"
            label="Occupation"
            placeholder="Salaried / Business / Self-employed"
          />
        </Section>

        {/* ================================== */}
        {/* LOAN INFORMATION */}
        {/* ================================== */}

        <Section
          icon={Wallet}
          title="Loan Information"
          description="Select the loan product and enter the amount the customer wants to apply for."
        >
          <div className="min-w-0">
            <FormSelect
              name="loanProductId"
              label="Loan Product *"
              value={form.loanProductId}
              options={loanProductOptions}
              error={errors.loanProductId}
              disabled={
                submitting || loadingProducts || loanProductOptions.length <= 1
              }
              onChange={(value) => handleSelectChange("loanProductId", value)}
            />

            {loadingProducts && (
              <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                <Spinner className="size-4" />
                Fetching available loan products...
              </div>
            )}

            {!loadingProducts && productError && (
              <p className="mt-2 text-sm text-destructive">{productError}</p>
            )}

            {!loadingProducts && !productError && loanProducts.length === 0 && (
              <p className="mt-2 text-sm text-muted-foreground">
                No active loan products available. Please create or activate a
                loan product first.
              </p>
            )}
          </div>

          <div className="min-w-0">
            <FormInput
              {...fieldProps}
              name="requestedAmount"
              label="Requested Amount (₹) *"
              type="number"
              min={selectedLoanProduct?.minLoanAmount}
              max={selectedLoanProduct?.maxLoanAmount}
              step="1"
              placeholder="Enter requested amount"
              required
            />

            {selectedLoanProduct && (
              <p className="mt-2 text-xs text-muted-foreground">
                Allowed range: ₹
                {Number(selectedLoanProduct.minLoanAmount).toLocaleString(
                  "en-IN",
                )}{" "}
                to ₹
                {Number(selectedLoanProduct.maxLoanAmount).toLocaleString(
                  "en-IN",
                )}
              </p>
            )}
          </div>
        </Section>

        {/* ================================== */}
        {/* CONTACT & ADDRESS INFORMATION */}
        {/* ================================== */}

        <Section
          icon={MapPin}
          title="Contact & Address Information"
          description="Enter customer contact and residential address."
        >
          <FormInput
            {...fieldProps}
            name="phone"
            label="Mobile Number *"
            type="tel"
            placeholder="Enter mobile number"
            autoComplete="tel"
            required
          />

          <FormInput
            {...fieldProps}
            name="alternatePhone"
            label="Alternate Mobile"
            type="tel"
            placeholder="Enter alternate number"
          />

          <FormInput
            {...fieldProps}
            name="email"
            label="Email Address"
            type="email"
            placeholder="customer@example.com"
            autoComplete="email"
          />

          <div className="col-span-full min-w-0">
            <FormInput
              {...fieldProps}
              name="address"
              label="Residential Address *"
              placeholder="House number, street, area and landmark"
              autoComplete="street-address"
              required
            />
          </div>

          <FormInput
            {...fieldProps}
            name="city"
            label="City *"
            placeholder="Enter city"
            required
          />

          <FormInput
            {...fieldProps}
            name="state"
            label="State *"
            placeholder="Enter state"
            required
          />

          <FormInput
            {...fieldProps}
            name="pincode"
            label="Pincode *"
            placeholder="Enter 6-digit pincode"
            maxLength={6}
            inputMode="numeric"
            required
          />
        </Section>

        {/* ================================== */}
        {/* FINANCIAL INFORMATION */}
        {/* ================================== */}

        <Section
          icon={BriefcaseBusiness}
          title="Financial & Employment Information"
          description="Enter customer income and employment details."
        >
          <FormInput
            {...fieldProps}
            name="monthlyIncome"
            label="Monthly Income (₹) *"
            type="number"
            min="0"
            placeholder="Enter monthly income"
            required
          />
        </Section>

        {/* ================================== */}
        {/* KYC INFORMATION */}
        {/* ================================== */}

        <Section
          icon={ShieldCheck}
          title="KYC Information"
          description="Enter customer identity verification details."
        >
          <FormInput
            {...fieldProps}
            name="panNumber"
            label="PAN Number"
            placeholder="ABCDE1234F"
            maxLength={10}
            className="uppercase"
          />

          <FormInput
            {...fieldProps}
            name="aadhaarReference"
            label="Aadhaar KYC Reference"
            placeholder="Enter secure KYC reference"
          />
        </Section>

        {/* ================================== */}
        {/* BANK ACCOUNT INFORMATION */}
        {/* ================================== */}

        <Section
          icon={Landmark}
          title="Bank Account Information"
          description="Enter bank account details for verification."
        >
          <FormInput
            {...fieldProps}
            name="accountHolderName"
            label="Account Holder Name"
            placeholder="Enter account holder name"
          />

          <FormInput
            {...fieldProps}
            name="bankName"
            label="Bank Name"
            placeholder="Enter bank name"
          />

          <FormInput
            {...fieldProps}
            name="accountNumber"
            label="Account Number"
            placeholder="Enter account number"
            inputMode="numeric"
          />

          <FormInput
            {...fieldProps}
            name="confirmAccountNumber"
            label="Confirm Account Number"
            placeholder="Re-enter account number"
            inputMode="numeric"
          />

          <FormInput
            {...fieldProps}
            name="ifscCode"
            label="IFSC Code"
            placeholder="ABCD0123456"
            maxLength={11}
            className="uppercase"
          />

          <FormSelect
            name="bankVerificationStatus"
            label="Verification Status"
            value={form.bankVerificationStatus}
            options={bankStatusOptions}
            disabled={submitting}
            onChange={(value) =>
              handleSelectChange("bankVerificationStatus", value)
            }
          />
        </Section>

        {/* ================================== */}
        {/* CUSTOMER DOCUMENTS */}
        {/* ================================== */}

        <Section
          icon={FileText}
          title="Customer Documents"
          description="Select relevant customer documents in PDF or image format."
        >
          {isEdit ? (
            <div className="col-span-full rounded-xl border border-border bg-muted/40 p-4">
              <p className="text-sm text-muted-foreground">
                Document replacement is not currently supported while editing
                customer details.
              </p>
            </div>
          ) : (
            <div
              className="
                col-span-full grid min-w-0
                grid-cols-1 gap-5
                md:grid-cols-2
                xl:grid-cols-3
              "
            >
              {documentFields.map((doc) => {
                const selectedFiles = documents[doc.key];

                const hasFiles = Array.isArray(selectedFiles)
                  ? selectedFiles.length > 0
                  : Boolean(selectedFiles);

                const Icon = doc.key === "photograph" ? Camera : Upload;

                return (
                  <div
                    key={doc.key}
                    className="
                      min-w-0 rounded-xl
                      border border-border
                      bg-background p-4
                      transition-colors
                      hover:border-primary/40
                    "
                  >
                    {/* DOCUMENT HEADER */}

                    <div className="mb-4 flex items-center gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon size={20} />
                      </div>

                      <label
                        htmlFor={`document-${doc.key}`}
                        className="text-sm font-semibold text-foreground"
                      >
                        {doc.label}
                      </label>
                    </div>

                    {/* FILE INPUT */}

                    <Input
                      id={`document-${doc.key}`}
                      type="file"
                      accept={doc.accept}
                      multiple={doc.multiple || false}
                      disabled={submitting}
                      onChange={(event) => handleFileChange(event, doc.key)}
                      className="
                        block h-auto w-full min-w-0
                        text-sm text-muted-foreground
                        file:mr-3 file:rounded-lg
                        file:border-0 file:bg-primary/10
                        file:px-3 file:py-2
                        file:font-medium file:text-primary
                        hover:file:bg-primary/20
                      "
                    />

                    {/* SELECTED FILE */}

                    {hasFiles && (
                      <div className="mt-3 rounded-lg bg-primary/5 px-3 py-2">
                        <p className="break-all text-xs font-medium text-primary">
                          {Array.isArray(selectedFiles)
                            ? `${selectedFiles.length} file(s) selected`
                            : selectedFiles.name}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Section>
      </fieldset>

      {/* ====================================== */}
      {/* FORM VALIDATION SUMMARY */}
      {/* ====================================== */}

      {Object.values(errors).some(Boolean) && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive"
        >
          Please correct the highlighted fields before submitting the customer
          form.
        </div>
      )}

      {/* ====================================== */}
      {/* FORM FOOTER */}
      {/* ====================================== */}

      <div
        className="
          sticky bottom-0 z-10
          flex flex-col-reverse
          items-stretch justify-end gap-3
          border-t border-border
          bg-card py-4
          sm:flex-row sm:items-center
        "
      >
        {/* CANCEL BUTTON */}

        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={submitting}
          className="
            inline-flex h-11
            items-center justify-center
            gap-2 px-6
          "
        >
          <X size={17} />
          Cancel
        </Button>

        {/* SUBMIT BUTTON */}

        <Button
          type="submit"
          disabled={
            submitting ||
            loadingProducts ||
            (!isEdit && Boolean(productError)) ||
            (!isEdit && loanProducts.length === 0)
          }
          className="
            inline-flex h-11
            items-center justify-center
            gap-2 px-6
          "
        >
          {submitting ? (
            <>
              <Spinner className="size-4" />
              Saving Customer...
            </>
          ) : (
            <>
              {isEdit ? <Save size={18} /> : <UserPlus size={18} />}

              {submitLabel || (isEdit ? "Update Customer" : "Create Customer")}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

// ============================================
// REUSABLE SECTION
// ============================================

function Section({ icon: Icon, title, description, children }) {
  return (
    <Card
      className="
        w-full min-w-0 overflow-hidden
        rounded-2xl
      "
    >
      {/* SECTION HEADER */}

      <div
        className="
          flex items-center gap-4
          border-b border-border
          px-4 py-4 sm:px-6
        "
      >
        <div
          className="
            flex size-11 shrink-0
            items-center justify-center
            rounded-xl bg-primary/10
            text-primary
          "
        >
          {Icon && <Icon size={22} />}
        </div>

        <div className="min-w-0">
          <h2 className="text-base font-bold text-foreground">{title}</h2>

          {description && (
            <p className="mt-1 text-sm leading-5 text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </div>

      {/* SECTION CONTENT */}

      <div
        className="
          grid w-full min-w-0
          grid-cols-1 gap-5
          p-4 sm:p-6
          md:grid-cols-2
          xl:grid-cols-3
        "
      >
        {children}
      </div>
    </Card>
  );
}

// ============================================
// REUSABLE FORM INPUT
// ============================================

function FormInput({
  name,
  label,
  form,
  errors,
  onChange,
  disabled,
  className = "",
  ...props
}) {
  const id = useId();

  const error = errors?.[name];

  return (
    <div className="w-full min-w-0 space-y-2">
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-foreground"
      >
        {label}
      </label>

      <Input
        {...props}
        id={id}
        name={name}
        value={form[name] ?? ""}
        onChange={onChange}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`
          ${inputClass}
          ${error ? "border-destructive" : ""}
          ${className}
        `}
      />

      {error && (
        <p id={`${id}-error`} className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

// ============================================
// REUSABLE FORM SELECT
// ============================================

function FormSelect({
  name,
  label,
  value,
  options,
  onChange,
  disabled,
  error,
}) {
  const id = useId();

  return (
    <div className="w-full min-w-0 space-y-2">
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-foreground"
      >
        {label}
      </label>

      <Select
        id={id}
        name={name}
        value={value}
        options={options}
        onChange={onChange}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`
          ${inputClass}
          ${error ? "border-destructive" : ""}
        `}
      />

      {error && (
        <p id={`${id}-error`} className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
