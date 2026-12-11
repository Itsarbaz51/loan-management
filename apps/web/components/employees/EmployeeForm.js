
"use client";

import { useState } from "react";
import {
  UserRound,
  Mail,
  Phone,
  LockKeyhole,
  BriefcaseBusiness,
  X,
  Save,
  UserPlus,
  ShieldCheck,
} from "lucide-react";

const roles = [
  { value: "LOAN_MANAGER", label: "Loan Manager" },
  { value: "LOAN_OFFICER", label: "Loan Officer" },
  { value: "VERIFICATION_OFFICER", label: "Verification Officer" },
  { value: "CREDIT_MANAGER", label: "Credit Manager" },
  { value: "APPROVING_AUTHORITY", label: "Approving Authority" },
  { value: "DISBURSEMENT_OFFICER", label: "Disbursement Officer" },
  { value: "ACCOUNTS_OFFICER", label: "Accounts Officer" },
];

const inputClass =
  "w-full rounded-xl border border-input bg-background py-3 pl-11 pr-4 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground/70 hover:border-primary/40 focus:border-primary focus:ring-4 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-60";

const labelClass =
  "mb-2 block text-sm font-semibold text-foreground";

function Field({ label, icon: Icon, children }) {
  return (
    <div>
      <label className={labelClass}>{label}</label>

      <div className="relative">
        <Icon
          size={17}
          strokeWidth={1.9}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
        {children}
      </div>
    </div>
  );
}

export default function EmployeeForm({
  initialData,
  onSubmit,
  loading,
  onCancel,
}) {
  const [form, setForm] = useState({
    name: initialData?.name || "",
    email: initialData?.email || "",
    phone: initialData?.phone || "",
    password: "",
    role: initialData?.role || "LOAN_OFFICER",
  });

  const update = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
    };

    if (!payload.password) {
      delete payload.password;
    }

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Form Heading */}
      <div className="flex items-center gap-3 rounded-xl border border-primary/15 bg-primary/5 p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
          {initialData ? (
            <UserRound size={20} />
          ) : (
            <UserPlus size={20} />
          )}
        </div>

        <div>
          <h3 className="text-sm font-bold text-foreground">
            {initialData ? "Update Employee Details" : "Employee Information"}
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {initialData
              ? "Modify employee information and access details."
              : "Add a new team member to your organization."}
          </p>
        </div>
      </div>

      {/* Personal Information */}
      <div>
        <div className="mb-4 flex items-center gap-2">
          <UserRound size={17} className="text-primary" />
          <h4 className="text-sm font-bold text-foreground">
            Personal Information
          </h4>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Full Name *" icon={UserRound}>
            <input
              name="name"
              value={form.name}
              onChange={update}
              required
              minLength={3}
              maxLength={100}
              placeholder="Enter full name"
              autoComplete="name"
              className={inputClass}
            />
          </Field>

          <Field label="Email Address *" icon={Mail}>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={update}
              required
              placeholder="employee@example.com"
              autoComplete="email"
              className={inputClass}
            />
          </Field>

          <Field label="Phone Number" icon={Phone}>
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={update}
              placeholder="Enter phone number"
              autoComplete="tel"
              className={inputClass}
            />
          </Field>

          <Field
            label={initialData ? "New Password (Optional)" : "Password *"}
            icon={LockKeyhole}
          >
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={update}
              required={!initialData}
              minLength={12}
              maxLength={100}
              autoComplete="new-password"
              placeholder={
                initialData
                  ? "Leave blank to keep current"
                  : "Minimum 12 characters"
              }
              className={inputClass}
            />
          </Field>
        </div>
      </div>

      {/* Role Information */}
      <div>
        <div className="mb-4 flex items-center gap-2">
          <ShieldCheck size={17} className="text-primary" />
          <h4 className="text-sm font-bold text-foreground">
            Role & Permissions
          </h4>
        </div>

        <Field label="Employee Role *" icon={BriefcaseBusiness}>
          <select
            name="role"
            value={form.role}
            onChange={update}
            required
            className={`${inputClass} appearance-none`}
          >
            {roles.map((role) => (
              <option key={role.value} value={role.value}>
                {role.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      {/* Password Information */}
      {initialData && (
        <div className="flex gap-3 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3">
          <LockKeyhole
            size={17}
            className="mt-0.5 shrink-0 text-primary"
          />

          <p className="text-xs leading-5 text-muted-foreground">
            Leave the password field blank if you do not want to change the
            employee's current password.
          </p>
        </div>
      )}

      {/* Footer Actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-background px-5 py-3 text-sm font-semibold text-foreground transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
        >
          <X size={16} />
          Cancel
        </button>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/15 transition hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground" />
              Saving...
            </>
          ) : (
            <>
              {initialData ? <Save size={17} /> : <UserPlus size={17} />}
              {initialData ? "Update Employee" : "Create Employee"}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
