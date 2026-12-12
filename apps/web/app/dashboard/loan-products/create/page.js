"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, PackagePlus } from "lucide-react";

import { api } from "@/lib/api";
import Button from "@/components/ui/Button";
import LoanProductForm from "@/components/loan-products/LoanProductForm";

export default function CreateLoanProductPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [pageError, setPageError] = useState("");

  const handleCreate = async (payload) => {
    try {
      setSubmitting(true);
      setPageError("");

      await api("/loan-products", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      router.push("/dashboard/loan-products");
      router.refresh();
    } catch (error) {
      setPageError(error.message || "Failed to create loan product");
      throw error;
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Button
            variant="outline"
            size="icon"
            onClick={() => router.back()}
            aria-label="Go back"
          >
            <ArrowLeft size={18} />
          </Button>

          <div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Loan Products</span>
              <span>/</span>
              <span className="text-foreground">Create</span>
            </div>

            <h1 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">
              Create Loan Product
            </h1>

            <p className="mt-1 text-sm text-muted-foreground">
              Configure a new personal, vehicle or JLG group loan product.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm text-muted-foreground">
          <PackagePlus size={18} className="text-primary" />
          New Product
        </div>
      </div>

      {pageError && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {pageError}
        </div>
      )}

      <LoanProductForm
        onSubmit={handleCreate}
        submitting={submitting}
        submitLabel="Create Loan Product"
      />
    </div>
  );
}
