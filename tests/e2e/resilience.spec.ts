import { expect, expectNoHorizontalOverflow, open, test } from "./fixtures";

const longWord = "Extraordinarilylongunbrokenproductnamethatnobodyshouldtype";

test("very long visitor input does not widen any page", async ({ page }) => {
  await open(page, "/supplier/products?new=1");
  const dialog = page.getByRole("dialog", { name: "Add product" });
  await dialog.getByLabel("Product name").fill(longWord);
  await dialog.getByLabel("Product group").selectOption("Jute bags");
  await dialog.getByLabel("Summary").fill(`${longWord}${longWord}`);
  await dialog.getByLabel("Lowest price").fill("1");
  await dialog.getByLabel("Highest price").fill("2");
  await dialog.getByLabel("Minimum order").fill("100000000");
  await dialog.getByLabel("Lead time from").fill("1");
  await dialog.getByLabel("Lead time to").fill("2");
  await dialog.getByLabel("Materials").fill(longWord);
  await dialog.getByRole("button", { name: "Photo 1", exact: true }).click();
  await dialog.getByRole("button", { name: "Submit for review" }).click();
  await expect(dialog).toBeHidden();

  for (const path of ["/supplier/products", "/admin/products", "/admin"]) {
    await open(page, path);
    await expect(page.getByRole("main")).toContainText(longWord);
    await expectNoHorizontalOverflow(page);
  }
  await open(page, "/admin/products");
  await page.getByRole("button", { name: `Publish ${longWord}` }).click();
  for (const path of ["/products?sort=newest", "/products?sort=newest&view=list", "/"]) {
    await open(page, path);
    await expectNoHorizontalOverflow(page);
  }
});

test("a new listing appears after an earlier new listing was deleted", async ({ page }) => {
  await open(page, "/supplier/products");
  const table = page.getByRole("table", { name: "Your product listings" });

  async function add(name: string) {
    await page.getByRole("button", { name: "Add product" }).click();
    const dialog = page.getByRole("dialog", { name: "Add product" });
    await dialog.getByLabel("Product name").fill(name);
    await dialog.getByLabel("Product group").selectOption("Jute bags");
    await dialog.getByLabel("Summary").fill("A short sample summary for this listing.");
    await dialog.getByLabel("Lowest price").fill("1");
    await dialog.getByLabel("Highest price").fill("2");
    await dialog.getByLabel("Minimum order").fill("100");
    await dialog.getByLabel("Lead time from").fill("10");
    await dialog.getByLabel("Lead time to").fill("20");
    await dialog.getByLabel("Materials").fill("Jute");
    await dialog.getByRole("button", { name: "Photo 1", exact: true }).click();
    await dialog.getByRole("button", { name: "Save draft" }).click();
    await expect(dialog).toBeHidden();
  }

  await add("First temporary listing");
  await page.getByRole("button", { name: "Delete First temporary listing" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete listing" }).click();
  await expect(table).not.toContainText("First temporary listing");
  await add("Second listing");
  await expect(table).toContainText("Second listing");
});

test("damaged stored data falls back to the sample data", async ({ page }) => {
  await open(page, "/");
  await page.evaluate(() => window.localStorage.setItem("ms6-demo-state", "{not json"));
  await open(page, "/buyer");
  await expect(page.getByRole("heading", { level: 1, name: "Welcome, Elin" })).toBeVisible();
  await page.evaluate(() => window.localStorage.setItem("ms6-demo-state", '{"version":99}'));
  await open(page, "/products");
  await expect(page.getByRole("status").filter({ hasText: "of 30 products" })).toBeVisible();
});

test("the site still works when browser storage is blocked", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("blocked", "SecurityError");
      },
    });
  });
  await open(page, "/products");
  const save = page.getByRole("button", { name: "Save Cotton T-Shirts" });
  await save.click();
  await expect(save).toHaveAttribute("aria-pressed", "true");
});

test("reset restores listings and forms", async ({ page }) => {
  await open(page, "/buyer/profile");
  await page.getByLabel("Company name").fill("Changed Company");
  await page.getByRole("button", { name: "Save profile" }).click();
  await page.getByRole("button", { name: "Reset demo data" }).first().click();
  await page.getByRole("dialog").getByRole("button", { name: "Reset demo data" }).click();
  await expect(page.getByLabel("Company name")).toHaveValue("Northharbour Imports");
});

test("closing a dialog returns focus to the control that opened it", async ({ page }) => {
  await open(page, "/supplier/leads");
  const trigger = page.getByRole("button", { name: /Send quotation for/ }).first();
  await trigger.click();
  await expect(page.getByRole("dialog", { name: "Send quotation" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("changes appear in a second tab", async ({ context, page }) => {
  await open(page, "/buyer/saved-products");
  const other = await context.newPage();
  await open(other, "/products/cotton-t-shirts");
  await other.getByRole("button", { name: "Save product" }).click();
  await expect(page.getByRole("list", { name: "Saved products" })).toContainText("Cotton T-Shirts");
});

test("the main journey works with the keyboard alone", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard journey");
  await open(page, "/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  const search = page.getByRole("combobox", { name: "Search the marketplace" });
  await search.focus();
  await page.keyboard.type("wallet");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/products\/leather-wallets/);
  await expect(page.getByRole("heading", { level: 1, name: "Leather Wallets" })).toBeVisible();
});
