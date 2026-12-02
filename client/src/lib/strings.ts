// Single source of truth for user-facing UI text (Hebrew only, per project
// rules). Document-type labels stay in types/client.ts (DOC_TYPE_LABELS) and
// extraction-field labels in lib/documentFields.ts. The real chat greetings
// come from the backend (/api/chat/reset) — only the offline fallback is here.

export const COMMON_TEXT = {
  close: "סגור",
  cancel: "ביטול",
  delete: "מחיקה",
  retry: "נסו שוב",
};

export const APP_TEXT = {
  title: "kay.ai",
  tagline: "עוזרת יועץ משכנתאות",
  initial: "ק",
  logout: "התנתקות",
  openClientsPanel: "פתח רשימת לקוחות",
  search: "חיפוש",
  themeToDark: "מעבר למצב כהה",
  themeToLight: "מעבר למצב בהיר",
  signedInAs: (name: string) => `מחובר/ת כ־${name}`,
};

export const LOGIN_TEXT = {
  tagline: "עוזרת יועץ משכנתאות · התחברות",
  usernameLabel: "שם משתמש",
  passwordLabel: "סיסמה",
  submit: "התחברות",
  submitting: "מתחבר...",
  missingFields: "יש להזין שם משתמש וסיסמה.",
  badCredentials: "שם משתמש או סיסמה שגויים.",
  showPassword: "הצגת סיסמה",
  hidePassword: "הסתרת סיסמה",
  capsLockOn: "Caps Lock פעיל",
  sessionExpired: "פג תוקף ההתחברות. יש להתחבר מחדש.",
};

export const GUEST_TEXT = {
  loginButton:"כניסה כאורח",
  loggingIn: "יוצר חשבון אורח...",
  loginFailed: "כניסת האורח נכשלה. נסו שוב.",
  displayName: "אורח",
  badge: "מצב אורח",
  // Keep the total in sync with GUEST_LIMITS.chatPerWindow on the backend.
  badgeQuota: (remaining: number) => `נותרו ${remaining}/20 הודעות`,
  welcomeTitle: "ברוכים הבאים למצב אורח",
  welcomeIntro:
    "זוהי סביבת הדגמה של kay.ai עם לקוח לדוגמה ונתונים פיקטיביים בלבד.",
  welcomeLimitChat: "עד 20 הודעות צ'אט",
  welcomeLimitClients: "עד 2 לקוחות חדשים",
  welcomeLimitUploads: "עד 5 העלאות קבצים (מקסימום 5MB לקובץ)",
  welcomeLimitTtl: "כל הנתונים נמחקים אוטומטית לאחר 24 שעות",
  welcomeConfirm: "הבנתי, בואו נתחיל",
  sessionExpired: "פג תוקף מצב האורח",
};

export const CHAT_TEXT = {
  assistantName: "קאיה",
  assistantInitial: "ק",
  userName: "אתה",
  userInitial: "א",
  scopeTip: "טיפ: אפשר לשנות את מצב השיחה בכל שלב בבורר שלמעלה — לקוח ממוקד או כלל הלקוחות.",
  newConversation: "שיחה חדשה",
  inputPlaceholder: "שאל את קאיה משהו...",
  fallbackGreeting: "שלום! במה אוכל לעזור?",
  networkError: "בעיה בחיבור לשרת. בדקו את החיבור ונסו שוב.",
  replyError: "קאיה לא הצליחה לענות כרגע. נסו שוב בעוד רגע.",
  scopeLabel: "שיחה על",
  thinking: "קאיה חושבת…",
  emptyTitleGlobal: "על מה נעבוד היום?",
  emptyTitleScoped: (name: string) => `מה תרצו לדעת על ${name}?`,
  scopeFocused: "ממוקד בלקוח אחד",
  scopeAll: "כלל הלקוחות",
  fallbackModelNote: "(מודל גיבוי)",
  send: "שליחה",
  stop: "עצירת התשובה",
  stopped: "התשובה בוטלה.",
  copy: "העתקת התשובה",
  copied: "התשובה הועתקה",
  copyFailed: "ההעתקה נכשלה",
  retry: "נסו שוב",
  jumpToLatest: "מעבר להודעה האחרונה",
  messagesLabel: "השיחה עם קאיה",
  composerHint: "Enter לשליחה · Shift+Enter לשורה חדשה · Ctrl+K לחיפוש",
  suggestionsTitle: "אפשר להתחיל מכאן:",
  // Starter questions shown on an empty conversation (vercel/chatbot-style
  // suggested actions). Scoped = one client in focus; global = all clients.
  suggestionsScoped: [
    "סכמי לי את כל המסמכים של הלקוח",
    "מה השכר נטו הממוצע לפי התלושים?",
    "אילו מסמכים חסרים לתיק המשכנתא?",
    "יש משהו חריג בדפי החשבון?",
  ],
  suggestionsGlobal: [
    "לאילו לקוחות חסרים תלושי שכר?",
    "השווי בין הלקוחות לפי שכר נטו — מי מוביל?",
    "אילו תיקים מוכנים להגשה לבנק?",
  ],
};

// Ctrl/Cmd+K command palette (cmdk-style): jump to a client or run an action.
export const PALETTE_TEXT = {
  open: "חיפוש ופקודות",
  shortcut: "Ctrl K",
  placeholder: "חפשו לקוח או פעולה...",
  empty: "לא נמצאו תוצאות.",
  clientsGroup: "לקוחות",
  actionsGroup: "פעולות",
  chatWith: (name: string) => `שיחה על ${name}`,
  globalChat: "שיחה על כלל הלקוחות",
  newConversation: "שיחה חדשה",
  openSettings: "פתיחת הגדרות וכללים",
  openHelp: "עזרה ויצירת קשר",
  logout: "התנתקות",
  hint: "↑↓ לניווט · Enter לבחירה · Esc לסגירה",
};

export const CLIENTS_TEXT = {
  title: "לקוחות",
  newClient: "לקוח חדש",
  searchPlaceholder: "חיפוש לקוח...",
  loading: "טוען לקוחות...",
  loadFailed: "טעינת הלקוחות נכשלה. נסו לרענן.",
  emptyList: "אין לקוחות עדיין.",
  emptyListHint: 'לחץ "לקוח חדש" להוספת הלקוח הראשון.',
  noSearchResults: "לא נמצאו לקוחות.",
  deleteClient: "מחק לקוח",
  nameLabel: "שם מלא *",
  namePlaceholder: "ישראל ישראלי",
  phoneLabel: "טלפון *",
  phonePlaceholder: "050-0000000",
  emailLabel: "אימייל",
  emailPlaceholder: "mail@example.com",
  saving: "שומר...",
  addClient: "הוסף לקוח",
  // Keep wording in sync with CLIENT_MESSAGES.requiredFields in backend/src/constants/messages.ts.
  requiredFields: "שם וטלפון הם שדות חובה.",
  createFailed: "יצירת לקוח נכשלה.",
  deleteClientFailed: "מחיקת הלקוח נכשלה. נסו שוב.",
  deleteDocumentFailed: "מחיקת המסמך נכשלה. נסו שוב.",
  confirmDeleteClient: "למחוק את הלקוח וכל המסמכים שלו? פעולה זו אינה הפיכה.",
  confirmDeleteDocument: "למחוק את המסמך? פעולה זו אינה הפיכה.",
};

export const DOCUMENTS_TEXT = {
  title: "מסמכים",
  empty: "לא הועלו מסמכים עדיין.",
  uploadTitle: "העלאת מסמכים",
  uploading: "מעלה...",
  uploadingProgress: (current: number, total: number) => `מעלה קובץ ${current} מתוך ${total}...`,
  choosePdf: "בחרו או גררו לכאן קבצים (PDF או תמונה)",
  dropHere: "שחררו כאן כדי להעלות",
  uploadFailed: "העלאה נכשלה. PDF או תמונה, מקסימום 10 מגה.",
  chatAboutClient: "שיחה על הלקוח",
  editClient: "עריכת פרטים",
  networkError: "שגיאת תקשורת — נסו שוב",
  uploadSummaryTitle: "סיכום העלאה",
  uploadSummarySubtitle: (ok: number, total: number) => `${ok} מתוך ${total} קבצים הועלו בהצלחה`,
  uploadSucceededSection: "הועלו בהצלחה",
  uploadFailedSection: "נכשלו",
  view: "צפייה בקובץ",
  download: "הורדת קובץ",
  aiSummary: "סיכום AI",
  deleteDocument: "מחק מסמך",
  retryExtraction: "נסה שוב",
  extracting: "מחלץ נתונים מהמסמך...",
  extractionStillRunning: "החילוץ לוקח יותר מהרגיל",
  extractionSucceeded: "המסמך חולץ בהצלחה",
  extractionFailed: "חילוץ המסמך נכשל",
  showErrorMessage: "הצג את הודעת השגיאה",
  popupBlocked: "הדפדפן חסם את פתיחת הקובץ. אפשרו חלונות קופצים ונסו שוב.",
  openFailed: "לא ניתן לפתוח את הקובץ. ייתכן שהוא לא נשמר במערכת.",
  downloadStarted: "ההורדה החלה — בדקו את הורדות הדפדפן.",
  downloadFailed: "לא ניתן להוריד את הקובץ. ייתכן שהוא לא נשמר במערכת.",
  noExtractedData: "אין נתונים שחולצו מהמסמך.",
  detailsSection: "פרטי המסמך",
  hideRawText: "הסתר את הטקסט המלא",
  showRawText: "הצג את הטקסט המלא מהמסמך",
  extractedBy: "חולץ על ידי",
};

export const SETTINGS_TEXT = {
  openSettings: "הגדרות",
  title: "כללים מותאמים אישית",
  description: "כללים אלו ישפיעו על תשובות קאיה בצ'אט",
  effectHint: "הכללים ייכנסו לתוקף מההודעה הבאה בצ'אט",
  addPlaceholder: "לדוגמה: תמיד לציין את המסלול המומלץ בתחילת התשובה",
  addRule: "הוסף כלל",
  saveRule: "שמירה",
  charCounter: (count: number) => `${count}/200`,
  emptyState: "אין כללים עדיין. הוסיפו כלל ראשון כדי להתאים את תשובות קאיה.",
  limitReached: "הגעתם למקסימום של 25 כללים. מחקו כלל קיים כדי להוסיף חדש.",
  loadFailed: "טעינת הכללים נכשלה.",
  addFailed: "הוספת הכלל נכשלה. נסו שוב.",
  updateFailed: "עדכון הכלל נכשל. נסו שוב.",
  deleteFailed: "מחיקת הכלל נכשלה. נסו שוב.",
  ruleAdded: "הכלל נוסף בהצלחה",
  ruleUpdated: "הכלל עודכן בהצלחה",
  ruleDeleted: "הכלל נמחק",
  confirmDeleteRule: "האם למחוק את הכלל?",
  editRule: "עריכת כלל",
  deleteRule: "מחיקת כלל",
};

// Tab labels for the two rule categories in the settings sheet.
export const RULES_TABS = {
  chat: "כללי צ'אט",
  validation: "בדיקת מסמכים",
};

// Copy for the document-validation rules tab (the chat tab reuses SETTINGS_TEXT).
export const VALIDATION_RULES_TEXT = {
  description: "כללים אלו ייבדקו מול המסמכים שהמשתמשת מעלה לתיק",
  effectHint: "הבדיקה רצה על המסמכים המחולצים של הלקוח, לפי בקשה",
  addPlaceholder: "לדוגמה: חייב להיות תלוש שכר מ-3 החודשים האחרונים",
  emptyState: "אין כללי בדיקה עדיין. הוסיפו כלל כדי לבדוק מסמכים.",
};

// The document-validation report panel, shown under a client's documents.
export const VALIDATION_TEXT = {
  run: "בדיקת מסמכים מול הכללים",
  running: "בודק...",
  skipped: "לא הוגדרו כללי בדיקת מסמכים. הוסיפו כלל בהגדרות כדי להפעיל בדיקה.",
  empty: "אין תוצאות.",
  failed: "בדיקת המסמכים נכשלה. נסו שוב.",
  disclaimer: "בדיקת עזר — יש לאמת מול המסמכים עצמם.",
  evidenceLabel: "נמצא:",
  statusPass: "תקין",
  statusFail: "בעיה",
  statusUncertain: "לא ודאי",
};

// The automatic post-upload flow: inline staged indicator + final report dialog.
export const UPLOAD_FLOW_TEXT = {
  stepUpload: "המסמכים עלו בהצלחה",
  stepExtract: "מתבצע חילוץ ברקע",
  stepValidate: "מתבצעת בדיקה של הכללים המוגדרים",
  doneTitle: "הכל הסתיים בהצלחה",
  uploadsFailedTitle: "חלק מהמסמכים נכשלו בהעלאה",
  reportHeading: "דוח בדיקת מסמכים",
  noRules: "לא הוגדרו כללי בדיקת מסמכים.",
  validationError: "בדיקת הכללים נכשלה. אפשר להריץ שוב מכפתור בדיקת המסמכים.",
  validationOnlyTitle: "דוח בדיקת מסמכים",
  validationOnlySubtitle: "הבדיקה רצה על המסמכים שכבר חולצו בתיק",
};

export const CLIENT_EDIT_TEXT = {
  title: "עריכת פרטי לקוח",
  description: "ההערות נשלחות לקאיה כחלק מהקשר השיחה על הלקוח.",
  notesLabel: "הערות",
  notesPlaceholder: "לדוגמה: עצמאי, מבקש מסלול קל\"צ, הון עצמי 400 אלף",
  save: "שמירה",
  saving: "שומר...",
  saved: "פרטי הלקוח עודכנו",
  failed: "עדכון פרטי הלקוח נכשל.",
};

export const ERROR_BOUNDARY_TEXT = {
  title: "משהו השתבש.",
  hint: "נסו לרענן את הדף.",
  reload: "רענון הדף",
};

export const HELP_TEXT = {
  open: "עזרה ויצירת קשר",
  title: "עזרה",
  description: "מדריכים קצרים, קיצורי מקלדת ודרכים ליצור קשר.",
  introTitle: "איך אפשר לעזור?",
  introText: "מתחילים מהסיור — שתי דקות, ואתם מכירים את כל המסך.",
  guidesHeading: "מדריכים",
  noGuides: "המדריכים יעלו בקרוב.",
  contactHeading: "צריכים עזרה אישית?",
  shortcutsHeading: "קיצורי מקלדת",
  back: "חזרה",
  prev: "הקודם",
  next: "הבא",
  finish: "סיום",
  counter: (current: number, total: number) => `${current} מתוך ${total}`,
  imageAlt: (title: string, n: number) => `${title}, שלב ${n}`,
  stepsCount: (n: number) => `${n} צעדים`,
  readMinutes: (n: number) => `קריאה של ${n === 1 ? "דקה" : `${n} דקות`}`,
  documentMeta: "עמוד אחד · להורדה",
  download: "הורדה",
  goToStep: (n: number) => `מעבר לצעד ${n}`,
  loginHowItWorks: "איך זה עובד?",
  loginContact: "יצירת קשר",
};

// Keyboard shortcuts listed in the help area. Keys render as keycaps (LTR).
export const SHORTCUTS: { keys: string[]; label: string }[] = [
  { keys: ["Ctrl", "K"], label: "חיפוש לקוח או פעולה" },
  { keys: ["Enter"], label: "שליחת הודעה" },
  { keys: ["Shift", "Enter"], label: "שורה חדשה בהודעה" },
  { keys: ["Esc"], label: "סגירת חלון" },
];

export const CONTACT_TEXT = {
  name: "יהודה כהנא",
  role: "פיתוח ותמיכה · kay.ai",
  pitch: "שאלה, תקלה או רעיון לשיפור — מוזמנים לפנות ישירות.",
  initials: "יכ",
  call: "התקשרות",
  whatsapp: "וואטסאפ",
  email: "מייל",
  linkedin: "לינקדאין",
};
