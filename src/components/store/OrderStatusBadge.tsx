import type { OrderStatus, PaymentStatus } from "@/models/Order";

const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  pending: "border-[#374151] text-[#A1A1AA]",
  processing: "border-[#9E9EFF]/60 text-[#9E9EFF]",
  shipped: "border-[#9E9EFF] text-[#9E9EFF]",
  delivered: "border-[#FDFDFD]/60 text-[#FDFDFD]",
  cancelled: "border-[#FF6B6B]/60 text-[#FF6B6B]",
};

const PAYMENT_STATUS_STYLES: Record<PaymentStatus, string> = {
  pending: "border-[#374151] text-[#A1A1AA]",
  paid: "border-[#FDFDFD]/60 text-[#FDFDFD]",
  refunded: "border-[#FF6B6B]/60 text-[#FF6B6B]",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-[4px] border bg-[#212121] px-2.5 py-0.5 text-xs font-normal capitalize ${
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
      className={`inline-flex items-center rounded-[4px] border bg-[#212121] px-2.5 py-0.5 text-xs font-normal capitalize ${
        PAYMENT_STATUS_STYLES[status] ?? PAYMENT_STATUS_STYLES.pending
      }`}
    >
      {status}
    </span>
  );
}
