"use client";

import { useRef, useState } from "react";

import {
  UserPlus,
  UserRound,
  AlertCircle,
} from "lucide-react";

// UI Components
import Modal from "@/components/ui/Modal";
import Alert from "@/components/ui/Alert";

// Form Component
import CustomerForm from "@/components/form/CustomerForm";

export default function CustomerModel({
  open = false,
  initialData = null,
  onClose,
  onSubmit,
  onSuccess,
}) {
  // ==========================================
  // STATES
  // ==========================================

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const submittingRef = useRef(false);

  const isEdit = Boolean(initialData);

  // ==========================================
  // CLOSE MODEL
  // ==========================================

  const handleClose = () => {
    if (submittingRef.current) return;

    setError("");

    onClose?.();
  };

  // ==========================================
  // HANDLE SUBMIT
  // ==========================================

  const handleSubmit = async (payload) => {
    if (submittingRef.current) return;

    submittingRef.current = true;

    setSubmitting(true);
    setError("");

    let result;

    try {
      const customerId =
        initialData?._id ||
        initialData?.id;

      if (isEdit && !customerId) {
        throw new Error("Customer ID is missing.");
      }

      if (typeof onSubmit !== "function") {
        throw new Error(
          "Customer submit handler is not configured."
        );
      }

      // Create or Update Customer

      result = await onSubmit(
        payload,
        customerId
      );

      if (result?.success === false) {
        throw new Error(
          result?.message ||
            "Unable to save customer."
        );
      }
    } catch (err) {
      setError(
        err?.message ||
          "Something went wrong while saving customer."
      );

      return;
    } finally {
      submittingRef.current = false;

      setSubmitting(false);
    }

    // Close After Successful Submission

    setError("");

    onClose?.();

    // Refresh Customer Table

    try {
      await onSuccess?.(result);
    } catch (err) {
      console.error(
        "Customer list refresh failed:",
        err
      );
    }
  };

  if (!open) return null;

  // ==========================================
  // CUSTOMER MODEL UI
  // ==========================================

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={
        isEdit
          ? "Edit Customer"
          : "Add New Customer"
      }
      description={
        isEdit
          ? "Update customer information and documents."
          : "Register a new customer for loan services."
      }
      size="3xl"
      closeOnBackdrop={false}
      closeOnEscape={!submitting}
      showCloseButton={!submitting}
    >

      <div className="w-full min-w-0 space-y-6">

        {/* ================================== */}
        {/* CUSTOMER INFORMATION HEADER */}
        {/* ================================== */}

        <div
          className="
            flex items-center gap-4
            rounded-2xl border border-primary/15
            bg-primary/5 p-4 sm:p-5
          "
        >

          <div
            className="
              flex size-12 shrink-0
              items-center justify-center
              rounded-xl bg-primary
              text-primary-foreground shadow-sm
            "
          >
            {isEdit ? (
              <UserRound size={24} />
            ) : (
              <UserPlus size={24} />
            )}
          </div>

          <div className="min-w-0">

            <h3 className="text-base font-bold text-foreground">
              {isEdit
                ? "Update Customer Profile"
                : "Customer Registration"}
            </h3>

            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              {isEdit
                ? "Modify customer personal, financial, bank and KYC information."
                : "Complete customer information, select a loan product and upload the required documents."}
            </p>

          </div>

        </div>

        {/* ================================== */}
        {/* API ERROR */}
        {/* ================================== */}

        {error && (
          <Alert
            variant="destructive"
            role="alert"
            onClose={() => setError("")}
          >
            <div className="flex items-start gap-3">

              <AlertCircle
                size={20}
                className="mt-0.5 shrink-0"
              />

              <div>

                <p className="text-sm font-semibold">
                  Unable to save customer
                </p>

                <p className="mt-1 text-sm">
                  {error}
                </p>

              </div>

            </div>
          </Alert>
        )}

        {/* ================================== */}
        {/* CUSTOMER FORM */}
        {/* ================================== */}

        <CustomerForm
          key={
            initialData?._id ||
            initialData?.id ||
            "new-customer"
          }
          initialData={initialData}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitLabel={
            isEdit
              ? "Update Customer"
              : "Create Customer"
          }
          onCancel={handleClose}
        />

      </div>

    </Modal>
  );
}