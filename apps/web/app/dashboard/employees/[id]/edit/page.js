
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  UserRoundPen,
  LoaderCircle,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

import { api } from "@/lib/api";
import EmployeeForm from "@/components/employees/EmployeeForm";

export default function EditEmployeePage() {
  const params = useParams();
  const id = params.id;
  const router = useRouter();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const loadEmployee = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await api("/employees");
        const employees = Array.isArray(result.data) ? result.data : [];

        const found = employees.find(
          (item) => String(item._id || item.id) === String(id)
        );

        if (!found) {
          throw new Error("Employee not found.");
        }

        if (found.role === "ADMIN") {
          throw new Error(
            "Admin account cannot be edited through employee management."
          );
        }

        if (mounted) {
          setEmployee(found);
        }
      } catch (err) {
        if (mounted) {
          setError(err.message || "Unable to load employee details.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    if (id) {
      loadEmployee();
    }

    return () => {
      mounted = false;
    };
  }, [id]);

  const handleUpdate = async (data) => {
    try {
      setSaving(true);
      setError("");

      await api(`/employees/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      });

      router.push("/dashboard/employees");
      router.refresh();
    } catch (err) {
      setError(err.message || "Unable to update employee.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    router.push("/dashboard/employees");
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
            <LoaderCircle
              size={30}
              className="animate-spin text-primary"
            />
          </div>

          <div className="text-center">
            <p className="text-sm font-semibold text-foreground">
              Loading employee details
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Please wait while we fetch employee information.
            </p>
          </div>
        </div>
      </div>
    );
  }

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
              <UserRoundPen size={27} />
            </div>

            <div>
              <div className="mb-1 flex items-center gap-2">
                <ShieldCheck size={14} className="text-primary" />
                <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-primary">
                  Employee Management
                </span>
              </div>

              <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Edit Employee
              </h1>

              <p className="mt-1 text-sm text-muted-foreground">
                Update employee information and account details.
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

          {employee ? (
            <EmployeeForm
              key={employee._id || employee.id}
              initialData={employee}
              onSubmit={handleUpdate}
              onCancel={handleCancel}
              loading={saving}
            />
          ) : (
            !error && (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Employee details are unavailable.
              </p>
            )
          )}
        </div>
      </div>
    </div>
  );
}
