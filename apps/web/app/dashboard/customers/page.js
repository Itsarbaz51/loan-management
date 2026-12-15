
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  UserPlus,
  Eye,
  Pencil,
  Power,
  Phone,
  Mail,
  MapPin,
  Loader2,
} from "lucide-react";

import { api } from "@/lib/api";
import { buildCustomerFormData } from "@/components/form/customerFormData";

import Button from "@/components/ui/Button";
import Card, { CardContent } from "@/components/ui/Card";
import Alert from "@/components/ui/Alert";
import Modal from "@/components/ui/Modal";
import Spinner from "@/components/ui/Spinner";

import CustomerForm from "@/components/form/CustomerForm";

import TableShell from "@/components/tables/core/TableShell";
import RowActions from "@/components/tables/core/RowActions";

const PAGE_LIMIT = 100;

export default function CustomersPage() {
  const router = useRouter();

  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState("");

  // =====================================
  // FETCH CUSTOMERS
  // =====================================

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api(
        `/customers?page=1&limit=${PAGE_LIMIT}`
      );

      const customerData = response?.data ?? [];

      setCustomers(
        Array.isArray(customerData) ? customerData : []
      );

      setPagination(
        response?.pagination ?? {
          total: 0,
          totalPages: 0,
        }
      );
    } catch (err) {
      setError(err.message || "Unable to fetch customers.");
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // =====================================
  // CREATE CUSTOMER MODAL
  // =====================================

  const openCreateModal = () => {
    setModalMode("create");
    setSelectedCustomer(null);
    setModalError("");
    setModalOpen(true);
  };

  // =====================================
  // EDIT CUSTOMER MODAL
  // =====================================

  const openEditModal = async (customerId) => {
    try {
      setModalMode("edit");
      setSelectedCustomer(null);
      setModalError("");
      setModalOpen(true);
      setModalLoading(true);

      const response = await api(`/customers/${customerId}`);

      const customerData =
        response?.data?.customer ??
        response?.data?.data ??
        response?.data ??
        response?.customer ??
        response;

      if (!customerData?._id) {
        throw new Error("Customer details not found.");
      }

      setSelectedCustomer(customerData);
    } catch (err) {
      setModalError(
        err.message || "Unable to fetch customer details."
      );
    } finally {
      setModalLoading(false);
    }
  };

  // =====================================
  // CLOSE MODAL
  // =====================================

  const closeModal = () => {
    if (submitting) return;

    setModalOpen(false);
    setSelectedCustomer(null);
    setModalError("");
    setModalLoading(false);
  };

  // =====================================
  // CREATE CUSTOMER
  // =====================================

  const handleCreateCustomer = async (payload) => {
    try {
      setSubmitting(true);
      setModalError("");

      const formData = buildCustomerFormData(payload);

      await api("/customers", {
        method: "POST",
        body: formData,
      });

      setModalOpen(false);
      setSelectedCustomer(null);

      await fetchCustomers();
    } catch (err) {
      setModalError(
        err.message || "Unable to create customer."
      );
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  // =====================================
  // UPDATE CUSTOMER
  // =====================================

  const handleUpdateCustomer = async (payload) => {
    if (!selectedCustomer?._id) {
      throw new Error("Customer ID is missing.");
    }

    try {
      setSubmitting(true);
      setModalError("");

      await api(`/customers/${selectedCustomer._id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });

      setModalOpen(false);
      setSelectedCustomer(null);

      await fetchCustomers();
    } catch (err) {
      setModalError(
        err.message || "Unable to update customer."
      );
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  // =====================================
  // CUSTOMER STATUS UPDATE
  // =====================================

  const handleStatusUpdate = async (customer) => {
    const nextStatus = !customer.isActive;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextStatus ? "activate" : "deactivate"
      } ${customer.firstName} ${customer.lastName}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(customer._id);
      setError("");

      await api(`/customers/${customer._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          isActive: nextStatus,
        }),
      });

      setCustomers((previous) =>
        previous.map((item) =>
          item._id === customer._id
            ? { ...item, isActive: nextStatus }
            : item
        )
      );
    } catch (err) {
      setError(
        err.message || "Unable to update customer status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // =====================================
  // FORMAT HELPERS
  // =====================================

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // =====================================
  // TABLE COLUMNS
  // =====================================

  const columns = useMemo(
    () => [
      {
        key: "customer",
        header: "Customer",
        label: "Customer",
        render: (row) => (
          <div className="flex min-w-[190px] items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold text-primary">
              {row.firstName?.[0]?.toUpperCase()}
              {row.lastName?.[0]?.toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="font-semibold text-foreground">
                {row.firstName} {row.lastName}
              </p>

              <p className="text-xs text-muted-foreground">
                {row.customerId}
              </p>
            </div>
          </div>
        ),
      },
      {
        key: "phone",
        header: "Contact",
        label: "Contact",
        render: (row) => (
          <div className="min-w-[170px] space-y-1">
            <p className="flex items-center gap-2 text-sm">
              <Phone
                size={13}
                className="text-muted-foreground"
              />
              {row.phone || "—"}
            </p>

            {row.email && (
              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                <Mail size={13} />

                <span className="max-w-[160px] truncate">
                  {row.email}
                </span>
              </p>
            )}
          </div>
        ),
      },
      {
        key: "city",
        header: "Location",
        label: "Location",
        render: (row) => (
          <div className="flex min-w-[140px] items-center gap-2 text-sm">
            <MapPin
              size={14}
              className="shrink-0 text-muted-foreground"
            />

            <span>
              {row.city || "—"}, {row.state || "—"}
            </span>
          </div>
        ),
      },
      {
        key: "monthlyIncome",
        header: "Monthly Income",
        label: "Monthly Income",
        sortValue: (row) => Number(row.monthlyIncome || 0),
        render: (row) => (
          <span className="font-semibold text-foreground">
            {formatCurrency(row.monthlyIncome)}
          </span>
        ),
      },
      {
        key: "isActive",
        header: "Status",
        label: "Status",
        sortValue: (row) => (row.isActive ? 1 : 0),
        render: (row) => (
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
              row.isActive
                ? "bg-primary/10 text-primary"
                : "bg-muted text-muted-foreground"
            }`}
          >
            <span
              className={`size-1.5 rounded-full ${
                row.isActive ? "bg-primary" : "bg-muted-foreground"
              }`}
            />

            {row.isActive ? "Active" : "Inactive"}
          </span>
        ),
      },
      {
        key: "createdAt",
        header: "Created",
        label: "Created",
        sortValue: (row) => new Date(row.createdAt || 0).getTime(),
        render: (row) => (
          <span className="whitespace-nowrap text-sm text-muted-foreground">
            {formatDate(row.createdAt)}
          </span>
        ),
      },
      {
        key: "actions",
        header: "Actions",
        label: "Actions",
        cellClassName: "text-right",
        render: (row) => (
          <RowActions
            actions={[
              {
                key: "view",
                label: "View Customer",
                icon: Eye,
                onClick: () =>
                  router.push(`/dashboard/customers/${row._id}`),
              },
              {
                key: "edit",
                label: "Edit Customer",
                icon: Pencil,
                onClick: () => openEditModal(row._id),
              },
              {
                key: "status",
                label: row.isActive ? "Deactivate" : "Activate",
                icon: Power,
                destructive: row.isActive,
                disabled: updatingId === row._id,
                onClick: () => handleStatusUpdate(row),
              },
            ]}
          />
        ),
      },
    ],
    [router, updatingId]
  );

  // =====================================
  // SUMMARY
  // =====================================

  const activeCount = customers.filter(
    (customer) => customer.isActive
  ).length;

  const inactiveCount = customers.filter(
    (customer) => !customer.isActive
  ).length;

  // =====================================
  // SUMMARY CARDS
  // =====================================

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
      icon: Users,
      style: "bg-primary/10 text-primary",
    },
    {
      title: "Inactive Customers",
      value: inactiveCount,
      icon: Users,
      style: "bg-muted text-muted-foreground",
    },
  ];

  // =====================================
  // UI
  // =====================================

  return (
    <div className="space-y-6 pb-8">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm text-muted-foreground">
            Dashboard / Customers
          </p>

          <h1 className="text-2xl font-bold text-foreground">
            Customer Management
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage customer profiles, contact information and status.
          </p>
        </div>

        <Button onClick={openCreateModal}>
          <UserPlus size={17} />
          Add Customer
        </Button>
      </div>

      {/* ERROR */}
      {error && (
        <Alert
          title="Customer Management"
          variant="destructive"
          onClose={() => setError("")}
        >
          {error}
        </Alert>
      )}

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {summaryCards.map((item) => {
          const Icon = item.icon;

          return (
            <Card key={item.title}>
              <CardContent className="flex items-center justify-between gap-3 p-5">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {item.title}
                  </p>

                  <p className="mt-2 text-3xl font-bold text-foreground">
                    {loading
                      ? "—"
                      : Number(item.value || 0).toLocaleString("en-IN")}
                  </p>
                </div>

                <div
                  className={`flex size-12 items-center justify-center rounded-xl ${item.style}`}
                >
                  <Icon size={22} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* CUSTOMER TABLE */}
      <TableShell
        title="All Customers"
        description="View and manage registered customers."
        rows={customers}
        columns={columns}
        searchKeys={[
          "customerId",
          (row) => `${row.firstName} ${row.lastName}`,
          "phone",
          "email",
          "city",
        ]}
        searchPlaceholder="Search name, phone, email or customer ID..."
        filters={[
          {
            key: "isActive",
            placeholder: "All Status",
            options: [
              { label: "All Status", value: "all" },
              { label: "Active", value: "true" },
              { label: "Inactive", value: "false" },
            ],
            match: (row, value) =>
              String(row.isActive) === value,
          },
        ]}
        rowKey="_id"
        loading={loading}
        error={error}
        onRefresh={fetchCustomers}
        initialPageSize={10}
        itemLabel="customers"
      />

      {/* CREATE / EDIT CUSTOMER MODAL */}
      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={
          modalMode === "create"
            ? "Add New Customer"
            : "Edit Customer"
        }
      >
        <div className="max-h-[75vh] overflow-y-auto px-1">
          {modalLoading ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
              <Loader2 className="size-8 animate-spin text-primary" />

              <p className="text-sm text-muted-foreground">
                Loading customer information...
              </p>
            </div>
          ) : modalError && modalMode === "edit" && !selectedCustomer ? (
            <Alert
              title="Unable to load customer"
              variant="destructive"
            >
              <div className="space-y-3">
                <p>{modalError}</p>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (selectedCustomer?._id) {
                      openEditModal(selectedCustomer._id);
                    }
                  }}
                >
                  Try Again
                </Button>
              </div>
            </Alert>
          ) : (
            <>
              {modalError && (
                <Alert
                  title="Unable to save customer"
                  variant="destructive"
                >
                  {modalError}
                </Alert>
              )}

              {(modalMode === "create" || selectedCustomer) && (
                <CustomerForm
                  key={
                    modalMode === "edit"
                      ? selectedCustomer?._id
                      : "new-customer"
                  }
                  initialData={
                    modalMode === "edit"
                      ? selectedCustomer
                      : undefined
                  }
                  onSubmit={
                    modalMode === "create"
                      ? handleCreateCustomer
                      : handleUpdateCustomer
                  }
                  submitting={submitting}
                  submitLabel={
                    modalMode === "create"
                      ? "Create Customer"
                      : "Save Changes"
                  }
                  onCancel={closeModal}
                />
              )}
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}
