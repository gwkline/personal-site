/* eslint-disable no-await-in-loop -- Walkthrough assertions must run sequentially. */

import { expect, test } from "@playwright/test";

import { gotoReady } from "./lib/page";
import { expectStableViewport } from "./lib/viewport";

const STORYBOOK = { id: "storybook", path: "/storybook", ready: "main h1" };

test.describe("storybook walkthrough", () => {
  test.beforeEach(async ({ page }) => {
    await gotoReady(page, STORYBOOK);
  });

  test("chapter nav marks the chapter in view", async ({ page }) => {
    const nav = page.getByRole("navigation", { name: "Storybook sections" });

    for (const [name, id] of [
      ["Card", "cards"],
      ["Headers", "headers"],
      ["Color", "tokens"],
    ]) {
      const link = nav.getByRole("link", { exact: true, name });
      await link.click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`, "u"));
      await expect(link).toHaveAttribute("aria-current", "location");
      await expect(page.locator(`#${id} h2`).first()).toBeInViewport();
      await expectStableViewport(page);
    }
  });

  test("frames switch between preview and code", async ({ page }) => {
    const chapter = page.locator("#buttons");
    const code = chapter.getByRole("tab", { name: "Code" });

    // Tabs can miss a click that lands before hydration.
    await expect(async () => {
      await code.click();
      await expect(chapter.locator("pre")).toContainText("<Button", {
        timeout: 750,
      });
    }).toPass({ timeout: 15_000 });

    await chapter.getByRole("tab", { name: "Preview" }).click();
    await expect(chapter.locator("pre")).toBeHidden();
    await expectStableViewport(page);
  });

  test("appearance card switches the theme", async ({ page }) => {
    for (const [name, pattern] of [
      ["Light", /\blight\b/u],
      ["Dark", /\bdark\b/u],
    ] as const) {
      const option = page.getByRole("button", { exact: true, name });
      await expect(async () => {
        await option.click();
        await expect(page.locator("html")).toHaveClass(pattern, {
          timeout: 750,
        });
      }).toPass({ timeout: 15_000 });
      await expect(option).toHaveAttribute("aria-pressed", "true");
    }
  });
});
