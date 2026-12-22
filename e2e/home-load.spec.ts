import { expect, test } from "@playwright/test";

import { gotoReady } from "./lib/page";
import { HOME } from "./lib/routes";

test("guestbook hydrates into the signed-out state without a mismatch", async ({
  page,
}) => {
  const hydrationErrors: string[] = [];
  const recordHydrationError = (message: string) => {
    if (/hydration|did not match/iu.test(message)) {
      hydrationErrors.push(message);
    }
  };
  page.on("pageerror", (error) => recordHydrationError(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") {
      recordHydrationError(message.text());
    }
  });

  await gotoReady(page, HOME);

  await expect(
    page
      .getByTestId("comments-thread")
      .getByText("Join the conversation. Sign in to leave a comment.")
  ).toBeVisible();
  expect(hydrationErrors).toEqual([]);
});

test("same-origin session proxy response keeps its body and gains discovery links", async ({
  request,
}) => {
  const response = await request.get("/api/auth/get-session");

  expect(response.status()).toBe(200);
  expect(response.headers().link).toContain('</llms.txt>; rel="service-doc"');
  await expect(response.json()).resolves.toBeNull();
});

test("home page opens the router devtools without a client exception", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));

  await gotoReady(page, HOME);
  await page.getByRole("button", { name: "Open TanStack Devtools" }).click();

  await expect(
    page.getByText("Matches", { exact: true }).first()
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("commit tower ledger walks the year's days from the keyboard", async ({
  page,
}) => {
  await gotoReady(page, HOME);

  const ledger = page.getByTestId("tower-ledger");
  await expect(ledger).not.toContainText("Reading the year", {
    timeout: 30_000,
  });
  const hasCalendar = (await ledger.getByRole("slider").count()) > 0;
  test.skip(!hasCalendar, "GitHub did not return a contribution calendar");

  await expect(ledger).toContainText(/[\d,]+\s+contributions/u);
  const slider = ledger.getByRole("slider", { name: "Day of the year" });
  const day = ledger.getByTestId("tower-day");
  const today = (await day.textContent()) ?? "";
  await expect(slider).toHaveAttribute("aria-valuetext", today);

  await slider.focus();
  await page.keyboard.press("ArrowLeft");

  await expect(day).not.toHaveText(today);
  await expect(slider).toHaveAttribute(
    "aria-valuetext",
    (await day.textContent()) ?? ""
  );
  await expect(page.getByTestId("github-year-stats")).toContainText(
    "Longest streak"
  );
});

test("hero copy and the tower ledger never overlap", async ({ page }) => {
  await gotoReady(page, HOME);

  const hero = page.locator("[data-tower-surface]");
  const ledger = await hero.getByTestId("tower-ledger").boundingBox();
  if (!ledger) {
    throw new Error("tower ledger is not rendered");
  }
  const names = ["h1", "h1 + p", "nav"];
  const boxes = await Promise.all(
    names.map((name) => hero.locator(name).boundingBox())
  );
  for (const [index, box] of boxes.entries()) {
    const name = names[index];
    if (!box) {
      throw new Error(`${name} is not rendered`);
    }
    const isApart =
      box.x + box.width <= ledger.x ||
      box.x >= ledger.x + ledger.width ||
      box.y + box.height <= ledger.y ||
      box.y >= ledger.y + ledger.height;
    expect(isApart, `${name} overlaps the tower ledger`).toBe(true);
  }
});
