"use client";

import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

const modalSizes = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
  "2xl": "max-w-6xl",
  "3xl": "max-w-7xl",
  full: "max-w-[96vw]",
};

export default function Modal({
  open = false,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  className = "",
  closeOnBackdrop = true,
  closeOnEscape = true,
  showCloseButton = true,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  const closeRef = useRef(onClose);
  const escapeRef = useRef(closeOnEscape);

  useEffect(() => {
    closeRef.current = onClose;
    escapeRef.current = closeOnEscape;
  }, [onClose, closeOnEscape]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow =
      document.body.style.overflow;

    const previousFocus = document.activeElement;

    document.body.style.overflow = "hidden";

    dialogRef.current?.focus();

    const handleKeyDown = (event) => {
      if (
        event.key === "Escape" &&
        escapeRef.current
      ) {
        closeRef.current?.();
      }

      // Keep keyboard focus inside modal
      if (event.key === "Tab") {
        const dialog = dialogRef.current;

        if (!dialog) return;

        const elements = Array.from(
          dialog.querySelectorAll(
            'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex="0"]'
          )
        ).filter(
          (element) =>
            element.getClientRects().length > 0 &&
            !element.matches(":disabled")
        );

        const first = elements[0];
        const last = elements[elements.length - 1];

        if (!first) {
          event.preventDefault();
          dialog.focus();
          return;
        }

        if (
          event.shiftKey &&
          (
            document.activeElement === first ||
            document.activeElement === dialog
          )
        ) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          (
            document.activeElement === last ||
            document.activeElement === dialog
          )
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.body.style.overflow =
        previousOverflow;

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );

      previousFocus?.focus?.();
    };
  }, [open]);

  if (!open || typeof document === "undefined") {
    return null;
  }

  // ==========================================
  // MODAL UI
  // ==========================================

  return createPortal(
    <div
      className="
        fixed inset-0 z-[100]
        flex items-center justify-center
        bg-black/50 backdrop-blur-[2px]
        p-2 sm:p-4 lg:p-6
      "
      onClick={(event) => {
        if (
          event.target === event.currentTarget &&
          closeOnBackdrop
        ) {
          onClose?.();
        }
      }}
    >
      {/* MODAL CONTAINER */}

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-label={!title ? "Dialog" : undefined}
        aria-describedby={
          description ? descriptionId : undefined
        }
        tabIndex={-1}
        className={`
          relative flex w-full
          max-h-[94dvh]
          flex-col overflow-hidden
          rounded-2xl border border-border
          bg-card text-card-foreground
          shadow-2xl outline-none
          ${modalSizes[size] || modalSizes.md}
          ${className}
        `}
      >

        {/* MODAL HEADER */}

        {(title || description || showCloseButton) && (
          <div
            className="
              flex shrink-0 items-start
              justify-between gap-4
              border-b border-border
              bg-card px-4 py-4
              sm:px-6
            "
          >
            <div className="min-w-0">

              {title && (
                <h2
                  id={titleId}
                  className="text-lg font-bold tracking-tight text-foreground sm:text-xl"
                >
                  {title}
                </h2>
              )}

              {description && (
                <p
                  id={descriptionId}
                  className="mt-1 text-sm text-muted-foreground"
                >
                  {description}
                </p>
              )}

            </div>

            {showCloseButton && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="
                  flex size-9 shrink-0
                  items-center justify-center
                  rounded-xl
                  text-muted-foreground
                  transition-colors
                  hover:bg-muted
                  hover:text-foreground
                "
              >
                <X size={20} />
              </button>
            )}

          </div>
        )}

        {/* MODAL BODY */}

        <div
          className="
            min-h-0 flex-1
            overflow-y-auto
            overscroll-contain
            p-4 sm:p-6
          "
        >
          {children}
        </div>

        {/* MODAL FOOTER */}

        {footer && (
          <div
            className="
              flex shrink-0 flex-wrap
              items-center justify-end gap-3
              border-t border-border
              bg-card px-4 py-4 sm:px-6
            "
          >
            {footer}
          </div>
        )}

      </div>

    </div>,
    document.body
  );
}