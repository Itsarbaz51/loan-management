"use client";

import { Users, Wallet, ShieldCheck, Handshake, Info } from "lucide-react";

const LIABILITY_OPTIONS = [
  {
    value: "JOINT",
    label: "Joint Liability",
    description:
      "All group members are collectively responsible for loan repayment.",
  },
];

export default function GroupLoanProductForm({ value = {}, onChange }) {
  const config = {
    minGroupMembers: "5",
    maxGroupMembers: "10",
    maxLoanPerMember: "25000",
    maxGroupLoanAmount: "250000",
    liabilityType: "JOINT",
    memberGuaranteeRequired: true,
    ...value,
  };

  const handleChange = (field, fieldValue) => {
    onChange?.(field, fieldValue);
  };

  const inputClass =
    "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10";

  const labelClass = "mb-1.5 block text-sm font-medium text-foreground";

  const selectedLiability = LIABILITY_OPTIONS.find(
    (item) => item.value === config.liabilityType,
  );

  return (
    <div className="space-y-6">
      {/* Group Members */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" />
          <h3 className="text-base font-semibold">
            Group Member Configuration
          </h3>
        </div>

        <p className="text-sm text-muted-foreground">
          Configure the minimum and maximum number of members allowed in a loan
          group.
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Minimum Group Members *</label>

            <input
              type="number"
              min="1"
              value={config.minGroupMembers}
              onChange={(e) => handleChange("minGroupMembers", e.target.value)}
              placeholder="e.g. 5"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Maximum Group Members *</label>

            <input
              type="number"
              min="1"
              value={config.maxGroupMembers}
              onChange={(e) => handleChange("maxGroupMembers", e.target.value)}
              placeholder="e.g. 10"
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* Loan Limits */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Wallet className="h-5 w-5 text-primary" />
          <h3 className="text-base font-semibold">Group Loan Limits</h3>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Maximum Loan Per Member (₹) *</label>

            <input
              type="number"
              min="0"
              value={config.maxLoanPerMember}
              onChange={(e) => handleChange("maxLoanPerMember", e.target.value)}
              placeholder="e.g. 25000"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Maximum Group Loan Amount (₹) *
            </label>

            <input
              type="number"
              min="0"
              value={config.maxGroupLoanAmount}
              onChange={(e) =>
                handleChange("maxGroupLoanAmount", e.target.value)
              }
              placeholder="e.g. 250000"
              className={inputClass}
            />
          </div>
        </div>

        <div className="rounded-lg border border-border bg-muted/30 p-4">
          <div className="flex items-start gap-2">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />

            <div>
              <p className="text-sm font-medium">
                Group Loan Limit Calculation
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                Maximum group loan amount cannot exceed the total lending
                capacity of the maximum allowed members.
              </p>

              <p className="mt-2 text-sm font-semibold">
                ₹
                {(
                  Number(config.maxLoanPerMember || 0) *
                  Number(config.maxGroupMembers || 0)
                ).toLocaleString("en-IN")}{" "}
                maximum member-based capacity
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Liability Configuration */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Handshake className="h-5 w-5 text-primary" />
          <h3 className="text-base font-semibold">
            Group Liability Configuration
          </h3>
        </div>

        <div>
          <label className={labelClass}>Liability Type *</label>

          <select
            value={config.liabilityType}
            onChange={(e) => handleChange("liabilityType", e.target.value)}
            className={inputClass}
          >
            <option value="JOINT">Joint Liability</option>
          </select>
        </div>

        {selectedLiability && (
          <div className="rounded-lg border border-border bg-muted/30 p-3">
            <p className="text-sm font-medium">{selectedLiability.label}</p>

            <p className="mt-1 text-xs text-muted-foreground">
              {selectedLiability.description}
            </p>
          </div>
        )}
      </section>

      {/* Member Guarantee */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <h3 className="text-base font-semibold">Member Guarantee</h3>
        </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-4">
          <input
            type="checkbox"
            checked={Boolean(config.memberGuaranteeRequired)}
            onChange={(e) =>
              handleChange("memberGuaranteeRequired", e.target.checked)
            }
            className="mt-0.5 h-4 w-4 rounded border-border accent-primary"
          />

          <div>
            <p className="text-sm font-medium">Member Guarantee Required</p>

            <p className="mt-1 text-xs text-muted-foreground">
              Require group members to provide mutual guarantees according to
              the group's lending policy.
            </p>
          </div>
        </label>
      </section>
    </div>
  );
}
