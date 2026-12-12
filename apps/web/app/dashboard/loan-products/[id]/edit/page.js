"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Pencil, RefreshCw, AlertCircle } from "lucide-react";

import { api } from "@/lib/api";

import Button from "@/components/ui/Button";
import Card, { CardContent } from "@/components/ui/Card";
import Spinner from "@/components/ui/Spinner";

import LoanProductForm from "@/components/loan-products/LoanProductForm";

const extractData = (response) => {
  return response?.data?.data ?? response?.data ?? response;
};

export default function EditLoanProductPage() {
  const params = useParams();
  const router = useRouter();

  const id = params?.id;

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Fetch existing product
  const fetchProduct = useCallback(async () => {
    if (!id) return;

    try {
      setLoading(true);
      setError("");

      const response = await api(`/loan-products/${id}`);
      const productData = extractData(response);

      if (!productData?._id) {
        throw new Error("Loan product not found.");
      }

      setProduct(productData);
    } catch (err) {
      setError(err.message || "Unable to fetch loan product.");
      setProduct(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  // Update product
  const handleUpdate = async (payload) => {
    if (!id) {
      throw new Error("Loan product ID is missing.");
    }

    try {
      setSubmitting(true);
      setError("");

      const response = await api(`/loan-products/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });

      if (response?.success === false) {
        throw new Error(response.message || "Failed to update loan product.");
      }

      const updatedProduct = extractData(response);

      if (updatedProduct?._id) {
        setProduct(updatedProduct);
      }

      router.push(`/dashboard/loan-products/${id}`);
      router.refresh();
    } catch (err) {
      setError(err.message || "Failed to update loan product.");
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Spinner size="md" />
          Loading loan product...
        </div>
      </div>
    );
  }

  if (error && !product) {
    return (
      <div className="mx-auto max-w-3xl space-y-5 py-10">
        <Button
          variant="outline"
          onClick={() => router.push("/dashboard/loan-products")}
        >
          <ArrowLeft size={17} />
          Back to Loan Products
        </Button>

        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <AlertCircle size={40} className="text-destructive" />

            <h2 className="text-lg font-semibold text-foreground">
              Unable to Load Product
            </h2>

            <p className="text-sm text-muted-foreground">{error}</p>

            <Button onClick={fetchProduct}>
              <RefreshCw size={16} />
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Button
            variant="outline"
            size="icon"
            onClick={() => router.push(`/dashboard/loan-products/${id}`)}
            aria-label="Back to product details"
          >
            <ArrowLeft size={18} />
          </Button>

          <div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Loan Products</span>
              <span>/</span>
              <span>{product.productName}</span>
              <span>/</span>
              <span className="text-foreground">Edit</span>
            </div>

            <h1 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">
              Edit Loan Product
            </h1>

            <p className="mt-1 text-sm text-muted-foreground">
              Update loan product details and configurations.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5">
          <Pencil size={17} className="text-primary" />

          <span className="text-sm font-medium text-foreground">
            Editing: {product.productCode}
          </span>
        </div>
      </div>


      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
        <div className="flex items-start gap-3">
          <Pencil size={19} className="mt-0.5 shrink-0 text-primary" />

          <div>
            <p className="font-semibold text-foreground">
              Update Product Configuration
            </p>

            <p className="mt-1 text-sm text-muted-foreground">
              Existing product details are loaded below. Modify the required
              fields and save your changes.
            </p>
          </div>
        </div>
      </div>

      <LoanProductForm
        key={product._id}
        initialData={product}
        onSubmit={handleUpdate}
        submitting={submitting}
        submitLabel="Save Changes"
      />

      <div className="flex justify-start border-t border-border pt-5">
        <Button
          variant="outline"
          disabled={submitting}
          onClick={() => router.push(`/dashboard/loan-products/${id}`)}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}
