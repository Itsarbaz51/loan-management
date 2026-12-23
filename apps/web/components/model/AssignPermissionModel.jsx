"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ShieldCheck,
  X,
  Search,
  Save,
  Loader2,
  FolderLock,
  CheckCircle2,
} from "lucide-react";

import { api } from "@/lib/api";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

const formatLabel = (value = "") =>
  value
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[-_:]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

export default function AssignPermissionModel({
  employee,
  open,
  onClose,
  onSuccess,
}) {
  const [permissions, setPermissions] = useState([]);
  const [selected, setSelected] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const employeeId = employee?._id || employee?.id;

  const role =
    typeof employee?.role === "object" ? employee.role?.name : employee?.role;

  // ==========================================
  // FETCH PERMISSIONS
  // ==========================================

  useEffect(() => {
    if (!open || !employeeId) return;

    let cancelled = false;

    const loadPermissions = async () => {
      try {
        setLoading(true);
        setError("");
        setSuccess("");
        setPermissions([]);
        setSelected([]);

        const [availableResult, assignedResult] = await Promise.all([
          api("/employees/permissions"),
          api(`/employees/${employeeId}/permissions`),
        ]);

        if (cancelled) return;

        const available = availableResult.data;
        const assigned = assignedResult.data?.permissions;

        if (!Array.isArray(available) || !Array.isArray(assigned)) {
          throw new Error("Invalid permission response.");
        }

        const uniquePermissions = [...new Set(available)];

        setPermissions(uniquePermissions);

        setSelected(
          assigned.filter((permission) =>
            uniquePermissions.includes(permission),
          ),
        );
      } catch (err) {
        if (!cancelled) {
          setError(err?.message || "Unable to load permissions.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadPermissions();

    return () => {
      cancelled = true;
    };
  }, [open, employeeId]);

  // ==========================================
  // GROUP PERMISSIONS DYNAMICALLY
  // ==========================================

  const groupedPermissions = useMemo(() => {
    const groups = {};

    permissions.forEach((permission) => {
      const module = permission.split(":")[0];

      if (!groups[module]) {
        groups[module] = [];
      }

      groups[module].push(permission);
    });

    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [permissions]);

  // ==========================================
  // SEARCH PERMISSIONS
  // ==========================================

  const filteredGroups = useMemo(() => {
    const query = search.trim().toLowerCase();

    return groupedPermissions
      .map(([module, items]) => [
        module,
        items.filter(
          (permission) =>
            permission.toLowerCase().includes(query) ||
            formatLabel(permission).toLowerCase().includes(query),
        ),
      ])
      .filter(([, items]) => items.length > 0);
  }, [groupedPermissions, search]);

  // ==========================================
  // TOGGLE INDIVIDUAL PERMISSION
  // ==========================================

  const togglePermission = (permission) => {
    setSuccess("");

    setSelected((previous) =>
      previous.includes(permission)
        ? previous.filter((item) => item !== permission)
        : [...previous, permission],
    );
  };

  // ==========================================
  // SELECT ALL MODULE PERMISSIONS
  // ==========================================

  const toggleModule = (items) => {
    setSuccess("");

    setSelected((previous) => {
      const allSelected = items.every((permission) =>
        previous.includes(permission),
      );

      if (allSelected) {
        return previous.filter((permission) => !items.includes(permission));
      }

      return [...new Set([...previous, ...items])];
    });
  };

  // ==========================================
  // SELECT ALL PERMISSIONS
  // ==========================================

  const allSelected =
    permissions.length > 0 &&
    permissions.every((permission) => selected.includes(permission));

  const toggleAll = () => {
    setSuccess("");
    setSelected(allSelected ? [] : [...permissions]);
  };

  // ==========================================
  // SAVE PERMISSIONS
  // ==========================================

  const handleSave = async () => {
    if (!employeeId || saving || loading || error) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await api(`/employees/${employeeId}/permissions`, {
        method: "PUT",
        body: JSON.stringify({
          permissions: selected,
        }),
      });

      setSuccess("Permissions updated successfully.");

      await onSuccess?.();

      onClose?.();
    } catch (err) {
      setError(err?.message || "Unable to update permissions.");
    } finally {
      setSaving(false);
    }
  };

  if (!open || !employee) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="permission-title"
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
      >
        {/* HEADER */}

        <div className="flex items-center justify-between gap-4 border-b border-border p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-primary/10 p-3 text-primary">
              <ShieldCheck size={25} />
            </div>

            <div>
              <h2
                id="permission-title"
                className="text-xl font-bold text-foreground"
              >
                Assign Permissions
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Manage employee access and permissions.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Close permissions"
            className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted"
          >
            <X size={21} />
          </button>
        </div>

        {/* EMPLOYEE DETAILS */}

        <div className="border-b border-border p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted/50 p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
                {(employee.name || employee.fullName || "U")
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div>
                <p className="font-semibold text-foreground">
                  {employee.name || employee.fullName}
                </p>

                <p className="text-xs text-muted-foreground">
                  {employee.employeeId || employee.email}
                </p>
              </div>
            </div>

            <span className="rounded-lg bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground">
              {formatLabel(role)}
            </span>
          </div>

          {/* SEARCH */}

          <div className="relative mt-4">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />

            <input
              type="text"
              placeholder="Search permissions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-11 w-full rounded-xl border border-border bg-background pl-10 pr-4 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
            />
          </div>

          {/* SELECT ALL */}

          <div className="mt-4 flex items-center justify-between gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-foreground">
              <input
                type="checkbox"
                checked={allSelected}
                disabled={loading || saving || !permissions.length}
                onChange={toggleAll}
                className="size-4 accent-primary"
              />
              Select All Permissions
            </label>

            <span className="rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
              {selected.length} / {permissions.length} Selected
            </span>
          </div>
        </div>

        {/* PERMISSIONS BODY */}

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
          {error && <Alert variant="destructive">{error}</Alert>}

          {success && (
            <div className="flex items-center gap-2 rounded-xl bg-primary/10 p-3 text-sm text-primary">
              <CheckCircle2 size={17} />
              {success}
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-muted-foreground">
              <Loader2 size={28} className="animate-spin text-primary" />

              <p className="text-sm">Loading permissions...</p>
            </div>
          ) : filteredGroups.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              No permissions found.
            </div>
          ) : (
            filteredGroups.map(([module, items]) => {
              const moduleSelected = items.every((permission) =>
                selected.includes(permission),
              );

              return (
                <div
                  key={module}
                  className="overflow-hidden rounded-xl border border-border"
                >
                  {/* MODULE HEADER */}

                  <div className="flex items-center justify-between gap-3 border-b border-border bg-muted/40 px-4 py-3">
                    <div className="flex items-center gap-2">
                      <FolderLock size={17} className="text-primary" />

                      <h3 className="text-sm font-semibold text-foreground">
                        {formatLabel(module)}
                      </h3>
                    </div>

                    <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                      <input
                        type="checkbox"
                        checked={moduleSelected}
                        disabled={saving}
                        onChange={() => toggleModule(items)}
                        className="size-4 accent-primary"
                      />
                      Select All
                    </label>
                  </div>

                  {/* MODULE PERMISSIONS */}

                  <div className="divide-y divide-border">
                    {items.map((permission) => {
                      const checked = selected.includes(permission);

                      const action = permission.split(":").slice(1).join(" ");

                      return (
                        <label
                          key={permission}
                          className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 transition hover:bg-muted/30"
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={saving}
                              onChange={() => togglePermission(permission)}
                              className="size-4 shrink-0 accent-primary"
                            />

                            <div>
                              <p className="text-sm font-medium text-foreground">
                                {formatLabel(action)} {formatLabel(module)}
                              </p>

                              <p className="mt-0.5 text-xs text-muted-foreground">
                                {permission}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium ${
                              checked
                                ? "bg-primary/10 text-primary"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            {checked ? "Allowed" : "Not Allowed"}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* FOOTER */}

        <div className="flex items-center justify-end gap-3 border-t border-border p-5">
          <Button
            type="button"
            variant="outline"
            disabled={saving}
            onClick={onClose}
          >
            Cancel
          </Button>

          <Button
            type="button"
            disabled={loading || saving || !!error}
            onClick={handleSave}
            className="inline-flex items-center gap-2"
          >
            {saving ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Save size={16} />
            )}

            {saving ? "Saving..." : "Save Permissions"}
          </Button>
        </div>
      </div>
    </div>
  );
}
