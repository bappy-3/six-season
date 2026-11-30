import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, expectNoHorizontalOverflow, open, test } from "./fixtures";
import { routes } from "./routes";

const creditLink = /^https:\/\/(commons\.wikimedia\.org|creativecommons\.org)\//;

test.describe("accessibility", () => {
  for (const path of routes) {
    test(`${path} has no automatically detectable violations`, async ({ page }) => {
      await open(page, path);
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
        .analyze();
      const summary = violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        help: v.help,
        nodes: v.nodes.slice(0, 4).map((n) => `${n.target.join(" ")} :: ${n.failureSummary?.split("\n")[1]?.trim()}`),
      }));
      expect(summary).toEqual([]);
    });
  }
});

test.describe("site integrity", () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(isMobile, "links and widths are checked once, from the desktop project");
  });

  test("every internal link resolves and every in-page anchor exists", async ({ page, request }) => {
    test.setTimeout(180_000);
    const seen = new Set<string>();
    const broken: string[] = [];
    const queue = [...routes];
    const visited = new Set<string>();

    while (queue.length) {
      const path = queue.shift()!;
      if (visited.has(path)) continue;
      visited.add(path);
      await open(page, path);
      const links = await page.$$eval("a[href]", (anchors) =>
        anchors.map((a) => ({ href: a.getAttribute("href")!, text: (a.textContent ?? "").trim() })),
      );
      for (const { href, text } of links) {
        // Photo credits must link to the source and licence. They are not requested from here.
        if (path === "/about" && creditLink.test(href)) continue;
        if (!href.startsWith("/") && !href.startsWith("#")) broken.push(`${path}: unexpected link "${href}"`);
        if (href === "#" || href === "") broken.push(`${path}: dead link "${text}"`);
        if (href.startsWith("#")) {
          if ((await page.locator(`[id="${href.slice(1)}"]`).count()) === 0) broken.push(`${path}: missing anchor ${href}`);
          continue;
        }
        const target = href.split("#")[0]!;
        if (seen.has(target)) continue;
        seen.add(target);
        const response = await request.get(target);
        if (!response.ok()) broken.push(`${path}: ${response.status()} ${target}`);
      }
    }
    expect(broken).toEqual([]);
    expect(seen.size).toBeGreaterThan(60);
  });

  test("every image has alternative text handling and loads", async ({ page }) => {
    test.setTimeout(180_000);
    const problems: string[] = [];
    for (const path of routes) {
      await open(page, path);
      // Scroll through so that lazy images are requested.
      const height = await page.evaluate(() => document.body.scrollHeight);
      for (let y = 0; y < height; y += 700) await page.evaluate((v) => window.scrollTo(0, v), y);
      await page.waitForLoadState("networkidle");
      problems.push(
        ...(await page.$$eval(
          "img",
          (images, route) =>
            images.flatMap((img) => {
              const found: string[] = [];
              if (!img.hasAttribute("alt")) found.push(`${route}: missing alt ${img.src}`);
              if (img.complete && img.naturalWidth === 0 && img.offsetParent) found.push(`${route}: broken ${img.src}`);
              return found;
            }),
          path,
        )),
      );
    }
    expect(problems).toEqual([]);
  });

  for (const width of [320, 768, 1024, 1280, 1920]) {
    test(`no page scrolls sideways at ${width}px`, async ({ page }) => {
      test.setTimeout(180_000);
      await page.setViewportSize({ width, height: 800 });
      for (const path of routes) {
        await open(page, path);
        await expectNoHorizontalOverflow(page);
      }
    });
  }

  test("titles are unique and descriptive", async ({ page }) => {
    const titles = new Map<string, string>();
    for (const path of routes) {
      await open(page, path);
      const title = await page.title();
      expect(title, path).toContain("Made in Six Season");
      expect(titles.get(title), `${path} repeats the title of ${titles.get(title)}`).toBeUndefined();
      titles.set(title, path);
      await expect(page.locator("h1"), path).toHaveCount(1);
    }
  });
});

test.describe("accessibility of open states", () => {
  const audit = async (page: Page, behindPopover?: string) => {
    // Let entrance animations finish so colours are measured at full opacity.
    await page.waitForTimeout(350);
    const builder = new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]);
    if (behindPopover) builder.exclude(behindPopover);
    const { violations } = await builder.analyze();
    expect(
      violations.map((v) => ({ id: v.id, help: v.help, nodes: v.nodes.slice(0, 4).map((n) => n.target.join(" ")) })),
    ).toEqual([]);
  };

  test("navigation menu", async ({ page, isMobile }) => {
    await open(page, "/");
    await page.getByRole("button", { name: isMobile ? "Open menu" : "All categories" }).click();
    await audit(page);
  });

  test("dashboard notifications and category panel", async ({ page, isMobile }) => {
    await open(page, "/admin");
    await page.getByRole("button", { name: /^Needs your attention/ }).click();
    // The open list covers parts of the queue behind it, which is measured on its own as a route above.
    await audit(page, '[aria-label="Review queue"]');
    if (isMobile) return;
    await open(page, "/");
    await page.getByRole("button", { name: "Product groups in Jute & Handicrafts" }).click();
    await audit(page);
  });

  test("search suggestions", async ({ page }) => {
    await open(page, "/");
    await page.getByRole("combobox", { name: "Search the marketplace" }).fill("jute");
    await page.keyboard.press("ArrowDown");
    await audit(page);
  });

  test("filter drawer or sidebar with chips and no results", async ({ page, isMobile }) => {
    await open(page, "/products?q=zzz&category=food-agriculture&location=Dhaka");
    await audit(page);
    if (isMobile) {
      await page.getByRole("button", { name: /^Filters/ }).click();
      await audit(page);
    }
  });

  test("form errors", async ({ page }) => {
    await open(page, "/supplier/register");
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await audit(page);
    await page.getByRole("button", { name: "Fill all with sample data" }).click();
    for (let i = 0; i < 5; i++) await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByRole("button", { name: "Submit application" }).click();
    await audit(page);
    await page.getByRole("checkbox", { name: /I confirm/ }).check();
    await page.getByRole("button", { name: "Submit application" }).click();
    await audit(page);
  });

  test("listing editor", async ({ page }) => {
    await open(page, "/supplier/products?new=1");
    await page.getByRole("dialog").getByRole("button", { name: "Submit for review" }).click();
    await audit(page);
  });

  test("admin drawer and chart table", async ({ page }) => {
    await open(page, "/admin/rfqs");
    await page.getByRole("button", { name: "Open RFQ-1186" }).click();
    await audit(page);
    await open(page, "/admin/analytics");
    await page.getByRole("button", { name: "Show table" }).first().click();
    await audit(page);
  });

  test("toast and inquiry confirmation", async ({ page }) => {
    await open(page, "/products/cotton-t-shirts");
    await page.getByRole("button", { name: "Save product" }).click();
    await page.getByLabel("Message to the supplier").fill("Please quote two thousand navy tees, folded.");
    await page.getByRole("region", { name: "Send inquiry" }).getByRole("button", { name: "Send inquiry" }).click();
    await audit(page);
  });
});
