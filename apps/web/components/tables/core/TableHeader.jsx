"use client";

import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

export default function TableHeader({
  columns,
  sort,
  onSort,
}) {
  return (
    <thead className="bg-muted text-muted-foreground">
      <tr>
        {columns.map((column) => {
          const active = sort?.key === column.key;

          const Icon = active
            ? sort.direction === "asc"
              ? ArrowUp
              : ArrowDown
            : ArrowUpDown;

          return (
            <th
              key={column.key}
              scope="col"
              aria-sort={
                column.sortable
                  ? active
                    ? sort.direction === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                  : undefined
              }
              className={`
                px-6 py-4
                text-left text-xs
                font-semibold uppercase
                tracking-wide
                ${column.className || ""}
              `}
            >
              {column.sortable && onSort ? (
                <button
                  type="button"
                  onClick={() => onSort(column.key)}
                  className="
                    inline-flex items-center gap-2
                    cursor-pointer
                    focus-visible:ring-2
                    focus-visible:ring-ring
                  "
                >
                  {column.header}
                  <Icon size={13} />
                </button>
              ) : (
                column.header
              )}
            </th>
          );
        })}
      </tr>
    </thead>
  );
}