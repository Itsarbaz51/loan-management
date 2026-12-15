"use client";

import { useEffect, useState } from "react";
import {
  IndianRupee,
  CarFront,
  Users,
  FileText,
  Settings2,
  CalendarDays,
} from "lucide-react";

import Button from "@/components/ui/Button";
import Card, { CardContent, CardHeader } from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";

import PersonalLoanProductForm from "@/components/form/PersonalLoanProductForm";
import VehicleLoanProductForm from "@/components/form/VehicleLoanProductForm";
import GroupLoanProductForm from "@/components/form/GroupLoanProductForm";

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

const loanTypes = [
  { value: "PERSONAL", label: "Personal Loan" },
  { value: "VEHICLE", label: "Vehicle Loan" },
  { value: "GROUP", label: "Group Loan (JLG)" },
];

const frequencyOptions = [
  { value: "WEEKLY", label: "Weekly" },
  { value: "BIWEEKLY", label: "Bi-weekly" },
  { value: "MONTHLY", label: "Monthly" },
];

const interestOptions = [
  { value: "REDUCING", label: "Reducing Balance" },
  { value: "FLAT", label: "Flat Rate" },
];

const feeTypeOptions = [
  { value: "PERCENTAGE", label: "Percentage (%)" },
  { value: "FIXED", label: "Fixed Amount (₹)" },
];

const numberValue = (value) => Number(value);

function SectionHeading({ icon: Icon, title, description }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon size={20} />
      </div>

      <div>
        <h3 className="font-semibold text-foreground">{title}</h3>
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

export default function LoanProductForm({
  initialData,
  onSubmit,
  submitting = false,
  submitLabel = "Create Loan Product",
}) {
  const [form, setForm] = useState(defaultForm);
  const [formError, setFormError] = useState("");

  // Load existing data for Edit form
  useEffect(() => {
    if (!initialData) {
      setForm(defaultForm);
      return;
    }

    setForm((previous) => ({
      ...previous,
      ...initialData,

      processingFee: {
        ...defaultForm.processingFee,
        ...initialData.processingFee,
      },

      latePaymentPenalty: {
        ...defaultForm.latePaymentPenalty,
        ...initialData.latePaymentPenalty,
      },

      personalConfig: {
        ...defaultForm.personalConfig,
        ...(initialData.personalConfig || {}),
      },

      vehicleConfig: {
        ...defaultForm.vehicleConfig,
        ...(initialData.vehicleConfig || {}),
        vehicleCategories:
          initialData.vehicleConfig?.vehicleCategories ||
          defaultForm.vehicleConfig.vehicleCategories,
      },

      groupConfig: {
        ...defaultForm.groupConfig,
        ...(initialData.groupConfig || {}),
      },
    }));
  }, [initialData]);

  // Common field update
  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // Nested configuration update
  const updateNestedField = (section, field, value) => {
    setForm((previous) => ({
      ...previous,
      [section]: {
        ...previous[section],
        [field]: value,
      },
    }));
  };

  // Configuration callback for separate forms
  const updateConfig = (section) => (field, value) => {
    updateNestedField(section, field, value);
  };

  // Form validation
  const validateForm = () => {
    if (numberValue(form.minLoanAmount) > numberValue(form.maxLoanAmount)) {
      return "Minimum loan amount cannot exceed maximum loan amount.";
    }

    if (numberValue(form.minTenure) > numberValue(form.maxTenure)) {
      return "Minimum tenure cannot exceed maximum tenure.";
    }

    if (numberValue(form.interestRate) <= 0) {
      return "Interest rate must be greater than zero.";
    }

    // Personal Loan Validation
    if (form.loanType === "PERSONAL") {
      const config = form.personalConfig;

      if (numberValue(config.minAge) > numberValue(config.maxAge)) {
        return "Minimum age cannot exceed maximum age.";
      }

      if (numberValue(config.minAge) < 18 || numberValue(config.maxAge) > 100) {
        return "Please enter a valid age range.";
      }

      if (numberValue(config.maxExistingEmiRatio) > 100) {
        return "Existing EMI ratio cannot exceed 100%.";
      }

      if (
        config.bankStatementRequired &&
        numberValue(config.bankStatementMonths) < 1
      ) {
        return "Bank statement duration must be at least 1 month.";
      }
    }

    // Vehicle Loan Validation
    if (form.loanType === "VEHICLE") {
      const config = form.vehicleConfig;

      if (!config.vehicleCategories?.length) {
        return "Select at least one vehicle category.";
      }

      if (
        numberValue(config.minDownPaymentPercentage) < 0 ||
        numberValue(config.minDownPaymentPercentage) > 100
      ) {
        return "Down payment percentage must be between 0 and 100.";
      }

      if (
        numberValue(config.maxLtvPercentage) < 0 ||
        numberValue(config.maxLtvPercentage) > 100
      ) {
        return "Maximum LTV must be between 0 and 100.";
      }

      if (
        config.vehicleCondition !== "NEW" &&
        numberValue(config.maxUsedVehicleAgeYears) < 0
      ) {
        return "Please enter a valid used vehicle age.";
      }
    }

    // Group Loan Validation
    if (form.loanType === "GROUP") {
      const config = form.groupConfig;

      if (
        numberValue(config.minGroupMembers) >
        numberValue(config.maxGroupMembers)
      ) {
        return "Minimum group members cannot exceed maximum group members.";
      }

      if (
        numberValue(config.maxLoanPerMember) <= 0 ||
        numberValue(config.maxGroupLoanAmount) <= 0
      ) {
        return "Group loan limits must be greater than zero.";
      }

      const memberCapacity =
        numberValue(config.maxLoanPerMember) *
        numberValue(config.maxGroupMembers);

      if (memberCapacity < numberValue(config.maxGroupLoanAmount)) {
        return "Maximum group loan amount exceeds total member lending capacity.";
      }

      if (
        numberValue(form.maxLoanAmount) > numberValue(config.maxGroupLoanAmount)
      ) {
        return "Maximum product loan amount cannot exceed maximum group loan amount.";
      }
    }

    return "";
  };

  // Submit form
  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const validationError = validateForm();

    if (validationError) {
      setFormError(validationError);
      return;
    }

    const payload = {
      productName: form.productName.trim(),
      productCode: form.productCode.trim().toUpperCase(),
      description: form.description.trim(),
      loanType: form.loanType,

      minLoanAmount: numberValue(form.minLoanAmount),
      maxLoanAmount: numberValue(form.maxLoanAmount),
      interestRate: numberValue(form.interestRate),
      interestType: form.interestType,

      minTenure: numberValue(form.minTenure),
      maxTenure: numberValue(form.maxTenure),
      tenureUnit: form.tenureUnit,

      processingFee: {
        type: form.processingFee.type,
        value: numberValue(form.processingFee.value),
      },

      repaymentFrequency: form.repaymentFrequency,
      gracePeriodDays: numberValue(form.gracePeriodDays),

      latePaymentPenalty: {
        type: form.latePaymentPenalty.type,
        value: numberValue(form.latePaymentPenalty.value),
      },
    };

    // Personal configuration
    if (form.loanType === "PERSONAL") {
      payload.personalConfig = {
        minAge: numberValue(form.personalConfig.minAge),
        maxAge: numberValue(form.personalConfig.maxAge),
        minMonthlyIncome: numberValue(form.personalConfig.minMonthlyIncome),
        maxExistingEmiRatio: numberValue(
          form.personalConfig.maxExistingEmiRatio,
        ),
        minEmploymentMonths: numberValue(
          form.personalConfig.minEmploymentMonths,
        ),
        bankStatementRequired: form.personalConfig.bankStatementRequired,
        bankStatementMonths: numberValue(
          form.personalConfig.bankStatementMonths,
        ),
      };
    }

    // Vehicle configuration
    if (form.loanType === "VEHICLE") {
      payload.vehicleConfig = {
        vehicleCategories: form.vehicleConfig.vehicleCategories,

        minDownPaymentPercentage: numberValue(
          form.vehicleConfig.minDownPaymentPercentage,
        ),

        maxLtvPercentage: numberValue(form.vehicleConfig.maxLtvPercentage),

        vehicleCondition: form.vehicleConfig.vehicleCondition,

        maxUsedVehicleAgeYears: numberValue(
          form.vehicleConfig.maxUsedVehicleAgeYears,
        ),
      };
    }

    // Group configuration
    if (form.loanType === "GROUP") {
      payload.groupConfig = {
        minGroupMembers: numberValue(form.groupConfig.minGroupMembers),

        maxGroupMembers: numberValue(form.groupConfig.maxGroupMembers),

        maxLoanPerMember: numberValue(form.groupConfig.maxLoanPerMember),

        maxGroupLoanAmount: numberValue(form.groupConfig.maxGroupLoanAmount),

        liabilityType: form.groupConfig.liabilityType,

        memberGuaranteeRequired: form.groupConfig.memberGuaranteeRequired,
      };
    }

    try {
      await onSubmit(payload);
    } catch (error) {
      setFormError(error.message || "Unable to save loan product.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {formError && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 w-full py-3 text-sm text-destructive">
          {formError}
        </div>
      )}

      {/* Basic Information */}
      <Card>
        <CardHeader>
          <SectionHeading
            icon={FileText}
            title="Basic Information"
            description="Enter the basic details of your loan product."
          />
        </CardHeader>

        <CardContent className="grid grid-cols-1 gap-5 pt-0 md:grid-cols-2">
          <Input
            label="Product Name"
            placeholder="e.g. Personal Loan"
            value={form.productName}
            onChange={(e) => updateField("productName", e.target.value)}
            required
            minLength={3}
            maxLength={100}
          />

          <Input
            label="Product Code"
            placeholder="e.g. PL001"
            value={form.productCode}
            onChange={(e) =>
              updateField("productCode", e.target.value.toUpperCase())
            }
            required
          />

          <div className="md:col-span-2">
            <Input
              label="Description"
              placeholder="Write a short description of this loan product"
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
            />
          </div>

          <div className="md:col-span-2">
            <Select
              label="Loan Type"
              value={form.loanType}
              onChange={(e) => updateField("loanType", e.target.value)}
              options={loanTypes}
            />
          </div>
        </CardContent>
      </Card>

      {/* Loan Amount and Interest */}
      <Card>
        <CardHeader>
          <SectionHeading
            icon={IndianRupee}
            title="Loan Amount & Interest"
            description="Configure the eligible loan amount and interest calculation."
          />
        </CardHeader>

        <CardContent className="grid grid-cols-1 gap-5 pt-0 md:grid-cols-2">
          <Input
            label="Minimum Loan Amount (₹)"
            type="number"
            min="1"
            placeholder="10000"
            value={form.minLoanAmount}
            onChange={(e) => updateField("minLoanAmount", e.target.value)}
            required
          />

          <Input
            label="Maximum Loan Amount (₹)"
            type="number"
            min="1"
            placeholder="100000"
            value={form.maxLoanAmount}
            onChange={(e) => updateField("maxLoanAmount", e.target.value)}
            required
          />

          <Input
            label="Interest Rate (%)"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="18"
            value={form.interestRate}
            onChange={(e) => updateField("interestRate", e.target.value)}
            required
          />

          <Select
            label="Interest Type"
            value={form.interestType}
            onChange={(e) => updateField("interestType", e.target.value)}
            options={interestOptions}
          />
        </CardContent>
      </Card>

      {/* Tenure and Repayment */}
      <Card>
        <CardHeader>
          <SectionHeading
            icon={CalendarDays}
            title="Tenure & Repayment"
            description="Set loan duration and repayment schedule."
          />
        </CardHeader>

        <CardContent className="grid grid-cols-1 gap-5 pt-0 md:grid-cols-2">
          <Input
            label="Minimum Tenure"
            type="number"
            min="1"
            placeholder="6"
            value={form.minTenure}
            onChange={(e) => updateField("minTenure", e.target.value)}
            required
          />

          <Input
            label="Maximum Tenure"
            type="number"
            min="1"
            placeholder="24"
            value={form.maxTenure}
            onChange={(e) => updateField("maxTenure", e.target.value)}
            required
          />

          <Select
            label="Tenure Unit"
            value={form.tenureUnit}
            onChange={(e) => updateField("tenureUnit", e.target.value)}
            options={[
              { value: "MONTH", label: "Months" },
              { value: "YEAR", label: "Years" },
            ]}
          />

          <Select
            label="Repayment Frequency"
            value={form.repaymentFrequency}
            onChange={(e) => updateField("repaymentFrequency", e.target.value)}
            options={frequencyOptions}
          />

          <Input
            label="Grace Period (Days)"
            type="number"
            min="0"
            value={form.gracePeriodDays}
            onChange={(e) => updateField("gracePeriodDays", e.target.value)}
          />
        </CardContent>
      </Card>

      {/* Fees and Penalties */}
      <Card>
        <CardHeader>
          <SectionHeading
            icon={Settings2}
            title="Fees & Penalties"
            description="Configure processing charges and late payment penalties."
          />
        </CardHeader>

        <CardContent className="grid grid-cols-1 gap-5 pt-0 md:grid-cols-2">
          <Select
            label="Processing Fee Type"
            value={form.processingFee.type}
            onChange={(e) =>
              updateNestedField("processingFee", "type", e.target.value)
            }
            options={feeTypeOptions}
          />

          <Input
            label={
              form.processingFee.type === "FIXED"
                ? "Processing Fee (₹)"
                : "Processing Fee (%)"
            }
            type="number"
            min="0"
            step="0.01"
            value={form.processingFee.value}
            onChange={(e) =>
              updateNestedField("processingFee", "value", e.target.value)
            }
            required
          />

          <Select
            label="Late Payment Penalty Type"
            value={form.latePaymentPenalty.type}
            onChange={(e) =>
              updateNestedField("latePaymentPenalty", "type", e.target.value)
            }
            options={feeTypeOptions}
          />

          <Input
            label={
              form.latePaymentPenalty.type === "FIXED"
                ? "Late Payment Penalty (₹)"
                : "Late Payment Penalty (%)"
            }
            type="number"
            min="0"
            step="0.01"
            value={form.latePaymentPenalty.value}
            onChange={(e) =>
              updateNestedField("latePaymentPenalty", "value", e.target.value)
            }
          />
        </CardContent>
      </Card>

      {/* Personal Loan Configuration */}
      {form.loanType === "PERSONAL" && (
        <Card>
          <CardHeader>
            <SectionHeading
              icon={Users}
              title="Personal Loan Configuration"
              description="Configure personal loan eligibility requirements."
            />
          </CardHeader>

          <CardContent className="pt-0">
            <PersonalLoanProductForm
              value={form.personalConfig}
              onChange={updateConfig("personalConfig")}
            />
          </CardContent>
        </Card>
      )}

      {/* Vehicle Loan Configuration */}
      {form.loanType === "VEHICLE" && (
        <Card>
          <CardHeader>
            <SectionHeading
              icon={CarFront}
              title="Vehicle Loan Configuration"
              description="Configure vehicle categories, condition and financing limits."
            />
          </CardHeader>

          <CardContent className="pt-0">
            <VehicleLoanProductForm
              value={form.vehicleConfig}
              onChange={updateConfig("vehicleConfig")}
            />
          </CardContent>
        </Card>
      )}

      {/* Group Loan Configuration */}
      {form.loanType === "GROUP" && (
        <Card>
          <CardHeader>
            <SectionHeading
              icon={Users}
              title="Group Loan Configuration (JLG)"
              description="Configure group membership, loan limits and liability."
            />
          </CardHeader>

          <CardContent className="pt-0">
            <GroupLoanProductForm
              value={form.groupConfig}
              onChange={updateConfig("groupConfig")}
            />
          </CardContent>
        </Card>
      )}

      {/* Submit */}
      <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
        <Button
          type="button"
          variant="outline"
          disabled={submitting}
          onClick={() => window.history.back()}
        >
          Cancel
        </Button>

        <Button type="submit" loading={submitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
