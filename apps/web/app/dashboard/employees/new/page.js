
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  UserPlus,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import EmployeeForm from "@/components/employees/EmployeeForm";
import { api } from "@/lib/api";

export default function NewEmployeePage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCreate = async (data) => {
    setLoading(true);
    setError("");

    try {
      await api("/employees", {
        method: "POST",
        body: JSON.stringify(data),
      });

      router.push("/dashboard/employees");
      router.refresh();
    } catch (err) {
      setError(err.message || "Unable to create employee.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-8">
      {/* Back Navigation */}
      <Link
        href="/dashboard/employees"
        className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-primary"
      >
        <ArrowLeft size={17} />
        Back to Employees
      </Link>

      {/* Main Card */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        {/* Header */}
        <div className="relative overflow-hidden border-b border-primary/20 bg-primary/10 px-6 py-7 sm:px-8">
          <div className="absolute -right-10 -top-16 h-44 w-44 rounded-full bg-primary/10 blur-2xl" />
          <div className="absolute -bottom-16 right-32 h-36 w-36 rounded-full bg-primary/10 blur-2xl" />

          <div className="relative flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
              <UserPlus size={27} />
            </div>

            <div>
              <div className="mb-1 flex items-center gap-2">
                <ShieldCheck size={14} className="text-primary" />
                <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-primary">
                  Employee Management
                </span>
              </div>

              <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Add New Employee
              </h1>

              <p className="mt-1 text-sm text-muted-foreground">
                Create an employee account and assign a system role.
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="p-5 sm:p-8">
          {error && (
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <EmployeeForm
            onSubmit={handleCreate}
            onCancel={() => router.push("/dashboard/employees")}
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
}
