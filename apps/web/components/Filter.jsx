"use client";

import { SlidersHorizontal } from "lucide-react";
import Select from "./ui/Select";

export default function Filter({
  value = "all",
  onChange,
  options = [],
  placeholder = "All",
  showIcon = true,
  icon: Icon = SlidersHorizontal,
  className = "",
  disabled = false,
  ...props
}) {
  const filterOptions = options.some(
    (option) => option.value === "all"
  )
    ? options
    : [
        { label: placeholder, value: "all" },
        ...options,
      ];

  return (
    <div className={`relative w-full ${className}`}>
      {showIcon && (
        <Icon
          size={16}
          aria-hidden="true"
          className="
            pointer-events-none
            absolute left-3 top-1/2
            z-10 -translate-y-1/2
            text-muted-foreground
          "
        />
      )}

      <Select
        {...props}
        aria-label={props["aria-label"] || placeholder}
        value={value}
        disabled={disabled}
        options={filterOptions}
        onChange={(e) => onChange?.(e.target.value)}
        className={`
          h-11 w-full
          rounded-xl
          border-input
          bg-background
          text-sm text-foreground
          transition-colors duration-200
          hover:border-ring/40
          focus:border-ring
          focus:ring-2
          focus:ring-ring/15
          ${showIcon ? "pl-10" : "pl-4"}
          pr-3
          ${disabled ? "cursor-not-allowed" : "cursor-pointer"}
        `}
      />
    </div>
  );
}