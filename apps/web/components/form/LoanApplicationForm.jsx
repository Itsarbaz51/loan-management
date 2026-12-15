"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  UserRound,
  Wallet,
  FileText,
  CarFront,
  Users,
  IndianRupee,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { api } from "@/lib/api";

const formatCurrency = (value) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
};
const initialForm = {
  customer: "",
  loanProduct: "",
  requestedAmount: "",
  purpose: "",
  tenure: "",
  tenureUnit: "MONTH",
  repaymentFrequency: "MONTHLY",

  financialDetails: {
    monthlyIncome: "",
    existingEmi: "0",
    employmentMonths: "",
  },

  vehicleDetails: {
    vehicleCategory: "TWO_WHEELER",
    vehicleCondition: "NEW",
    make: "",
    model: "",
    variant: "",
    manufacturingYear: "",
    registrationNumber: "",
    chassisNumber: "",
    engineNumber: "",
    invoiceValue: "",
    downPayment: "",
    dealerName: "",
    dealerId: "",
  },

  groupDetails: {
    groupName: "",
    groupCode: "",
    groupPurpose: "",
    members: [],
    liabilityType: "JOINT",
    totalGroupLoanAmount: "",
  },
};

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-primary";

const labelClass = "mb-1.5 block text-sm font-medium text-foreground";

function SectionTitle({ icon: Icon, title, description }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <div className="rounded-lg bg-primary/10 p-2 text-primary">
        <Icon size={20} />
      </div>

      <div>
        <h3 className="font-semibold text-foreground">{title}</h3>

        {description && (
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        )}
      </div>
    </div>
  );
}

function FormField({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
  placeholder = "",
  children,
  min,
  max,
}) {
  return (
    <div>
      <label htmlFor={name} className={labelClass}>
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      {children || (
        <input
          id={name}
          name={name}
          type={type}
          value={value ?? ""}
          onChange={onChange}
          required={required}
          placeholder={placeholder}
          min={min}
          max={max}
          className={inputClass}
        />
      )}
    </div>
  );
}

export default function LoanApplicationForm({ initialData = null, onSuccess }) {
  const router = useRouter();

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);

  const [form, setForm] = useState(initialForm);

  const [loadingData, setLoadingData] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const selectedProduct = products.find(
    (product) => product._id === form.loanProduct,
  );

  const loanType = selectedProduct?.loanType || "";

  // ============================================
  // FETCH CUSTOMERS AND LOAN PRODUCTS
  // ============================================

  useEffect(() => {
    const controller = new AbortController();

    const fetchFormData = async () => {
      try {
        setLoadingData(true);
        setError("");

        const [customerResponse, productResponse] = await Promise.all([
          api("/customers?limit=100", {
            signal: controller.signal,
          }),

          api("/loan-products?limit=100", {
            signal: controller.signal,
          }),
        ]);

        if (controller.signal.aborted) return;

        const customerList = Array.isArray(customerResponse.data)
          ? customerResponse.data
          : [];

        const productList = Array.isArray(productResponse.data)
          ? productResponse.data
          : [];

        setCustomers(customerList);
        setProducts(
          productList.filter((product) => product.isActive !== false),
        );
      } catch (err) {
        if (err.name === "AbortError") return;

        setError(err.message || "Unable to load customers and products.");
      } finally {
        if (!controller.signal.aborted) {
          setLoadingData(false);
        }
      }
    };

    fetchFormData();

    return () => controller.abort();
  }, []);

  // ============================================
  // INITIAL DATA FOR EDIT MODE
  // ============================================

  useEffect(() => {
    if (!initialData) return;

    setForm({
      ...initialForm,
      ...initialData,

      customer:
        typeof initialData.customer === "object"
          ? initialData.customer?._id || ""
          : initialData.customer || "",

      loanProduct:
        typeof initialData.loanProduct === "object"
          ? initialData.loanProduct?._id || ""
          : initialData.loanProduct || "",

      financialDetails: {
        ...initialForm.financialDetails,
        ...initialData.financialDetails,
      },

      vehicleDetails: {
        ...initialForm.vehicleDetails,
        ...initialData.vehicleDetails,
      },

      groupDetails: {
        ...initialForm.groupDetails,
        ...initialData.groupDetails,
      },
    });
  }, [initialData]);

  // ============================================
  // BASIC FIELD HANDLER
  // ============================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ============================================
  // NESTED FIELD HANDLER
  // ============================================

  const handleNestedChange = (section, field, value) => {
    setForm((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  // ============================================
  // SUBMIT APPLICATION
  // ============================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");

      if (!form.customer || !form.loanProduct) {
        setError("Please select customer and loan product.");
        return;
      }

      const payload = {
        customer: form.customer,
        loanProduct: form.loanProduct,
        requestedAmount: Number(form.requestedAmount),
        purpose: form.purpose.trim(),
        tenure: Number(form.tenure),
        tenureUnit: form.tenureUnit,
        repaymentFrequency: form.repaymentFrequency,

        ...(loanType === "PERSONAL" && {
          financialDetails: {
            monthlyIncome: Number(form.financialDetails.monthlyIncome),
            existingEmi: Number(form.financialDetails.existingEmi || 0),
            employmentMonths: Number(form.financialDetails.employmentMonths),
          },
        }),

        ...(loanType === "VEHICLE" && {
          vehicleDetails: {
            ...form.vehicleDetails,
            manufacturingYear: Number(form.vehicleDetails.manufacturingYear),
            invoiceValue: Number(form.vehicleDetails.invoiceValue),
            downPayment: Number(form.vehicleDetails.downPayment),
          },
        }),

        ...(loanType === "GROUP" && {
          groupDetails: {
            ...form.groupDetails,
            totalGroupLoanAmount: Number(
              form.groupDetails.totalGroupLoanAmount || form.requestedAmount,
            ),
            members: form.groupDetails.members.map((member) => ({
              ...member,
              allocatedLoanAmount: Number(member.allocatedLoanAmount),
              monthlyIncome: Number(member.monthlyIncome),
              existingEmi: Number(member.existingEmi || 0),
            })),
          },
        }),
      };

      let response;

      if (initialData?._id) {
        response = await api(`/loan-application/${initialData._id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        response = await api("/loan-application", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      if (onSuccess) {
        onSuccess(response.data);
      } else {
        router.push("/dashboard/loan-applications");
      }
    } catch (err) {
      setError(err.message || "Unable to save loan application.");
    } finally {
      setSubmitting(false);
    }
  };

  // ============================================
  // LOADING
  // ============================================

  if (loadingData) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <LoaderCircle size={28} className="animate-spin text-primary" />
      </div>
    );
  }

  // ============================================
  // FORM UI
  // ============================================

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {/* CUSTOMER AND PRODUCT */}

      <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
        <SectionTitle
          icon={UserRound}
          title="Customer & Loan Product"
          description="Select the customer and loan product for this application."
        />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <FormField label="Customer" name="customer" required>
            <select
              id="customer"
              value={form.customer}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  customer: e.target.value,
                }))
              }
              required
              className={inputClass}
            >
              <option value="">Select Customer</option>

              {customers.map((customer) => (
                <option key={customer._id} value={customer._id}>
                  {customer.firstName} {customer.lastName}
                  {" - "}
                  {customer.customerId}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Loan Product" name="loanProduct" required>
            <select
              id="loanProduct"
              value={form.loanProduct}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  loanProduct: e.target.value,
                  requestedAmount: "",
                  tenure: "",
                }))
              }
              required
              className={inputClass}
            >
              <option value="">Select Loan Product</option>

              {products.map((product) => (
                <option key={product._id} value={product._id}>
                  {product.productName} ({product.loanType})
                </option>
              ))}
            </select>
          </FormField>
        </div>

        {selectedProduct && (
          <div className="mt-4 rounded-lg bg-primary/5 p-4">
            <p className="text-sm font-semibold text-primary">
              {selectedProduct.productName}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Product Code: {selectedProduct.productCode}
              {" | "}
              Loan Type: {selectedProduct.loanType}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Amount Range: {formatCurrency(selectedProduct.minLoanAmount)}
              {" - "}
              {formatCurrency(selectedProduct.maxLoanAmount)}
            </p>
          </div>
        )}
      </div>

      {/* LOAN DETAILS */}

      <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
        <SectionTitle
          icon={Wallet}
          title="Loan Details"
          description="Enter the requested loan amount and repayment details."
        />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <FormField
            label="Requested Amount"
            name="requestedAmount"
            type="number"
            value={form.requestedAmount}
            onChange={handleChange}
            required
            min={selectedProduct?.minLoanAmount || 1}
            max={selectedProduct?.maxLoanAmount}
            placeholder="Enter loan amount"
          />

          <FormField
            label="Tenure"
            name="tenure"
            type="number"
            value={form.tenure}
            onChange={handleChange}
            required
            min={selectedProduct?.minTenure || 1}
            max={selectedProduct?.maxTenure}
            placeholder="Enter tenure"
          />

          <FormField label="Tenure Unit" name="tenureUnit">
            <select
              id="tenureUnit"
              value={form.tenureUnit}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="MONTH">Month</option>
              <option value="YEAR">Year</option>
            </select>
          </FormField>

          <FormField label="Repayment Frequency" name="repaymentFrequency">
            <select
              id="repaymentFrequency"
              value={form.repaymentFrequency}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="WEEKLY">Weekly</option>
              <option value="BIWEEKLY">Biweekly</option>
              <option value="MONTHLY">Monthly</option>
            </select>
          </FormField>

          <div className="md:col-span-2">
            <FormField
              label="Loan Purpose"
              name="purpose"
              value={form.purpose}
              onChange={handleChange}
              required
              placeholder="Why is the customer applying for this loan?"
            />
          </div>
        </div>
      </div>

      {/* PERSONAL LOAN DETAILS */}

      {loanType === "PERSONAL" && (
        <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
          <SectionTitle
            icon={UserRound}
            title="Personal Loan Details"
            description="Financial and employment information."
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <FormField
              label="Monthly Income"
              name="monthlyIncome"
              type="number"
              value={form.financialDetails.monthlyIncome}
              onChange={(e) =>
                handleNestedChange(
                  "financialDetails",
                  "monthlyIncome",
                  e.target.value,
                )
              }
              required
              placeholder="Enter monthly income"
            />

            <FormField
              label="Existing EMI"
              name="existingEmi"
              type="number"
              value={form.financialDetails.existingEmi}
              onChange={(e) =>
                handleNestedChange(
                  "financialDetails",
                  "existingEmi",
                  e.target.value,
                )
              }
              placeholder="Enter existing EMI"
            />

            <FormField
              label="Employment Duration (Months)"
              name="employmentMonths"
              type="number"
              value={form.financialDetails.employmentMonths}
              onChange={(e) =>
                handleNestedChange(
                  "financialDetails",
                  "employmentMonths",
                  e.target.value,
                )
              }
              required
              placeholder="Enter employment duration"
            />
          </div>
        </div>
      )}

      {/* VEHICLE LOAN DETAILS */}

      {loanType === "VEHICLE" && (
        <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
          <SectionTitle
            icon={CarFront}
            title="Vehicle Details"
            description="Enter the vehicle information for this loan."
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <FormField label="Vehicle Category" name="vehicleCategory">
              <select
                id="vehicleCategory"
                value={form.vehicleDetails.vehicleCategory}
                onChange={(e) =>
                  handleNestedChange(
                    "vehicleDetails",
                    "vehicleCategory",
                    e.target.value,
                  )
                }
                className={inputClass}
              >
                <option value="TWO_WHEELER">Two Wheeler</option>
                <option value="FOUR_WHEELER">Four Wheeler</option>
                <option value="COMMERCIAL">Commercial</option>
              </select>
            </FormField>

            <FormField label="Vehicle Condition" name="vehicleCondition">
              <select
                id="vehicleCondition"
                value={form.vehicleDetails.vehicleCondition}
                onChange={(e) =>
                  handleNestedChange(
                    "vehicleDetails",
                    "vehicleCondition",
                    e.target.value,
                  )
                }
                className={inputClass}
              >
                <option value="NEW">New</option>
                <option value="USED">Used</option>
              </select>
            </FormField>

            {[
              ["make", "Vehicle Make"],
              ["model", "Vehicle Model"],
              ["variant", "Vehicle Variant"],
              ["manufacturingYear", "Manufacturing Year"],
              ["registrationNumber", "Registration Number"],
              ["chassisNumber", "Chassis Number"],
              ["engineNumber", "Engine Number"],
              ["invoiceValue", "Invoice Value"],
              ["downPayment", "Down Payment"],
              ["dealerName", "Dealer Name"],
            ].map(([field, label]) => (
              <FormField
                key={field}
                label={label}
                name={field}
                type={
                  ["manufacturingYear", "invoiceValue", "downPayment"].includes(
                    field,
                  )
                    ? "number"
                    : "text"
                }
                value={form.vehicleDetails[field]}
                onChange={(e) =>
                  handleNestedChange("vehicleDetails", field, e.target.value)
                }
                required={[
                  "make",
                  "model",
                  "manufacturingYear",
                  "invoiceValue",
                  "downPayment",
                ].includes(field)}
                placeholder={`Enter ${label.toLowerCase()}`}
              />
            ))}
          </div>
        </div>
      )}

      {/* GROUP LOAN DETAILS */}

      {loanType === "GROUP" && (
        <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
          <SectionTitle
            icon={Users}
            title="Group Loan Details"
            description="Enter group information and member allocation."
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <FormField
              label="Group Name"
              name="groupName"
              value={form.groupDetails.groupName}
              onChange={(e) =>
                handleNestedChange("groupDetails", "groupName", e.target.value)
              }
              required
            />

            <FormField
              label="Group Code"
              name="groupCode"
              value={form.groupDetails.groupCode}
              onChange={(e) =>
                handleNestedChange("groupDetails", "groupCode", e.target.value)
              }
            />

            <FormField
              label="Group Purpose"
              name="groupPurpose"
              value={form.groupDetails.groupPurpose}
              onChange={(e) =>
                handleNestedChange(
                  "groupDetails",
                  "groupPurpose",
                  e.target.value,
                )
              }
            />

            <FormField
              label="Total Group Loan Amount"
              name="totalGroupLoanAmount"
              type="number"
              value={form.groupDetails.totalGroupLoanAmount}
              onChange={(e) =>
                handleNestedChange(
                  "groupDetails",
                  "totalGroupLoanAmount",
                  e.target.value,
                )
              }
              required
            />
          </div>

          <p className="mt-4 text-sm text-muted-foreground">
            Group member selection and loan allocation will be added in the next
            step.
          </p>
        </div>
      )}

      {/* FORM ACTIONS */}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => router.back()}
          disabled={submitting}
          className="rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground transition hover:bg-accent disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={submitting || loadingData}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting && <LoaderCircle size={17} className="animate-spin" />}

          {submitting
            ? "Saving..."
            : initialData
              ? "Update Application"
              : "Create Application"}
        </button>
      </div>
    </form>
  );
}
