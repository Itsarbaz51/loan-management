"use client";

import { useEffect, useState } from "react";
import {
  IndianRupee,
  CarFront,
  Users,
  FileText,
  Settings2,
  Info,
} from "lucide-react";

import Button from "@/components/ui/Button";
import Card, {
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { CalendarDays } from "lucide-react";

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

  vehicleConfig: {
    vehicleCategories: ["TWO_WHEELER"],
    minDownPaymentPercentage: "10",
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

const vehicleCategories = [
  { value: "TWO_WHEELER", label: "Two Wheeler" },
  { value: "FOUR_WHEELER", label: "Four Wheeler" },
  { value: "COMMERCIAL", label: "Commercial Vehicle" },
];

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

  useEffect(() => {
    if (!initialData) return;

    setForm((previous) => ({
      ...previous,
      ...initialData,

      processingFee: {
        ...previous.processingFee,
        ...(initialData.processingFee || {}),
        value: initialData.processingFee?.value ?? previous.processingFee.value,
      },

      latePaymentPenalty: {
        ...previous.latePaymentPenalty,
        ...(initialData.latePaymentPenalty || {}),
        value:
          initialData.latePaymentPenalty?.value ??
          previous.latePaymentPenalty.value,
      },

      vehicleConfig: {
        ...previous.vehicleConfig,
        ...(initialData.vehicleConfig || {}),
        vehicleCategories:
          initialData.vehicleConfig?.vehicleCategories ||
          previous.vehicleConfig.vehicleCategories,
      },

      groupConfig: {
        ...previous.groupConfig,
        ...(initialData.groupConfig || {}),
      },
    }));
  }, [initialData]);

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const updateNestedField = (section, field, value) => {
    setForm((previous) => ({
      ...previous,
      [section]: {
        ...previous[section],
        [field]: value,
      },
    }));
  };

  const toggleVehicleCategory = (category) => {
    setForm((previous) => {
      const categories = previous.vehicleConfig.vehicleCategories;

      return {
        ...previous,
        vehicleConfig: {
          ...previous.vehicleConfig,
          vehicleCategories: categories.includes(category)
            ? categories.filter((item) => item !== category)
            : [...categories, category],
        },
      };
    });
  };

  const validateForm = () => {
    if (numberValue(form.minLoanAmount) > numberValue(form.maxLoanAmount)) {
      return "Minimum loan amount cannot exceed maximum loan amount.";
    }

    if (numberValue(form.minTenure) > numberValue(form.maxTenure)) {
      return "Minimum tenure cannot exceed maximum tenure.";
    }

    if (
      form.loanType === "VEHICLE" &&
      form.vehicleConfig.vehicleCategories.length === 0
    ) {
      return "Select at least one vehicle category.";
    }

    if (
      form.loanType === "GROUP" &&
      numberValue(form.groupConfig.minGroupMembers) >
        numberValue(form.groupConfig.maxGroupMembers)
    ) {
      return "Minimum group members cannot exceed maximum group members.";
    }

    if (
      form.loanType === "GROUP" &&
      numberValue(form.groupConfig.maxLoanPerMember) >
        numberValue(form.groupConfig.maxGroupLoanAmount)
    ) {
      return "Maximum loan per member cannot exceed maximum group loan amount.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const validationError = validateForm();

    if (validationError) {
      setFormError(validationError);
      return;
    }

    const payload = {
      ...formData,
      ...(formData.loanType === "VEHICLE"
        ? { vehicleConfig: formData.vehicleConfig }
        : {}),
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

    if (form.loanType === "VEHICLE") {
      payload.vehicleConfig = {
        vehicleCategories: form.vehicleConfig.vehicleCategories,
        minDownPaymentPercentage: numberValue(
          form.vehicleConfig.minDownPaymentPercentage,
        ),
      };
    }

    if (form.loanType === "GROUP") {
      payload.groupConfig = {
        minGroupMembers: numberValue(form.groupConfig.minGroupMembers),
        maxGroupMembers: numberValue(form.groupConfig.maxGroupMembers),
        maxLoanPerMember: numberValue(form.groupConfig.maxLoanPerMember),
        maxGroupLoanAmount: numberValue(form.groupConfig.maxGroupLoanAmount),
        liabilityType: "JOINT",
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
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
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

      {/* Processing Fee and Penalty */}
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

      {/* Vehicle Configuration */}
      {form.loanType === "VEHICLE" && (
        <Card>
          <CardHeader>
            <SectionHeading
              icon={CarFront}
              title="Vehicle Loan Configuration"
              description="Configure supported vehicle categories and down payment."
            />
          </CardHeader>

          <CardContent className="space-y-5 pt-0">
            <div>
              <p className="mb-3 text-sm font-medium text-foreground">
                Vehicle Categories
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {vehicleCategories.map((category) => {
                  const checked = form.vehicleConfig.vehicleCategories.includes(
                    category.value,
                  );

                  return (
                    <label
                      key={category.value}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors ${
                        checked
                          ? "border-primary bg-primary/5"
                          : "border-border hover:bg-accent/40"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleVehicleCategory(category.value)}
                        className="size-4 accent-primary"
                      />
                      <span className="text-sm font-medium text-foreground">
                        {category.label}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="max-w-md">
              <Input
                label="Minimum Down Payment (%)"
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={form.vehicleConfig.minDownPaymentPercentage}
                onChange={(e) =>
                  updateNestedField(
                    "vehicleConfig",
                    "minDownPaymentPercentage",
                    e.target.value,
                  )
                }
                required
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Group Loan Configuration */}
      {form.loanType === "GROUP" && (
        <Card>
          <CardHeader>
            <SectionHeading
              icon={Users}
              title="Group Loan – Joint Liability Group"
              description="Configure JLG membership, member limits and joint liability."
            />
          </CardHeader>

          <CardContent className="space-y-5 pt-0">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <Input
                label="Minimum Group Members"
                type="number"
                min="1"
                value={form.groupConfig.minGroupMembers}
                onChange={(e) =>
                  updateNestedField(
                    "groupConfig",
                    "minGroupMembers",
                    e.target.value,
                  )
                }
                required
              />

              <Input
                label="Maximum Group Members"
                type="number"
                min="1"
                value={form.groupConfig.maxGroupMembers}
                onChange={(e) =>
                  updateNestedField(
                    "groupConfig",
                    "maxGroupMembers",
                    e.target.value,
                  )
                }
                required
              />

              <Input
                label="Maximum Loan Per Member (₹)"
                type="number"
                min="1"
                value={form.groupConfig.maxLoanPerMember}
                onChange={(e) =>
                  updateNestedField(
                    "groupConfig",
                    "maxLoanPerMember",
                    e.target.value,
                  )
                }
                required
              />

              <Input
                label="Maximum Group Loan Amount (₹)"
                type="number"
                min="1"
                value={form.groupConfig.maxGroupLoanAmount}
                onChange={(e) =>
                  updateNestedField(
                    "groupConfig",
                    "maxGroupLoanAmount",
                    e.target.value,
                  )
                }
                required
              />
            </div>

            <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
              <div className="flex items-start gap-3">
                <Info size={19} className="mt-0.5 shrink-0 text-primary" />
                <div>
                  <p className="font-semibold text-foreground">
                    Joint Liability Model
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    All group members share joint responsibility for repayment
                    according to the JLG agreement.
                  </p>
                  <p className="mt-2 text-xs font-semibold text-primary">
                    Liability Type: JOINT
                  </p>
                </div>
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4">
              <input
                type="checkbox"
                checked={form.groupConfig.memberGuaranteeRequired}
                onChange={(e) =>
                  updateNestedField(
                    "groupConfig",
                    "memberGuaranteeRequired",
                    e.target.checked,
                  )
                }
                className="mt-0.5 size-4 accent-primary"
              />

              <span>
                <span className="block text-sm font-medium text-foreground">
                  Member Guarantee Required
                </span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  Require members to provide a mutual guarantee as per the
                  group's joint liability arrangement.
                </span>
              </span>
            </label>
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
