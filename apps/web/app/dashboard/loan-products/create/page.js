"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Spinner from "@/components/ui/Spinner";

export default function CreateLoanProductPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard/loan-products");
  }, [router]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <Spinner size="lg" />
        <p className="text-sm text-muted-foreground">
          Redirecting to Loan Products...
        </p>
      </div>
    </div>
  );
}
