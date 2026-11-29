import type { Page } from "@playwright/test";
import { expect, expectNoHorizontalOverflow, open, test } from "./fixtures";

function inDays(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

const next = (page: Page) => page.getByRole("button", { name: "Continue", exact: true }).click();
const heading = (page: Page, name: string) => page.getByRole("heading", { level: 2, name });

test.describe("request for quotation", () => {
  test("validates each step and records the request", async ({ page }) => {
    await open(page, "/rfq");
    await next(page);
    await expect(page.getByText("Enter a product name of at least 3 characters.")).toBeVisible();
    await expect(page.getByLabel("Product name")).toBeFocused();

    await page.getByLabel("Product name").fill("Jute wine bags");
    await page.getByLabel("Category").selectOption("jute-handicrafts");
    await page.getByLabel("Specifications").fill("Single bottle bag, natural jute, rope handle.");
    await next(page);

    await expect(heading(page, "Quantity and delivery")).toBeFocused();
    await page.getByLabel("Required quantity").fill("0");
    await page.getByLabel("Required delivery date").fill(inDays(2));
    await next(page);
    await expect(page.getByText("Enter a whole number of 1 or more.")).toBeVisible();
    await expect(page.getByText("Choose a date at least 7 days from today.")).toBeVisible();
    await page.getByLabel("Required quantity").fill("5,000");
    await page.getByLabel("Target price per unit").fill("1.20");
    await page.getByLabel("Required delivery date").fill(inDays(60));
    await next(page);

    await expect(heading(page, "Contact")).toBeVisible();
    await next(page);

    const quantity = page.getByRole("region", { name: "Quantity and delivery" });
    await expect(quantity).toContainText("5,000 (piece)");
    await expectNoHorizontalOverflow(page);
    await page.getByRole("button", { name: "Send request" }).click();

    await expect(page.getByRole("heading", { name: "Request recorded" })).toBeVisible();
    await expect(page.getByRole("main")).toContainText("RFQ-1198");
    await expect(page.getByRole("main")).toContainText("no supplier has received");
  });

  test("keeps answers when going back and editing", async ({ page }) => {
    await open(page, "/rfq?name=Cotton+aprons&quantity=3000&unit=piece");
    await expect(page.getByLabel("Product name")).toHaveValue("Cotton aprons");
    await page.getByRole("button", { name: "Fill sample details" }).click();
    await next(page);
    await expect(page.getByLabel("Required quantity")).toHaveValue("3000");
    await page.getByRole("button", { name: "Back" }).click();
    await expect(page.getByLabel("Product name")).toHaveValue("Cotton aprons");
  });

  test("prefills from a product listing", async ({ page }) => {
    await open(page, "/products/leather-wallets");
    await page.getByRole("main").getByRole("link", { name: "Request quotation" }).first().click();
    await expect(page).toHaveURL(/\/rfq\?product=leather-wallets/);
    await expect(page.getByLabel("Product name")).toHaveValue("Leather Wallets");
    await expect(page.getByLabel("Category")).toHaveValue("leather-products");
  });
});

test.describe("supplier registration", () => {
  test("blocks incomplete steps", async ({ page }) => {
    await open(page, "/supplier/register");
    await next(page);
    await expect(page.getByText("Enter the registered company name.")).toBeVisible();
    await expect(heading(page, "Business information")).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  test("completes all six steps", async ({ page }) => {
    await open(page, "/supplier/register");
    await page.getByRole("button", { name: "Fill all with sample data" }).click();
    for (const title of [
      "Company details",
      "Product categories",
      "Export capabilities",
      "Verification information",
      "Review and submit",
    ]) {
      await next(page);
      await expect(heading(page, title)).toBeVisible();
      await expectNoHorizontalOverflow(page);
    }
    await page.getByRole("button", { name: "Submit application" }).click();
    await expect(page.getByText("Confirm the declaration to submit.")).toBeVisible();
    await page.getByRole("checkbox", { name: /I confirm these are sample details/ }).check();
    await page.getByRole("button", { name: "Submit application" }).click();
    await expect(page.getByRole("heading", { name: "Application recorded" })).toBeVisible();
    await expect(page.getByRole("main")).toContainText("APP-322");
  });

  test("requires a choice in each checkbox group", async ({ page }) => {
    await open(page, "/supplier/register");
    await page.getByRole("button", { name: "Fill all with sample data" }).click();
    await next(page);
    await next(page);
    await page.getByRole("checkbox", { name: "Jute & Handicrafts" }).uncheck();
    await page.getByRole("checkbox", { name: "Apparel & Textiles" }).uncheck();
    await next(page);
    await expect(page.getByText("Choose at least one category.")).toBeVisible();
  });
});
