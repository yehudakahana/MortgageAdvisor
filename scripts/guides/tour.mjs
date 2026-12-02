// The main-screen tour (desktop): one entry per screenshot, in display order.
// File names must match client/src/lib/guides.ts. Each step drives the page
// into the state to show and (optionally) spotlights the element it explains.
import { clearSpotlight, login, settle, sidebar, spotlight } from "./shared.mjs";

export const TOUR = [
  {
    file: "1",
    async capture(page, base) {
      await login(page, base);
      await settle(page);
      await spotlight(page, sidebar(page), 0);
    },
    after: clearSpotlight,
  },
  {
    file: "2",
    async capture(page) {
      await sidebar(page).getByRole("button", { name: /^דנה כהן/ }).click();
      await settle(page);
      await spotlight(page, sidebar(page).locator("li").first(), 2);
    },
    after: clearSpotlight,
  },
  {
    file: "3",
    async capture(page) {
      await spotlight(page, page.locator("[data-tour=dropzone]"));
    },
    after: clearSpotlight,
  },
  {
    file: "4",
    async capture(page) {
      await page.getByRole("button", { name: "סיכום AI" }).first().click();
      await settle(page);
    },
    after: (page) => page.keyboard.press("Escape"),
  },
  {
    file: "5",
    async capture(page) {
      await page.getByRole("button", { name: "סכמי לי את כל המסמכים של הלקוח" }).click();
      await page.getByText("חסרים תלושי שכר של אוגוסט").waitFor();
      await settle(page);
      await spotlight(page, page.getByRole("region", { name: "השיחה עם קאיה" }), -2);
    },
    after: clearSpotlight,
  },
  {
    file: "6",
    async capture(page) {
      await page.getByRole("button", { name: "בדיקת מסמכים מול הכללים" }).click();
      await page.getByText("חסרים תלושי 08 ו-09").waitFor();
      await settle(page);
    },
    after: (page) => page.keyboard.press("Escape"),
  },
  {
    file: "7",
    async capture(page) {
      await page.keyboard.press("Control+k");
      await page.getByRole("combobox").fill("לוי");
      await settle(page);
    },
    after: (page) => page.keyboard.press("Escape"),
  },
  {
    file: "8",
    async capture(page) {
      await page.getByRole("button", { name: "הגדרות" }).click();
      await settle(page);
    },
    after: (page) => page.keyboard.press("Escape"),
  },
];
