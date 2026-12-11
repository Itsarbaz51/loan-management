
"use client";

import Link from "next/link";
import { Home, ArrowLeft } from "lucide-react";

export default function DashboardNotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center">
        <h1 className="text-8xl font-bold text-primary">
          404
        </h1>

        <h2 className="text-2xl font-bold mt-4">
          Page Not Found
        </h2>

        <p className="text-muted-foreground mt-3">
          This page does not exist or is currently unavailable.
          Your login session is not affected.
        </p>

        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 mt-7 px-5 py-3 rounded-lg bg-primary text-primary-foreground font-medium"
        >
          <Home size={18} />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
