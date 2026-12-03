// Shared pieces of the tour captures: mocked LLM responses, the spotlight
// overlay, login, and small page helpers.

const CHAT_REPLY = {
  role: "assistant",
  content:
    "## סיכום תיק: דנה כהן\n\n" +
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

export const clearSpotlight = (page) => page.evaluate(() => document.getElementById("guide-spot")?.remove());

export async function login(page, base) {
  await page.route("**/api/chat", (route) => route.fulfill({ json: CHAT_REPLY }));
  await page.route("**/api/validation/**", (route) => route.fulfill({ json: VALIDATION_REPORT }));
  await page.goto(`${base}/app/`);
  await page.getByLabel("שם משתמש").fill("testuser");
  await page.getByLabel("סיסמה", { exact: true }).fill("testpass");
  await page.getByRole("button", { name: "התחברות" }).click();
  // Search sits in the header on every screen size (logout folds into the
  // "more" sheet on phones).
  await page.getByRole("button", { name: "חיפוש ופקודות" }).waitFor();
  await page.mouse.move(0, 799);
}

export const sidebar = (page) => page.getByRole("complementary", { name: "לקוחות" });

// Opens a client in the sidebar without toggling it closed: the chat may
// already have opened it (the first client is the default scope).
export async function openClient(page, name) {
  const row = sidebar(page).getByRole("button", { name: new RegExp(`^${name}`) });
  if ((await row.getAttribute("aria-expanded")) !== "true") await row.click();
}
export const settle = (page) => page.waitForTimeout(500);
