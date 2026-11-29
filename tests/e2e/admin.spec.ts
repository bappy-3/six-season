import { expect, expectNoHorizontalOverflow, open, test } from "./fixtures";

test("admin pages load and fit the viewport", async ({ page }) => {
  for (const path of ["/admin", "/admin/suppliers", "/admin/products", "/admin/rfqs", "/admin/categories", "/admin/analytics"]) {
    await open(page, path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  }
});

test.describe("admin demo", () => {
  test("clears the review queue", async ({ page }) => {
    await open(page, "/admin");
    const queue = page.getByRole("list", { name: "Review queue" });
    const items = queue.getByRole("listitem");
    const before = await items.count();
    expect(before).toBeGreaterThan(3);
    await queue.getByRole("button", { name: "Publish Oat Biscuits and Wafers" }).click();
    await expect(items).toHaveCount(before - 1);

    await open(page, "/products/oat-biscuits");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Oat Biscuits and Wafers");
    await expect(page.getByText("Preview only.")).toBeHidden();
  });

  test("approves a sample supplier and the marketplace shows it", async ({ page }) => {
    await open(page, "/admin/suppliers?view=suppliers");
    await page.getByRole("button", { name: "Approve Poushali Home" }).click();
    const row = page.getByRole("row").filter({ hasText: "Poushali Home" });
    await expect(row).toContainText("Verified (demo)");
    await open(page, "/suppliers/poushali-home");
    await expect(page.getByRole("region", { name: "Verification" })).toContainText("Complete (demo)");
    await expect(page.getByRole("main")).toContainText("Verified (demo)");
  });

  test("suspends and restores a supplier", async ({ page }) => {
    await open(page, "/admin/suppliers?view=suppliers");
    await page.getByRole("button", { name: "Suspend Boshonto Ceramics" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Suspend supplier" }).click();
    await open(page, "/products?q=ceramic+tableware");
    await expect(page.getByRole("heading", { name: "No products match these filters" })).toBeVisible();
    await open(page, "/suppliers/boshonto-ceramics");
    await expect(page.getByRole("heading", { name: "This supplier is currently suspended" })).toBeVisible();
    await open(page, "/admin/suppliers?view=suppliers");
    await page.getByRole("button", { name: "Restore Boshonto Ceramics" }).click();
    await open(page, "/products?q=ceramic+tableware");
    await expect(page.getByRole("list", { name: "Products", exact: true })).toContainText("Ceramic Tableware");
  });

  test("reviews an application", async ({ page }) => {
    await open(page, "/admin/suppliers");
    await page.getByRole("button", { name: "Review Nodi Natural Fibres" }).click();
    const dialog = page.getByRole("dialog", { name: "Nodi Natural Fibres" });
    await expect(dialog).toContainText("Narayanganj");
    await dialog.getByRole("button", { name: "Approve application" }).click();
    await expect(page.getByRole("row").filter({ hasText: "Nodi Natural Fibres" })).toContainText("Approved");
  });

  test("publishes and rejects listings", async ({ page }) => {
    await open(page, "/admin/products");
    await page.getByRole("button", { name: "Publish Crochet Cotton Yarn" }).click();
    await page.getByRole("button", { name: "Reject Corrugated Export Cartons" }).click();
    await page.getByRole("button", { name: /^Rejected/ }).click();
    await expect(page.getByRole("table", { name: "Listings" })).toContainText("Corrugated Export Cartons");
    await open(page, "/products?q=crochet");
    await expect(page.getByRole("list", { name: "Products", exact: true })).toContainText("Crochet Cotton Yarn");
  });

  test("changes an RFQ status that the buyer sees", async ({ page }) => {
    await open(page, "/admin/rfqs");
    await page.getByLabel("Status of RFQ-1192").selectOption("quoted");
    await page.getByRole("button", { name: "Open RFQ-1192" }).click();
    await expect(page.getByRole("dialog")).toContainText("Poushali Home");
    await page.keyboard.press("Escape");
    await open(page, "/buyer/rfqs?id=RFQ-1192");
    await expect(page.getByRole("article", { name: "Hotel bath towels, 550 gsm" })).toContainText("Quotes received");
  });

  test("adds a product group that filters can use", async ({ page }) => {
    await open(page, "/admin/categories");
    const card = page.getByRole("region", { name: "Industrial Products" });
    await card.getByRole("button", { name: "Add to Industrial Products" }).click();
    await expect(card.getByText("Enter at least 3 characters.")).toBeVisible();
    await card.getByLabel("New product group").fill("Safety wear");
    await card.getByRole("button", { name: "Add to Industrial Products" }).click();
    await expect(card).toContainText("Safety wear");
    await open(page, "/");
    await expect(page.getByRole("main").getByRole("link", { name: "Safety wear" })).toBeVisible();
  });

  test("shows analytics with table views", async ({ page }) => {
    await open(page, "/admin/analytics");
    const panel = page.getByRole("region", { name: "Inquiries per month" });
    await panel.getByRole("button", { name: "Show table" }).click();
    await expect(panel.getByRole("table")).toContainText("November 2026");
    await expect(page.getByRole("region", { name: "Suppliers by city" })).toContainText("Dhaka");
    await expectNoHorizontalOverflow(page);
  });
});
