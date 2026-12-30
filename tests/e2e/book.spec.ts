import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("opens the book and turns a page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Open the book" }).first()).toBeVisible();
  await page.getByRole("button", { name: "Open the book" }).first().click();
  await expect(page.locator("[data-page='title']")).toBeVisible();
  await page.getByRole("button", { name: "Next page" }).click();
  await expect(page.locator("[data-page='work']")).toBeVisible();
});

test("letter form shows validation errors", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open the book" }).first().click();
  for (let i = 0; i < 24; i += 1) {
    if (await page.getByRole("button", { name: "Fold and send" }).isVisible().catch(() => false)) {
      break;
    }
    const take = page.getByRole("button", { name: "Take the page" });
    if (await take.isVisible().catch(() => false)) {
      await take.click();
      break;
    }
    await page.getByRole("button", { name: "Next page" }).click();
  }
  await expect(page.getByRole("button", { name: "Fold and send" })).toBeVisible({
    timeout: 15_000,
  });
  await page.getByRole("button", { name: "Fold and send" }).click();
  await expect(page.getByText("Please write your name.")).toBeVisible();
});
