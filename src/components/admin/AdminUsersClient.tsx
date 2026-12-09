"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { formatCurrency } from "@/lib/format";

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: "customer" | "admin";
  isActive: boolean;
  orderCount: number;
  totalSpent: number;
  createdAt: string;
}

export function AdminUsersClient({
  initialUsers,
  currentAdminId,
}: {
  initialUsers: AdminUserRow[];
  currentAdminId: string;
}) {
  const [users, setUsers] = useState(initialUsers);
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const filtered = users.filter((u) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  });

  async function updateUser(
    id: string,
    payload: { role?: "customer" | "admin"; isActive?: boolean }
  ) {
    setBusyId(id);
    setError("");
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to update user");
        return;
      }
      setUsers((prev) =>
        prev.map((u) =>
          u.id === id
            ? { ...u, role: data.user.role, isActive: data.user.isActive }
            : u
        )
      );
    } catch {
      setError("Network error while updating user.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search users by name or email..."
          className="w-full rounded-lg border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm"
        />
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs text-stone-500">
              <tr>
                <th className="px-5 py-3 font-medium">User</th>
                <th className="px-5 py-3 font-medium">Orders</th>
                <th className="px-5 py-3 font-medium">Spent</th>
                <th className="px-5 py-3 font-medium">Role</th>
                <th className="px-5 py-3 font-medium">Account Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map((user) => {
                const isSelf = user.id === currentAdminId;
                return (
                  <tr key={user.id} className="hover:bg-stone-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-stone-950">
                        {user.name}{" "}
                        {isSelf && (
                          <span className="ml-1 rounded bg-stone-100 px-1.5 py-0.5 text-[10px] text-stone-600">
                            You
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-stone-500">{user.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-stone-700">
                      {user.orderCount}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-stone-950">
                      {formatCurrency(user.totalSpent)}
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        aria-label={`Role for ${user.email}`}
                        disabled={isSelf || busyId === user.id}
                        value={user.role}
                        onChange={(e) =>
                          updateUser(user.id, {
                            role: e.target.value as "customer" | "admin",
                          })
                        }
                        className="rounded-md border border-stone-300 bg-white px-2.5 py-1 text-xs disabled:opacity-50 cursor-pointer"
                      >
                        <option value="customer">customer</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        disabled={isSelf || busyId === user.id}
                        onClick={() =>
                          updateUser(user.id, { isActive: !user.isActive })
                        }
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium disabled:opacity-50 cursor-pointer ${
                          user.isActive
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-rose-50 text-rose-800 border border-rose-200"
                        }`}
                      >
                        {user.isActive ? "Active" : "Suspended"}
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-sm text-stone-500"
                  >
                    No users match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
