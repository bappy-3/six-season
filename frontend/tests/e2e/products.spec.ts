import type { Page } from "@playwright/test";
import { expect, expectNoHorizontalOverflow, open, test } from "./fixtures";

const results = (page: Page) => page.getByRole("list", { name: "Products", exact: true }).getByRole("article");

/** Filter controls live in a sidebar on wide screens and in a drawer on phones. */
async function filters(page: Page, isMobile: boolean) {
  if (!isMobile) return page.getByRole("complementary", { name: "Filters" });
  await page.getByRole("button", { name: /^Filters/ }).click();
  return page.getByRole("dialog", { name: "Filters" });
}

test.describe("product marketplace", () => {
  test("paginates published listings only", async ({ page }) => {
    await open(page, "/products");
    await expect(page.getByRole("status").filter({ hasText: "Showing" })).toHaveText("Showing 1–12 of 30 products");
    await expect(results(page)).toHaveCount(12);
    await page.getByRole("button", { name: "Page 3" }).click();
    await expect(page).toHaveURL(/page=3/);
    await expect(results(page)).toHaveCount(6);
    await page.goBack();
    await expect(results(page)).toHaveCount(12);
    await expectNoHorizontalOverflow(page);
  });

  test("combines category, location and minimum-order filters", async ({ page, isMobile }) => {
    await open(page, "/products");
    const panel = await filters(page, isMobile);
    await panel.getByRole("radio", { name: /^Leather Products/ }).check();
    await expect(page).toHaveURL(/category=leather-products/);
    await panel.getByRole("checkbox", { name: /^Dhaka/ }).check();
    await panel.getByRole("radio", { name: /^Up to 500 units/ }).check();
    if (isMobile) await panel.getByRole("button", { name: /^Show \d/ }).click();

    await expect(results(page)).toHaveCount(2);
    await expect(results(page).filter({ hasText: "Leather Wallets" })).toHaveCount(1);
    await expect(results(page).filter({ hasText: "Messenger Satchels" })).toHaveCount(1);

    await page.getByRole("button", { name: /^Dhaka/ }).filter({ hasText: "Remove filter" }).click();
    await expect(results(page)).toHaveCount(3);
    await expect(page).not.toHaveURL(/location=/);
    await expectNoHorizontalOverflow(page);
  });

  test("filters by supplier status", async ({ page, isMobile }) => {
    await open(page, "/products");
    const panel = await filters(page, isMobile);
    await panel.getByRole("checkbox", { name: /^Not verified/ }).check();
    if (isMobile) await panel.getByRole("button", { name: /^Show \d/ }).click();
    await expect(results(page)).toHaveCount(3);
    await expect(results(page).first()).toContainText("Grishmo Agro Exports");
  });

  test("searches, sorts and switches to list view", async ({ page }) => {
    await open(page, "/products");
    await page.getByRole("searchbox", { name: "Search within results" }).fill("leather");
    await page.getByLabel("Sort products").selectOption("price-asc");
    await expect(results(page).first()).toContainText("Full-Grain Leather Belts");
    await page.getByLabel("Sort products").selectOption("price-desc");
    await expect(results(page).first()).toContainText("Messenger Satchels");
    await page.getByRole("button", { name: "List view" }).click();
    await expect(page).toHaveURL(/view=list/);
    await expect(results(page).first().getByRole("link", { name: "View details" })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  test("restores filters from the address and offers a way out of no results", async ({ page }) => {
    await open(page, "/products?q=zzzz&category=food-agriculture");
    await expect(page.getByRole("heading", { name: "No products match these filters" })).toBeVisible();
    await page.getByRole("main").getByRole("button", { name: "Clear all filters" }).click();
    await expect(results(page)).toHaveCount(12);
  });
});

test.describe("product detail", () => {
  test("shows the gallery, specifications, supplier and similar products", async ({ page }) => {
    await open(page, "/products");
    await page.getByRole("link", { name: "Cotton T-Shirts", exact: true }).first().click();
    await expect(page).toHaveURL(/\/products\/cotton-t-shirts/);
    await expect(page.getByRole("heading", { level: 1, name: "Cotton T-Shirts" })).toBeVisible();

    const gallery = page.getByRole("region", { name: "Product photos" });
    await expect(gallery).toContainText("Photo 1 of 4");
    await gallery.getByRole("button", { name: "Next photo" }).click();
    await expect(gallery).toContainText("Photo 2 of 4");
    await gallery.getByRole("button", { name: "Show photo 4" }).click();
    await expect(gallery).toContainText("Photo 4 of 4");
    await gallery.getByRole("button", { name: "Enlarge" }).click();
    await expect(page.getByRole("dialog", { name: "Cotton T-Shirts" })).toBeVisible();
    await page.keyboard.press("Escape");

    await expect(page.getByRole("table", { name: "Product specifications" })).toContainText("140–220 gsm");
    await expect(page.getByRole("region", { name: "Supplier" })).toContainText("Shorot Knitwear");
    await expect(page.getByRole("region", { name: "Similar products" }).getByRole("article")).toHaveCount(4);
    await expectNoHorizontalOverflow(page);
  });

  test("records a demonstration inquiry after validation", async ({ page }) => {
    await open(page, "/products/leather-wallets");
    const section = page.getByRole("region", { name: "Send inquiry" });
    await section.getByLabel("Quantity (pieces)").fill("100");
    await expect(section).toContainText("Below the minimum order of 500");
    await section.getByRole("button", { name: "Send inquiry" }).click();
    await expect(section.getByText("Describe what you need in at least 20 characters.")).toBeVisible();
    await expect(section.getByLabel("Message to the supplier")).toBeFocused();
    await section.getByLabel("Message to the supplier").fill("Please quote tan bifold wallets with debossed logo.");
    await section.getByRole("button", { name: "Send inquiry" }).click();
    await expect(section.getByText("Inquiry recorded")).toBeVisible();
    await expect(section).toContainText("INQ-2045");
    await expect(section).toContainText("nothing was sent");
  });

  test("marks unpublished listings as preview only", async ({ page }) => {
    await open(page, "/products/oat-biscuits");
    await expect(page.getByText("Preview only.")).toBeVisible();
  });

  test("explains when a listing does not exist", async ({ page }) => {
    await open(page, "/products/no-such-listing");
    await expect(page.getByRole("heading", { name: "This listing is not available" })).toBeVisible();
  });
});

test.describe("listing state", () => {
  test("keeps every keystroke while the address updates", async ({ page }) => {
    await open(page, "/products");
    const search = page.getByRole("searchbox", { name: "Search within results" });
    await search.pressSequentially("leather wallet", { delay: 15 });
    await expect(search).toHaveValue("leather wallet");
    await expect(page).toHaveURL(/q=leather\+wallet/);
    await expect(results(page)).toHaveCount(1);
  });

  test("follows links and the back button on the same page", async ({ page, isMobile }) => {
    test.skip(isMobile, "uses the desktop category menu");
    await open(page, "/products?category=leather-products");
    await expect(results(page)).toHaveCount(5);
    await page.getByRole("button", { name: "All categories" }).click();
    await page.getByRole("link", { name: "Jute fabric & twine" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Jute fabric & twine" })).toBeVisible();
    await expect(results(page)).toHaveCount(2);
    await page.goBack();
    await expect(results(page)).toHaveCount(5);
  });
});
