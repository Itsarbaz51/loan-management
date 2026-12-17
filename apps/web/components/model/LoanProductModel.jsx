"use client";

import { useRef, useState } from "react";

import {
  Package,
  PackagePlus,
} from "lucide-react";

// UI Components
import Modal from "@/components/ui/Modal";
import Alert from "@/components/ui/Alert";
import Spinner from "@/components/ui/Spinner";

// Form Component
import LoanProductForm from "@/components/form/LoanProductForm";

// ============================================
// LOAN PRODUCT MODEL
// ============================================

export default function LoanProductModel({
  open = false,
  initialData = null,
  onClose,
  onSubmit,
  onSuccess,
  submitting = false,
  editLoading = false,
}) {
  if (!open) return null;

  return (
    <LoanProductModelContent
      key={
        initialData?._id ||
        initialData?.id ||
        "new-loan-product"
      }
      initialData={initialData}
      onClose={onClose}
      onSubmit={onSubmit}
      onSuccess={onSuccess}
      submitting={submitting}
      editLoading={editLoading}
    />
  );
}

// ============================================
// MODEL CONTENT
// ============================================

function LoanProductModelContent({
  initialData,
  onClose,
  onSubmit,
  onSuccess,
  submitting,
  editLoading,
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const savingRef = useRef(false);

  const isEdit = Boolean(initialData);

  const busy = saving || submitting;

  const locked = busy || editLoading;

  // ==========================================
  // CLOSE MODEL
  // ==========================================

  const handleClose = () => {
    if (locked || savingRef.current) return;

    setError("");

    onClose?.();
  };

  // ==========================================
  // HANDLE FORM SUBMIT
  // ==========================================

  const handleSubmit = async (payload) => {
    if (locked || savingRef.current) return;

    savingRef.current = true;

    setSaving(true);
    setError("");

    let result;

    try {
      const productId =
        initialData?._id || initialData?.id;

      if (isEdit && !productId) {
        throw new Error(
          "Loan product ID is missing."
        );
      }

      if (typeof onSubmit !== "function") {
        throw new Error(
          "Submit handler is not configured."
        );
      }

      // API submission handled by page.jsx

      result = await onSubmit(
        payload,
        productId
      );

      if (result?.success === false) {
        throw new Error(
          result.message ||
            "Unable to save loan product."
        );
      }

    } catch (error) {
      setError(
        error?.message ||
          "Unable to save loan product."
      );

      return;

    } finally {
      savingRef.current = false;
      setSaving(false);
    }

    // Close Modal

    onClose?.();

    // Refresh Loan Products

    try {
      await onSuccess?.(result);

    } catch (error) {
      console.error(
        "Loan products refresh failed:",
        error
      );
    }
  };

  // ==========================================
  // MODEL UI
  // ==========================================

  return (
    <Modal
      open={true}
      onClose={handleClose}
      title={
        isEdit
          ? "Edit Loan Product"
          : "Create Loan Product"
      }
      description={
        isEdit
          ? "Update loan product information and configuration."
          : "Configure a new loan product for lending services."
      }
      size="3xl"
      closeOnBackdrop={false}
      closeOnEscape={!locked}
      showCloseButton={!locked}
    >

      <div className="w-full min-w-0 space-y-6">

        {/* ================================== */}
        {/* INFORMATION BANNER */}
        {/* ================================== */}

        <div className="flex items-center gap-4 rounded-2xl border border-primary/15 bg-primary/5 p-4 sm:p-5">

          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">

            {isEdit ? (
              <Package size={24} />
            ) : (
              <PackagePlus size={24} />
            )}

          </div>

          <div className="min-w-0">

            <h3 className="text-base font-semibold text-foreground">

              {isEdit
                ? "Update Loan Product"
                : "Loan Product Configuration"}

            </h3>

            <p className="mt-1 text-sm leading-5 text-muted-foreground">
              Configure loan amounts, interest rates,
              repayment terms and loan eligibility
              requirements.
            </p>

          </div>

        </div>

        {/* ================================== */}
        {/* API ERROR MESSAGE */}
        {/* ================================== */}

        {error && (
          <Alert
            title="Unable to save loan product"
            variant="destructive"
            onClose={() => setError("")}
          >
            {error}
          </Alert>
        )}

        {/* ================================== */}
        {/* EDIT LOADING */}
        {/* ================================== */}

        {editLoading ? (
          <div
            role="status"
            className="flex min-h-64 flex-col items-center justify-center gap-3"
          >

            <Spinner size="lg" />

            <p className="text-sm text-muted-foreground">
              Loading loan product details...
            </p>

          </div>
        ) : (

          /* ================================== */
          /* LOAN PRODUCT FORM */
          /* ================================== */

          <LoanProductForm
            key={
              initialData?._id ||
              initialData?.id ||
              "new-loan-product"
            }
            initialData={initialData}
            onSubmit={handleSubmit}
            onCancel={handleClose}
            submitting={busy}
            submitLabel={
              isEdit
                ? "Update Loan Product"
                : "Create Loan Product"
            }
          />

        )}

      </div>

    </Modal>
  );
}