"use client";

import { Search as SearchIcon, X } from "lucide-react";

export default function Search({
  value = "",
  onChange,
  placeholder = "Search...",
  className = "",
  disabled = false,
  showClear = true,
  ...props
}) {
  return (
    <div className={`relative w-full ${className}`}>
      {/* Search Icon */}
      <SearchIcon
        size={18}
        aria-hidden="true"
        className="
          pointer-events-none
          absolute left-3 top-1/2
          -translate-y-1/2
          text-muted-foreground
        "
      />

      {/* Search Input */}
      <input
        {...props}
        type="search"
        aria-label={props["aria-label"] || placeholder}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        className="
          h-11 w-full
          rounded-xl
          border border-input
          bg-background
          pl-10 pr-10
          text-sm text-foreground
          placeholder:text-muted-foreground
          outline-none
          transition-all duration-200
          hover:border-ring/40
          focus:border-ring
          focus:ring-2
          focus:ring-ring/15
          disabled:cursor-not-allowed
          disabled:opacity-50
          [&::-webkit-search-cancel-button]:hidden
        "
      />

      {/* Clear Search Button */}
      {showClear && value && !disabled && (
        <button
          type="button"
          onClick={() => onChange?.("")}
          aria-label="Clear search"
          className="
            absolute right-3 top-1/2
            -translate-y-1/2
            rounded-md p-1
            text-muted-foreground
            hover:bg-accent
            hover:text-accent-foreground
            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-ring
            transition-colors
            cursor-pointer
          "
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}