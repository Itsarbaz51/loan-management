"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, FilePlus2, ChevronRight } from "lucide-react";
import LoanApplicationForm from "@/components/form/LoanApplicationForm";



export default function CreateLoanApplicationPage() {
  const router = useRouter();

  const handleSuccess = (application) => {
    if (application?._id) {
      router.push(`/dashboard/loan-applications/${application._id}`);
    } else {
      router.push("/dashboard/loan-applications");
    }
  };

  return (
    <div className="space-y-6">
      {/* BREADCRUMB */}

      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <Link href="/dashboard" className="transition hover:text-primary">
          Dashboard
        </Link>

        <ChevronRight size={15} />

        <Link
          href="/dashboard/loan-applications"
          className="transition hover:text-primary"
        >
          Loan Applications
        </Link>

        <ChevronRight size={15} />

        <span className="font-medium text-foreground">Create Application</span>
      </div>

      {/* PAGE HEADER */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground transition hover:bg-accent hover:text-foreground"
            title="Go Back"
          >
            <ArrowLeft size={18} />
          </button>

          <div>
            <div className="flex items-center gap-2">
              <FilePlus2 size={22} className="text-primary" />

              <h1 className="text-2xl font-bold text-foreground">
                Create Loan Application
              </h1>
            </div>

            <p className="mt-1 text-sm text-muted-foreground">
              Create a new loan application by entering customer, product and
              loan details.
            </p>
          </div>
        </div>
      </div>

      {/* FORM */}

      <div className="rounded-xl border border-border bg-card p-4 sm:p-6">
        <LoanApplicationForm onSuccess={handleSuccess} />
      </div>
    </div>
  );
}
