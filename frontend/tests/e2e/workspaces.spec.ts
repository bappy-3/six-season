import type { Page } from "@playwright/test";
import { expect, expectNoHorizontalOverflow, open, test } from "./fixtures";

const buyerPages = ["/buyer", "/buyer/saved-products", "/buyer/inquiries", "/buyer/rfqs", "/buyer/responses", "/buyer/profile"];
const supplierPages = [
  "/supplier",
  "/supplier/products",
  "/supplier/inquiries",
  "/supplier/leads",
  "/supplier/company",
  "/supplier/verification",
];

/** Moves between workspace pages with the sidebar, which is a drawer on phones. */
async function go(page: Page, isMobile: boolean, label: string) {
  if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
  const scope = isMobile ? page.getByRole("dialog") : page.getByRole("complementary", { name: "Workspace sidebar" });
  await scope.getByRole("link", { name: new RegExp(`^${label}`) }).click();
}

for (const [name, paths] of [
  ["buyer", buyerPages],
  ["supplier", supplierPages],
] as const) {
  test(`${name} pages load and fit the viewport`, async ({ page }) => {
    for (const path of paths) {
      await open(page, path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expectNoHorizontalOverflow(page);
    }
  });
}

test("sidebar navigates within the buyer center", async ({ page, isMobile }) => {
  await open(page, "/buyer");
  await go(page, isMobile, "Saved products");
  await expect(page).toHaveURL(/\/buyer\/saved-products/);
  await expect(page.getByRole("list", { name: "Saved products" }).getByRole("article")).toHaveCount(3);
});

test.describe("dashboard top bar", () => {
  test("reports the account figures and follows changes", async ({ page }) => {
    await open(page, "/buyer");
    const summary = page.getByRole("list", { name: "Account summary" });
    await expect(summary.getByRole("link", { name: /^Open inquiries 3/ })).toBeVisible();
    await expect(summary.getByRole("link", { name: /^Saved products 3/ })).toBeVisible();
    await open(page, "/products/cotton-t-shirts");
    await page.getByRole("button", { name: "Save product" }).click();
    await open(page, "/buyer");
    await summary.getByRole("link", { name: /^Saved products 4/ }).click();
    await expect(page).toHaveURL(/\/buyer\/saved-products/);
    await expectNoHorizontalOverflow(page);
  });

  test("lists what needs attention and opens the record", async ({ page }) => {
    await open(page, "/supplier");
    const bell = page.getByRole("button", { name: /^Needs your attention: 2/ });
    await bell.click();
    await page.keyboard.press("Escape");
    await expect(bell).toHaveAttribute("aria-expanded", "false");
    await expect(bell).toBeFocused();
    await bell.click();
    await page.getByRole("link", { name: /New inquiry from Fjordgarden Supply/ }).click();
    await expect(page).toHaveURL(/\/supplier\/inquiries\?id=INQ-2044/);
    await expect(bell).toHaveAttribute("aria-expanded", "false");
  });
});

test.describe("buyer center", () => {
  test("compares and removes saved products", async ({ page }) => {
    await open(page, "/buyer/saved-products");
    await page.getByRole("button", { name: "Compare terms" }).click();
    const table = page.getByRole("table", { name: "Comparison of saved products" });
    await expect(table.getByRole("row")).toHaveCount(4);
    await table.getByRole("button", { name: "Remove Leather Wallets" }).click();
    await expect(table.getByRole("row")).toHaveCount(3);
  });

  test("replies to and closes an inquiry", async ({ page }) => {
    await open(page, "/buyer/inquiries?id=INQ-2041");
    const thread = page.getByRole("article", { name: "Printed jute shoppers for spring range" });
    await expect(thread.getByRole("list", { name: "Messages" }).getByRole("listitem")).toHaveCount(2);
    await thread.getByRole("button", { name: "Send reply" }).click();
    await expect(thread.getByText("Write a message before sending.")).toBeVisible();
    await thread.getByLabel("Your reply").fill("Please send the artwork template.");
    await thread.getByRole("button", { name: "Send reply" }).click();
    await expect(thread.getByRole("list", { name: "Messages" }).getByRole("listitem")).toHaveCount(3);
    await thread.getByRole("button", { name: "Close inquiry" }).click();
    await expect(thread.getByText("This inquiry is closed.")).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  test("shows quotes and closes a request", async ({ page }) => {
    await open(page, "/buyer/rfqs?id=RFQ-1186");
    const rfq = page.getByRole("article", { name: "Laminated jute wine bags" });
    await expect(rfq.getByRole("table")).toContainText("$1.04");
    await expect(rfq.getByRole("table")).toContainText("Lowest");
    await rfq.getByRole("button", { name: "Close request" }).click();
    await expect(rfq.getByRole("button", { name: "Reopen request" })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  test("saves the company profile", async ({ page }) => {
    await open(page, "/buyer/profile");
    await page.getByLabel("Company name").fill("Northharbour Trading BV");
    await page.getByRole("button", { name: "Save profile" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Profile saved" })).toBeVisible();
    await page.reload();
    await expect(page.getByLabel("Company name")).toHaveValue("Northharbour Trading BV");
  });
});

test.describe("supplier center", () => {
  test("adds a product and submits it for review", async ({ page }) => {
    await open(page, "/supplier/products");
    await page.getByRole("button", { name: "Add product" }).click();
    const dialog = page.getByRole("dialog", { name: "Add product" });
    await dialog.getByRole("button", { name: "Submit for review" }).click();
    await expect(dialog.getByText("Enter a product name of at least 3 characters.")).toBeVisible();

    await dialog.getByLabel("Product name").fill("Jute Laptop Sleeve");
    await dialog.getByLabel("Product group").selectOption("Jute bags");
    await dialog.getByLabel("Summary").fill("Padded jute sleeve with a cotton lining for 14 inch laptops.");
    await dialog.getByLabel("Lowest price").fill("3.10");
    await dialog.getByLabel("Highest price").fill("2.00");
    await dialog.getByLabel("Minimum order").fill("500");
    await dialog.getByLabel("Lead time from").fill("25");
    await dialog.getByLabel("Lead time to").fill("35");
    await dialog.getByLabel("Materials").fill("Jute\nCotton lining");
    await dialog.getByRole("button", { name: "Photo 1", exact: true }).click();
    await dialog.getByRole("button", { name: "Submit for review" }).click();
    await expect(dialog.getByText("The upper figure cannot be below the lower one.")).toBeVisible();
    await dialog.getByLabel("Highest price").fill("4.40");
    await dialog.getByRole("button", { name: "Submit for review" }).click();
    await expect(dialog).toBeHidden();

    const table = page.getByRole("table", { name: "Your product listings" });
    await expect(table.getByRole("row").filter({ hasText: "Jute Laptop Sleeve" })).toContainText("Awaiting review");
    // The new listing has its own preview page.
    await table.getByRole("link", { name: "Jute Laptop Sleeve" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Jute Laptop Sleeve" })).toBeVisible();
    await expect(page.getByText("Preview only.")).toBeVisible();
  });

  test("edits, unpublishes and deletes listings", async ({ page }) => {
    await open(page, "/supplier/products");
    await page.getByRole("button", { name: "Edit Jute Shopping Bags" }).click();
    const dialog = page.getByRole("dialog", { name: "Edit listing" });
    await dialog.getByLabel("Product name").fill("Jute Shopping Bags, Laminated");
    await dialog.getByRole("button", { name: "Save changes" }).click();
    const table = page.getByRole("table", { name: "Your product listings" });
    await expect(table).toContainText("Jute Shopping Bags, Laminated");

    await page.getByRole("button", { name: "Unpublish Natural Jute Twine" }).click();
    await expect(table.getByRole("row").filter({ hasText: "Natural Jute Twine" })).toContainText("Draft");

    await page.getByRole("button", { name: "Delete Cotton Canvas Tote Bags" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Delete listing" }).click();
    await expect(table).not.toContainText("Cotton Canvas Tote Bags");

    await open(page, "/products?q=jute");
    const results = page.getByRole("list", { name: "Products", exact: true });
    await expect(results).toContainText("Jute Shopping Bags, Laminated");
    await expect(results).not.toContainText("Natural Jute Twine");
  });

  test("updates an inquiry status", async ({ page }) => {
    await open(page, "/supplier/inquiries?id=INQ-2044");
    const thread = page.getByRole("article", { name: "Garden twine in retail balls" });
    await thread.getByLabel("Status").selectOption("quoted");
    await expect(thread.getByLabel("Status")).toHaveValue("quoted");
    await page.reload();
    await expect(thread.getByLabel("Status")).toHaveValue("quoted");
  });

  test("sends a quote that the buyer can see", async ({ page }) => {
    await open(page, "/rfq?name=Jute+gift+bags&quantity=2000&unit=piece");
    await page.getByRole("button", { name: "Fill sample details" }).click();
    for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByRole("button", { name: "Send request" }).click();
    await expect(page.getByRole("heading", { name: "Request recorded" })).toBeVisible();

    await open(page, "/supplier/leads");
    await page.getByRole("button", { name: "Send quotation for Jute gift bags" }).click();
    const dialog = page.getByRole("dialog", { name: "Send quotation" });
    await dialog.getByLabel("Unit price").fill("1.35");
    await dialog.getByLabel("Lead time").fill("40");
    await dialog.getByLabel("What the price includes").fill("Printed, laminated, FOB Chattogram.");
    await dialog.getByRole("button", { name: "Record quote" }).click();
    await expect(page.getByRole("article", { name: "Jute gift bags" })).toContainText("Your quote: $1.35");

    await open(page, "/buyer/rfqs?id=RFQ-1198");
    await expect(page.getByRole("article", { name: "Jute gift bags" }).getByRole("table")).toContainText("Borsha Jute Works");
  });

  test("updates the public company profile", async ({ page }) => {
    await open(page, "/supplier/company");
    await page.getByLabel("Headline").fill("Natural fibre packaging for retail programmes.");
    await page.getByRole("button", { name: "Save profile" }).click();
    await open(page, "/suppliers/borsha-jute-works");
    await expect(page.getByRole("main")).toContainText("Natural fibre packaging for retail programmes.");
  });

  test("requests a verification re-review", async ({ page }) => {
    await open(page, "/supplier/verification");
    await page.getByRole("button", { name: "Request re-review" }).click();
    await expect(page.getByRole("region", { name: "Current status" })).toContainText("Under review");
    await expect(page.getByRole("region", { name: "Checklist" })).toContainText("Awaiting review");
  });
});
