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
