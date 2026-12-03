import { expect, test } from "./fixtures";

// Full login flow against the real local backend - auth here is local
// username/password + JWT (no external provider exists to mock). Credentials
// match ALLOWED_USERS in backend/src/test/testEnv.ts; the client list is
// seeded by backend/src/test/e2eServer.ts into the in-memory test database.
test("login reaches the app and shows the seeded client", async ({ page }) => {
  await page.goto("/app/");

  await expect(page.getByLabel("שם משתמש")).toBeVisible();
  await page.getByLabel("שם משתמש").fill("testuser");
  await page.getByLabel("סיסמה", { exact: true }).fill("testpass");
  await page.getByRole("button", { name: "התחברות" }).click();

  // Post-login app shell is rendered.
  await expect(page.getByRole("button", { name: "התנתקות" })).toBeVisible();

  // The seeded client (from the throwaway DB, not the real one) is listed in
  // the clients sidebar.
  const sidebar = page.getByRole("complementary", { name: "לקוחות" });
  await expect(sidebar.getByText("ישראל ישראלי")).toBeVisible();
  await expect(sidebar.getByText("050-1234567")).toBeVisible();
});

test("Ctrl+K opens the command palette and jumps the chat to a client", async ({ page }) => {
  await page.goto("/app/");
  await page.getByLabel("שם משתמש").fill("testuser");
  await page.getByLabel("סיסמה", { exact: true }).fill("testpass");
  await page.getByRole("button", { name: "התחברות" }).click();
  await expect(page.getByRole("button", { name: "התנתקות" })).toBeVisible();

  await page.keyboard.press("Control+k");
  const palette = page.getByRole("dialog");
  await expect(palette.getByRole("combobox")).toBeFocused();
  await palette.getByRole("combobox").fill("050-123");
  await page.keyboard.press("Enter");
  await expect(palette).toBeHidden();
  await expect(page.getByRole("heading", { name: /ישראל ישראלי/ })).toBeVisible();
});
