"use client";

import { useState } from "react";

import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
} from "lucide-react";

// UI Components
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import Spinner from "@/components/ui/Spinner";

export default function LoginForm({
  onSubmit,
  onClearError,
  error = "",
  loading = false,
  disabled = false,
  buttonText = "Sign In",
}) {
  // ==========================================
  // FORM STATES
  // ==========================================

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] =
    useState(false);

  const [formError, setFormError] = useState("");

  const isDisabled = loading || disabled;

  // ==========================================
  // CLEAR ERRORS
  // ==========================================

  const clearErrors = () => {
    setFormError("");
    onClearError?.();
  };

  // ==========================================
  // HANDLE SUBMIT
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isDisabled) return;

    clearErrors();

    if (!email.trim() || !password) {
      setFormError("Email and password are required");
      return;
    }

    try {
      const result = await onSubmit({
        email: email.trim(),
        password,
      });

      if (result?.success || result?.clearPassword) {
        setPassword("");
        setShowPassword(false);
      }
    } catch (err) {
      setFormError(
        err?.message || "Something went wrong"
      );
    }
  };

  const errorMessage = formError || error;

  // ==========================================
  // FORM UI
  // ==========================================

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
    >
      {/* EMAIL FIELD */}

      <div className="space-y-2">
        <label
          htmlFor="email"
          className="text-sm font-medium text-foreground"
        >
          Email Address
        </label>

        <div className="relative">
          <Mail
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-muted-foreground"
          />

          <Input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            disabled={isDisabled}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearErrors();
            }}
            placeholder="admin@example.com"
            className="h-12 w-full pl-10"
          />
        </div>
      </div>

      {/* PASSWORD FIELD */}

      <div className="space-y-2">
        <label
          htmlFor="password"
          className="text-sm font-medium text-foreground"
        >
          Password
        </label>

        <div className="relative">
          <Lock
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-muted-foreground"
          />

          <Input
            id="password"
            name="password"
            type={
              showPassword ? "text" : "password"
            }
            required
            maxLength={100}
            autoComplete="current-password"
            disabled={isDisabled}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              clearErrors();
            }}
            placeholder="Enter password"
            className="h-12 w-full pl-10 pr-12"
          />

          {/* SHOW / HIDE PASSWORD */}

          <Button
            type="button"
            variant="ghost"
            disabled={isDisabled}
            onClick={() =>
              setShowPassword((previous) => !previous)
            }
            aria-label={
              showPassword
                ? "Hide password"
                : "Show password"
            }
            aria-pressed={showPassword}
            className="absolute right-1 top-1/2 z-10 size-9 -translate-y-1/2 p-0 text-muted-foreground hover:text-foreground"
          >
            {showPassword ? (
              <EyeOff size={18} />
            ) : (
              <Eye size={18} />
            )}
          </Button>
        </div>
      </div>

      {/* ERROR MESSAGE */}

      {errorMessage && (
        <Alert variant="destructive" role="alert">
          <div className="flex items-start gap-2">
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0"
            />

            <span className="wrap-break-word text-sm">
              {errorMessage}
            </span>
          </div>
        </Alert>
      )}

      {/* LOGIN BUTTON */}

      <Button
        type="submit"
        disabled={isDisabled}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl font-semibold"
      >
        {loading && (
          <Spinner className="size-5" />
        )}

        {buttonText}
      </Button>
    </form>
  );
}