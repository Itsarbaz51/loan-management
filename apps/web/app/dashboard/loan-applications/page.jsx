"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  FileText,
  ClipboardList,
  CheckCircle,
  Clock,
  Plus,
  RefreshCw,
} from "lucide-react";

import { api } from "@/lib/api";

import Card, { CardContent, CardHeader } from "@/components/ui/Card";

import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

import LoanApplicationsTable from "@/components/tables/LoanApplicationsTable";

export default function LoanApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch loan applications
  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      // TableShell handles client-side search, filters and pagination.
      const result = await api("/loan-application");

      if (!result?.success) {
        throw new Error(result?.message || "Failed to fetch loan applications");
      }

      setApplications(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(
        err.message || "Something went wrong while fetching applications.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  // Dashboard statistics
  const stats = useMemo(() => {
    return {
      total: applications.length,

      draft: applications.filter((item) => item.status === "DRAFT").length,

      pending: applications.filter((item) =>
        ["SUBMITTED", "UNDER_REVIEW"].includes(item.status),
      ).length,

      approved: applications.filter((item) => item.status === "APPROVED")
        .length,
    };
  }, [applications]);

  const summaryCards = [
    {
      title: "Total Applications",
      value: stats.total,
      description: "All loan applications",
      icon: FileText,
    },
    {
      title: "Draft Applications",
      value: stats.draft,
      description: "Applications not submitted",
      icon: ClipboardList,
    },
    {
      title: "Pending Applications",
      value: stats.pending,
      description: "Submitted or under review",
      icon: Clock,
    },
    {
      title: "Approved Applications",
      value: stats.approved,
      description: "Successfully approved",
      icon: CheckCircle,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            Loan Applications
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage, review and track all loan applications.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={fetchApplications}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </Button>

          <Link href="/dashboard/loan-applications/create">
            <Button>
              <Plus size={16} />
              New Application
            </Button>
          </Link>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <Alert title="Unable to load applications" variant="destructive">
          <div className="flex flex-col gap-2">
            <p>{error}</p>

            <div>
              <Button size="sm" variant="outline" onClick={fetchApplications}>
                Try Again
              </Button>
            </div>
          </div>
        </Alert>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((item) => {
          const Icon = item.icon;

          return (
            <Card key={item.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <span className="text-sm font-medium text-muted-foreground">
                  {item.title}
                </span>

                <Icon size={20} className="text-muted-foreground" />
              </CardHeader>

              <CardContent>
                <div className="text-2xl font-bold text-foreground">
                  {loading ? "—" : item.value}
                </div>

                <p className="mt-1 text-xs text-muted-foreground">
                  {item.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Applications Table */}
      <LoanApplicationsTable
        rows={applications}
        loading={loading}
        error={error}
        onRefresh={fetchApplications}
      />
    </div>
  );
}
