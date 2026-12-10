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
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
            Analytics
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-stone-950">
            Store Overview
          </h1>
        </div>
        <div className="flex gap-2.5">
          <Link
            href="/admin/products/new"
            className="rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white hover:bg-stone-800"
          >
            Add Product
          </Link>
          <Link
            href="/admin/orders"
            className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-stone-900 hover:bg-stone-50"
          >
            Manage Orders
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-medium">Gross Revenue</span>
            <DollarSign className="h-4 w-4 text-amber-700" />
          </div>
          <p className="mt-2 font-display text-2xl font-semibold text-stone-950">
            {formatCurrency(metrics.totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Paid: {formatCurrency(metrics.paidRevenue)}
          </p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-medium">Orders</span>
            <ShoppingCart className="h-4 w-4 text-stone-700" />
          </div>
          <p className="mt-2 font-display text-2xl font-semibold text-stone-950">
            {metrics.totalOrders}
          </p>
          <p className="mt-1 text-xs text-amber-800">
            {metrics.pendingOrders} pending fulfillment
          </p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-medium">Catalog &amp; Stock</span>
            <Package className="h-4 w-4 text-stone-700" />
          </div>
          <p className="mt-2 font-display text-2xl font-semibold text-stone-950">
            {metrics.activeProducts} / {metrics.totalProducts}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {metrics.lowStockCount} low stock • {metrics.outOfStockCount} sold out
          </p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between text-stone-500">
            <span className="text-xs font-medium">Registered Customers</span>
            <Users className="h-4 w-4 text-stone-700" />
          </div>
          <p className="mt-2 font-display text-2xl font-semibold text-stone-950">
            {metrics.totalCustomers}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Across {metrics.totalCategories} active departments
          </p>
        </div>
      </div>

      {/* 7-Day Revenue & Order Status */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-stone-200 bg-white p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-stone-950">
                7-Day Revenue Trend
              </h2>
              <p className="text-xs text-stone-500">
                Daily order revenue (excluding cancelled orders)
              </p>
            </div>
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
                  <span className="text-[10px] font-medium text-stone-500">
                    {day.revenue > 0 ? `$${Math.round(day.revenue)}` : "$0"}
                  </span>
                  <div className="w-full max-w-10 flex-1 flex items-end">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-t-md transition-all ${
                        day.revenue > 0 ? "bg-stone-900" : "bg-stone-200"
                      }`}
                      title={`${day.date}: ${formatCurrency(day.revenue)} (${day.orders} orders)`}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-stone-600">
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-stone-200 bg-white p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-stone-950">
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
                    <span className="font-medium capitalize text-stone-800">
                      {status}
                    </span>
                    <span className="text-stone-500">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-stone-100">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full rounded-full bg-stone-900"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Orders & Low Stock */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-stone-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
            <h2 className="font-display text-base font-semibold text-stone-950">
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 hover:text-amber-700"
            >
              All orders
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {metrics.recentOrders.length === 0 ? (
            <p className="p-6 text-sm text-stone-500">
              No customer orders have been placed yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-stone-50 text-xs text-stone-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Order</th>
                    <th className="px-5 py-3 font-medium">Customer</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {metrics.recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-stone-50/70">
                      <td className="px-5 py-3 font-mono text-xs font-medium text-stone-950">
                        {order.orderNumber}
                      </td>
                      <td className="px-5 py-3 text-xs text-stone-700">
                        {order.customerName}
                      </td>
                      <td className="px-5 py-3">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="px-5 py-3 text-right font-medium text-stone-950">
                        {formatCurrency(order.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-xl border border-stone-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-700" />
              <h2 className="font-display text-base font-semibold text-stone-950">
                Low Stock Alerts
              </h2>
            </div>
            <Link
              href="/admin/inventory"
              className="text-xs font-medium text-amber-800 hover:text-amber-700"
            >
              Adjust stock
            </Link>
          </div>
          {metrics.lowStockProducts.length === 0 ? (
            <p className="p-6 text-sm text-stone-500">
              All products are above their low-stock thresholds.
            </p>
          ) : (
            <ul className="divide-y divide-stone-100">
              {metrics.lowStockProducts.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-5 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-stone-950 truncate">
                      {item.name}
                    </p>
                    <p className="font-mono text-xs text-stone-400">{item.sku}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      item.stock <= 0
                        ? "bg-rose-50 text-rose-800 border border-rose-200"
                        : "bg-amber-50 text-amber-800 border border-amber-200"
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
