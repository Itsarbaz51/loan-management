"use client";

import { useEffect, useRef, useState } from "react";
import { MoreVertical } from "lucide-react";

export default function RowActions({ row, actions = [] }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  // Visible actions
  const visibleActions = actions.filter((action) => {
    if (action.hidden === true) return false;

    if (typeof action.hidden === "function") {
      return !action.hidden(row);
    }

    return true;
  });

  // Close menu on outside click and Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  if (visibleActions.length === 0) {
    return null;
  }

  return (
    <div
      ref={menuRef}
      className="relative flex items-center justify-end"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Three Dots Button */}
      <button
        type="button"
        title="More actions"
        aria-label="More actions"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="
          flex size-9 items-center justify-center
          rounded-lg border border-border
          bg-background text-muted-foreground
          transition-all duration-200
          hover:bg-muted hover:text-foreground
          focus:outline-none focus:ring-2
          focus:ring-primary/30
        "
      >
        <MoreVertical size={19} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          role="menu"
          className="
            absolute right-0 top-full z-50 mt-2
            min-w-[190px] overflow-hidden
            rounded-xl border border-border
            bg-background p-1.5
            shadow-lg shadow-black/10
            animate-in fade-in zoom-in-95 duration-150
          "
        >
          {visibleActions.map((action) => {
            const Icon = action.icon;

            const isDisabled =
              typeof action.disabled === "function"
                ? action.disabled(row)
                : action.disabled;

            return (
              <button
                key={action.key || action.label}
                type="button"
                role="menuitem"
                disabled={isDisabled}
                onClick={() => {
                  if (isDisabled) return;

                  setIsOpen(false);
                  action.onClick?.(row);
                }}
                className={`
                  flex w-full items-center gap-3
                  rounded-lg px-3 py-2.5
                  text-left text-sm font-medium
                  transition-colors
                  disabled:cursor-not-allowed
                  disabled:opacity-40
                  ${
                    action.destructive
                      ? "text-destructive hover:bg-destructive/10"
                      : "text-foreground hover:bg-muted"
                  }
                `}
              >
                {Icon && (
                  <Icon size={16} className="shrink-0" aria-hidden="true" />
                )}

                <span>{action.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
