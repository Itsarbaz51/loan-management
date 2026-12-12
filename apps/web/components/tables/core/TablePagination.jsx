"use client";

import Button from "../../ui/Button";
import Select from "../../ui/Select";

import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export default function TablePagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  itemLabel = "records",
}) {
  const totalPages = Math.max(
    1,
    Math.ceil(total / pageSize)
  );

  const start = total
    ? (page - 1) * pageSize + 1
    : 0;

  const end = Math.min(page * pageSize, total);

  const pageSizeOptions = [
    ...new Set([10, 25, 50, pageSize]),
  ]
    .sort((a, b) => a - b)
    .map((number) => ({
      label: `${number} / page`,
      value: number,
    }));

  return (
    <div
      className="
        flex flex-wrap items-center
        justify-between gap-3
        border-t border-border
        px-6 py-4
        text-xs text-muted-foreground
      "
    >
      {/* Records Count */}
      <span>
        Showing {start} - {end} of {total} {itemLabel}
      </span>

      {/* Pagination Controls */}
      <div className="flex flex-wrap items-center gap-2">
        {onPageSizeChange && (
          <Select
            aria-label="Rows per page"
            value={pageSize}
            options={pageSizeOptions}
            onChange={(e) =>
              onPageSizeChange(Number(e.target.value))
            }
          />
        )}

        <Button
          size="sm"
          variant="outline"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={14} />
          Previous
        </Button>

        <span className="text-foreground">
          {page} / {totalPages}
        </span>

        <Button
          size="sm"
          variant="outline"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight size={14} />
        </Button>
      </div>
    </div>
  );
}