"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Landmark, ShieldCheck, Lock } from "lucide-react";

// Authentication Hook
import useAuth from "@/hook/useAuth";

// UI Components
import Card from "@/components/ui/Card";

// Form Component
import LoginForm from "@/components/form/loginForm";

export default function LoginModel() {
  const router = useRouter();

  const {
    user,
    login,
    logout,
    isAuthenticated,
    isLoading,
    isLoggingIn,
    isLoggingOut,
    error,
    clearError,
  } = useAuth();

  const [roleError, setRoleError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loading =
    isLoading ||
    isLoggingIn ||
    isLoggingOut ||
    submitting;

  const isAdmin =
    isAuthenticated && user?.role === "ADMIN";

  useEffect(() => {
    if (loading) return;

    if (isAdmin) {
      router.replace("/dashboard");
    }
  }, [loading, isAdmin, router]);

  const resetErrors = () => {
    clearError();
    setRoleError("");
  };

  const handleLogin = async (credentials) => {
    if (loading || isAdmin) {
      return { success: false };
    }

    resetErrors();
    setSubmitting(true);

    try {
      const result = await login({
        email: credentials.email.trim(),
        password: credentials.password,
      });

      if (!result?.success) {
        setRoleError(result?.message || "Login failed");
        return { success: false };
      }

      if (result.user?.role !== "ADMIN") {
        const logoutResult = await logout();

        setRoleError(
          logoutResult?.success
            ? "Admin access required"
            : "Admin access required. Unable to end session."
        );

        return {
          success: false,
          clearPassword: true,
        };
      }

      router.replace("/dashboard");

      return {
        success: true,
        clearPassword: true,
      };
    } catch (err) {
      setRoleError(err?.message || "Something went wrong");
      return { success: false };
    } finally {
      setSubmitting(false);
    }
  };

  const buttonText = isLoading
    ? "Checking session..."
    : isLoggingOut
      ? "Please wait..."
      : isLoggingIn || submitting
        ? "Signing in..."
        : isAdmin
          ? "Opening dashboard..."
          : "Sign In";

  return (
    <Card className="relative w-full max-w-md overflow-hidden rounded-2xl border-border/70 bg-card/95 p-6 shadow-2xl shadow-black/10 backdrop-blur-sm sm:p-9">
      {/* TOP ACCENT BAR */}
      <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-primary/70 via-primary to-primary/70" />

      {/* BRAND LOGO & BADGE */}
      <div className="mb-6 flex flex-col items-center">
        <div className="relative mb-4 flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/25 shadow-inner">
          <Landmark size={30} strokeWidth={2.2} />
          <span className="absolute -bottom-1 -right-1 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm ring-2 ring-card">
            <ShieldCheck size={13} />
          </span>
        </div>
      </div>

      {/* LOGIN HEADING */}
      <div className="mb-7 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-card-foreground sm:text-[26px]">
          MicroFinance
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Sign in to manage operations, branches &amp; ledgers
        </p>
      </div>

      {/* REUSABLE LOGIN FORM (Use Option 2 Borderless LoginForm) */}
      <LoginForm
        onSubmit={handleLogin}
        onClearError={resetErrors}
        error={roleError || error}
        loading={loading || isAdmin}
        disabled={isAdmin}
        buttonText={buttonText}
      />

      {/* SECURITY FOOTER */}
      <div className="mt-8 border-t border-border/60 pt-5">
        <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <Lock size={13} className="text-primary/80" />
          <span>256-bit Encrypted • Centralized Microfinance System</span>
        </div>
      </div>
    </Card>
  );
}