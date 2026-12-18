"use client";

import { useState } from "react";
import {
  ShieldCheck,
  ShieldX,
  FileText,
  Image as ImageIcon,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Loader2,
} from "lucide-react";

import { api } from "@/lib/api";

import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

const documentFields = [
  { key: "photograph", label: "Photograph" },
  { key: "panDocument", label: "PAN Card" },
  { key: "aadhaarDocument", label: "Aadhaar Card" },
  { key: "addressProof", label: "Address Proof" },
  { key: "salarySlips", label: "Salary Slips", multiple: true },
  { key: "incomeProof", label: "Income Proof" },
  { key: "bankStatement", label: "Bank Statement", multiple: true },
  { key: "employmentProof", label: "Employment Proof" },
];

const getName = (customer) =>
  [customer?.firstName, customer?.lastName].filter(Boolean).join(" ") ||
  "Customer";

const getStatusClass = (status) => {
  if (status === "VERIFIED") {
    return "bg-primary/10 text-primary";
  }

  if (status === "REJECTED") {
    return "bg-destructive/10 text-destructive";
  }

  return "bg-muted text-muted-foreground";
};

export default function KycVerificationModel({
  open,
  customer,
  onClose,
  onSuccess,
}) {
  const [remarks, setRemarks] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [documentRemarks, setDocumentRemarks] = useState({});
  const [loadingKey, setLoadingKey] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (!customer) return null;

  const customerId = customer._id || customer.id;

  const handleDocumentVerification = async (
    documentType,
    status,
    documentIndex,
  ) => {
    const key = `${documentType}-${documentIndex ?? "single"}`;

    try {
      setLoadingKey(key);
      setError("");
      setSuccess("");

      await api(`/customers/${customerId}/documents/verify`, {
        method: "PATCH",
        body: JSON.stringify({
          documentType,
          ...(documentIndex !== undefined ? { documentIndex } : {}),
          status,
          remarks: documentRemarks[key] || "",
        }),
      });

      setSuccess(`${documentType} ${status.toLowerCase()} successfully.`);

      await onSuccess?.();
    } catch (err) {
      setError(err?.message || "Document verification failed.");
    } finally {
      setLoadingKey("");
    }
  };

  const handleKycDecision = async (status) => {
    if (status === "REJECTED" && !rejectionReason.trim()) {
      setError("Please enter a rejection reason.");
      return;
    }

    try {
      setLoadingKey("overall-kyc");
      setError("");
      setSuccess("");

      await api(`/customers/${customerId}/kyc`, {
        method: "PATCH",
        body: JSON.stringify({
          status,
          remarks,
          rejectionReason: status === "REJECTED" ? rejectionReason : "",
        }),
      });

      setSuccess(
        status === "VERIFIED"
          ? "Customer KYC verified successfully."
          : "Customer KYC rejected successfully.",
      );

      await onSuccess?.();
      onClose?.();
    } catch (err) {
      setError(err?.message || "Unable to update KYC status.");
    } finally {
      setLoadingKey("");
    }
  };

  const renderDocument = (field) => {
    const value = customer.documents?.[field.key];

    const documents = field.multiple
      ? Array.isArray(value)
        ? value
        : []
      : value
        ? [value]
        : [];

    return (
      <div key={field.key} className="rounded-xl border border-border p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h4 className="font-semibold text-foreground">{field.label}</h4>

          <span className="text-xs text-muted-foreground">
            {documents.length} file(s)
          </span>
        </div>

        {documents.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Document not uploaded.
          </p>
        ) : (
          <div className="space-y-3">
            {documents.map((document, index) => {
              const documentIndex = field.multiple ? index : undefined;

              const key = `${field.key}-${documentIndex ?? "single"}`;

              const status = document.verificationStatus || "PENDING";

              const isLoading = loadingKey === key;

              return (
                <div key={key} className="rounded-lg bg-muted/40 p-3">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-2">
                      {document.mimeType?.startsWith("image/") ? (
                        <ImageIcon size={18} className="shrink-0" />
                      ) : (
                        <FileText size={18} className="shrink-0" />
                      )}

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {document.originalName || field.label}
                        </p>

                        <span
                          className={`mt-1 inline-flex rounded-full px-2 py-1 text-xs font-semibold ${getStatusClass(status)}`}
                        >
                          {status}
                        </span>
                      </div>
                    </div>

                    {document.url && (
                      <a
                        href={document.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline"
                      >
                        Preview
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>

                  {status !== "VERIFIED" && (
                    <>
                      <textarea
                        value={documentRemarks[key] || ""}
                        onChange={(event) =>
                          setDocumentRemarks((previous) => ({
                            ...previous,
                            [key]: event.target.value,
                          }))
                        }
                        placeholder="Document remarks..."
                        rows={2}
                        className="mt-3 w-full rounded-lg border border-border bg-background p-3 text-sm outline-none focus:border-primary"
                      />

                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          type="button"
                          disabled={Boolean(loadingKey)}
                          onClick={() =>
                            handleDocumentVerification(
                              field.key,
                              "VERIFIED",
                              documentIndex,
                            )
                          }
                          className="gap-2"
                        >
                          {isLoading ? (
                            <Loader2 size={15} className="animate-spin" />
                          ) : (
                            <CheckCircle2 size={15} />
                          )}
                          Verify
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          disabled={Boolean(loadingKey)}
                          onClick={() =>
                            handleDocumentVerification(
                              field.key,
                              "REJECTED",
                              documentIndex,
                            )
                          }
                          className="gap-2"
                        >
                          <XCircle size={15} />
                          Reject
                        </Button>
                      </div>
                    </>
                  )}

                  {document.verificationRemarks && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Remarks: {document.verificationRemarks}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Customer KYC Verification"
      description="Review customer information and uploaded documents."
      size="3xl"
      className="max-h-[96dvh]"
    >
      <div className="space-y-6">
        {error && (
          <Alert
            title="Verification Error"
            variant="destructive"
            onClose={() => setError("")}
          >
            {error}
          </Alert>
        )}

        {success && (
          <Alert
            title="Success"
            variant="success"
            onClose={() => setSuccess("")}
          >
            {success}
          </Alert>
        )}

        {/* CUSTOMER INFORMATION */}

        <section className="rounded-xl border border-border p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="font-bold text-foreground">Customer Information</h3>

            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(customer.kycStatus)}`}
            >
              KYC {customer.kycStatus || "PENDING"}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["Customer ID", customer.customerId],
              ["Full Name", getName(customer)],
              ["Phone", customer.phone],
              ["Email", customer.email],
              ["PAN Number", customer.panNumber],
              ["City", customer.city],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="mt-1 break-words text-sm font-semibold">
                  {value || "—"}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* DOCUMENTS */}

        <section className="space-y-3">
          <div>
            <h3 className="font-bold text-foreground">Uploaded Documents</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Review each document and record its verification status.
            </p>
          </div>

          <div className="grid gap-3 lg:grid-cols-2">
            {documentFields.map(renderDocument)}
          </div>
        </section>

        {/* OVERALL KYC DECISION */}

        {/* OVERALL KYC DECISION */}

        <section className="space-y-4 rounded-xl border border-border p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-bold text-foreground">Final KYC Decision</h3>

            {customer.kycStatus === "VERIFIED" && (
              <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary">
                <CheckCircle2 size={15} />
                KYC VERIFIED
              </span>
            )}
          </div>

          {customer.kycStatus === "VERIFIED" ? (
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                <ShieldCheck size={18} />
                Customer KYC has already been verified.
              </div>

              <p className="mt-2 text-sm text-muted-foreground">
                This KYC verification is permanently completed. Further approval
                or rejection is not allowed.
              </p>

              {customer.kycRemarks && (
                <p className="mt-3 text-sm text-foreground">
                  <strong>Verification Remarks:</strong> {customer.kycRemarks}
                </p>
              )}
            </div>
          ) : (
            <>
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Verification Remarks
                </label>

                <textarea
                  value={remarks}
                  onChange={(event) => setRemarks(event.target.value)}
                  rows={3}
                  placeholder="Enter overall KYC remarks..."
                  className="w-full rounded-lg border border-border bg-background p-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Rejection Reason (required when rejecting)
                </label>

                <textarea
                  value={rejectionReason}
                  onChange={(event) => setRejectionReason(event.target.value)}
                  rows={2}
                  placeholder="Enter rejection reason..."
                  className="w-full rounded-lg border border-border bg-background p-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div className="flex flex-wrap justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  disabled={Boolean(loadingKey)}
                  onClick={() => handleKycDecision("REJECTED")}
                  className="gap-2"
                >
                  <ShieldX size={16} />
                  Reject KYC
                </Button>

                <Button
                  type="button"
                  disabled={Boolean(loadingKey)}
                  onClick={() => handleKycDecision("VERIFIED")}
                  className="gap-2"
                >
                  {loadingKey === "overall-kyc" ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <ShieldCheck size={16} />
                  )}
                  Verify KYC
                </Button>
              </div>
            </>
          )}
        </section>
      </div>
    </Modal>
  );
}
