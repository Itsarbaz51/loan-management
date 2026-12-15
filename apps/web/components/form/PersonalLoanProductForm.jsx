"use client";

import { UserRound, Wallet, BriefcaseBusiness, FileText } from "lucide-react";

export default function PersonalLoanProductForm({ value = {}, onChange }) {
  const config = {
    minAge: "",
    maxAge: "",
    minMonthlyIncome: "",
    maxExistingEmiRatio: "",
    minEmploymentMonths: "",
    bankStatementRequired: true,
    bankStatementMonths: 6,
    ...value,
  };

  const handleChange = (field, fieldValue) => {
    onChange?.(field, fieldValue);
  };

  const inputClass =
    "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10";

  const labelClass = "mb-1.5 block text-sm font-medium text-foreground";

  return (
    <div className="space-y-6">
      {/* Age Eligibility */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <UserRound className="h-5 w-5 text-primary" />
          <h3 className="text-base font-semibold">Age Eligibility</h3>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Minimum Age (Years) *</label>

            <input
              type="number"
              min="18"
              max="100"
              value={config.minAge}
              onChange={(e) => handleChange("minAge", e.target.value)}
              placeholder="e.g. 21"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Maximum Age (Years) *</label>

            <input
              type="number"
              min="18"
              max="100"
              value={config.maxAge}
              onChange={(e) => handleChange("maxAge", e.target.value)}
              placeholder="e.g. 60"
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* Income & Repayment */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Wallet className="h-5 w-5 text-primary" />
          <h3 className="text-base font-semibold">
            Income & Repayment Eligibility
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Minimum Monthly Income (₹) *</label>

            <input
              type="number"
              min="0"
              value={config.minMonthlyIncome}
              onChange={(e) => handleChange("minMonthlyIncome", e.target.value)}
              placeholder="e.g. 15000"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Maximum Existing EMI Ratio (%) *
            </label>

            <input
              type="number"
              min="0"
              max="100"
              value={config.maxExistingEmiRatio}
              onChange={(e) =>
                handleChange("maxExistingEmiRatio", e.target.value)
              }
              placeholder="e.g. 50"
              className={inputClass}
            />

            <p className="mt-1 text-xs text-muted-foreground">
              Maximum percentage of monthly income allowed for existing EMIs.
            </p>
          </div>
        </div>
      </section>

      {/* Employment Eligibility */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <BriefcaseBusiness className="h-5 w-5 text-primary" />
          <h3 className="text-base font-semibold">Employment Eligibility</h3>
        </div>

        <div>
          <label className={labelClass}>
            Minimum Employment / Business Stability (Months) *
          </label>

          <input
            type="number"
            min="0"
            value={config.minEmploymentMonths}
            onChange={(e) =>
              handleChange("minEmploymentMonths", e.target.value)
            }
            placeholder="e.g. 6"
            className={inputClass}
          />

          <p className="mt-1 text-xs text-muted-foreground">
            Minimum period of employment or business activity required.
          </p>
        </div>
      </section>

      {/* Bank Statement */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          <h3 className="text-base font-semibold">
            Bank Statement Requirements
          </h3>
        </div>

        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={Boolean(config.bankStatementRequired)}
            onChange={(e) =>
              handleChange("bankStatementRequired", e.target.checked)
            }
            className="h-4 w-4 rounded border-border accent-primary"
          />

          <span className="text-sm font-medium">
            Bank statement is mandatory
          </span>
        </label>

        {config.bankStatementRequired && (
          <div>
            <label className={labelClass}>
              Required Bank Statement Duration (Months) *
            </label>

            <input
              type="number"
              min="0"
              value={config.bankStatementMonths}
              onChange={(e) =>
                handleChange("bankStatementMonths", e.target.value)
              }
              placeholder="e.g. 6"
              className={inputClass}
            />
          </div>
        )}
      </section>
    </div>
  );
}
