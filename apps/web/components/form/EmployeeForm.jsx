"use client";

import { useState, useId } from "react";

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

// UI Components
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import Alert from "@/components/ui/Alert";

// ============================================
// EMPLOYEE ROLES
// ============================================

const roles = [
  {
    value: "LOAN_MANAGER",
    label: "Loan Manager",
  },
  {
    value: "LOAN_OFFICER",
    label: "Loan Officer",
  },
  {
    value: "VERIFICATION_OFFICER",
    label: "Verification Officer",
  },
  {
    value: "CREDIT_MANAGER",
    label: "Credit Manager",
  },
  {
    value: "APPROVING_AUTHORITY",
    label: "Approving Authority",
  },
  {
    value: "DISBURSEMENT_OFFICER",
    label: "Disbursement Officer",
  },
  {
    value: "ACCOUNTS_OFFICER",
    label: "Accounts Officer",
  },
];

// ============================================
// REUSABLE FORM FIELD LAYOUT
// ============================================

function Field({
  label,
  id,
  icon: Icon,
  children,
}) {
  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-foreground"
      >
        {label}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            size={17}
            strokeWidth={1.9}
            className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-muted-foreground"
          />
        )}

        {children}
      </div>
    </div>
  );
}

// ============================================
// EMPLOYEE FORM COMPONENT
// ============================================

export default function EmployeeForm({
  initialData = null,
  onSubmit,
  loading = false,
  onCancel,
}) {
  const formId = useId();

  const isEdit = Boolean(initialData);

  // ==========================================
  // FORM STATES
  // ==========================================

  const [form, setForm] = useState({
    name: initialData?.name || "",
    email: initialData?.email || "",
    phone: initialData?.phone || "",
    password: "",
    role:
      typeof initialData?.role === "object"
        ? initialData.role?.name || "LOAN_OFFICER"
        : initialData?.role || "LOAN_OFFICER",
  });

  const [formError, setFormError] = useState("");

  // ==========================================
  // UPDATE FORM FIELDS
  // ==========================================

  const update = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFormError("");
  };

  // ==========================================
  // HANDLE FORM SUBMIT
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setFormError("");

    const payload = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
    };

    // Name Validation

    if (payload.name.length < 3) {
      setFormError(
        "Full name must contain at least 3 characters."
      );

      return;
    }

    // Email Validation

    if (!payload.email) {
      setFormError("Email address is required.");
      return;
    }

    // Password Validation

    if (!isEdit && !payload.password) {
      setFormError("Password is required.");
      return;
    }

    if (
      payload.password &&
      payload.password.length < 12
    ) {
      setFormError(
        "Password must contain at least 12 characters."
      );

      return;
    }

    // Role Validation

    const validRole = roles.some(
      (role) => role.value === payload.role
    );

    if (!validRole) {
      setFormError("Please select a valid employee role.");
      return;
    }

    // Do Not Update Empty Password

    if (!payload.password) {
      delete payload.password;
    }

    try {
      await onSubmit(payload);
    } catch (err) {
      setFormError(
        err?.message || "Unable to save employee details."
      );
    }
  };

  // ==========================================
  // FORM UI
  // ==========================================

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
    >

      {/* FORM HEADING */}

      <div className="flex items-center gap-3 rounded-xl border border-primary/15 bg-primary/5 p-4">

        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
          {isEdit ? (
            <UserRound size={20} />
          ) : (
            <UserPlus size={20} />
          )}
        </div>

        <div>
          <h3 className="text-sm font-bold text-foreground">
            {isEdit
              ? "Update Employee Details"
              : "Employee Information"}
          </h3>

          <p className="mt-0.5 text-xs text-muted-foreground">
            {isEdit
              ? "Modify employee information and access details."
              : "Add a new team member to your organization."}
          </p>
        </div>

      </div>

      {/* FORM VALIDATION ERROR */}

      {formError && (
        <Alert variant="destructive" role="alert">
          {formError}
        </Alert>
      )}

      {/* PERSONAL INFORMATION */}

      <div>

        <div className="mb-4 flex items-center gap-2">

          <UserRound
            size={17}
            className="text-primary"
          />

          <h4 className="text-sm font-bold text-foreground">
            Personal Information
          </h4>

        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

          {/* FULL NAME */}

          <Field
            label="Full Name *"
            id={`${formId}-name`}
            icon={UserRound}
          >
            <Input
              id={`${formId}-name`}
              type="text"
              name="name"
              value={form.name}
              onChange={update}
              required
              minLength={3}
              maxLength={100}
              disabled={loading}
              placeholder="Enter full name"
              autoComplete="name"
              className="h-12 w-full pl-11"
            />
          </Field>

          {/* EMAIL ADDRESS */}

          <Field
            label="Email Address *"
            id={`${formId}-email`}
            icon={Mail}
          >
            <Input
              id={`${formId}-email`}
              type="email"
              name="email"
              value={form.email}
              onChange={update}
              required
              disabled={loading}
              placeholder="employee@example.com"
              autoComplete="email"
              className="h-12 w-full pl-11"
            />
          </Field>

          {/* PHONE NUMBER */}

          <Field
            label="Phone Number"
            id={`${formId}-phone`}
            icon={Phone}
          >
            <Input
              id={`${formId}-phone`}
              type="tel"
              name="phone"
              value={form.phone}
              onChange={update}
              disabled={loading}
              placeholder="Enter phone number"
              autoComplete="tel"
              className="h-12 w-full pl-11"
            />
          </Field>

          {/* PASSWORD */}

          <Field
            label={
              isEdit
                ? "New Password (Optional)"
                : "Password *"
            }
            id={`${formId}-password`}
            icon={LockKeyhole}
          >
            <Input
              id={`${formId}-password`}
              type="password"
              name="password"
              value={form.password}
              onChange={update}
              required={!isEdit}
              minLength={12}
              maxLength={100}
              disabled={loading}
              autoComplete="new-password"
              placeholder={
                isEdit
                  ? "Leave blank to keep current"
                  : "Minimum 12 characters"
              }
              className="h-12 w-full pl-11"
            />
          </Field>

        </div>

      </div>

      {/* ROLE AND PERMISSIONS */}

      <div>

        <div className="mb-4 flex items-center gap-2">

          <ShieldCheck
            size={17}
            className="text-primary"
          />

          <h4 className="text-sm font-bold text-foreground">
            Role & Permissions
          </h4>

        </div>

        <Field
          label="Employee Role *"
          id={`${formId}-role`}
          icon={BriefcaseBusiness}
        >
          <Select
            id={`${formId}-role`}
            name="role"
            value={form.role}
            onChange={update}
            options={roles}
            required
            disabled={loading}
            className="h-12 w-full pl-11"
          />
        </Field>

      </div>

      {/* PASSWORD INFORMATION */}

      {isEdit && (
        <div className="flex gap-3 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3">

          <LockKeyhole
            size={17}
            className="mt-0.5 shrink-0 text-primary"
          />

          <p className="text-xs leading-5 text-muted-foreground">
            Leave the password field blank if you do not
            want to change the employee's current password.
          </p>

        </div>
      )}

      {/* FOOTER ACTIONS */}

      <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">

        {/* CANCEL BUTTON */}

        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3"
        >
          <X size={16} />

          Cancel
        </Button>

        {/* SUBMIT BUTTON */}

        <Button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3"
        >

          {loading ? (
            <>
              <Spinner className="size-4" />

              Saving...
            </>
          ) : (
            <>
              {isEdit ? (
                <Save size={17} />
              ) : (
                <UserPlus size={17} />
              )}

              {isEdit
                ? "Update Employee"
                : "Create Employee"}
            </>
          )}

        </Button>

      </div>

    </form>
  );
}