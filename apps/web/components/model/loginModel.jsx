"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Landmark, ShieldCheck, Lock } from "lucide-react";

import useAuth from "@/hook/useAuth";
import Card from "@/components/ui/Card";
import LoginForm from "@/components/form/loginForm";

export default function LoginModel() {
  const router = useRouter();

  const {
    user,
    login,
    isAuthenticated,
    isLoading,
    isLoggingIn,
    isLoggingOut,
    error,
    clearError,
  } = useAuth();

  const [loginError, setLoginError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loading = isLoading || isLoggingIn || isLoggingOut || submitting;

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isLoading, isAuthenticated, router]);

  const resetErrors = () => {
    clearError();
    setLoginError("");
  };

  const handleLogin = async (credentials) => {
    if (loading || isAuthenticated) {
      return { success: false };
    }

    resetErrors();
    setSubmitting(true);

    try {
      const result = await login({
        identifier: credentials.identifier.trim(),
        password: credentials.password,
      });

      if (!result?.success) {
        setLoginError(result?.message || "Login failed");
        return { success: false };
      }

      // Admin aur employees dono dashboard access kar sakte hain.
      // Module-level permissions dashboard/sidebar aur backend APIs
      // mein separately enforce hongi.
      router.replace("/dashboard");

      return {
        success: true,
        clearPassword: true,
      };
    } catch (err) {
      setLoginError(err?.message || "Something went wrong");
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
        : isAuthenticated
          ? "Opening dashboard..."
          : "Sign In";

  return (
    <Card className="relative w-full max-w-md overflow-hidden rounded-2xl border-border/70 bg-card/95 p-6 shadow-2xl shadow-black/10 backdrop-blur-sm sm:p-9">
      <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-primary/70 via-primary to-primary/70" />

      <div className="mb-6 flex flex-col items-center">
        <div className="relative mb-4 flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/25 shadow-inner">
          <Landmark size={30} strokeWidth={2.2} />
          <span className="absolute -bottom-1 -right-1 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm ring-2 ring-card">
            <ShieldCheck size={13} />
          </span>
        </div>
      </div>

      <div className="mb-7 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-card-foreground sm:text-[26px]">
          MicroFinance
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Sign in to manage operations, branches &amp; ledgers
        </p>
      </div>

      <LoginForm
        onSubmit={handleLogin}
        onClearError={resetErrors}
        error={loginError || error}
        loading={loading}
        disabled={isAuthenticated}
        buttonText={buttonText}
      />

      <div className="mt-8 border-t border-border/60 pt-5">
        <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <Lock size={13} className="text-primary/80" />
          <span>256-bit Encrypted • Centralized Microfinance System</span>
        </div>
      </div>
    </Card>
  );
}
