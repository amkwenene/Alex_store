import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const BASE = process.env.WEB ?? "http://127.0.0.1:5173";
const SHOTS = process.env.SHOT_DIR ?? "C:/Users/amkwe/AppData/Local/Temp/opencode/shots";
mkdirSync(SHOTS, { recursive: true });

const shot = (name) => `${SHOTS}/${name}.png`;

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
const consoleErrors = [];
page.on("console", (message) => {
  if (message.type() === "error") consoleErrors.push(message.text());
});
page.on("pageerror", (error) => consoleErrors.push(error.message));

const waitForPath = async (path) => {
  await page.waitForURL((url) => new URL(url).pathname === path, { timeout: 15_000 });
};

try {
  console.log("Home");
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "Everything you need, delivered." }).waitFor();
  await page.screenshot({ path: shot("01-home") });

  console.log("Listing");
  await page.goto(`${BASE}/products?category=electronics`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "Electronics" }).waitFor();
  await page.screenshot({ path: shot("02-listing") });

  console.log("Product detail");
  await page.goto(`${BASE}/products/noise-cancelling-headphones`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "Noise-Cancelling Headphones" }).waitFor();
  await page.screenshot({ path: shot("03-product"), fullPage: false });

  console.log("Login as customer");
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await page.getByLabel("Email address").fill("demo@alexstore.co.za");
  await page.getByLabel("Password").fill("Demo123!");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.waitForURL((url) => new URL(url).pathname === "/", { timeout: 15_000 });
  await page.getByText("Hi, Thandi").waitFor();

  console.log("Add to cart");
  await page.goto(`${BASE}/products/noise-cancelling-headphones`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Add to Cart" }).first().click();
  await page.getByText(/added to your cart/).waitFor({ timeout: 10_000 });

  console.log("Cart");
  await page.goto(`${BASE}/cart`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "Shopping cart" }).waitFor();
  await page.screenshot({ path: shot("04-cart") });

  console.log("Checkout");
  await page.goto(`${BASE}/checkout`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "Checkout" }).waitFor();
  await page.getByPlaceholder("e.g. WELCOME10").fill("WELCOME10");
  await page.getByRole("button", { name: "Apply" }).click();
  await page.getByText(/WELCOME10 applied/).waitFor({ timeout: 10_000 });
  await page.screenshot({ path: shot("05-checkout") });

  console.log("Pay");
  await page.getByRole("button", { name: /^Pay R/ }).click();
  await page.waitForURL((url) => url.pathname.startsWith("/orders/"), { timeout: 20_000 });
  await page.getByText("Paid", { exact: true }).first().waitFor({ timeout: 15_000 });
  await page.screenshot({ path: shot("06-order") });
  const orderPath = new URL(page.url()).pathname;

  console.log("Orders");
  await page.goto(`${BASE}/orders`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "My orders" }).waitFor();
  await page.screenshot({ path: shot("07-orders") });

  console.log("Wishlist");
  await page.goto(`${BASE}/products/27-inch-165hz-monitor`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Add to wishlist" }).first().click();
  await page.getByText("Saved to your wishlist.").waitFor({ timeout: 10_000 });
  await page.goto(`${BASE}/wishlist`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "My wishlist" }).waitFor();
  await page.screenshot({ path: shot("08-wishlist") });

  console.log("Admin");
  await page.evaluate(() => localStorage.removeItem("alexstore_token"));
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await page.getByLabel("Email address").fill("admin@alexstore.co.za");
  await page.getByLabel("Password").fill("Admin123!");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.waitForURL((url) => url.pathname === "/admin", { timeout: 15_000 });
  await page.getByRole("heading", { name: "Dashboard" }).waitFor();
  await page.screenshot({ path: shot("09-admin-dashboard") });

  for (const [name, heading] of [
    ["10-admin-products", "Products"],
    ["11-admin-inventory", "Inventory"],
    ["12-admin-orders", "Orders"],
    ["13-admin-coupons", "Coupons"],
  ]) {
    await page.goto(`${BASE}/admin/${name.split("-").slice(2).join("-")}`, { waitUntil: "networkidle" });
    await page.getByRole("heading", { name: heading }).waitFor();
    await page.screenshot({ path: shot(name) });
  }

  console.log(`Order created: ${orderPath}`);
  if (consoleErrors.length) {
    console.log(`Browser console errors (${consoleErrors.length}):`);
    for (const error of consoleErrors.slice(0, 10)) console.log(` - ${error}`);
  } else {
    console.log("No browser console errors.");
  }

  console.log(`Screenshots written to ${SHOTS}`);
} finally {
  await browser.close();
}
