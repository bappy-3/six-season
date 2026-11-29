import { expect, open, test } from "./fixtures";

/**
 * Follows docs/PRESENTATION_GUIDE.md step by step in one browser session, moving
 * through the interface the way a presenter would.
 */
test("the client walk-through works from start to finish", async ({ page, isMobile }) => {
  test.skip(isMobile, "the guide is presented on a desktop screen");
  test.setTimeout(120_000);
  const main = page.getByRole("main");
  const sidebar = page.getByRole("complementary", { name: "Workspace sidebar" });

  // 1. Homepage
  await open(page, "/");
  await page.getByRole("button", { name: "All categories" }).click();
  await expect(page.getByRole("link", { name: "Jute fabric & twine" }).first()).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("tab", { name: "Apparel & Textiles" }).click();

  // 2. Search
  const search = page.getByRole("combobox", { name: "Search the marketplace" });
  await search.fill("jute");
  await expect(page.getByRole("listbox", { name: "Suggestions" }).getByRole("option").first()).toBeVisible();
  await search.press("Escape");

  // 3. Product filters
  await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Products" }).click();
  const filters = page.getByRole("complementary", { name: "Filters" });
  await filters.getByRole("radio", { name: /^Leather Products/ }).check();
  await filters.getByRole("checkbox", { name: /^Dhaka/ }).check();
  await filters.getByRole("radio", { name: /^Up to 500 units/ }).check();
  await page.getByRole("button", { name: "List view" }).click();

  // 4. Product page
  await main.getByRole("link", { name: "Leather Wallets", exact: true }).click();
  await page.getByRole("button", { name: "Next photo" }).click();
  await expect(page.getByRole("table", { name: "Indicative price by order quantity" })).toBeVisible();
  await page.getByRole("button", { name: /^(Save product|Saved)$/ }).click();

  // 5. Supplier profile
  await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Suppliers" }).click();
  await main.getByRole("link", { name: "Borsha Jute Works", exact: true }).click();
  await expect(page.getByRole("region", { name: "Verification" })).toContainText("No check has been performed");

  // 6. RFQ
  await page.getByRole("banner").getByRole("link", { name: "Post an RFQ" }).click();
  await page.getByLabel("Product name").fill("Printed jute gift bags");
  await page.getByLabel("Category").selectOption("jute-handicrafts");
  await page.getByRole("button", { name: "Fill sample details" }).click();
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByRole("heading", { name: "Request recorded" })).toBeVisible();

  // 7. Supplier quotes the lead
  await page.getByRole("navigation", { name: "Workspaces" }).getByRole("link", { name: "Supplier center" }).click();
  await sidebar.getByRole("link", { name: /^Leads/ }).click();
  await page.getByRole("button", { name: "Send quotation for Printed jute gift bags" }).click();
  const quote = page.getByRole("dialog", { name: "Send quotation" });
  await quote.getByLabel("Unit price").fill("1.48");
  await quote.getByLabel("Lead time").fill("38");
  await quote.getByLabel("What the price includes").fill("Laminated, printed, FOB Chattogram.");
  await quote.getByRole("button", { name: "Record quote" }).click();

  // 8. Buyer sees it
  await sidebar.getByRole("link", { name: "Buyer", exact: true }).click();
  await sidebar.getByRole("link", { name: /^RFQs/ }).click();
  await expect(page.getByRole("article", { name: "Printed jute gift bags" }).getByRole("table")).toContainText("$1.48");

  // 9. Supplier adds a product
  await sidebar.getByRole("link", { name: "Supplier", exact: true }).click();
  await sidebar.getByRole("link", { name: "Products" }).click();
  await page.getByRole("button", { name: "Add product" }).click();
  const editor = page.getByRole("dialog", { name: "Add product" });
  await editor.getByLabel("Product name").fill("Jute Gift Pouch");
  await editor.getByLabel("Product group").selectOption("Jute bags");
  await editor.getByLabel("Summary").fill("Small drawstring pouch in natural jute for gift packing.");
  await editor.getByLabel("Lowest price").fill("0.40");
  await editor.getByLabel("Highest price").fill("0.90");
  await editor.getByLabel("Minimum order").fill("2000");
  await editor.getByLabel("Lead time from").fill("20");
  await editor.getByLabel("Lead time to").fill("30");
  await editor.getByLabel("Materials").fill("Natural jute");
  await editor.getByRole("button", { name: "Photo 1", exact: true }).click();
  await editor.getByRole("button", { name: "Submit for review" }).click();

  // 10. Admin publishes it and it reaches the marketplace
  await sidebar.getByRole("link", { name: "Admin", exact: true }).click();
  await sidebar.getByRole("link", { name: /^Products/ }).click();
  await page.getByRole("button", { name: "Publish Jute Gift Pouch" }).click();
  await sidebar.getByRole("link", { name: "Back to marketplace" }).click();
  await search.fill("gift pouch");
  await search.press("Enter");
  await expect(page.getByRole("list", { name: "Products", exact: true })).toContainText("Jute Gift Pouch");

  // 11. Onboarding feeds moderation
  await page.getByRole("link", { name: "Register as a supplier" }).first().click();
  await page.getByRole("button", { name: "Fill all with sample data" }).click();
  for (let i = 0; i < 5; i++) await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("checkbox", { name: /I confirm/ }).check();
  await page.getByRole("button", { name: "Submit application" }).click();
  await page.getByRole("link", { name: "Review it in the admin demo" }).click();
  await expect(page.getByRole("table", { name: "Supplier applications" })).toContainText("Nodi Handloom Works (Sample)");

  // 12. Analytics
  await sidebar.getByRole("link", { name: "Analytics" }).click();
  await expect(page.getByRole("region", { name: "Inquiries per month" })).toBeVisible();

  // Reset for the next session
  await page.getByRole("button", { name: "Reset demo data" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Reset demo data" }).click();
  await sidebar.getByRole("link", { name: "Suppliers" }).click();
  await expect(page.getByRole("table", { name: "Supplier applications" })).not.toContainText("Nodi Handloom");
});
