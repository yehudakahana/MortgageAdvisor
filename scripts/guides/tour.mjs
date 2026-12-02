// The main-screen tour: one entry per screenshot, in display order. File names
// must match client/src/lib/guides.ts. Each step drives the page into the
// state to show and (optionally) puts a spotlight on the element it explains.

const CHAT_REPLY = {
  role: "assistant",
  content:
    "## סיכום תיק — דנה כהן\n\n" +
    "לפי תלוש השכר של **אוקטובר 2026**:\n\n" +
    "- שכר ברוטו: **18,300 ₪**\n- שכר נטו: **12,450 ₪**\n\n" +
    "| חודש | ברוטו | נטו |\n|---|---|---|\n| 10/2026 | 18,300 ₪ | 12,450 ₪ |\n\n" +
    "חסרים תלושי שכר של אוגוסט וספטמבר כדי להשלים 3 חודשים.",
  llm: { provider: "claude", model: "claude-sonnet-4-6", usedFallback: false },
};

const VALIDATION_REPORT = {
  skipped: false,
  checkedAt: new Date().toISOString(),
  results: [
    { id: "1", rule: "חייבים תלושי שכר מ-3 החודשים האחרונים", status: "fail", evidence: "תלוש אחד (10/2026)", reason: "חסרים תלושי 08 ו-09" },
    { id: "2", rule: "שם הלקוחה בתלוש תואם לשם בתיק", status: "pass", evidence: "דנה כהן", reason: "השמות זהים" },
    { id: "3", rule: "יתרת עו״ש חיובית בחודש האחרון", status: "pass", evidence: "8,920 ₪", reason: "היתרה חיובית" },
  ],
};

// Dim everything except `locator`, ring it in the brand teal. Injected as a
// fixed overlay so it never shifts the layout being photographed.
export async function spotlight(page, locator, pad = 8) {
  const box = await locator.boundingBox();
  if (!box) return;
  await page.evaluate(({ x, y, width, height, pad }) => {
    document.getElementById("guide-spot")?.remove();
    const el = document.createElement("div");
    el.id = "guide-spot";
    Object.assign(el.style, {
      position: "fixed",
      left: `${x - pad}px`,
      top: `${y - pad}px`,
      width: `${width + pad * 2}px`,
      height: `${height + pad * 2}px`,
      borderRadius: "14px",
      boxShadow: "0 0 0 3px hsl(184 64% 32%), 0 0 0 9999px rgba(15, 23, 32, 0.42)",
      pointerEvents: "none",
      zIndex: "9999",
    });
    document.body.appendChild(el);
  }, { ...box, pad });
}

const clearSpotlight = (page) => page.evaluate(() => document.getElementById("guide-spot")?.remove());

async function login(page, base) {
  await page.route("**/api/chat", (route) => route.fulfill({ json: CHAT_REPLY }));
  await page.route("**/api/validation/**", (route) => route.fulfill({ json: VALIDATION_REPORT }));
  await page.goto(base);
  await page.getByLabel("שם משתמש").fill("testuser");
  await page.getByLabel("סיסמה", { exact: true }).fill("testpass");
  await page.getByRole("button", { name: "התחברות" }).click();
  await page.getByRole("button", { name: "התנתקות" }).waitFor();
  await page.mouse.move(0, 799);
}

const sidebar = (page) => page.getByRole("complementary", { name: "לקוחות" });
const settle = (page) => page.waitForTimeout(500);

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
