"use client";

import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

export default function TableHeader({
  columns = [],
  sort,
  onSort,
}) {
  return (
    <thead className="border-b border-border bg-muted text-muted-foreground">
      <tr>
        {columns.map((column) => {
          // Support both header and label properties
          const heading =
            column.header ??
            column.label ??
            column.title ??
            column.key;

          const active = sort?.key === column.key;

          const canSort =
            column.sortable && typeof onSort === "function";

          const Icon = active
            ? sort?.direction === "asc"
              ? ArrowUp
              : ArrowDown
            : ArrowUpDown;

          return (
            <th
              key={column.key}
              scope="col"
              aria-sort={
                canSort
                  ? active
                    ? sort?.direction === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                  : undefined
              }
              className={`
                whitespace-nowrap
                px-6 py-4
                text-left text-xs
                font-semibold uppercase
                tracking-wide
                text-muted-foreground
                ${column.className || ""}
              `}
            >
              {canSort ? (
                <button
                  type="button"
                  onClick={() => onSort(column.key)}
                  className={`
                    inline-flex items-center gap-2
                    rounded-sm
                    cursor-pointer
                    transition-colors
                    hover:text-foreground
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-ring
                    ${
                      active
                        ? "text-primary"
                        : "text-muted-foreground"
                    }
                  `}
                >
                  <span>{heading}</span>

                  <Icon
                    size={13}
                    strokeWidth={2}
                    className="shrink-0"
                    aria-hidden="true"
                  />
                </button>
              ) : (
                <span>{heading}</span>
              )}
            </th>
          );
        })}
      </tr>
    </thead>
  );
}