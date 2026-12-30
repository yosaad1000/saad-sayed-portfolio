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
  await expect(page.getByLabel("Your name")).toBeVisible();
});

test("successful send folds the letter into a plane", async ({ page }) => {
  test.setTimeout(90_000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.route("**/api/letter", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true }),
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Open the book" }).first().click();
  await page.getByRole("button", { name: "Speed up the handwriting" }).click({ force: true });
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
    await page.getByRole("button", { name: "Speed up the handwriting" }).click({ force: true });
  }
  await expect(page.getByLabel("Your name")).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Speed up the handwriting" }).click({ force: true });
  await page.getByLabel("Your name").fill("Ada Lovelace");
  await page.getByLabel("Your email").fill("ada@example.com");
  await page.getByLabel("Your letter").fill("Hello Saad, the notebook is lovely.");
  await page.getByRole("button", { name: "Fold and send" }).click();
  await expect(page.locator("[data-fold-step='crease']")).toBeVisible();
  await expect(page.locator("[data-fold-step='half']")).toBeVisible();
  await expect(page.locator("[data-fold-step='nose']")).toBeVisible();
  await expect(page.locator("[data-fold-step='wings']")).toBeVisible();
  await expect(page.locator("[data-fold-step='fly']")).toBeVisible();
  await expect(page.getByText("Your letter is on its way. I will write back soon.")).toBeVisible({
    timeout: 10_000,
  });
});
