import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  DollarSign,
  Package,
  ShoppingCart,
  Users,
} from "lucide-react";
import { OrderStatusBadge } from "@/components/store/OrderStatusBadge";
import { DatabaseUnavailableState } from "@/components/store/DatabaseUnavailableState";
import { formatCurrency } from "@/lib/format";
import { getAdminDashboardMetrics } from "@/lib/services/admin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Overview",
};

export default async function AdminOverviewPage() {
  let metrics: Awaited<ReturnType<typeof getAdminDashboardMetrics>>;
  try {
    metrics = await getAdminDashboardMetrics();
  } catch (error) {
    console.error("[AdminOverviewPage] Failed to load metrics:", error);
    return <DatabaseUnavailableState title="Admin metrics unavailable" />;
  }

  const maxDailyRevenue = Math.max(
    1,
    ...metrics.dailySeries.map((day) => day.revenue)
  );

  return (
    <div className="space-y-[30px]">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#374151] pb-5">
        <h1 className="font-display text-[48px] font-black leading-[0.98] text-[#FDFDFD]">
          Store Overview
        </h1>
        <div className="flex gap-3">
          <Link href="/admin/products/new" className="btn-primary">
            Add Product
          </Link>
          <Link href="/admin/orders" className="btn-secondary">
            Manage Orders
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="ds-card">
          <div className="flex items-center justify-between text-[#A1A1AA]">
            <span className="text-xs">Gross Revenue</span>
            <DollarSign className="h-4 w-4 text-[#9E9EFF]" />
          </div>
          <p className="mt-3 font-display text-4xl font-black leading-none text-[#FDFDFD]">
            {formatCurrency(metrics.totalRevenue)}
          </p>
          <p className="mt-2 font-mono text-xs text-[#A1A1AA]">
            Paid: {formatCurrency(metrics.paidRevenue)}
          </p>
        </div>

        <div className="ds-card">
          <div className="flex items-center justify-between text-[#A1A1AA]">
            <span className="text-xs">Orders</span>
            <ShoppingCart className="h-4 w-4 text-[#FDFDFD]" />
          </div>
          <p className="mt-3 font-display text-4xl font-black leading-none text-[#FDFDFD]">
            {metrics.totalOrders}
          </p>
          <p className="mt-2 font-mono text-xs text-[#9E9EFF]">
            {metrics.pendingOrders} pending
          </p>
        </div>

        <div className="ds-card">
          <div className="flex items-center justify-between text-[#A1A1AA]">
            <span className="text-xs">Catalog &amp; Stock</span>
            <Package className="h-4 w-4 text-[#FDFDFD]" />
          </div>
          <p className="mt-3 font-display text-4xl font-black leading-none text-[#FDFDFD]">
            {metrics.activeProducts} / {metrics.totalProducts}
          </p>
          <p className="mt-2 font-mono text-xs text-[#A1A1AA]">
            {metrics.lowStockCount} low • {metrics.outOfStockCount} out
          </p>
        </div>

        <div className="ds-card">
          <div className="flex items-center justify-between text-[#A1A1AA]">
            <span className="text-xs">Customers</span>
            <Users className="h-4 w-4 text-[#FDFDFD]" />
          </div>
          <p className="mt-3 font-display text-4xl font-black leading-none text-[#FDFDFD]">
            {metrics.totalCustomers}
          </p>
          <p className="mt-2 font-mono text-xs text-[#A1A1AA]">
            {metrics.totalCategories} departments
          </p>
        </div>
      </div>

      {/* 7-Day Revenue & Order Status */}
      <div className="grid grid-cols-1 gap-[30px] lg:grid-cols-12">
        <div className="lg:col-span-7 ds-card p-6 space-y-5">
          <div>
            <h2 className="font-display text-2xl font-black text-[#FDFDFD]">
              7-Day Revenue
            </h2>
            <p className="text-xs font-light text-[#A1A1AA]">
              Daily order revenue excluding cancelled orders
            </p>
          </div>

          <div className="grid grid-cols-7 items-end gap-3 h-44 pt-4">
            {metrics.dailySeries.map((day) => {
              const heightPct = Math.max(
                6,
                Math.round((day.revenue / maxDailyRevenue) * 100)
              );
              const label = new Date(`${day.date}T00:00:00`).toLocaleDateString(
                "en-US",
                { weekday: "short" }
              );
              return (
                <div
                  key={day.date}
                  className="flex h-full flex-col items-center justify-end gap-2"
                >
                  <span className="font-mono text-xs text-[#A1A1AA]">
                    {day.revenue > 0 ? `$${Math.round(day.revenue)}` : "$0"}
                  </span>
                  <div className="w-full max-w-10 flex-1 flex items-end">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full ${
                        day.revenue > 0 ? "bg-[#9E9EFF]" : "bg-[#374151]"
                      }`}
                      title={`${day.date}: ${formatCurrency(day.revenue)} (${day.orders} orders)`}
                    />
                  </div>
                  <span className="text-xs text-[#A1A1AA]">{label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 ds-card p-6 space-y-4">
          <h2 className="font-display text-2xl font-black text-[#FDFDFD]">
            Order Pipeline
          </h2>
          <div className="space-y-3">
            {(
              ["pending", "processing", "shipped", "delivered", "cancelled"] as const
            ).map((status) => {
              const count = metrics.statusBreakdown[status] ?? 0;
              const pct =
                metrics.totalOrders > 0
                  ? Math.round((count / metrics.totalOrders) * 100)
                  : 0;
              return (
                <div key={status} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="capitalize text-[#FDFDFD]">{status}</span>
                    <span className="font-mono text-[#A1A1AA]">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 bg-[#1A1A1A]">
                    <div
                      style={{ width: `${pct}%` }}
                      className={`h-full ${
                        status === "cancelled" ? "bg-[#FF6B6B]" : "bg-[#FDFDFD]"
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Orders & Low Stock */}
      <div className="grid grid-cols-1 gap-[30px] lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-[8px] border border-[#374151] bg-[#212121] overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#374151] px-5 py-4">
            <h2 className="font-display text-2xl font-black text-[#FDFDFD]">
              Recent Orders
            </h2>
            <Link href="/admin/orders" className="btn-tertiary text-xs">
              All orders
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {metrics.recentOrders.length === 0 ? (
            <p className="p-6 text-sm font-light text-[#A1A1AA]">
              No customer orders have been placed yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#374151] bg-[#1A1A1A] text-xs text-[#A1A1AA]">
                  <tr>
                    <th className="px-5 py-3 font-normal">Order</th>
                    <th className="px-5 py-3 font-normal">Customer</th>
                    <th className="px-5 py-3 font-normal">Status</th>
                    <th className="px-5 py-3 font-normal text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#374151]">
                  {metrics.recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-[#1A1A1A]">
                      <td className="px-5 py-3 font-mono text-xs text-[#FDFDFD]">
                        {order.orderNumber}
                      </td>
                      <td className="px-5 py-3 text-xs text-[#A1A1AA]">
                        {order.customerName}
                      </td>
                      <td className="px-5 py-3">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-xs text-[#FDFDFD]">
                        {formatCurrency(order.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-[8px] border border-[#374151] bg-[#212121] overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#374151] px-5 py-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#9E9EFF]" />
              <h2 className="font-display text-2xl font-black text-[#FDFDFD]">
                Low Stock Alerts
              </h2>
            </div>
            <Link href="/admin/inventory" className="btn-tertiary text-xs">
              Adjust stock
            </Link>
          </div>
          {metrics.lowStockProducts.length === 0 ? (
            <p className="p-6 text-sm font-light text-[#A1A1AA]">
              All products are above their low-stock thresholds.
            </p>
          ) : (
            <ul className="divide-y divide-[#374151]">
              {metrics.lowStockProducts.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-5 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm text-[#FDFDFD] truncate">{item.name}</p>
                    <p className="font-mono text-xs text-[#A1A1AA]">{item.sku}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-[4px] border px-2 py-0.5 font-mono text-xs ${
                      item.stock <= 0
                        ? "border-[#FF6B6B]/60 text-[#FF6B6B]"
                        : "border-[#9E9EFF]/60 text-[#9E9EFF]"
                    }`}
                  >
                    {item.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
