import { expect, test } from "@playwright/test";

import { gotoReady } from "./lib/page";
import { SITE_PAGES } from "./lib/routes";

const PIN_PROJECTS = new Set(["Desktop Chrome", "iPhone 16"]);

const PINNED_IDS = new Set([
  "home",
  "about",
  "work-index",
  "work-govdash-capture-cloud",
  "posts-index",
  "post-01-hello-world",
  "playground",
  "75-hard",
]);

/** Data-driven or animated regions hidden so baselines pin only stable layout. */
const ALWAYS_HIDDEN = [
  '[data-testid="dithered-landscape"]',
  '[data-testid="github-activity"]',
  '[data-testid="live-stats-nav"]',
  "aside",
];

for (const sitePage of SITE_PAGES) {
  test(`${sitePage.id} @ ${sitePage.path}`, async ({ page }) => {
    test.skip(!PIN_PROJECTS.has(test.info().project.name), `not a pin project`);
    test.skip(
      !PINNED_IDS.has(sitePage.id),
      `${sitePage.id} is not visually pinned`
    );
    await gotoReady(page, sitePage);
    await page.waitForLoadState("load").catch(() => {});
    await page
      .waitForLoadState("networkidle", { timeout: 2_500 })
      .catch(() => {});

    await page.addStyleTag({
      content: `${ALWAYS_HIDDEN.join(", ")} { visibility: hidden !important; }`,
    });

    await page.evaluate(() =>
      Promise.all([
        document.fonts.ready,
        Promise.all(
          Array.from(document.images)
            .filter((img) => !img.complete)
            .map(
              (img) =>
                new Promise((resolve) => {
                  img.onload = img.onerror = resolve;
                })
            )
        ),
      ])
    );
    // Let hydration and the injected style settle before measuring.
    await page.waitForTimeout(1_000);

    const scroll = page.locator("#app-scroll-container");
    const { scrollHeight, clientHeight } = await scroll.evaluate((el) => ({
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
    }));

    const offsets = [0];
    if (scrollHeight > clientHeight + 200) offsets.push(scrollHeight - clientHeight);
    const names = ["top", "bottom"];

    for (const [i, offset] of offsets.entries()) {
      await scroll.evaluate((el, y) => el.scrollTo(0, y), offset);
      await page.waitForTimeout(500);
      await expect(page).toHaveScreenshot(`${sitePage.id}-${names[i]}.png`, {
        animations: "disabled",
        fullPage: false,
      });
    }
  });
}
