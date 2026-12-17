"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Plus,
  RefreshCw,
  Package,
  Wallet,
  Power,
  IndianRupee,
  CarFront,
  Users,
} from "lucide-react";

// API
import { api } from "@/lib/api";

// UI Components
import Button from "@/components/ui/Button";
import Card, { CardContent } from "@/components/ui/Card";
import Alert from "@/components/ui/Alert";
import Modal from "@/components/ui/Modal";
import PageTitle from "@/components/ui/PageTitle";

// Model Component
import LoanProductModel from "@/components/model/LoanProductModel";

// Table Component
import LoanProductsTable from "@/components/tables/LoanProductsTable";

// ============================================
// LOAN TYPE LABELS
// ============================================

const loanTypeLabels = {
  PERSONAL: "Personal Loan",
  VEHICLE: "Vehicle Loan",
  GROUP: "Group Loan (JLG)",
};

// ============================================
// LOAN PRODUCTS PAGE
// ============================================

export default function LoanProductsPage() {
  // ==========================================
  // STATES
  // ==========================================

  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  // Product Model States

  const [productModalOpen, setProductModalOpen] =
    useState(false);

  const [editingProduct, setEditingProduct] =
    useState(null);

  const [editLoading, setEditLoading] =
    useState(false);

  // Status Modal States

  const [selectedProduct, setSelectedProduct] =
    useState(null);

  const [statusLoading, setStatusLoading] =
    useState(false);

  // ==========================================
  // FETCH LOAN PRODUCTS
  // ==========================================

  const fetchProducts = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const result = await api("/loan-products");

        setProducts(
          Array.isArray(result?.data)
            ? result.data
            : []
        );

      } catch (err) {
        setError(
          err?.message ||
            "Unable to fetch loan products."
        );

      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // ==========================================
  // LOAN PRODUCT STATISTICS
  // ==========================================

  const summary = useMemo(
    () => ({
      total: products.length,

      active: products.filter(
        (item) => item.isActive
      ).length,

      inactive: products.filter(
        (item) => !item.isActive
      ).length,

      personal: products.filter(
        (item) => item.loanType === "PERSONAL"
      ).length,

      vehicle: products.filter(
        (item) => item.loanType === "VEHICLE"
      ).length,

      group: products.filter(
        (item) => item.loanType === "GROUP"
      ).length,
    }),
    [products]
  );

  // ==========================================
  // OPEN CREATE MODEL
  // ==========================================

  const openCreateModal = () => {
    if (editLoading || productModalOpen) return;

    setError("");

    setEditingProduct(null);

    setProductModalOpen(true);
  };

  // ==========================================
  // OPEN EDIT MODEL
  // ==========================================

  const openEditModal = async (product) => {
    if (editLoading || productModalOpen) return;

    const productId =
      product?._id || product?.id;

    if (!productId) {
      setError("Loan product ID is missing.");
      return;
    }

    try {
      setError("");

      setEditLoading(true);

      setEditingProduct(product);

      setProductModalOpen(true);

      const result = await api(
        `/loan-products/${productId}`
      );

      if (result?.success === false) {
        throw new Error(
          result.message ||
            "Unable to fetch product details."
        );
      }

      setEditingProduct(
        result?.data || product
      );

    } catch (err) {
      setProductModalOpen(false);

      setEditingProduct(null);

      setError(
        err?.message ||
          "Unable to fetch product details."
      );

    } finally {
      setEditLoading(false);
    }
  };

  // ==========================================
  // CLOSE PRODUCT MODEL
  // ==========================================

  const closeProductModal = () => {
    if (editLoading) return;

    setProductModalOpen(false);

    setEditingProduct(null);
  };

  // ==========================================
  // CREATE / UPDATE LOAN PRODUCT
  // ==========================================

  const handleProductSubmit = async (
    payload,
    productId
  ) => {
    let result;

    // Update Existing Loan Product

    if (productId) {
      result = await api(
        `/loan-products/${productId}`,
        {
          method: "PATCH",

          body: JSON.stringify(payload),
        }
      );

    } else {
      // Create New Loan Product

      result = await api("/loan-products", {
        method: "POST",

        body: JSON.stringify(payload),
      });
    }

    if (result?.success === false) {
      throw new Error(
        result.message ||
          "Unable to save loan product."
      );
    }

    return result;
  };

  // ==========================================
  // AFTER PRODUCT CREATE / UPDATE
  // ==========================================

  const handleProductSuccess = async () => {
    await fetchProducts(true);
  };

  // ==========================================
  // ACTIVATE / DEACTIVATE PRODUCT
  // ==========================================

  const handleStatusChange = async () => {
    if (!selectedProduct || statusLoading) return;

    const productId =
      selectedProduct._id ||
      selectedProduct.id;

    if (!productId) {
      setError("Loan product ID is missing.");
      return;
    }

    try {
      setStatusLoading(true);

      setError("");

      const nextStatus =
        !selectedProduct.isActive;

      const result = await api(
        `/loan-products/${productId}/status`,
        {
          method: "PATCH",

          body: JSON.stringify({
            isActive: nextStatus,
          }),
        }
      );

      if (result?.success === false) {
        throw new Error(
          result.message ||
            "Unable to update product status."
        );
      }

      setProducts((previous) =>
        previous.map((product) =>
          (product._id || product.id) === productId
            ? {
                ...product,
                isActive: nextStatus,
                ...result?.data,
              }
            : product
        )
      );

      setSelectedProduct(null);

    } catch (err) {
      setError(
        err?.message ||
          "Unable to update product status."
      );

      setSelectedProduct(null);

    } finally {
      setStatusLoading(false);
    }
  };

  // ==========================================
  // CLOSE STATUS MODAL
  // ==========================================

  const closeStatusModal = () => {
    if (statusLoading) return;

    setSelectedProduct(null);
  };

  // ==========================================
  // SUMMARY CARDS DATA
  // ==========================================

  const stats = [
    {
      title: "Total Products",
      value: summary.total,
      description: "All configured products",
      icon: Package,
      iconStyle: "bg-primary/10 text-primary",
    },
    {
      title: "Active Products",
      value: summary.active,
      description: "Available for applications",
      icon: Wallet,
      iconStyle: "bg-accent text-accent-foreground",
    },
    {
      title: "Inactive Products",
      value: summary.inactive,
      description: "Currently disabled",
      icon: Power,
      iconStyle: "bg-destructive/10 text-destructive",
    },
  ];

  // ==========================================
  // LOAN TYPE CARDS DATA
  // ==========================================

  const loanTypeStats = [
    {
      title: "Personal Loans",
      value: summary.personal,
      icon: IndianRupee,
      style: "bg-primary/10 text-primary",
    },
    {
      title: "Vehicle Loans",
      value: summary.vehicle,
      icon: CarFront,
      style: "bg-accent text-accent-foreground",
    },
    {
      title: "Group Loans (JLG)",
      value: summary.group,
      icon: Users,
      style: "bg-secondary text-secondary-foreground",
    },
  ];

  // ==========================================
  // PAGE UI
  // ==========================================

  return (
    <div className="w-full min-w-0 space-y-6 pb-8">

      {/* ====================================== */}
      {/* PAGE HEADER */}
      {/* ====================================== */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        {/* Page Title */}

        <PageTitle
          title="Loan Products"
          description="Manage personal, vehicle and group loan products."
          titleClassName="sm:text-3xl"
        />

        {/* Header Actions */}

        <div className="flex flex-wrap items-center gap-2">

          <Button
            type="button"
            variant="outline"
            onClick={() => fetchProducts(true)}
            disabled={loading || refreshing}
            className="inline-flex items-center gap-2"
          >

            <RefreshCw
              size={16}
              className={
                refreshing ? "animate-spin" : ""
              }
            />

            Refresh

          </Button>

          <Button
            type="button"
            onClick={openCreateModal}
            disabled={
              editLoading || productModalOpen
            }
            className="inline-flex items-center gap-2"
          >

            <Plus size={17} />

            Add Loan Product

          </Button>

        </div>

      </div>

      {/* ====================================== */}
      {/* ERROR ALERT */}
      {/* ====================================== */}

      {error && (
        <Alert
          title="Something went wrong"
          variant="destructive"
          onClose={() => setError("")}
        >
          {error}
        </Alert>
      )}

      {/* ====================================== */}
      {/* SUMMARY CARDS */}
      {/* ====================================== */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <Card
              key={item.title}
              className="min-w-0"
            >

              <CardContent className="flex items-center justify-between gap-3 p-5">

                <div className="min-w-0">

                  <p className="text-sm font-medium text-muted-foreground">
                    {item.title}
                  </p>

                  <p className="mt-2 text-3xl font-bold text-foreground">
                    {loading ? "—" : item.value}
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.description}
                  </p>

                </div>

                <div
                  className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${item.iconStyle}`}
                >
                  <Icon size={23} />
                </div>

              </CardContent>

            </Card>
          );
        })}

      </div>

      {/* ====================================== */}
      {/* LOAN TYPE OVERVIEW */}
      {/* ====================================== */}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

        {loanTypeStats.map((item) => {
          const Icon = item.icon;

          return (
            <Card
              key={item.title}
              className="min-w-0"
            >

              <CardContent className="flex items-center gap-4 p-4">

                <div
                  className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${item.style}`}
                >
                  <Icon size={22} />
                </div>

                <div className="min-w-0">

                  <p className="text-sm font-medium text-foreground">
                    {item.title}
                  </p>

                  <p className="mt-1 text-xl font-bold text-foreground">
                    {loading ? "—" : item.value}
                  </p>

                </div>

              </CardContent>

            </Card>
          );
        })}

      </div>

      {/* ====================================== */}
      {/* REUSABLE LOAN PRODUCTS TABLE */}
      {/* ====================================== */}

      <LoanProductsTable
        rows={products}
        loading={loading}
        error={error}
        onRefresh={() => fetchProducts(true)}
        onEdit={openEditModal}
        onStatusChange={(product) => {
          if (!productModalOpen && !statusLoading) {
            setSelectedProduct(product);
          }
        }}
      />

      {/* ====================================== */}
      {/* CREATE / EDIT LOAN PRODUCT MODEL */}
      {/* ====================================== */}

      <LoanProductModel
        open={productModalOpen}
        initialData={editingProduct}
        editLoading={editLoading}
        onClose={closeProductModal}
        onSubmit={handleProductSubmit}
        onSuccess={handleProductSuccess}
      />

      {/* ====================================== */}
      {/* ACTIVATE / DEACTIVATE MODAL */}
      {/* ====================================== */}

      <Modal
        open={Boolean(selectedProduct)}
        onClose={closeStatusModal}
        size="md"
        closeOnBackdrop={!statusLoading}
        closeOnEscape={!statusLoading}
        showCloseButton={!statusLoading}
        title={
          selectedProduct?.isActive
            ? "Deactivate Loan Product"
            : "Activate Loan Product"
        }
        description="Confirm the loan product status change."
        footer={
          <div className="flex w-full flex-wrap items-center justify-end gap-3">

            <Button
              type="button"
              variant="outline"
              onClick={closeStatusModal}
              disabled={statusLoading}
            >
              Cancel
            </Button>

            <Button
              type="button"
              variant={
                selectedProduct?.isActive
                  ? "destructive"
                  : "primary"
              }
              loading={statusLoading}
              disabled={statusLoading}
              onClick={handleStatusChange}
            >

              {selectedProduct?.isActive
                ? "Deactivate"
                : "Activate"}

            </Button>

          </div>
        }
      >

        <div className="space-y-4">

          {/* Status Icon */}

          <div
            className={`flex size-12 items-center justify-center rounded-xl ${
              selectedProduct?.isActive
                ? "bg-destructive/10 text-destructive"
                : "bg-primary/10 text-primary"
            }`}
          >
            <Power size={23} />
          </div>

          {/* Confirmation Message */}

          <p className="text-sm leading-6 text-muted-foreground">

            Are you sure you want to{" "}

            <strong className="text-foreground">
              {selectedProduct?.isActive
                ? "deactivate"
                : "activate"}
            </strong>

            {" "}this loan product?

          </p>

          {/* Selected Product Information */}

          {selectedProduct && (
            <div className="rounded-xl border border-border bg-secondary/30 p-4">

              <p className="font-semibold text-foreground">
                {selectedProduct.productName}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">

                {selectedProduct.productCode}

                {" · "}

                {
                  loanTypeLabels[
                    selectedProduct.loanType
                  ] || selectedProduct.loanType
                }

              </p>

            </div>
          )}

          {/* Status Information */}

          <p className="text-xs leading-5 text-muted-foreground">

            {selectedProduct?.isActive
              ? "Deactivated products will not be available for new applications."
              : "This product will become available for new applications."}

          </p>

        </div>

      </Modal>

    </div>
  );
}