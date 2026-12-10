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
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search users by name or email..."
          className="ds-input pl-10"
        />
      </div>

      {error && (
        <div className="rounded-[4px] border border-[#FF6B6B] px-4 py-3 text-sm text-[#FF6B6B]">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-[8px] border border-[#374151] bg-[#212121]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#374151] bg-[#1A1A1A] text-xs text-[#A1A1AA]">
              <tr>
                <th className="px-5 py-3 font-normal">User</th>
                <th className="px-5 py-3 font-normal">Orders</th>
                <th className="px-5 py-3 font-normal">Spent</th>
                <th className="px-5 py-3 font-normal">Role</th>
                <th className="px-5 py-3 font-normal">Account Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#374151]">
              {filtered.map((user) => {
                const isSelf = user.id === currentAdminId;
                return (
                  <tr key={user.id} className="hover:bg-[#1A1A1A]">
                    <td className="px-5 py-3.5">
                      <p className="text-[#FDFDFD]">
                        {user.name}{" "}
                        {isSelf && (
                          <span className="ml-1 rounded-[4px] border border-[#374151] px-1.5 py-0.5 text-xs text-[#9E9EFF]">
                            You
                          </span>
                        )}
                      </p>
                      <p className="font-mono text-xs text-[#A1A1AA]">
                        {user.email}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#FDFDFD]">
                      {user.orderCount}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#FDFDFD]">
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
                        className="rounded-[4px] border border-[#374151] bg-[#212121] px-2.5 py-1 text-xs text-[#FDFDFD] disabled:opacity-40 cursor-pointer"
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
                        className={`rounded-[4px] border px-2.5 py-0.5 text-xs disabled:opacity-40 cursor-pointer ${
                          user.isActive
                            ? "border-[#9E9EFF]/60 text-[#9E9EFF]"
                            : "border-[#FF6B6B]/60 text-[#FF6B6B]"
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
                    className="px-5 py-10 text-center text-sm font-light text-[#A1A1AA]"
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
