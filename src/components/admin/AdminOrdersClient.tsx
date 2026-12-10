"use client";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/store/OrderStatusBadge";
import { formatCurrency } from "@/lib/format";
import type { OrderStatus, PaymentStatus } from "@/models/Order";

export interface AdminOrderRow {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  itemCount: number;
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
}

export function AdminOrdersClient({
  initialOrders,
}: {
  initialOrders: AdminOrderRow[];
}) {
  const [orders, setOrders] = useState(initialOrders);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const filtered = orders.filter((order) => {
    if (statusFilter !== "all" && order.status !== statusFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      order.orderNumber.toLowerCase().includes(q) ||
      order.customerName.toLowerCase().includes(q) ||
      order.customerEmail.toLowerCase().includes(q)
    );
  });

  async function updateOrder(
    id: string,
    payload: { status?: OrderStatus; paymentStatus?: PaymentStatus }
  ) {
    setBusyId(id);
    setError("");
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to update order");
        return;
      }
      setOrders((prev) =>
        prev.map((o) =>
          o.id === id
            ? {
                ...o,
                status: data.order.status,
                paymentStatus: data.order.paymentStatus,
              }
            : o
        )
      );
    } catch {
      setError("Network error while updating order.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search order # or customer..."
            className="ds-input pl-10"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {["all", "pending", "processing", "shipped", "delivered", "cancelled"].map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-[4px] border px-3 py-1.5 text-xs capitalize cursor-pointer transition-colors ${
                  statusFilter === st
                    ? "border-[#FDFDFD] bg-[#FDFDFD] text-[#212121]"
                    : "border-[#374151] bg-transparent text-[#A1A1AA] hover:border-[#FDFDFD] hover:text-[#FDFDFD]"
                }`}
              >
                {st}
              </button>
            )
          )}
        </div>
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
                <th className="px-5 py-3 font-normal">Order</th>
                <th className="px-5 py-3 font-normal">Customer</th>
                <th className="px-5 py-3 font-normal">Items</th>
                <th className="px-5 py-3 font-normal">Total</th>
                <th className="px-5 py-3 font-normal">Fulfillment</th>
                <th className="px-5 py-3 font-normal">Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#374151]">
              {filtered.map((order) => (
                <tr key={order.id} className="hover:bg-[#1A1A1A]">
                  <td className="px-5 py-3.5">
                    <Link
                      href={`/orders/${order.id}`}
                      className="font-mono text-xs text-[#FDFDFD] hover:text-[#9E9EFF]"
                    >
                      {order.orderNumber}
                    </Link>
                    <p className="text-xs text-[#A1A1AA]">
                      {new Date(order.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="text-sm text-[#FDFDFD]">
                      {order.customerName}
                    </p>
                    <p className="text-xs text-[#A1A1AA]">{order.customerEmail}</p>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-[#FDFDFD]">
                    {order.itemCount}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-[#FDFDFD]">
                    {formatCurrency(order.total)}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <OrderStatusBadge status={order.status} />
                      <select
                        aria-label={`Order status for ${order.orderNumber}`}
                        disabled={busyId === order.id}
                        value={order.status}
                        onChange={(e) =>
                          updateOrder(order.id, {
                            status: e.target.value as OrderStatus,
                          })
                        }
                        className="rounded-[4px] border border-[#374151] bg-[#212121] px-2 py-1 text-xs text-[#FDFDFD] cursor-pointer"
                      >
                        <option value="pending">pending</option>
                        <option value="processing">processing</option>
                        <option value="shipped">shipped</option>
                        <option value="delivered">delivered</option>
                        <option value="cancelled">cancelled</option>
                      </select>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <PaymentStatusBadge status={order.paymentStatus} />
                      <select
                        aria-label={`Payment status for ${order.orderNumber}`}
                        disabled={busyId === order.id}
                        value={order.paymentStatus}
                        onChange={(e) =>
                          updateOrder(order.id, {
                            paymentStatus: e.target.value as PaymentStatus,
                          })
                        }
                        className="rounded-[4px] border border-[#374151] bg-[#212121] px-2 py-1 text-xs text-[#FDFDFD] cursor-pointer"
                      >
                        <option value="pending">pending</option>
                        <option value="paid">paid</option>
                        <option value="refunded">refunded</option>
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm font-light text-[#A1A1AA]"
                  >
                    No orders match your filter.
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
