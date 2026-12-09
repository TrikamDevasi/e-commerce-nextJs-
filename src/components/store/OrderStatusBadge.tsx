import type { OrderStatus, PaymentStatus } from "@/models/Order";

const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  processing: "bg-sky-50 text-sky-800 border-sky-200",
  shipped: "bg-indigo-50 text-indigo-800 border-indigo-200",
  delivered: "bg-emerald-50 text-emerald-800 border-emerald-200",
  cancelled: "bg-rose-50 text-rose-800 border-rose-200",
};

const PAYMENT_STATUS_STYLES: Record<PaymentStatus, string> = {
  pending: "bg-stone-100 text-stone-700 border-stone-200",
  paid: "bg-emerald-50 text-emerald-800 border-emerald-200",
  refunded: "bg-amber-50 text-amber-800 border-amber-200",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${
        ORDER_STATUS_STYLES[status] ?? ORDER_STATUS_STYLES.pending
      }`}
    >
      {status}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${
        PAYMENT_STATUS_STYLES[status] ?? PAYMENT_STATUS_STYLES.pending
      }`}
    >
      {status}
    </span>
  );
}
