"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, RefreshCw, AlertCircle, Edit } from "lucide-react";

import { api } from "@/lib/api";
import LoanApplicationForm from "@/components/form/LoanApplicationForm";


export default function EditLoanApplicationPage() {
  const params = useParams();
  const router = useRouter();

  const applicationId = params?.id;

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchApplication = useCallback(async () => {
    if (!applicationId) return;

    try {
      setLoading(true);
      setError("");

      const response = await api(`/loan-application/${applicationId}`);

      const applicationData = response?.data ?? response;

      if (!applicationData?._id) {
        throw new Error("Application details not found.");
      }

      setApplication(applicationData);
    } catch (err) {
      setError(err?.message || "Unable to load application details.");
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    fetchApplication();
  }, [fetchApplication]);

  const handleSuccess = (updatedApplication) => {
    const updatedId = updatedApplication?._id || applicationId;

    router.push(`/dashboard/loan-applications/${updatedId}`);
  };

  if (loading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <div className="flex items-center gap-3 text-gray-600">
          <RefreshCw size={20} className="animate-spin" />
          <span>Loading application...</span>
        </div>
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="space-y-5">
        <Link
          href="/dashboard/loan-applications"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft size={18} />
          Back to Applications
        </Link>

        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
          <AlertCircle size={32} className="mx-auto mb-3 text-red-500" />

          <h2 className="font-semibold text-red-800">
            Unable to Load Application
          </h2>

          <p className="mt-2 text-sm text-red-600">
            {error || "Application details could not be found."}
          </p>

          <button
            type="button"
            onClick={fetchApplication}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (application.status !== "DRAFT") {
    return (
      <div className="space-y-5">
        <Link
          href={`/dashboard/loan-applications/${applicationId}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft size={18} />
          Back to Application
        </Link>

        <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-6 text-center">
          <AlertCircle size={32} className="mx-auto mb-3 text-yellow-600" />

          <h2 className="font-semibold text-yellow-800">
            Application Cannot Be Edited
          </h2>

          <p className="mt-2 text-sm text-yellow-700">
            Only draft applications can be edited. Current status:{" "}
            <strong>{application.status?.replaceAll("_", " ")}</strong>
          </p>

          <Link
            href={`/dashboard/loan-applications/${applicationId}`}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-yellow-600 px-4 py-2 text-sm font-medium text-white hover:bg-yellow-700"
          >
            View Application
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
        <Link href="/dashboard" className="hover:text-blue-600">
          Dashboard
        </Link>

        <span>/</span>

        <Link
          href="/dashboard/loan-applications"
          className="hover:text-blue-600"
        >
          Loan Applications
        </Link>

        <span>/</span>

        <Link
          href={`/dashboard/loan-applications/${applicationId}`}
          className="hover:text-blue-600"
        >
          Application Details
        </Link>

        <span>/</span>

        <span className="font-medium text-gray-900">Edit</span>
      </div>

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() =>
              router.push(`/dashboard/loan-applications/${applicationId}`)
            }
            className="mt-1 rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50"
          >
            <ArrowLeft size={19} />
          </button>

          <div>
            <div className="flex items-center gap-2">
              <Edit size={21} className="text-blue-600" />

              <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
                Edit Loan Application
              </h1>
            </div>

            <p className="mt-1 text-sm text-gray-500">
              Update application details and save your changes.
            </p>

            <p className="mt-1 text-xs text-gray-500">
              Application ID: {application.applicationNumber || application._id}
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
        <LoanApplicationForm
          initialData={application}
          onSuccess={handleSuccess}
        />
      </div>
    </div>
  );
}
