import { expect, expectNoHorizontalOverflow, open, test } from "./fixtures";

test.describe("shared layout", () => {
  test("fits the viewport and labels the data as sample content", async ({ page }) => {
    await open(page, "/design-system");
    await expect(page.getByText("Demonstration site.")).toBeVisible();
    await expect(page.getByRole("contentinfo")).toContainText("fictional");
    await expectNoHorizontalOverflow(page);
  });

  test("saving a product updates the header count and survives a reload", async ({ page }) => {
    await open(page, "/design-system");
    const savedLink = page.getByRole("banner").getByRole("link", { name: /Saved/ });
    await expect(savedLink).toContainText("3");

    const save = page.getByRole("button", { name: "Save Handmade Baskets" }).first();
    await save.click();
    await expect(save).toHaveAttribute("aria-pressed", "true");
    await expect(savedLink).toContainText("4");
    await expect(page.getByRole("status")).toContainText("Saved");

    await page.reload();
    await expect(savedLink).toContainText("4");

    await page.getByRole("button", { name: "Reset demo data" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Reset demo data" }).click();
    await expect(savedLink).toContainText("3");
  });

  test("search suggests products and suppliers", async ({ page }) => {
    await open(page, "/design-system");
    const search = page.getByRole("combobox", { name: "Search the marketplace" });
    await search.fill("jute");
    const list = page.getByRole("listbox", { name: "Suggestions" });
    await expect(list.getByRole("option", { name: /Jute Shopping Bags/ })).toBeVisible();
    await expect(list.getByRole("option", { name: /Borsha Jute Works/ })).toBeVisible();
    await search.press("ArrowDown");
    await expect(list.getByRole("option").first()).toHaveAttribute("aria-selected", "true");
    await search.press("Escape");
    await expect(list).toBeHidden();
  });

  test("dialog opens and closes with Escape", async ({ page }) => {
    await open(page, "/design-system");
    await page.getByRole("button", { name: "Open dialog" }).click();
    await expect(page.getByRole("dialog", { name: "Dialog" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  test("navigation menus open", async ({ page, isMobile }) => {
    await open(page, "/design-system");
    if (isMobile) {
      await page.getByRole("button", { name: "Open menu" }).click();
      const drawer = page.getByRole("dialog", { name: "Menu" });
      await expect(drawer.getByRole("link", { name: "Suppliers", exact: true })).toBeVisible();
      await drawer.getByRole("button", { name: "Close" }).click();
      await expect(drawer).toBeHidden();
    } else {
      const trigger = page.getByRole("button", { name: "All categories" });
      await trigger.click();
      await expect(page.getByRole("link", { name: "Jute fabric & twine" })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
    }
  });
});
