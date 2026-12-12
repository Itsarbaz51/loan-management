"use client";

import { useState, useMemo } from "react";
import { RefreshCw } from "lucide-react";

// Existing UI Components
import Button from "../../ui/Button";
import Search from "../../ui/Search";
import Filter from "../../Filter";

// Core Table Components
import TableHeader from "./TableHeader";
import TableBody from "./TableBody";
import TablePagination from "./TablePagination";

export default function TableShell({
  title,
  description,
  rows = [],
  columns,
  searchKeys = [],
  searchPlaceholder = "Search...",
  filters = [],
  rowKey = "id",
  loading = false,
  error,
  onRefresh,
  initialPageSize = 10,
  itemLabel = "records",
}) {
  // ==============================
  // STATES
  // ==============================

  const [search, setSearch] = useState("");
  const [values, setValues] = useState({});
  const [sort, setSort] = useState(null);
  const [page, setPage] = useState(1);

  const [pageSize, setPageSize] = useState(
    Math.max(1, initialPageSize)
  );

  // ==============================
  // CLEAR FILTERS
  // ==============================

  const clearFilters = () => {
    setSearch("");
    setValues({});
    setPage(1);
  };

  const filtered =
    !!search.trim() ||
    Object.values(values).some(
      (value) => value !== "all"
    );

  // ==============================
  // SEARCH, FILTER AND SORT
  // ==============================

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();

    const data = rows.filter((row) => {
      // Search
      const matchesSearch =
        !query ||
        searchKeys.some((key) => {
          const value =
            typeof key === "function"
              ? key(row)
              : row[key];

          return String(value ?? "")
            .toLowerCase()
            .includes(query);
        });

      // Filters
      const matchesFilters = filters.every((filter) => {
        const value = values[filter.key] ?? "all";

        if (value === "all") {
          return true;
        }

        if (filter.match) {
          return filter.match(row, value);
        }

        return (
          String(row[filter.key] ?? "").toLowerCase() ===
          String(value).toLowerCase()
        );
      });

      return matchesSearch && matchesFilters;
    });

    // Sorting
    if (sort) {
      const column = columns.find(
        (column) => column.key === sort.key
      );

      const getValue = (row) =>
        column?.sortValue
          ? column.sortValue(row)
          : row[sort.key];

      data.sort((a, b) => {
        const first = getValue(a);
        const second = getValue(b);

        const result =
          typeof first === "number" &&
          typeof second === "number"
            ? first - second
            : String(first ?? "").localeCompare(
                String(second ?? ""),
                undefined,
                { numeric: true }
              );

        return sort.direction === "asc"
          ? result
          : -result;
      });
    }

    return data;
  }, [
    rows,
    search,
    searchKeys,
    filters,
    values,
    sort,
    columns,
  ]);

  // ==============================
  // PAGINATION
  // ==============================

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRows.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);

  const paginatedRows = filteredRows.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // ==============================
  // SORT HANDLER
  // ==============================

  const handleSort = (key) => {
    setSort((previous) => ({
      key,
      direction:
        previous?.key === key &&
        previous.direction === "asc"
          ? "desc"
          : "asc",
    }));

    setPage(1);
  };

  // ==============================
  // TABLE UI
  // ==============================

  return (
    <section
      className="
        overflow-hidden
        rounded-2xl
        border border-border
        bg-card text-card-foreground
        shadow-sm
      "
    >
      {/* =========================
          TABLE TITLE & REFRESH
      ========================== */}

      <div
        className="
          flex flex-wrap items-center
          justify-between gap-3
          px-6 py-5
        "
      >
        <div>
          <h2 className="text-lg font-semibold">
            {title}
          </h2>

          {description && (
            <p className="mt-1 text-xs text-muted-foreground">
              {description}
            </p>
          )}
        </div>

        {onRefresh && (
          <Button
            variant="outline"
            size="sm"
            disabled={loading}
            onClick={onRefresh}
          >
            <RefreshCw
              size={14}
              className={loading ? "animate-spin" : ""}
            />

            Refresh
          </Button>
        )}
      </div>

      {/* =========================
          SEARCH & FILTERS
      ========================== */}

      {(searchKeys.length > 0 || filters.length > 0) && (
        <div
          className="
            flex flex-wrap items-center gap-3
            border-y border-border
            bg-muted/40 p-5
          "
        >
          {searchKeys.length > 0 && (
            <div className="min-w-0 flex-[3_1_240px]">
              <Search
                value={search}
                placeholder={searchPlaceholder}
                onChange={(value) => {
                  setSearch(value);
                  setPage(1);
                }}
              />
            </div>
          )}

          {filters.map((filter) => (
            <div
              key={filter.key}
              className="min-w-0 flex-[1_1_160px]"
            >
              <Filter
                value={values[filter.key] ?? "all"}
                placeholder={filter.placeholder}
                options={filter.options}
                showIcon={filter.showIcon ?? true}
                onChange={(value) => {
                  setValues((previous) => ({
                    ...previous,
                    [filter.key]: value,
                  }));

                  setPage(1);
                }}
              />
            </div>
          ))}
        </div>
      )}

      {/* =========================
          TABLE HEADER & BODY
      ========================== */}

      <div className="overflow-x-auto">
        <table
          aria-label={title}
          className="w-full min-w-max border-collapse"
        >
          <TableHeader
            columns={columns}
            sort={sort}
            onSort={handleSort}
          />

          <TableBody
            rows={paginatedRows}
            columns={columns}
            rowKey={rowKey}
            loading={loading}
            error={error}
            filtered={filtered}
            onClear={clearFilters}
          />
        </table>
      </div>

      {/* =========================
          TABLE PAGINATION
      ========================== */}

      <TablePagination
        page={currentPage}
        pageSize={pageSize}
        total={filteredRows.length}
        itemLabel={itemLabel}
        onPageChange={setPage}
        onPageSizeChange={(value) => {
          setPageSize(value);
          setPage(1);
        }}
      />
    </section>
  );
}