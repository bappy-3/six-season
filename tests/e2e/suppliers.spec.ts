import type { Page } from "@playwright/test";
import { expect, expectNoHorizontalOverflow, open, test } from "./fixtures";

const results = (page: Page) => page.getByRole("list", { name: "Suppliers", exact: true }).getByRole("article");

async function filters(page: Page, isMobile: boolean) {
  if (!isMobile) return page.getByRole("complementary", { name: "Filters" });
  await page.getByRole("button", { name: /^Filters/ }).click();
  return page.getByRole("dialog", { name: "Filters" });
}

test.describe("supplier directory", () => {
  test("lists all suppliers across pages", async ({ page }) => {
    await open(page, "/suppliers");
    await expect(page.getByRole("status").filter({ hasText: "Showing" })).toHaveText("Showing 1–8 of 12 suppliers");
    await page.getByRole("button", { name: "Next page" }).click();
    await expect(results(page)).toHaveCount(4);
    await expectNoHorizontalOverflow(page);
  });

  test("filters by capability and location", async ({ page, isMobile }) => {
    await open(page, "/suppliers");
    const panel = await filters(page, isMobile);
    await panel.getByRole("checkbox", { name: /^Trading and sourcing/ }).check();
    await panel.getByRole("checkbox", { name: /^Dhaka/ }).check();
    if (isMobile) await panel.getByRole("button", { name: /^Show \d/ }).click();
    await expect(results(page)).toHaveCount(1);
    await expect(results(page).first()).toContainText("Poushali Home");
    await expect(page).toHaveURL(/capability=trading/);
    await expect(page).toHaveURL(/location=Dhaka/);
  });

  test("filters by category and searches", async ({ page }) => {
    await open(page, "/suppliers?category=leather-products");
    await expect(results(page)).toHaveCount(2);
    await page.getByRole("searchbox", { name: "Search suppliers" }).fill("footwear");
    await expect(results(page)).toHaveCount(1);
    await expect(results(page).first()).toContainText("Kushiara Footwear");
    await page.getByRole("searchbox", { name: "Search suppliers" }).fill("nothing here");
    await expect(page.getByRole("heading", { name: "No suppliers match these filters" })).toBeVisible();
    await page.getByRole("main").getByRole("button", { name: "Clear all filters" }).click();
    await expect(results(page)).toHaveCount(8);
  });

  test("sorts by age", async ({ page }) => {
    await open(page, "/suppliers");
    await page.getByLabel("Sort suppliers").selectOption("oldest");
    await expect(results(page).first()).toContainText("Shetu Industrial Fibres");
  });
});

test.describe("supplier profile", () => {
  test("shows company, catalogue, production, export and verification details", async ({ page }) => {
    await open(page, "/suppliers");
    await page.getByRole("link", { name: "Borsha Jute Works", exact: true }).click();
    await expect(page).toHaveURL(/\/suppliers\/borsha-jute-works/);
    await expect(page.getByRole("heading", { level: 1, name: "Borsha Jute Works" })).toBeVisible();
    await expect(page.getByRole("list", { name: "Catalogue" }).getByRole("article")).toHaveCount(5);
    await expect(page.getByRole("region", { name: "Production" })).toContainText("180,000 bags");
    await expect(page.getByRole("region", { name: "Export" })).toContainText("85%");
    await expect(page.getByRole("region", { name: "Verification" })).toContainText("No check has been performed");
    await expectNoHorizontalOverflow(page);
  });

  test("sends a demonstration inquiry about a chosen product", async ({ page }) => {
    await open(page, "/suppliers/boshonto-ceramics#inquiry");
    const section = page.getByRole("region", { name: "Send inquiry" });
    await section.getByLabel("Product").selectOption({ label: "Stoneware Mugs" });
    await section.getByLabel("Quantity (pieces)").fill("4000");
    await section.getByLabel("Message to the supplier").fill("Two-colour decal mugs, 350 ml, please quote CIF.");
    await section.getByRole("button", { name: "Send inquiry" }).click();
    await expect(section.getByText("Inquiry recorded")).toBeVisible();
  });

  test("returns a 404 for an unknown supplier", async ({ request }) => {
    const response = await request.get("/suppliers/unknown-company");
    expect(response.status()).toBe(404);
  });
});
