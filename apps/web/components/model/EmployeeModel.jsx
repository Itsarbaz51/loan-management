"use client";

import { useState } from "react";

// API
import { api } from "@/lib/api";

// UI Components
import Modal from "@/components/ui/Modal";
import Alert from "@/components/ui/Alert";

// Form Component
import EmployeeForm from "@/components/form/EmployeeForm";

export default function EmployeeModel({
  open = false,
  onClose,
  initialData = null,
  onSuccess,
}) {
  // ==========================================
  // STATES
  // ==========================================

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isEdit = Boolean(initialData);

  // ==========================================
  // CLOSE MODEL
  // ==========================================

  const handleClose = () => {
    if (saving) return;

    setError("");

    onClose?.();
  };

  // ==========================================
  // CREATE / UPDATE EMPLOYEE
  // ==========================================

  const handleSubmit = async (data) => {
    if (saving) return;

    setSaving(true);
    setError("");

    try {
      if (isEdit) {
        const employeeId =
          initialData._id || initialData.id;

        if (!employeeId) {
          throw new Error("Employee ID is missing.");
        }

        // UPDATE EMPLOYEE

        await api(`/employees/${employeeId}`, {
          method: "PATCH",
          body: JSON.stringify(data),
        });

      } else {

        // CREATE EMPLOYEE

        await api("/employees", {
          method: "POST",
          body: JSON.stringify(data),
        });

      }

    } catch (err) {

      setError(
        err?.message || "Unable to save employee details."
      );

      setSaving(false);

      return;
    }

    // EMPLOYEE SAVED SUCCESSFULLY

    setSaving(false);
    setError("");

    // CLOSE MODEL

    onClose?.();

    // REFRESH EMPLOYEE TABLE

    await onSuccess?.();
  };

  // ==========================================
  // MODEL UI
  // ==========================================

  if (!open) return null;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={
        isEdit
          ? "Edit Employee"
          : "Add New Employee"
      }
      description={
        isEdit
          ? "Update employee information and role."
          : "Create an employee account and assign a role."
      }
      className="max-w-2xl"
    >

      <div className="space-y-5">

        {/* API ERROR */}

        {error && (
          <Alert variant="destructive" role="alert">
            {error}
          </Alert>
        )}

        {/* EMPLOYEE FORM COMPONENT */}

        <EmployeeForm
          key={
            initialData?._id ||
            initialData?.id ||
            "new"
          }
          initialData={initialData}
          onSubmit={handleSubmit}
          loading={saving}
          onCancel={handleClose}
        />

      </div>

    </Modal>
  );
}