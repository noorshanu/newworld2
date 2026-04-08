"use client";
import ComponentCard from "@/components/common/ComponentCard";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { adminAuthFetch } from "@/lib/adminApi";
import React from "react";

type Row = {
  id: string;
  email: string;
  displayName?: string;
  status: string;
  isAdmin: boolean;
};

export default function UsersPage() {
  const [rows, setRows] = React.useState<Row[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [roleFilter, setRoleFilter] = React.useState("all");

  const load = React.useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (statusFilter !== "all") qs.set("status", statusFilter);
      if (roleFilter === "admin") qs.set("isAdmin", "true");
      if (roleFilter === "user") qs.set("isAdmin", "false");
      const res = await adminAuthFetch(`/admin/users${qs.toString() ? `?${qs.toString()}` : ""}`);
      const data = await res.json().catch(() => []);
      if (!res.ok) {
        setError("Failed to load users");
        return;
      }
      setRows(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, roleFilter]);

  React.useEffect(() => {
    load();
  }, [load]);

  const patchUser = async (id: string, patch: Partial<Row>) => {
    const res = await adminAuthFetch(`/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) load();
  };

  return (
    <div>
      <PageBreadcrumb pageTitle="User Management" />
      <ComponentCard
        title="Users"
        desc="Admin can manage status and admin role. Accounts created from Admin signup are admins."
      >
        <div className="mb-4 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900/40">
          <p className="mb-3 text-sm font-semibold text-gray-800 dark:text-white">Filters</p>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">Search user</span>
              <input
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
                placeholder="Email or display name"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">Status</span>
              <select
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All</option>
                <option value="ACTIVE">Active</option>
                <option value="SUSPENDED">Suspended</option>
                <option value="BLOCKED">Blocked</option>
                <option value="PENDING_VERIFICATION">Pending verification</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">Role</span>
              <select
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="all">All</option>
                <option value="admin">Admin</option>
                <option value="user">User</option>
              </select>
            </label>
          </div>
          <div className="mt-3">
            <button
              className="rounded-lg bg-brand-500 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-600"
              onClick={load}
            >
              Apply filters
            </button>
          </div>
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        {loading ? (
          <p className="text-sm text-gray-500">Loading…</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800 text-left">
                  <th className="py-2 pr-3">Email</th>
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 pr-3">Role</th>
                  <th className="py-2 pr-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((u) => (
                  <tr key={u.id} className="border-b border-gray-100 dark:border-gray-800/60">
                    <td className="py-2 pr-3">{u.email}</td>
                    <td className="py-2 pr-3">{u.displayName || "—"}</td>
                    <td className="py-2 pr-3">{u.status}</td>
                    <td className="py-2 pr-3">{u.isAdmin ? "Admin" : "User"}</td>
                    <td className="py-2 pr-3 flex flex-wrap gap-2">
                      <button
                        className="rounded bg-gray-900 px-2 py-1 text-xs text-white"
                        onClick={() =>
                          patchUser(u.id, {
                            status: u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE",
                          } as any)
                        }
                      >
                        {u.status === "ACTIVE" ? "Suspend" : "Activate"}
                      </button>
                      <button
                        className="rounded bg-brand-500 px-2 py-1 text-xs text-white"
                        onClick={() => patchUser(u.id, { isAdmin: !u.isAdmin } as any)}
                      >
                        {u.isAdmin ? "Remove admin" : "Make admin"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ComponentCard>
    </div>
  );
}
