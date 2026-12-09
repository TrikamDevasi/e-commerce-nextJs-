export const FREE_SHIPPING_THRESHOLD = 150;
export const FLAT_SHIPPING_FEE = 12;
export const TAX_RATE = 0.08;

/** Formats a numeric dollar amount using US English currency formatting. */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/** Converts arbitrary display text into a clean URL-safe slug. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Computes subtotal, shipping fee, estimated tax, and grand total consistently. */
export function calculateOrderTotals(
  items: ReadonlyArray<{ price: number; quantity: number }>
): {
  subtotal: number;
  shippingFee: number;
  tax: number;
  total: number;
} {
  const rawSubtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const subtotal = roundCurrency(rawSubtotal);
  const shippingFee =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const tax = roundCurrency(subtotal * TAX_RATE);
  const total = roundCurrency(subtotal + shippingFee + tax);

  return { subtotal, shippingFee, tax, total };
}

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

export function getStockStatus(
  stock: number,
  lowStockThreshold = 5
): StockStatus {
  if (stock <= 0) return "out_of_stock";
  if (stock <= lowStockThreshold) return "low_stock";
  return "in_stock";
}

/** Validates internal redirect targets to prevent open-redirect vulnerabilities. */
export function sanitizeRedirectPath(
  nextPath: string | null | undefined
): string {
  if (!nextPath || !nextPath.startsWith("/") || nextPath.startsWith("//")) {
    return "/";
  }
  return nextPath;
}
