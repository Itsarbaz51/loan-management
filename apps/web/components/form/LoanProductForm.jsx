"use client";

import { useId, useState } from "react";

import {
  UserRound,
  Users,
  Wallet,
  BriefcaseBusiness,
  FileText,
  CarFront,
  Bike,
  Truck,
  Settings2,
  IndianRupee,
  CalendarDays,
  ShieldCheck,
  Handshake,
  Info,
  PackagePlus,
  Save,
  Check,
  X,
} from "lucide-react";

// UI Components
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Spinner from "@/components/ui/Spinner";

// ============================================
// DEFAULT FORM DATA
// ============================================

const defaultForm = {
  productName: "",
  productCode: "",
  description: "",
  loanType: "PERSONAL",

  minLoanAmount: "",
  maxLoanAmount: "",
  interestRate: "",
  interestType: "REDUCING",

  minTenure: "",
  maxTenure: "",
  tenureUnit: "MONTH",

  processingFee: {
    type: "PERCENTAGE",
    value: "2",
  },

  repaymentFrequency: "MONTHLY",
  gracePeriodDays: "0",

  latePaymentPenalty: {
    type: "FIXED",
    value: "0",
  },

  personalConfig: {
    minAge: "21",
    maxAge: "60",
    minMonthlyIncome: "15000",
    maxExistingEmiRatio: "50",
    minEmploymentMonths: "6",
    bankStatementRequired: true,
    bankStatementMonths: "6",
  },

  vehicleConfig: {
    vehicleCategories: ["TWO_WHEELER"],
    minDownPaymentPercentage: "10",
    maxLtvPercentage: "90",
    vehicleCondition: "BOTH",
    maxUsedVehicleAgeYears: "10",
  },

  groupConfig: {
    minGroupMembers: "5",
    maxGroupMembers: "10",
    maxLoanPerMember: "25000",
    maxGroupLoanAmount: "250000",
    liabilityType: "JOINT",
    memberGuaranteeRequired: true,
  },
};

// ============================================
// SELECT OPTIONS
// ============================================

const loanTypes = [
  { value: "PERSONAL", label: "Personal Loan" },
  { value: "VEHICLE", label: "Vehicle Loan" },
  { value: "GROUP", label: "Group Loan (JLG)" },
];

const interestOptions = [
  { value: "REDUCING", label: "Reducing Balance" },
  { value: "FLAT", label: "Flat Rate" },
];

const frequencyOptions = [
  { value: "WEEKLY", label: "Weekly" },
  { value: "BIWEEKLY", label: "Bi-weekly" },
  { value: "MONTHLY", label: "Monthly" },
];

const feeTypeOptions = [
  { value: "PERCENTAGE", label: "Percentage (%)" },
  { value: "FIXED", label: "Fixed Amount (₹)" },
];

const tenureOptions = [
  { value: "MONTH", label: "Months" },
  { value: "YEAR", label: "Years" },
];

const vehicleConditionOptions = [
  { value: "NEW", label: "New Vehicles Only" },
  { value: "USED", label: "Used Vehicles Only" },
  { value: "BOTH", label: "New & Used Vehicles" },
];

const liabilityOptions = [
  { value: "JOINT", label: "Joint Liability" },
];

// ============================================
// VEHICLE CATEGORIES
// ============================================

const vehicleCategories = [
  {
    value: "TWO_WHEELER",
    label: "Two Wheeler",
    description: "Bike, Scooter etc.",
    icon: Bike,
  },
  {
    value: "FOUR_WHEELER",
    label: "Four Wheeler",
    description: "Car, SUV etc.",
    icon: CarFront,
  },
  {
    value: "COMMERCIAL",
    label: "Commercial Vehicle",
    description: "Truck, Bus etc.",
    icon: Truck,
  },
];

// ============================================
// COMMON STYLES
// ============================================

const inputClassName =
  "h-11 w-full min-w-0 rounded-xl text-sm";

const gridClassName =
  "grid w-full min-w-0 grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3";

const getChangeValue = (event) =>
  event?.target ? event.target.value : event;

const numberValue = (value) => {
  if (
    value === "" ||
    value === null ||
    value === undefined
  ) {
    return NaN;
  }

  return Number(value);
};

const validNumber = (value, min = 0, max = Infinity) => {
  const number = numberValue(value);

  return (
    Number.isFinite(number) &&
    number >= min &&
    number <= max
  );
};

const validInteger = (value, min = 0, max = Infinity) => {
  return (
    validNumber(value, min, max) &&
    Number.isInteger(numberValue(value))
  );
};

// ============================================
// INITIAL FORM DATA
// ============================================

function getInitialForm(initialData) {
  return {
    ...defaultForm,
    ...(initialData || {}),

    processingFee: {
      ...defaultForm.processingFee,
      ...initialData?.processingFee,
    },

    latePaymentPenalty: {
      ...defaultForm.latePaymentPenalty,
      ...initialData?.latePaymentPenalty,
    },

    personalConfig: {
      ...defaultForm.personalConfig,
      ...initialData?.personalConfig,
    },

    vehicleConfig: {
      ...defaultForm.vehicleConfig,
      ...initialData?.vehicleConfig,

      vehicleCategories: Array.isArray(
        initialData?.vehicleConfig?.vehicleCategories
      )
        ? [...initialData.vehicleConfig.vehicleCategories]
        : [...defaultForm.vehicleConfig.vehicleCategories],
    },

    groupConfig: {
      ...defaultForm.groupConfig,
      ...initialData?.groupConfig,
    },
  };
}

// ============================================
// REUSABLE SECTION
// ============================================

function Section({
  icon: Icon,
  title,
  description,
  children,
  fullWidth = false,
}) {
  return (
    <Card className="w-full min-w-0 overflow-hidden rounded-2xl border border-border bg-card shadow-sm">

      {/* Section Header */}

      <div className="flex items-start gap-3 border-b border-border px-4 py-4 sm:px-6">

        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon size={21} />
        </div>

        <div className="min-w-0">

          <h3 className="text-base font-semibold text-foreground">
            {title}
          </h3>

          {description && (
            <p className="mt-1 text-sm leading-5 text-muted-foreground">
              {description}
            </p>
          )}

        </div>

      </div>

      {/* Section Body */}

      <div
        className={`w-full min-w-0 p-4 sm:p-6 ${
          fullWidth ? "space-y-6" : gridClassName
        }`}
      >
        {children}
      </div>

    </Card>
  );
}

// ============================================
// REUSABLE SUB SECTION
// ============================================

function SubSection({
  icon: Icon,
  title,
  description,
  children,
}) {
  return (
    <section className="w-full min-w-0 space-y-4">

      <div className="flex items-start gap-3">

        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon size={18} />
        </div>

        <div className="min-w-0">

          <h4 className="text-sm font-semibold text-foreground">
            {title}
          </h4>

          {description && (
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              {description}
            </p>
          )}

        </div>

      </div>

      {children}

    </section>
  );
}

// ============================================
// REUSABLE INPUT FIELD
// ============================================

function FormInput({
  label,
  value,
  onChange,
  helpText,
  required = false,
  fullWidth = false,
  ...props
}) {
  const id = useId();

  return (
    <div
      className={`min-w-0 space-y-2 ${
        fullWidth ? "col-span-full" : ""
      }`}
    >

      <label
        htmlFor={id}
        className="block text-sm font-medium text-foreground"
      >
        {label}

        {required && (
          <span className="ml-1 text-destructive">
            *
          </span>
        )}
      </label>

      <Input
        {...props}
        id={id}
        value={value ?? ""}
        onChange={(event) =>
          onChange?.(getChangeValue(event))
        }
        required={required}
        aria-describedby={
          helpText ? `${id}-help` : undefined
        }
        className={inputClassName}
      />

      {helpText && (
        <p
          id={`${id}-help`}
          className="text-xs leading-5 text-muted-foreground"
        >
          {helpText}
        </p>
      )}

    </div>
  );
}

// ============================================
// REUSABLE SELECT FIELD
// ============================================

function FormSelect({
  label,
  value,
  onChange,
  options,
  required = false,
  fullWidth = false,
}) {
  const id = useId();

  return (
    <div
      className={`min-w-0 space-y-2 ${
        fullWidth ? "col-span-full" : ""
      }`}
    >

      <label
        htmlFor={id}
        className="block text-sm font-medium text-foreground"
      >
        {label}

        {required && (
          <span className="ml-1 text-destructive">
            *
          </span>
        )}
      </label>

      <Select
        id={id}
        value={value}
        options={options}
        required={required}
        onChange={(event) =>
          onChange?.(getChangeValue(event))
        }
        className={inputClassName}
      />

    </div>
  );
}

// ============================================
// REUSABLE CHECKBOX FIELD
// ============================================

function FormCheckbox({
  label,
  description,
  checked,
  onChange,
}) {
  return (
    <label className="flex w-full cursor-pointer items-start gap-3 rounded-xl border border-border bg-secondary/30 p-4">

      <input
        type="checkbox"
        checked={Boolean(checked)}
        onChange={(event) =>
          onChange?.(event.target.checked)
        }
        className="mt-0.5 size-4 shrink-0 rounded border-border accent-primary focus-visible:outline-2 focus-visible:outline-primary"
      />

      <div className="min-w-0">

        <span className="block text-sm font-medium text-foreground">
          {label}
        </span>

        {description && (
          <span className="mt-1 block text-xs leading-5 text-muted-foreground">
            {description}
          </span>
        )}

      </div>

    </label>
  );
}

// ============================================
// MAIN LOAN PRODUCT FORM
// ============================================

export default function LoanProductForm({
  initialData = null,
  onSubmit,
  onCancel,
  submitting = false,
  submitLabel,
}) {
  const [form, setForm] = useState(() =>
    getInitialForm(initialData)
  );

  const [formError, setFormError] = useState("");

  const isEdit = Boolean(initialData);

  const buttonLabel =
    submitLabel ||
    (isEdit
      ? "Update Loan Product"
      : "Create Loan Product");

  // ==========================================
  // UPDATE COMMON FIELD
  // ==========================================

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setFormError("");
  };

  // ==========================================
  // UPDATE NESTED FIELD
  // ==========================================

  const updateNestedField = (
    section,
    field,
    value
  ) => {
    setForm((previous) => ({
      ...previous,

      [section]: {
        ...previous[section],
        [field]: value,
      },
    }));

    setFormError("");
  };

  // ==========================================
  // CONFIGURATION DATA
  // ==========================================

  const personal = form.personalConfig;
  const vehicle = form.vehicleConfig;
  const group = form.groupConfig;

  const updatePersonal = (field, value) => {
    updateNestedField(
      "personalConfig",
      field,
      value
    );
  };

  const updateVehicle = (field, value) => {
    updateNestedField(
      "vehicleConfig",
      field,
      value
    );
  };

  const updateGroup = (field, value) => {
    updateNestedField(
      "groupConfig",
      field,
      value
    );
  };

  // ==========================================
  // TOGGLE VEHICLE CATEGORY
  // ==========================================

  const toggleVehicleCategory = (category) => {
    setForm((previous) => {
      const selected =
        previous.vehicleConfig.vehicleCategories || [];

      const updated = selected.includes(category)
        ? selected.filter((item) => item !== category)
        : [...selected, category];

      return {
        ...previous,

        vehicleConfig: {
          ...previous.vehicleConfig,
          vehicleCategories: updated,
        },
      };
    });

    setFormError("");
  };

  // ==========================================
  // GROUP LOAN CAPACITY
  // ==========================================

  const groupLoanCapacity =
    Number(group.maxLoanPerMember || 0) *
    Number(group.maxGroupMembers || 0);

  // ==========================================
  // FORM VALIDATION
  // ==========================================

  const validateForm = () => {
    // Basic Information

    if (
      !form.productName?.trim() ||
      form.productName.trim().length < 3
    ) {
      return "Product name must contain at least 3 characters.";
    }

    if (form.productName.trim().length > 100) {
      return "Product name cannot exceed 100 characters.";
    }

    if (!form.productCode?.trim()) {
      return "Product code is required.";
    }

    if (
      !loanTypes.some(
        (item) => item.value === form.loanType
      )
    ) {
      return "Please select a valid loan type.";
    }

    // Loan Amount

    if (
      !validNumber(form.minLoanAmount, 1) ||
      !validNumber(form.maxLoanAmount, 1)
    ) {
      return "Please enter valid minimum and maximum loan amounts.";
    }

    if (
      numberValue(form.minLoanAmount) >
      numberValue(form.maxLoanAmount)
    ) {
      return "Minimum loan amount cannot exceed maximum loan amount.";
    }

    // Interest

    if (!validNumber(form.interestRate, 0.01)) {
      return "Interest rate must be greater than zero.";
    }

    if (
      !interestOptions.some(
        (item) => item.value === form.interestType
      )
    ) {
      return "Please select a valid interest type.";
    }

    // Tenure

    if (
      !validInteger(form.minTenure, 1) ||
      !validInteger(form.maxTenure, 1)
    ) {
      return "Loan tenure must be a positive whole number.";
    }

    if (
      numberValue(form.minTenure) >
      numberValue(form.maxTenure)
    ) {
      return "Minimum tenure cannot exceed maximum tenure.";
    }

    if (
      !tenureOptions.some(
        (item) => item.value === form.tenureUnit
      )
    ) {
      return "Please select a valid tenure unit.";
    }

    // Repayment

    if (
      !frequencyOptions.some(
        (item) =>
          item.value === form.repaymentFrequency
      )
    ) {
      return "Please select a valid repayment frequency.";
    }

    if (!validInteger(form.gracePeriodDays, 0)) {
      return "Please enter a valid grace period.";
    }

    // Fees & Penalties

    if (
      !feeTypeOptions.some(
        (item) =>
          item.value === form.processingFee.type
      )
    ) {
      return "Please select a valid processing fee type.";
    }

    if (
      !validNumber(
        form.processingFee.value,
        0,
        form.processingFee.type === "PERCENTAGE"
          ? 100
          : Infinity
      )
    ) {
      return "Please enter a valid processing fee.";
    }

    if (
      !feeTypeOptions.some(
        (item) =>
          item.value === form.latePaymentPenalty.type
      )
    ) {
      return "Please select a valid penalty type.";
    }

    if (
      !validNumber(
        form.latePaymentPenalty.value,
        0,
        form.latePaymentPenalty.type === "PERCENTAGE"
          ? 100
          : Infinity
      )
    ) {
      return "Please enter a valid late payment penalty.";
    }

    // ========================================
    // PERSONAL LOAN VALIDATION
    // ========================================

    if (form.loanType === "PERSONAL") {
      if (
        !validInteger(personal.minAge, 18, 100) ||
        !validInteger(personal.maxAge, 18, 100)
      ) {
        return "Age must be between 18 and 100 years.";
      }

      if (
        numberValue(personal.minAge) >
        numberValue(personal.maxAge)
      ) {
        return "Minimum age cannot exceed maximum age.";
      }

      if (
        !validNumber(personal.minMonthlyIncome, 0)
      ) {
        return "Please enter a valid minimum monthly income.";
      }

      if (
        !validNumber(
          personal.maxExistingEmiRatio,
          0,
          100
        )
      ) {
        return "Existing EMI ratio must be between 0 and 100%.";
      }

      if (
        !validInteger(
          personal.minEmploymentMonths,
          0
        )
      ) {
        return "Please enter valid employment months.";
      }

      if (
        personal.bankStatementRequired &&
        !validInteger(
          personal.bankStatementMonths,
          1
        )
      ) {
        return "Bank statement duration must be at least 1 month.";
      }
    }

    // ========================================
    // VEHICLE LOAN VALIDATION
    // ========================================

    if (form.loanType === "VEHICLE") {
      if (
        !Array.isArray(vehicle.vehicleCategories) ||
        vehicle.vehicleCategories.length === 0
      ) {
        return "Select at least one vehicle category.";
      }

      if (
        vehicle.vehicleCategories.some(
          (category) =>
            !vehicleCategories.some(
              (item) => item.value === category
            )
        )
      ) {
        return "Invalid vehicle category selected.";
      }

      if (
        !vehicleConditionOptions.some(
          (item) =>
            item.value === vehicle.vehicleCondition
        )
      ) {
        return "Please select a valid vehicle condition.";
      }

      if (
        !validNumber(
          vehicle.minDownPaymentPercentage,
          0,
          100
        )
      ) {
        return "Down payment must be between 0 and 100%.";
      }

      if (
        !validNumber(
          vehicle.maxLtvPercentage,
          0,
          100
        )
      ) {
        return "Maximum LTV must be between 0 and 100%.";
      }

      if (
        vehicle.vehicleCondition !== "NEW" &&
        !validInteger(
          vehicle.maxUsedVehicleAgeYears,
          0
        )
      ) {
        return "Please enter a valid used vehicle age.";
      }
    }

    // ========================================
    // GROUP LOAN VALIDATION
    // ========================================

    if (form.loanType === "GROUP") {
      if (
        !validInteger(group.minGroupMembers, 1) ||
        !validInteger(group.maxGroupMembers, 1)
      ) {
        return "Please enter valid group member counts.";
      }

      if (
        numberValue(group.minGroupMembers) >
        numberValue(group.maxGroupMembers)
      ) {
        return "Minimum group members cannot exceed maximum group members.";
      }

      if (
        !validNumber(group.maxLoanPerMember, 1) ||
        !validNumber(group.maxGroupLoanAmount, 1)
      ) {
        return "Group loan limits must be greater than zero.";
      }

      if (
        numberValue(group.maxGroupLoanAmount) >
        groupLoanCapacity
      ) {
        return "Maximum group loan amount exceeds total member lending capacity.";
      }

      if (
        numberValue(form.maxLoanAmount) >
        numberValue(group.maxGroupLoanAmount)
      ) {
        return "Maximum product loan amount cannot exceed maximum group loan amount.";
      }

      if (group.liabilityType !== "JOINT") {
        return "Please select a valid liability type.";
      }
    }

    return "";
  };

  // ==========================================
  // BUILD API PAYLOAD
  // ==========================================

  const buildPayload = () => {
    const payload = {
      productName: form.productName.trim(),

      productCode: form.productCode
        .trim()
        .toUpperCase(),

      description: (form.description || "").trim(),

      loanType: form.loanType,

      minLoanAmount: Number(form.minLoanAmount),

      maxLoanAmount: Number(form.maxLoanAmount),

      interestRate: Number(form.interestRate),

      interestType: form.interestType,

      minTenure: Number(form.minTenure),

      maxTenure: Number(form.maxTenure),

      tenureUnit: form.tenureUnit,

      repaymentFrequency: form.repaymentFrequency,

      gracePeriodDays: Number(form.gracePeriodDays),

      processingFee: {
        type: form.processingFee.type,
        value: Number(form.processingFee.value),
      },

      latePaymentPenalty: {
        type: form.latePaymentPenalty.type,
        value: Number(form.latePaymentPenalty.value),
      },
    };

    // Personal Loan Payload

    if (form.loanType === "PERSONAL") {
      payload.personalConfig = {
        minAge: Number(personal.minAge),

        maxAge: Number(personal.maxAge),

        minMonthlyIncome: Number(
          personal.minMonthlyIncome
        ),

        maxExistingEmiRatio: Number(
          personal.maxExistingEmiRatio
        ),

        minEmploymentMonths: Number(
          personal.minEmploymentMonths
        ),

        bankStatementRequired: Boolean(
          personal.bankStatementRequired
        ),

        bankStatementMonths:
          personal.bankStatementRequired
            ? Number(personal.bankStatementMonths)
            : 0,
      };
    }

    // Vehicle Loan Payload

    if (form.loanType === "VEHICLE") {
      payload.vehicleConfig = {
        vehicleCategories: [
          ...vehicle.vehicleCategories,
        ],

        minDownPaymentPercentage: Number(
          vehicle.minDownPaymentPercentage
        ),

        maxLtvPercentage: Number(
          vehicle.maxLtvPercentage
        ),

        vehicleCondition: vehicle.vehicleCondition,

        maxUsedVehicleAgeYears:
          vehicle.vehicleCondition === "NEW"
            ? 0
            : Number(vehicle.maxUsedVehicleAgeYears),
      };
    }

    // Group Loan Payload

    if (form.loanType === "GROUP") {
      payload.groupConfig = {
        minGroupMembers: Number(
          group.minGroupMembers
        ),

        maxGroupMembers: Number(
          group.maxGroupMembers
        ),

        maxLoanPerMember: Number(
          group.maxLoanPerMember
        ),

        maxGroupLoanAmount: Number(
          group.maxGroupLoanAmount
        ),

        liabilityType: group.liabilityType,

        memberGuaranteeRequired: Boolean(
          group.memberGuaranteeRequired
        ),
      };
    }

    return payload;
  };

  // ==========================================
  // HANDLE SUBMIT
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setFormError("");

    const validationError = validateForm();

    if (validationError) {
      setFormError(validationError);
      return;
    }

    try {
      if (typeof onSubmit !== "function") {
        throw new Error(
          "Submit handler is not configured."
        );
      }

      await onSubmit(buildPayload());

    } catch (error) {
      setFormError(
        error?.message ||
          "Unable to save loan product."
      );
    }
  };

  // ==========================================
  // FORM UI
  // ==========================================

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full min-w-0 space-y-6"
      noValidate
    >

      <fieldset
        disabled={submitting}
        className="w-full min-w-0 space-y-6 disabled:opacity-70"
      >

        {/* ================================== */}
        {/* BASIC INFORMATION */}
        {/* ================================== */}

        <Section
          icon={FileText}
          title="Basic Information"
          description="Enter the basic details of your loan product."
        >

          <FormInput
            label="Product Name"
            placeholder="e.g. Personal Loan"
            value={form.productName}
            onChange={(value) =>
              updateField("productName", value)
            }
            required
            maxLength={100}
          />

          <FormInput
            label="Product Code"
            placeholder="e.g. PL001"
            value={form.productCode}
            onChange={(value) =>
              updateField(
                "productCode",
                value.toUpperCase()
              )
            }
            required
          />

          <FormSelect
            label="Loan Type"
            value={form.loanType}
            options={loanTypes}
            onChange={(value) =>
              updateField("loanType", value)
            }
            required
          />

          <FormInput
            label="Description"
            placeholder="Write a short description of this loan product"
            value={form.description}
            onChange={(value) =>
              updateField("description", value)
            }
            fullWidth
          />

        </Section>

        {/* ================================== */}
        {/* LOAN AMOUNT & INTEREST */}
        {/* ================================== */}

        <Section
          icon={IndianRupee}
          title="Loan Amount & Interest"
          description="Configure eligible loan amounts and interest calculation."
        >

          <FormInput
            label="Minimum Loan Amount (₹)"
            type="number"
            min="1"
            placeholder="10000"
            value={form.minLoanAmount}
            onChange={(value) =>
              updateField("minLoanAmount", value)
            }
            required
          />

          <FormInput
            label="Maximum Loan Amount (₹)"
            type="number"
            min="1"
            placeholder="100000"
            value={form.maxLoanAmount}
            onChange={(value) =>
              updateField("maxLoanAmount", value)
            }
            required
          />

          <FormInput
            label="Interest Rate (%)"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="18"
            value={form.interestRate}
            onChange={(value) =>
              updateField("interestRate", value)
            }
            required
          />

          <FormSelect
            label="Interest Type"
            value={form.interestType}
            options={interestOptions}
            onChange={(value) =>
              updateField("interestType", value)
            }
            required
          />

        </Section>

        {/* ================================== */}
        {/* TENURE & REPAYMENT */}
        {/* ================================== */}

        <Section
          icon={CalendarDays}
          title="Tenure & Repayment"
          description="Set loan duration and repayment schedule."
        >

          <FormInput
            label="Minimum Tenure"
            type="number"
            min="1"
            placeholder="6"
            value={form.minTenure}
            onChange={(value) =>
              updateField("minTenure", value)
            }
            required
          />

          <FormInput
            label="Maximum Tenure"
            type="number"
            min="1"
            placeholder="24"
            value={form.maxTenure}
            onChange={(value) =>
              updateField("maxTenure", value)
            }
            required
          />

          <FormSelect
            label="Tenure Unit"
            value={form.tenureUnit}
            options={tenureOptions}
            onChange={(value) =>
              updateField("tenureUnit", value)
            }
            required
          />

          <FormSelect
            label="Repayment Frequency"
            value={form.repaymentFrequency}
            options={frequencyOptions}
            onChange={(value) =>
              updateField(
                "repaymentFrequency",
                value
              )
            }
            required
          />

          <FormInput
            label="Grace Period (Days)"
            type="number"
            min="0"
            placeholder="0"
            value={form.gracePeriodDays}
            onChange={(value) =>
              updateField("gracePeriodDays", value)
            }
          />

        </Section>

        {/* ================================== */}
        {/* FEES & PENALTIES */}
        {/* ================================== */}

        <Section
          icon={Settings2}
          title="Fees & Penalties"
          description="Configure processing fees and late payment penalties."
        >

          <FormSelect
            label="Processing Fee Type"
            value={form.processingFee.type}
            options={feeTypeOptions}
            onChange={(value) =>
              updateNestedField(
                "processingFee",
                "type",
                value
              )
            }
          />

          <FormInput
            label={
              form.processingFee.type === "FIXED"
                ? "Processing Fee (₹)"
                : "Processing Fee (%)"
            }
            type="number"
            min="0"
            step="0.01"
            value={form.processingFee.value}
            onChange={(value) =>
              updateNestedField(
                "processingFee",
                "value",
                value
              )
            }
            required
          />

          <FormSelect
            label="Late Payment Penalty Type"
            value={form.latePaymentPenalty.type}
            options={feeTypeOptions}
            onChange={(value) =>
              updateNestedField(
                "latePaymentPenalty",
                "type",
                value
              )
            }
          />

          <FormInput
            label={
              form.latePaymentPenalty.type === "FIXED"
                ? "Late Payment Penalty (₹)"
                : "Late Payment Penalty (%)"
            }
            type="number"
            min="0"
            step="0.01"
            value={form.latePaymentPenalty.value}
            onChange={(value) =>
              updateNestedField(
                "latePaymentPenalty",
                "value",
                value
              )
            }
          />

        </Section>

        {/* ================================== */}
        {/* PERSONAL LOAN CONFIGURATION */}
        {/* ================================== */}

        {form.loanType === "PERSONAL" && (
          <Section
            icon={UserRound}
            title="Personal Loan Configuration"
            description="Configure personal loan eligibility and documentation requirements."
            fullWidth
          >

            {/* Age Eligibility */}

            <SubSection
              icon={UserRound}
              title="Age Eligibility"
              description="Define the eligible customer age range."
            >

              <div className={gridClassName}>

                <FormInput
                  label="Minimum Age (Years)"
                  type="number"
                  min="18"
                  max="100"
                  placeholder="21"
                  value={personal.minAge}
                  onChange={(value) =>
                    updatePersonal("minAge", value)
                  }
                  required
                />

                <FormInput
                  label="Maximum Age (Years)"
                  type="number"
                  min="18"
                  max="100"
                  placeholder="60"
                  value={personal.maxAge}
                  onChange={(value) =>
                    updatePersonal("maxAge", value)
                  }
                  required
                />

              </div>

            </SubSection>

            <div className="border-t border-border" />

            {/* Income & Repayment */}

            <SubSection
              icon={Wallet}
              title="Income & Repayment Eligibility"
              description="Configure minimum income and existing EMI limits."
            >

              <div className={gridClassName}>

                <FormInput
                  label="Minimum Monthly Income (₹)"
                  type="number"
                  min="0"
                  placeholder="15000"
                  value={personal.minMonthlyIncome}
                  onChange={(value) =>
                    updatePersonal(
                      "minMonthlyIncome",
                      value
                    )
                  }
                  required
                />

                <FormInput
                  label="Maximum Existing EMI Ratio (%)"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  placeholder="50"
                  value={personal.maxExistingEmiRatio}
                  onChange={(value) =>
                    updatePersonal(
                      "maxExistingEmiRatio",
                      value
                    )
                  }
                  helpText="Maximum percentage of monthly income allowed for existing EMIs."
                  required
                />

              </div>

            </SubSection>

            <div className="border-t border-border" />

            {/* Employment Eligibility */}

            <SubSection
              icon={BriefcaseBusiness}
              title="Employment Eligibility"
              description="Define minimum employment or business stability requirements."
            >

              <div className={gridClassName}>

                <FormInput
                  label="Minimum Employment / Business Stability (Months)"
                  type="number"
                  min="0"
                  placeholder="6"
                  value={personal.minEmploymentMonths}
                  onChange={(value) =>
                    updatePersonal(
                      "minEmploymentMonths",
                      value
                    )
                  }
                  helpText="Minimum period of employment or business activity."
                  required
                />

              </div>

            </SubSection>

            <div className="border-t border-border" />

            {/* Bank Statement */}

            <SubSection
              icon={FileText}
              title="Bank Statement Requirements"
              description="Configure mandatory bank statement requirements."
            >

              <FormCheckbox
                label="Bank statement is mandatory"
                description="Require customers to submit bank statements for financial verification."
                checked={personal.bankStatementRequired}
                onChange={(value) =>
                  updatePersonal(
                    "bankStatementRequired",
                    value
                  )
                }
              />

              {personal.bankStatementRequired && (
                <div className={gridClassName}>

                  <FormInput
                    label="Required Bank Statement Duration (Months)"
                    type="number"
                    min="1"
                    placeholder="6"
                    value={personal.bankStatementMonths}
                    onChange={(value) =>
                      updatePersonal(
                        "bankStatementMonths",
                        value
                      )
                    }
                    required
                  />

                </div>
              )}

            </SubSection>

          </Section>
        )}

        {/* ================================== */}
        {/* VEHICLE LOAN CONFIGURATION */}
        {/* ================================== */}

        {form.loanType === "VEHICLE" && (
          <Section
            icon={CarFront}
            title="Vehicle Loan Configuration"
            description="Configure vehicle categories, condition and financing limits."
            fullWidth
          >

            {/* Vehicle Categories */}

            <SubSection
              icon={CarFront}
              title="Vehicle Categories"
              description="Select the vehicle categories allowed under this loan product."
            >

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

                {vehicleCategories.map((category) => {
                  const Icon = category.icon;

                  const selected =
                    vehicle.vehicleCategories.includes(
                      category.value
                    );

                  return (
                    <button
                      key={category.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        toggleVehicleCategory(
                          category.value
                        )
                      }
                      className={`
                        w-full min-w-0 rounded-xl border
                        p-4 text-left transition
                        focus-visible:outline-2
                        focus-visible:outline-primary
                        ${
                          selected
                            ? "border-primary bg-primary/5 ring-1 ring-primary"
                            : "border-border bg-card hover:border-primary/50"
                        }
                      `}
                    >

                      <div className="flex items-center justify-between">

                        <div
                          className={`flex size-11 items-center justify-center rounded-xl ${
                            selected
                              ? "bg-primary/10 text-primary"
                              : "bg-secondary text-muted-foreground"
                          }`}
                        >
                          <Icon size={23} />
                        </div>

                        <span
                          className={`flex size-5 items-center justify-center rounded-full border ${
                            selected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border"
                          }`}
                        >
                          {selected && (
                            <Check size={13} />
                          )}
                        </span>

                      </div>

                      <h4 className="mt-4 text-sm font-semibold text-foreground">
                        {category.label}
                      </h4>

                      <p className="mt-1 text-xs text-muted-foreground">
                        {category.description}
                      </p>

                    </button>
                  );
                })}

              </div>

              {vehicle.vehicleCategories.length === 0 && (
                <p
                  role="alert"
                  className="text-xs text-destructive"
                >
                  Please select at least one vehicle category.
                </p>
              )}

            </SubSection>

            <div className="border-t border-border" />

            {/* Vehicle Condition */}

            <SubSection
              icon={Settings2}
              title="Vehicle Condition Policy"
              description="Configure new and used vehicle eligibility."
            >

              <div className={gridClassName}>

                <FormSelect
                  label="Allowed Vehicle Condition"
                  value={vehicle.vehicleCondition}
                  options={vehicleConditionOptions}
                  onChange={(value) =>
                    updateVehicle(
                      "vehicleCondition",
                      value
                    )
                  }
                  required
                />

                {vehicle.vehicleCondition !== "NEW" && (
                  <FormInput
                    label="Maximum Used Vehicle Age (Years)"
                    type="number"
                    min="0"
                    placeholder="10"
                    value={vehicle.maxUsedVehicleAgeYears}
                    onChange={(value) =>
                      updateVehicle(
                        "maxUsedVehicleAgeYears",
                        value
                      )
                    }
                    helpText="Maximum permitted age of a used vehicle."
                    required
                  />
                )}

              </div>

            </SubSection>

            <div className="border-t border-border" />

            {/* Down Payment & LTV */}

            <SubSection
              icon={Wallet}
              title="Down Payment & Loan-to-Value"
              description="Configure customer contribution and vehicle financing limits."
            >

              <div className={gridClassName}>

                <FormInput
                  label="Minimum Down Payment (%)"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  placeholder="10"
                  value={vehicle.minDownPaymentPercentage}
                  onChange={(value) =>
                    updateVehicle(
                      "minDownPaymentPercentage",
                      value
                    )
                  }
                  helpText="Minimum percentage of vehicle value the customer must pay."
                  required
                />

                <FormInput
                  label="Maximum LTV Percentage (%)"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  placeholder="90"
                  value={vehicle.maxLtvPercentage}
                  onChange={(value) =>
                    updateVehicle(
                      "maxLtvPercentage",
                      value
                    )
                  }
                  helpText="Maximum loan amount as a percentage of vehicle value."
                  required
                />

              </div>

            </SubSection>

          </Section>
        )}

        {/* ================================== */}
        {/* GROUP LOAN CONFIGURATION */}
        {/* ================================== */}

        {form.loanType === "GROUP" && (
          <Section
            icon={Users}
            title="Group Loan Configuration (JLG)"
            description="Configure group membership, lending limits and joint liability."
            fullWidth
          >

            {/* Group Members */}

            <SubSection
              icon={Users}
              title="Group Member Configuration"
              description="Configure minimum and maximum group member requirements."
            >

              <div className={gridClassName}>

                <FormInput
                  label="Minimum Group Members"
                  type="number"
                  min="1"
                  placeholder="5"
                  value={group.minGroupMembers}
                  onChange={(value) =>
                    updateGroup(
                      "minGroupMembers",
                      value
                    )
                  }
                  required
                />

                <FormInput
                  label="Maximum Group Members"
                  type="number"
                  min="1"
                  placeholder="10"
                  value={group.maxGroupMembers}
                  onChange={(value) =>
                    updateGroup(
                      "maxGroupMembers",
                      value
                    )
                  }
                  required
                />

              </div>

            </SubSection>

            <div className="border-t border-border" />

            {/* Group Loan Limits */}

            <SubSection
              icon={Wallet}
              title="Group Loan Limits"
              description="Define member-based and total group lending limits."
            >

              <div className={gridClassName}>

                <FormInput
                  label="Maximum Loan Per Member (₹)"
                  type="number"
                  min="1"
                  placeholder="25000"
                  value={group.maxLoanPerMember}
                  onChange={(value) =>
                    updateGroup(
                      "maxLoanPerMember",
                      value
                    )
                  }
                  required
                />

                <FormInput
                  label="Maximum Group Loan Amount (₹)"
                  type="number"
                  min="1"
                  placeholder="250000"
                  value={group.maxGroupLoanAmount}
                  onChange={(value) =>
                    updateGroup(
                      "maxGroupLoanAmount",
                      value
                    )
                  }
                  required
                />

              </div>

              {/* Group Loan Calculation */}

              <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4">

                <Info
                  size={20}
                  className="mt-0.5 shrink-0 text-primary"
                />

                <div className="min-w-0">

                  <h4 className="text-sm font-semibold text-foreground">
                    Group Loan Limit Calculation
                  </h4>

                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    Maximum group loan amount cannot exceed
                    the total lending capacity of the maximum
                    allowed members.
                  </p>

                  <p className="mt-3 text-xl font-bold text-primary">

                    {Number.isFinite(groupLoanCapacity)
                      ? groupLoanCapacity.toLocaleString(
                          "en-IN",
                          {
                            style: "currency",
                            currency: "INR",
                            maximumFractionDigits: 2,
                          }
                        )
                      : "—"}

                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Maximum member-based lending capacity
                  </p>

                </div>

              </div>

              {Number(group.maxGroupLoanAmount) >
                groupLoanCapacity && (
                <p
                  role="alert"
                  className="text-xs text-destructive"
                >
                  Group loan amount exceeds the member-based lending capacity.
                </p>
              )}

            </SubSection>

            <div className="border-t border-border" />

            {/* Liability Configuration */}

            <SubSection
              icon={Handshake}
              title="Group Liability Configuration"
              description="Configure the repayment responsibility of group members."
            >

              <div className={gridClassName}>

                <FormSelect
                  label="Liability Type"
                  value={group.liabilityType}
                  options={liabilityOptions}
                  onChange={(value) =>
                    updateGroup(
                      "liabilityType",
                      value
                    )
                  }
                  required
                />

              </div>

              {group.liabilityType === "JOINT" && (
                <div className="rounded-xl border border-border bg-secondary/30 p-4">

                  <p className="text-sm font-semibold text-foreground">
                    Joint Liability
                  </p>

                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    All group members are collectively
                    responsible for loan repayment.
                  </p>

                </div>
              )}

            </SubSection>

            <div className="border-t border-border" />

            {/* Member Guarantee */}

            <SubSection
              icon={ShieldCheck}
              title="Member Guarantee"
              description="Configure mutual guarantee requirements."
            >

              <FormCheckbox
                label="Member Guarantee Required"
                description="Require group members to provide mutual guarantees according to the group's lending policy."
                checked={group.memberGuaranteeRequired}
                onChange={(value) =>
                  updateGroup(
                    "memberGuaranteeRequired",
                    value
                  )
                }
              />

            </SubSection>

          </Section>
        )}

      </fieldset>

      {/* ==================================== */}
      {/* STICKY FORM FOOTER */}
      {/* ==================================== */}

      <div className="sticky bottom-0 z-10 space-y-3 border-t border-border bg-card py-4">

        {/* Validation Error */}

        {formError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
          >

            <Info
              size={18}
              className="mt-0.5 shrink-0"
            />

            <p className="flex-1">
              {formError}
            </p>

            <button
              type="button"
              aria-label="Dismiss validation error"
              onClick={() => setFormError("")}
              className="shrink-0"
            >
              <X size={16} />
            </button>

          </div>
        )}

        {/* Footer Buttons */}

        <div className="flex flex-col-reverse items-stretch justify-end gap-3 sm:flex-row sm:items-center">

          <Button
            type="button"
            variant="outline"
            disabled={submitting}
            onClick={onCancel}
            className="inline-flex min-w-28 items-center justify-center gap-2"
          >
            <X size={17} />

            Cancel
          </Button>

          <Button
            type="submit"
            disabled={submitting}
            className="inline-flex min-w-44 items-center justify-center gap-2"
          >

            {submitting ? (
              <Spinner size="sm" />
            ) : isEdit ? (
              <Save size={17} />
            ) : (
              <PackagePlus size={17} />
            )}

            {submitting
              ? "Saving..."
              : buttonLabel}

          </Button>

        </div>

      </div>

    </form>
  );
}