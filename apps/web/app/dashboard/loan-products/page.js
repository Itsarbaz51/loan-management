"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  RefreshCw,
  Package,
  Wallet,
  Power,
  IndianRupee,
  CarFront,
  Users,
  X,
} from "lucide-react";

import { api } from "@/lib/api";

import Button from "@/components/ui/Button";
import Card, { CardContent } from "@/components/ui/Card";
import Alert from "@/components/ui/Alert";
import Modal from "@/components/ui/Modal";
import Spinner from "@/components/ui/Spinner";

import LoanProductForm from "@/components/form/LoanProductForm";
import LoanProductsTable from "@/components/tables/LoanProductsTable";

const loanTypeLabels = {
  PERSONAL: "Personal Loan",
  VEHICLE: "Vehicle Loan",
  GROUP: "Group Loan (JLG)",
};

export default function LoanProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Product modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productFormLoading, setProductFormLoading] = useState(false);
  const [editLoading, setEditLoading] = useState(false);

  // Status modal
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [statusLoading, setStatusLoading] = useState(false);

  // Fetch Products
  const fetchProducts = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const result = await api("/loan-products");

      setProducts(Array.isArray(result?.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Unable to fetch loan products");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Statistics
  const summary = useMemo(
    () => ({
      total: products.length,
      active: products.filter((item) => item.isActive).length,
      inactive: products.filter((item) => !item.isActive).length,
      personal: products.filter((item) => item.loanType === "PERSONAL").length,
      vehicle: products.filter((item) => item.loanType === "VEHICLE").length,
      group: products.filter((item) => item.loanType === "GROUP").length,
    }),
    [products],
  );

  // Create Modal
  const openCreateModal = () => {
    setEditingProduct(null);
    setProductModalOpen(true);
  };

  // Edit Modal
  const openEditModal = async (product) => {
    try {
      setError("");
      setEditLoading(true);
      setEditingProduct(null);
      setProductModalOpen(true);

      const result = await api(`/loan-products/${product._id}`);

      setEditingProduct(result?.data || product);
    } catch (err) {
      setProductModalOpen(false);
      setError(err.message || "Unable to fetch product details");
    } finally {
      setEditLoading(false);
    }
  };

  // Close Modal
  const closeProductModal = () => {
    if (productFormLoading) return;

    setProductModalOpen(false);
    setEditingProduct(null);
  };

  // Create / Update
  const handleProductSubmit = async (payload) => {
    try {
      setProductFormLoading(true);
      setError("");

      if (editingProduct?._id) {
        await api(`/loan-products/${editingProduct._id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await api("/loan-products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      setProductModalOpen(false);
      setEditingProduct(null);

      await fetchProducts(true);
    } catch (err) {
      setError(err.message || "Unable to save loan product");
      throw err;
    } finally {
      setProductFormLoading(false);
    }
  };

  // Activate / Deactivate
  const handleStatusChange = async () => {
    if (!selectedProduct) return;

    try {
      setStatusLoading(true);

      const nextStatus = !selectedProduct.isActive;

      const result = await api(`/loan-products/${selectedProduct._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          isActive: nextStatus,
        }),
      });

      setProducts((previous) =>
        previous.map((product) =>
          product._id === selectedProduct._id
            ? result?.data || {
                ...product,
                isActive: nextStatus,
              }
            : product,
        ),
      );

      setSelectedProduct(null);
    } catch (err) {
      setError(err.message || "Unable to update product status");
      setSelectedProduct(null);
    } finally {
      setStatusLoading(false);
    }
  };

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

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Dashboard</span>
            <span>/</span>
            <span className="text-foreground">Loan Products</span>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Loan Products
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage personal, vehicle and group loan products.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => fetchProducts(true)}
            disabled={refreshing}
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </Button>

          <Button onClick={openCreateModal}>
            <Plus size={17} />
            Add Loan Product
          </Button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <Alert
          title="Something went wrong"
          variant="destructive"
          onClose={() => setError("")}
        >
          {error}
        </Alert>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <Card key={item.title}>
              <CardContent className="flex items-center justify-between gap-3 p-5">
                <div>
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

      {/* Loan Type Overview */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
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
        ].map((item) => {
          const Icon = item.icon;

          return (
            <Card key={item.title}>
              <CardContent className="flex items-center gap-4 p-4">
                <div
                  className={`flex size-11 items-center justify-center rounded-xl ${item.style}`}
                >
                  <Icon size={22} />
                </div>

                <div>
                  <p className="text-sm font-medium text-foreground">
                    {item.title}
                  </p>

                  <p className="text-xl font-bold text-foreground">
                    {loading ? "—" : item.value}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Reusable Table */}
      <LoanProductsTable
        rows={products}
        loading={loading}
        error={error}
        onRefresh={() => fetchProducts(true)}
        onEdit={openEditModal}
        onStatusChange={setSelectedProduct}
      />

      {/* Create / Edit Modal */}
      <Modal
        open={productModalOpen}
        onClose={closeProductModal}
        title={editingProduct ? "Edit Loan Product" : "Create Loan Product"}
      >
        <div className="max-h-[75vh] overflow-y-auto px-1">
          {editLoading ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3">
              <Spinner size="lg" />
              <p className="text-sm text-muted-foreground">
                Loading loan product details...
              </p>
            </div>
          ) : (
            <LoanProductForm
              key={editingProduct?._id || "new-loan-product"}
              initialData={editingProduct || undefined}
              onSubmit={handleProductSubmit}
              submitting={productFormLoading}
              submitLabel={
                editingProduct ? "Update Loan Product" : "Create Loan Product"
              }
              onCancel={closeProductModal}
            />
          )}
        </div>
      </Modal>

      {/* Activate / Deactivate Modal */}
      <Modal
        open={!!selectedProduct}
        onClose={() => {
          if (!statusLoading) setSelectedProduct(null);
        }}
        title={
          selectedProduct?.isActive
            ? "Deactivate Loan Product"
            : "Activate Loan Product"
        }
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setSelectedProduct(null)}
              disabled={statusLoading}
            >
              Cancel
            </Button>

            <Button
              variant={selectedProduct?.isActive ? "destructive" : "primary"}
              loading={statusLoading}
              onClick={handleStatusChange}
            >
              {selectedProduct?.isActive ? "Deactivate" : "Activate"}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="flex size-12 items-center justify-center rounded-xl bg-muted text-foreground">
            <Power size={23} />
          </div>

          <p className="text-sm text-muted-foreground">
            Are you sure you want to{" "}
            <strong className="text-foreground">
              {selectedProduct?.isActive ? "deactivate" : "activate"}
            </strong>{" "}
            this loan product?
          </p>

          {selectedProduct && (
            <div className="rounded-lg border border-border bg-muted/40 p-3">
              <p className="font-semibold text-foreground">
                {selectedProduct.productName}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                {selectedProduct.productCode} ·{" "}
                {loanTypeLabels[selectedProduct.loanType]}
              </p>
            </div>
          )}

          <p className="text-xs text-muted-foreground">
            {selectedProduct?.isActive
              ? "Deactivated products will not be available for new applications."
              : "This product will become available for new applications."}
          </p>
        </div>
      </Modal>
    </div>
  );
}
