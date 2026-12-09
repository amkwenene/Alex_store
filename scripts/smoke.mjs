const BASE = process.env.API ?? "http://localhost:8080";

async function call(path, { method = "GET", token, body } = {}) {
  const response = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!response.ok) {
    throw new Error(`${method} ${path} -> ${response.status}: ${text}`);
  }
  return data;
}

function assert(condition, message) {
  if (!condition) throw new Error(`ASSERT FAILED: ${message}`);
  console.log(`  ok - ${message}`);
}

const run = async () => {
  console.log("1. Login as demo customer");
  const customer = await call("/api/auth/login", {
    method: "POST",
    body: { email: "demo@alexstore.co.za", password: "Demo123!" },
  });
  assert(customer.user.firstName === "Thandi", "customer profile returned");
  const customerToken = customer.token;

  await call("/api/cart", { method: "DELETE", token: customerToken });

  console.log("2. Inspect catalogue");
  const product = await call("/api/products/smartwatch");
  assert(product.inStock, "smartwatch is in stock");
  const stockBefore = product.stock;
  console.log(`  stock before: ${stockBefore}`);

  console.log("3. Add to cart");
  const cart = await call("/api/cart/items", {
    method: "POST",
    token: customerToken,
    body: { productId: product.id, quantity: 2 },
  });
  assert(cart.items.length > 0, "cart has items");
  assert(cart.subtotal >= product.price * 2, "cart subtotal includes two units");

  console.log("4. Load delivery address");
  const addresses = await call("/api/addresses", { token: customerToken });
  assert(addresses.length > 0, "customer has a saved address");
  const address = addresses.find((item) => item.defaultAddress) ?? addresses[0];

  console.log("5. Validate coupon");
  const coupon = await call("/api/coupons/validate", {
    method: "POST",
    token: customerToken,
    body: { code: "WELCOME10" },
  });
  assert(coupon.valid, "WELCOME10 is valid for this cart");
  console.log(`  discount: R ${coupon.discount}`);

  console.log("6. Checkout");
  const checkout = await call("/api/orders/checkout", {
    method: "POST",
    token: customerToken,
    body: { addressId: address.id, couponCode: "WELCOME10", provider: "SNAPSCAN" },
  });
  const orderNumber = checkout.order.orderNumber;
  assert(checkout.order.status === "PENDING_PAYMENT", "order starts as pending payment");
  assert(checkout.order.discount > 0, "coupon discount applied to order");

  console.log("7. Pay (simulated success)");
  const payment = await call(`/api/orders/${orderNumber}/pay`, {
    method: "POST",
    token: customerToken,
    body: { success: true },
  });
  assert(payment.success === true, "payment succeeded");
  assert(payment.order.status === "PAID", "order is PAID");

  console.log("8. Stock decremented");
  const after = await call("/api/products/smartwatch");
  assert(after.stock === stockBefore - 2, `stock dropped from ${stockBefore} to ${after.stock}`);

  console.log("9. Cart converted");
  const emptyCart = await call("/api/cart", { token: customerToken });
  assert(emptyCart.items.length === 0, "a fresh active cart was created");

  console.log("10. Login as admin and view dashboard");
  const admin = await call("/api/auth/login", {
    method: "POST",
    body: { email: "admin@alexstore.co.za", password: "Admin123!" },
  });
  const dashboard = await call("/api/admin/dashboard", { token: admin.token });
  assert(dashboard.orders >= 1, "dashboard reports orders");
  console.log(`  revenue: R ${dashboard.revenue}, low stock: ${dashboard.lowStock}`);

  console.log("11. Fulfilment flow");
  const processing = await call(`/api/admin/orders/${orderNumber}/status`, {
    method: "PATCH",
    token: admin.token,
    body: { status: "PROCESSING" },
  });
  assert(processing.status === "PROCESSING", "order moved to PROCESSING");
  const shipped = await call(`/api/admin/orders/${orderNumber}/shipments`, {
    method: "POST",
    token: admin.token,
    body: { carrier: "The Courier Guy", trackingNumber: "TCG-SMOKE-001" },
  });
  assert(shipped.status === "SHIPPED", "order moved to SHIPPED");
  const delivered = await call(`/api/admin/orders/${orderNumber}/status`, {
    method: "PATCH",
    token: admin.token,
    body: { status: "DELIVERED" },
  });
  assert(delivered.status === "DELIVERED", "order moved to DELIVERED");

  console.log("12. Verified review after delivery");
  const reviewPage = await call(`/api/products/${product.id}/reviews?size=20`);
  const existingReview = reviewPage.reviews.content.find((entry) =>
    entry.customerName.startsWith("Thandi"),
  );
  if (existingReview) {
    assert(existingReview.verifiedPurchase === true, "existing review is already verified");
  } else {
    const review = await call(`/api/products/${product.id}/reviews`, {
      method: "POST",
      token: customerToken,
      body: { rating: 5, title: "Smoke tested", body: "Delivered quickly and works perfectly." },
    });
    assert(review.verifiedPurchase === true, "review is flagged as a verified purchase");
  }

  console.log("13. Inventory bulk update by category");
  const categories = await call("/api/categories");
  const groceries = categories.find((category) => category.slug === "groceries");
  const groceriesBefore = await call("/api/admin/inventory?category=groceries", { token: admin.token });
  const updated = await call("/api/admin/inventory/bulk", {
    method: "PATCH",
    token: admin.token,
    body: { categoryId: groceries.id, mode: "ADD", quantity: 5 },
  });
  assert(updated.length === groceriesBefore.length, "bulk update touched every grocery product");
  assert(
    updated.every((row) => row.quantity >= 5),
    "grocery stock increased",
  );

  console.log("\nAll smoke checks passed.");
  console.log(`Test order: ${orderNumber}`);
};

run().catch((error) => {
  console.error("\nSmoke test failed:");
  console.error(error.message);
  process.exit(1);
});
