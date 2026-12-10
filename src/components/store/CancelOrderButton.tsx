"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export function CancelOrderButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCancel() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to cancel order");
        setLoading(false);
        return;
      }
      router.refresh();
    } catch {
      setError("Network error while cancelling order.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={loading}
        onClick={handleCancel}
        className="inline-flex h-10 items-center gap-2 rounded-[4px] border border-[#FF6B6B] bg-transparent px-4 text-xs font-normal text-[#FF6B6B] hover:bg-[#FF6B6B]/10 disabled:opacity-50 cursor-pointer transition-colors"
      >
        {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
        Cancel Pending Order
      </button>
      {error && <p className="text-xs text-[#FF6B6B]">{error}</p>}
    </div>
  );
}
