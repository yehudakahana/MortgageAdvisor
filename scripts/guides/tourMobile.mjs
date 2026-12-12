import { clearSpotlight, login, openClient, settle, sidebar, spotlight } from "./shared.mjs";

// The same eight steps on a phone (390×844): the clients list is a drawer
// there, and search opens from the header icon. Saved as tour/m/<n>.png and
// served to small screens via <picture>.
const drawer = async (page) => {
  await page.getByRole("button", { name: "פתיחת רשימת הלקוחות" }).click();
  await settle(page);
};
const openDana = async (page) => {
  await openClient(page, "דנה כהן");
  await settle(page);
};
const escape = (n) => async (page) => {
  for (let i = 0; i < n; i++) {
    await page.keyboard.press("Escape");
    await page.waitForTimeout(250);
  }
};

export const MOBILE_TOUR = [
  {
    file: "m/1",
    async capture(page, base) {
      await login(page, base);
      await drawer(page);
      await spotlight(page, sidebar(page), 0);
    },
    after: clearSpotlight,
  },
  {
    file: "m/2",
    async capture(page) {
      await openDana(page);
      await spotlight(page, sidebar(page).locator("li").first(), 2);
    },
    after: clearSpotlight,
  },
  {
    file: "m/3",
    async capture(page) {
      const zone = page.locator("[data-tour=dropzone]");
      await zone.scrollIntoViewIfNeeded();
      await settle(page);
      await spotlight(page, zone);
    },
    after: clearSpotlight,
  },
  {
    file: "m/4",
    async capture(page) {
      await page.getByRole("button", { name: "סיכום AI" }).first().click();
      await settle(page);
    },
    after: escape(2),
  },
  {
    file: "m/5",
    async capture(page) {
      await page.getByRole("button", { name: "תסכמי לי את המסמכים בתיק" }).click();
      await page.getByText("חסרים תלושי שכר של אוגוסט").waitFor();
      await settle(page);
      await spotlight(page, page.getByRole("region", { name: "השיחה עם קאיה" }), -2);
    },
    after: clearSpotlight,
  },
  {
    file: "m/6",
    async capture(page) {
      await drawer(page);
      await openDana(page);
      await page.getByRole("button", { name: "בדיקת מסמכים מול הכללים" }).click();
      await page.getByText("חסרים תלושי 08 ו-09").waitFor();
      await settle(page);
    },
    after: escape(2),
  },
  {
    file: "m/7",
    async capture(page) {
      await page.getByRole("button", { name: "חיפוש ופקודות" }).click();
      await page.getByRole("combobox").fill("לוי");
      await settle(page);
    },
    after: escape(1),
  },
  {
    file: "m/8",
    async capture(page) {
      // On phones settings sit in the header's "more" sheet.
      await page.getByRole("button", { name: "עוד פעולות" }).click();
      await settle(page);
      await page.getByRole("button", { name: "הגדרות" }).click();
      await settle(page);
    },
    after: escape(1),
  },
];
