// Single source of truth for user-facing (Hebrew) API response messages.
// LLM prompt text lives in services/llm/prompts.ts, not here.

import { GUEST_LIMITS } from "./guest";

export const AUTH_MESSAGES = {
  tooManyAttempts: "יותר מדי ניסיונות התחברות, נסו שוב מאוחר יותר",
  serverConfigError: "תקלה בהגדרות ההזדהות בשרת",
  missingCredentials: "נדרשים שם משתמש וסיסמה",
  badCredentials: "פרטי ההתחברות שגויים",
  missingToken: "חסר אסימון הזדהות",
  invalidToken: "אסימון ההזדהות אינו תקין",
  invalidOrExpiredToken: "אסימון ההזדהות אינו תקין או שפג תוקפו",
};

// Generic API-level responses (unknown route, malformed JSON, rate limit).
export const API_MESSAGES = {
  notFound: "הנתיב המבוקש לא נמצא",
  malformedJson: "גוף הבקשה אינו JSON תקין",
  payloadTooLarge: "הבקשה גדולה מדי",
  internalError: "אירעה שגיאה בשרת, נסו שוב",
  tooManyRequests: "יותר מדי בקשות בזמן קצר, המתינו דקה ונסו שוב",
};

export const CLIENT_MESSAGES = {
  listFailed: "טעינת הלקוחות נכשלה",
  fetchFailed: "טעינת נתוני הלקוח נכשלה",
  notFound: "הלקוח לא נמצא",
  // Keep wording in sync with CLIENTS_TEXT.requiredFields in client/src/lib/strings.ts.
  requiredFields: "שם וטלפון הם שדות חובה",
  fieldsMustBeStrings: "שדות הלקוח חייבים להיות מחרוזות",
  updateFieldsMustBeStrings: "שדות העדכון חייבים להיות מחרוזות",
  noValidUpdateFields: "אין שדות תקינים לעדכון",
  createFailed: "יצירת הלקוח נכשלה",
  updateFailed: "עדכון הלקוח נכשל",
  deleteFailed: "מחיקת הלקוח נכשלה",
  fieldTooLong: "אחד משדות הלקוח ארוך מדי",
};

export const DOCUMENT_MESSAGES = {
  notFound: "המסמך לא נמצא",
  invalidType: "סוג המסמך אינו תקין",
  deleteFailed: "מחיקת המסמך נכשלה",
  viewLinkFailed: "יצירת קישור הצפייה נכשלה",
  fileNotInStorage: "הקובץ לא נמצא באחסון",
};

export const UPLOAD_MESSAGES = {
  noFile: "לא הועלה קובץ",
  fileTooLarge: "הקובץ גדול מדי (מקסימום 10MB)",
  uploadFailed: "העלאת הקובץ נכשלה",
  unsupportedType: "סוג קובץ לא נתמך",
  validationFailed: "אימות הקובץ נכשל",
  saveFailed: "שמירת המסמך נכשלה",
};

export const SETTINGS_MESSAGES = {
  fetchFailed: "טעינת הכללים נכשלה",
  saveFailed: "שמירת הכלל נכשלה",
  deleteFailed: "מחיקת הכלל נכשלה",
  emptyRule: "לא ניתן לשמור כלל ריק",
  ruleTooLong: "הכלל ארוך מדי (מקסימום 200 תווים)",
  duplicateRule: "כלל זהה כבר קיים",
  ruleLimitReached: "לא ניתן להוסיף יותר מ-25 כללים",
  ruleNotFound: "הכלל לא נמצא",
};

export const GUEST_MESSAGES = {
  creationFailed: "יצירת חשבון אורח נכשלה, נסו שוב",
  // Shown when a limit check itself fails (DB error) — not when a limit is hit.
  limitCheckFailed: "בדיקת מגבלות מצב האורח נכשלה, נסו שוב",
  tooManyGuestAccounts: "נוצרו יותר מדי חשבונות אורח מכתובת זו, נסו שוב מחר",
  clientCapReached: "במצב אורח ניתן ליצור עד 2 לקוחות נוספים",
  uploadCapReached: "במצב אורח ניתן להעלות עד 5 קבצים",
  fileTooLarge: "במצב אורח גודל קובץ מוגבל ל-5MB",
  // The quota window matches the account TTL, so these are the demo's totals,
  // not a countdown: a guest who exhausts them has no renewal to wait for —
  // the account expires first. The exact wait still goes out as Retry-After.
  chatCapReached:
    `הגעתם למגבלת ${GUEST_LIMITS.chatPerWindow} ההודעות של ההדגמה. ` +
    `להמשך שימוש ללא הגבלה יש להתחבר עם חשבון.`,
  promptTooLong: "במצב אורח אורך הודעה מוגבל ל-250 תווים",
  validationCapReached:
    `הגעתם למגבלת ${GUEST_LIMITS.validationsPerWindow} בדיקות המסמכים של ההדגמה. ` +
    `להמשך שימוש ללא הגבלה יש להתחבר עם חשבון.`,
  reExtractCapReached:
    `הגעתם למגבלת ${GUEST_LIMITS.reExtractsPerWindow} ניתוחי המסמכים של ההדגמה. ` +
    `להמשך שימוש ללא הגבלה יש להתחבר עם חשבון.`,
};

export const CHAT_MESSAGES = {
  missingMessage: "חסרה הודעה",
  messageTooLong: "ההודעה ארוכה מדי (מקסימום 4,000 תווים)",
  invalidClientId: "מזהה הלקוח אינו תקין",
  requestFailed: "בקשת הצ'אט נכשלה",
  greetingGlobal: "שלום! אני קאיה, עוזרת יועץ המשכנתאות שלך. במה אוכל לעזור?",
  greetingScoped: (clientName: string) =>
    `שלום! אני קאיה. אני כעת מתמקדת בלקוח ${clientName}. במה אוכל לעזור?`,
};

export const VALIDATION_MESSAGES = {
  runFailed: "בדיקת המסמכים נכשלה, נסו שוב מאוחר יותר",
  noVerdict: "לא התקבלה הכרעה עבור כלל זה",
};
