import { expect, expectNoHorizontalOverflow, open, test } from "./fixtures";

test.describe("homepage", () => {
  test("shows the main sections without overflow", async ({ page }) => {
    await open(page, "/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Source from Bangladesh");
    for (const name of [
      "Products from sample suppliers",
      "Tell suppliers what you need",
      "Meet the suppliers",
      "Browse by industry",
      "From Bangladesh to the world",
      "How supplier verification would work",
    ]) {
      await expect(page.getByRole("heading", { name })).toBeAttached();
    }
    await expectNoHorizontalOverflow(page);
  });

  test("links categories, products, suppliers and workspaces", async ({ page }) => {
    await open(page, "/");
    const categories = page.getByRole("list", { name: "Browse export categories" });
    await expect(categories.getByRole("link")).toHaveCount(6);
    await expect(categories.getByRole("link", { name: /Leather Products/ })).toHaveAttribute(
      "href",
      "/products?category=leather-products",
    );
    const main = page.getByRole("main");
    await expect(main.getByRole("link", { name: "Cotton T-Shirts", exact: true }).first()).toHaveAttribute(
      "href",
      "/products/cotton-t-shirts",
    );
    await expect(main.getByRole("link", { name: "Borsha Jute Works" }).first()).toHaveAttribute(
      "href",
      "/suppliers/borsha-jute-works",
    );
    await expect(main.getByRole("link", { name: "Register your company" })).toHaveAttribute(
      "href",
      "/supplier/register",
    );
    await expect(main.getByRole("link", { name: "Open buyer center" })).toHaveAttribute("href", "/buyer");
  });

  test("featured tabs filter products and support arrow keys", async ({ page }) => {
    await open(page, "/");
    const panel = page.getByRole("tabpanel");
    await page.getByRole("tab", { name: "Leather Products" }).click();
    await expect(panel.getByRole("article")).toHaveCount(5);
    await expect(panel.getByRole("link", { name: "Leather Wallets", exact: true })).toBeVisible();
    await page.getByRole("tab", { name: "Leather Products" }).press("ArrowRight");
    await expect(page.getByRole("tab", { name: "Home & Lifestyle" })).toBeFocused();
    await expect(panel.getByRole("link", { name: "Ceramic Tableware", exact: true })).toBeVisible();
  });

  test("quick request form validates and carries values forward", async ({ page }) => {
    await open(page, "/");
    await page.getByRole("button", { name: "Continue request" }).click();
    await expect(page.getByText("Enter a product name of at least 3 characters.")).toBeVisible();
    await page.getByLabel("Product you are looking for").fill("Jute wine bags");
    await page.getByLabel("Quantity").fill("2500");
    await page.getByRole("button", { name: "Continue request" }).click();
    await expect(page).toHaveURL(/\/rfq\?name=Jute\+wine\+bags&unit=piece&quantity=2500/);
  });

  test("header search goes to the chosen directory", async ({ page, isMobile }) => {
    test.skip(isMobile, "the scope selector is desktop and tablet only");
    await open(page, "/");
    await page.getByLabel("Search in").selectOption("suppliers");
    const search = page.getByRole("combobox", { name: "Search the marketplace" });
    await search.fill("ceramic");
    await search.press("Enter");
    await expect(page).toHaveURL(/\/suppliers\?q=ceramic/);
  });
});

test("about page explains the demonstration", async ({ page }) => {
  await open(page, "/about");
  await expect(page.getByRole("heading", { name: "What this demonstration does" })).toBeVisible();
  await expectNoHorizontalOverflow(page);
});
