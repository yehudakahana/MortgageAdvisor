import { expect, test } from "./fixtures";

// The public landing page at / is static HTML; the app moved to /app/.
test("landing page leads to sign-in", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("פחות ניירת");

  await page.getByRole("banner").getByRole("link", { name: "כניסה" }).click();
  await expect(page).toHaveURL(/\/app\/$/);
  await expect(page.getByLabel("שם משתמש")).toBeVisible();
});

test("'try now' opens a guest demo in one click", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("main").getByRole("link", { name: "לנסות עכשיו" }).first().click();

  // The ?guest=1 flag is consumed and dropped from the address bar.
  await expect(page).toHaveURL(/\/app\/$/);
  await expect(page.getByRole("dialog")).toContainText("מצב אורח");
});
