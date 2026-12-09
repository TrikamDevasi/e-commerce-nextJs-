import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateOrderTotals,
  formatCurrency,
  getStockStatus,
  sanitizeRedirectPath,
  slugify,
} from "../src/lib/format.ts";
import {
  checkoutSchema,
  productSchema,
  registerSchema,
} from "../src/lib/validators/schemas.ts";

test("calculateOrderTotals applies shipping fee below $150 and free shipping at $150+", () => {
  const below = calculateOrderTotals([{ price: 100, quantity: 1 }]);
  assert.equal(below.subtotal, 100);
  assert.equal(below.shippingFee, 12);
  assert.equal(below.tax, 8);
  assert.equal(below.total, 120);

  const above = calculateOrderTotals([{ price: 75, quantity: 2 }]);
  assert.equal(above.subtotal, 150);
  assert.equal(above.shippingFee, 0);
  assert.equal(above.tax, 12);
  assert.equal(above.total, 162);
});

test("slugify and formatCurrency produce expected formatted outputs", () => {
  assert.equal(
    slugify("Solid American Walnut Stand!"),
    "solid-american-walnut-stand"
  );
  assert.equal(formatCurrency(168), "$168.00");
});

test("getStockStatus classifies inventory levels accurately", () => {
  assert.equal(getStockStatus(0, 5), "out_of_stock");
  assert.equal(getStockStatus(5, 5), "low_stock");
  assert.equal(getStockStatus(6, 5), "in_stock");
});

test("sanitizeRedirectPath blocks open redirects", () => {
  assert.equal(sanitizeRedirectPath("/checkout"), "/checkout");
  assert.equal(sanitizeRedirectPath("//evil.example"), "/");
  assert.equal(sanitizeRedirectPath("https://evil.example"), "/");
  assert.equal(sanitizeRedirectPath(null), "/");
});

test("Zod schemas validate registration, product, and checkout payloads", () => {
  const reg = registerSchema.safeParse({
    name: "Jane Doe",
    email: "JANE@EXAMPLE.COM",
    password: "securepassword123",
  });
  assert.equal(reg.success, true);
  if (reg.success) {
    assert.equal(reg.data.email, "jane@example.com");
  }

  const badReg = registerSchema.safeParse({
    name: "J",
    email: "not-an-email",
    password: "short",
  });
  assert.equal(badReg.success, false);

  const validProduct = productSchema.safeParse({
    name: "Test Brass Lamp",
    sku: "km-tst-001",
    description: "Solid brass lighting object for desks and side tables.",
    price: 120,
    categoryId: "507f1f77bcf86cd799439011",
    images: ["/images/products/table-lamp.svg"],
    stock: 10,
  });
  assert.equal(validProduct.success, true);

  const badCheckout = checkoutSchema.safeParse({
    items: [],
    shippingAddress: {
      street: "123 Main St",
      city: "Austin",
      state: "TX",
      postalCode: "78701",
      country: "United States",
    },
    paymentMethod: "card_demo",
  });
  assert.equal(badCheckout.success, false);
});
