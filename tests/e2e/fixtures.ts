import { expect, test as base, type Page } from "@playwright/test";

/** Pages scheduled for later phases. Entries are removed as the pages are built. */
const pendingRoutes = ["/products", "/suppliers", "/rfq", "/buyer", "/supplier", "/admin"];

function isPending(url: string) {
  const { pathname } = new URL(url);
  return pendingRoutes.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

/** Fails any test that throws on the page, logs a browser error or loads a failing resource. */
export const test = base.extend<{ consoleGuard: void }>({
  consoleGuard: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        // Failed requests are reported by the response handler below, with their address.
        if (message.type() === "error" && !message.text().startsWith("Failed to load resource")) {
          errors.push(message.text());
        }
      });
      page.on("response", (response) => {
        if (response.status() >= 400 && !(response.status() === 404 && isPending(response.url()))) {
          errors.push(`${response.status()} ${response.url()}`);
        }
      });
      await use();
      expect(errors, "browser errors").toEqual([]);
    },
    { auto: true },
  ],
});

/** Opens a page and waits until React has attached to it, so that handlers respond. */
export async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForFunction(() => {
    const element = document.querySelector("main button, header button, aside button, main input");
    return !!element && Object.keys(element).some((key) => key.startsWith("__reactProps"));
  });
}

export async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, `horizontal overflow on ${page.url()}`).toBeLessThanOrEqual(0);
}

export { expect };
