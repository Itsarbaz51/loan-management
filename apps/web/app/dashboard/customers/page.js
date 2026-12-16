"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  Users,
  UserPlus,
  UserCheck,
  UserX,
} from "lucide-react";

// API
import { api } from "@/lib/api";

// FormData Helper
import { buildCustomerFormData } from "@/components/form/customerFormData";

// UI Components
import Button from "@/components/ui/Button";
import Card, { CardContent } from "@/components/ui/Card";
import Alert from "@/components/ui/Alert";
import PageTitle from "@/components/ui/PageTitle";

// Model Component
import CustomerModel from "@/components/model/CustomerModel";

// Table Component
import CustomersTable from "@/components/tables/CustomersTable";

const PAGE_LIMIT = 100;

export default function CustomersPage() {
  // ==========================================
  // CUSTOMER STATES
  // ==========================================

  const [customers, setCustomers] = useState([]);

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  // ==========================================
  // CUSTOMER MODEL STATES
  // ==========================================

  const [modalOpen, setModalOpen] = useState(false);

  const [selectedCustomer, setSelectedCustomer] =
    useState(null);

  const [editLoading, setEditLoading] =
    useState(false);

  // ==========================================
  // FETCH CUSTOMERS
  // ==========================================

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api(
        `/customers?page=1&limit=${PAGE_LIMIT}`
      );

      const customerData = response?.data ?? [];

      setCustomers(
        Array.isArray(customerData)
          ? customerData
          : []
      );

      setPagination(
        response?.pagination ?? {
          total: Array.isArray(customerData)
            ? customerData.length
            : 0,
          totalPages: 0,
        }
      );
    } catch (err) {
      setError(
        err?.message || "Unable to fetch customers."
      );

      setCustomers([]);

      setPagination({
        total: 0,
        totalPages: 0,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // ==========================================
  // OPEN CREATE CUSTOMER MODEL
  // ==========================================

  const openCreateModal = () => {
    if (editLoading || modalOpen) return;

    setError("");
    setSelectedCustomer(null);
    setModalOpen(true);
  };

  // ==========================================
  // OPEN EDIT CUSTOMER MODEL
  // ==========================================

  const openEditModal = async (customer) => {
    if (editLoading || modalOpen) return;

    const customerId =
      customer?._id || customer?.id;

    if (!customerId) {
      setError("Customer ID is missing.");
      return;
    }

    try {
      setEditLoading(true);
      setError("");

      const response = await api(
        `/customers/${customerId}`
      );

      const customerData =
        response?.data?.customer ??
        response?.data?.data ??
        response?.data ??
        response?.customer ??
        response;

      if (!customerData?._id && !customerData?.id) {
        throw new Error(
          "Customer details not found."
        );
      }

      setSelectedCustomer(customerData);

      setModalOpen(true);
    } catch (err) {
      setError(
        err?.message ||
          "Unable to fetch customer details."
      );
    } finally {
      setEditLoading(false);
    }
  };

  // ==========================================
  // CLOSE CUSTOMER MODEL
  // ==========================================

  const closeCustomerModal = () => {
    setModalOpen(false);
    setSelectedCustomer(null);
  };

  // ==========================================
  // CREATE / UPDATE CUSTOMER
  // ==========================================

  const handleCustomerSubmit = async (
    payload,
    customerId
  ) => {
    // ========================================
    // UPDATE EXISTING CUSTOMER
    // ========================================

    if (customerId) {
      const { documents, ...customerData } = payload;

      // Existing update API accepts JSON.
      // Prevent silently discarding newly selected files.

      const hasNewDocuments = Object.values(
        documents || {}
      ).some((value) =>
        Array.isArray(value)
          ? value.length > 0
          : Boolean(value)
      );

      if (hasNewDocuments) {
        throw new Error(
          "Document updates require a separate upload API. Please remove the selected files before updating customer details."
        );
      }

      return await api(
        `/customers/${customerId}`,
        {
          method: "PATCH",
          body: JSON.stringify(customerData),
        }
      );
    }

    // ========================================
    // CREATE NEW CUSTOMER
    // ========================================

    const formData = buildCustomerFormData(payload);

    return await api("/customers", {
      method: "POST",
      body: formData,
    });
  };

  // ==========================================
  // CUSTOMER STATUS UPDATE
  // ==========================================

  const handleStatusUpdate = async (customer) => {
    if (updatingId !== null) return;

    const customerId =
      customer?._id || customer?.id;

    if (!customerId) {
      setError("Customer ID is missing.");
      return;
    }

    const nextStatus = !customer.isActive;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextStatus ? "activate" : "deactivate"
      } ${customer.firstName} ${customer.lastName}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(customerId);
      setError("");

      const response = await api(
        `/customers/${customerId}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({
            isActive: nextStatus,
          }),
        }
      );

      if (response?.success === false) {
        throw new Error(
          response?.message ||
            "Unable to update customer status."
        );
      }

      setCustomers((previous) =>
        previous.map((item) =>
          (item._id || item.id) === customerId
            ? {
                ...item,
                isActive: nextStatus,
              }
            : item
        )
      );
    } catch (err) {
      setError(
        err?.message ||
          "Unable to update customer status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // ==========================================
  // CUSTOMER SUMMARY
  // ==========================================

  const activeCount = customers.filter(
    (customer) => customer.isActive
  ).length;

  const inactiveCount = customers.filter(
    (customer) => !customer.isActive
  ).length;

  const partialResults =
    pagination.total > customers.length;

  // ==========================================
  // SUMMARY CARDS
  // ==========================================

  const summaryCards = [
    {
      title: "Total Customers",
      value: pagination.total,
      icon: Users,
      style: "bg-primary/10 text-primary",
    },
    {
      title: "Active Customers",
      value: activeCount,
      icon: UserCheck,
      style: "bg-primary/10 text-primary",
    },
    {
      title: "Inactive Customers",
      value: inactiveCount,
      icon: UserX,
      style: "bg-destructive/10 text-destructive",
    },
  ];

  // ==========================================
  // PAGE UI
  // ==========================================

  return (
    <div className="space-y-6 pb-8">

      {/* ==================================== */}
      {/* PAGE HEADER */}
      {/* ==================================== */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>

          {/* BREADCRUMB */}

          <p className="mb-2 text-sm text-muted-foreground">
            Dashboard / Customers
          </p>

          {/* REUSABLE PAGE TITLE */}

          <PageTitle
            title="Customer Management"
            description="Manage customer profiles, contact information and status."
          />

        </div>

        {/* ADD CUSTOMER BUTTON */}

        <Button
          type="button"
          onClick={openCreateModal}
          disabled={editLoading || modalOpen}
          className="inline-flex items-center justify-center gap-2"
        >
          <UserPlus size={17} />

          Add Customer
        </Button>

      </div>

      {/* ==================================== */}
      {/* PAGE ERROR */}
      {/* ==================================== */}

      {error && (
        <Alert
          title="Customer Management"
          variant="destructive"
          onClose={() => setError("")}
        >
          {error}
        </Alert>
      )}

      {/* ==================================== */}
      {/* SUMMARY CARDS */}
      {/* ==================================== */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

        {summaryCards.map((item) => {
          const Icon = item.icon;

          return (
            <Card key={item.title}>

              <CardContent className="flex items-center justify-between gap-3 p-5">

                <div>

                  <p className="text-sm font-medium text-muted-foreground">
                    {item.title}
                  </p>

                  <p className="mt-2 text-3xl font-bold text-foreground">
                    {loading
                      ? "—"
                      : Number(
                          item.value || 0
                        ).toLocaleString("en-IN")}
                  </p>

                  {partialResults &&
                    item.title !== "Total Customers" && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        Among loaded customers
                      </p>
                    )}

                </div>

                <div
                  className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${item.style}`}
                >
                  <Icon size={22} />
                </div>

              </CardContent>

            </Card>
          );
        })}

      </div>

      {/* ==================================== */}
      {/* CUSTOMER TABLE COMPONENT */}
      {/* ==================================== */}

      {partialResults && (
        <p className="text-xs text-muted-foreground">
          Showing the first {customers.length} of{" "}
          {pagination.total} customers.
        </p>
      )}

      <CustomersTable
        rows={customers}
        loading={loading}
        error={error}
        onRefresh={fetchCustomers}
        onEdit={openEditModal}
        onStatusChange={handleStatusUpdate}
        updatingId={updatingId}
        editLoading={editLoading}
        modalOpen={modalOpen}
      />

      {/* ==================================== */}
      {/* CUSTOMER MODEL COMPONENT */}
      {/* ==================================== */}

      {modalOpen && (
        <CustomerModel
          key={
            selectedCustomer?._id ||
            selectedCustomer?.id ||
            "new-customer"
          }
          open={modalOpen}
          initialData={selectedCustomer}
          onClose={closeCustomerModal}
          onSubmit={handleCustomerSubmit}
          onSuccess={fetchCustomers}
        />
      )}

    </div>
  );
}