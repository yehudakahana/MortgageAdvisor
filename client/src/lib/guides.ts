// Content of the help area. Images are generated from the real UI by
// `npm run guides` (scripts/guides/). Re-run it after any visual change; the
// step order here must match scripts/guides/tour.mjs.
//
// Three kinds of guide:
// - tour:     annotated screenshots, each with its own short caption
// - document: one tall image to view and download (the product overview)
// - article:  short text sections, no images

export interface GuideStep {
  image: string;
  // Same step captured on a phone, served to small screens.
  mobileImage?: string;
  title: string;
  text: string;
}

export interface GuideSection {
  heading: string;
  text: string;
}

interface GuideBase {
  id: string;
  title: string;
  summary: string;
}

export type Guide =
  | (GuideBase & { kind: "tour"; steps: GuideStep[] })
  | (GuideBase & { kind: "document"; image: string; downloadName: string })
  | (GuideBase & { kind: "article"; minutes: number; sections: GuideSection[] });

const tour = (n: number) => `/guides/tour/${n}.png`;
const tourMobile = (n: number) => `/guides/tour/m/${n}.png`;

export const GUIDES: Guide[] = [
  {
    id: "tour",
    kind: "tour",
    title: "סיור במסך הראשי",
    summary: "שמונה צעדים קצרים, מהתיק הראשון ועד בדיקת מסמכים",
    steps: [
      { image: tour(1), mobileImage: tourMobile(1), title: "רשימת הלקוחות", text: "כל התיקים במקום אחד. במחשב הרשימה בצד ימין, ובטלפון היא נפתחת מאייקון האנשים למעלה. אפשר לחפש לפי שם או טלפון." },
      { image: tour(2), mobileImage: tourMobile(2), title: "פותחים תיק", text: "לוחצים על לקוח ורואים את המסמכים שלו. הצ'אט עובר לבד לשיחה על אותו לקוח." },
      { image: tour(3), mobileImage: tourMobile(3), title: "מעלים מסמכים", text: "בוחרים סוג מסמך וגוררים את הקבצים לתיבה, או לוחצים ובוחרים. אפשר PDF וגם צילום מהטלפון. החילוץ רץ ברקע, לא צריך לחכות." },
      { image: tour(4), mobileImage: tourMobile(4), title: "סיכום AI של מסמך", text: "כפתור הניצוצות בשורת המסמך מראה מה קאיה הוציאה ממנו: הסכומים החשובים, פרטי המסמך והטקסט המלא." },
      { image: tour(5), mobileImage: tourMobile(5), title: "שואלים את קאיה", text: "כותבים שאלה או לוחצים על אחת השאלות הנפוצות. קאיה עונה רק לפי המסמכים שבתיק, ואם חסר מידע היא אומרת את זה." },
      { image: tour(6), mobileImage: tourMobile(6), title: "בדיקת מסמכים מול הכללים", text: "הכפתור ״בדיקת מסמכים״ עובר על התיק מול הדרישות שהגדרתם. ליד כל דרישה תראו תקין, בעיה או לא ודאי, ומה נמצא במסמך." },
      { image: tour(7), mobileImage: tourMobile(7), title: "חיפוש מהיר", text: "Ctrl+K במחשב (⌘K במק) או אייקון החיפוש בטלפון. מקלידים שם או טלפון ועוברים ישר לשיחה על הלקוח." },
      { image: tour(8), mobileImage: tourMobile(8), title: "כללים מותאמים", text: "בהגדרות קובעים איך קאיה עונה ואילו מסמכים חייבים להיות בתיק. השינוי תופס מההודעה הבאה." },
    ],
  },
  {
    id: "overview",
    kind: "document",
    title: "kay.ai במבט אחד",
    summary: "עמוד אחד שמסביר מה קאיה עושה. אפשר להוריד ולשלוח הלאה",
    image: "/guides/overview/1.png",
    downloadName: "kay-ai-overview.png",
  },
  {
    id: "questions",
    kind: "article",
    title: "איך לשאול את קאיה",
    summary: "אילו שאלות עובדות הכי טוב",
    minutes: 1,
    sections: [
      { heading: "לקוח אחד או כולם", text: "כשתיק פתוח, קאיה עונה רק על הלקוח הזה. כדי לשאול על כל התיקים יחד, בוחרים ״כלל הלקוחות״ בראש הצ'אט." },
      { heading: "שאלות שעובדות טוב", text: "״מה השכר הנטו הממוצע לפי התלושים?״, ״אילו מסמכים חסרים לתיק?״, ״יש חריגות בדפי החשבון?״, ״תנסחי הודעה ללקוחה שתשלח תלושים של אוגוסט וספטמבר.״" },
      { heading: "כשקאיה לא יודעת", text: "אם משהו לא מופיע במסמכים, קאיה תגיד את זה ולא תשלים מהראש. בדרך כלל זה סימן שחסר מסמך בתיק." },
      { heading: "שיחה חדשה", text: "״שיחה חדשה״ מתחילה מאפס. השיחה נשמרת אם מרעננים את הדף, ונמחקת כשסוגרים את הלשונית או מתנתקים." },
    ],
  },
  {
    id: "rules",
    kind: "article",
    title: "כללים מותאמים",
    summary: "איך מתאימים את קאיה לדרך שבה אתם עובדים",
    minutes: 2,
    sections: [
      { heading: "שני סוגי כללים", text: "בהגדרות יש שתי לשוניות. כללי צ'אט קובעים איך קאיה עונה. כללי בדיקת מסמכים הם דרישות שהתיק צריך לעמוד בהן." },
      { heading: "כללי צ'אט", text: "לדוגמה: ״תמיד לציין את המסלול המומלץ בתחילת התשובה״. הכלל חל מההודעה הבאה, על כל התיקים." },
      { heading: "כללי בדיקת מסמכים", text: "לדוגמה: ״חייבים תלושי שכר מ-3 החודשים האחרונים״. הבדיקה רצה לבד אחרי כל העלאה, ואפשר להריץ אותה מתי שרוצים מהכפתור ״בדיקת מסמכים״." },
      { heading: "קריאת הדוח", text: "ליד כל כלל כתוב תקין, בעיה או לא ודאי, ומה נמצא במסמך. ״לא ודאי״ אומר שלא היה מספיק מידע כדי להחליט. זו בדיקת עזר, ותמיד כדאי להסתכל גם במסמך עצמו." },
    ],
  },
  {
    id: "privacy",
    kind: "article",
    title: "פרטיות ואבטחה",
    summary: "איפה המסמכים נשמרים ומי יכול לראות אותם",
    minutes: 1,
    sections: [
      { heading: "כל חשבון רואה רק את שלו", text: "אין דרך לראות לקוחות או מסמכים של חשבון אחר." },
      { heading: "אחסון פרטי", text: "הקבצים נשמרים באחסון פרטי ומוצגים רק דרך קישור זמני שתוקפו פג אחרי 15 דקות." },
      { heading: "השיחות", text: "היסטוריית הצ'אט נשמרת רק בלשונית הדפדפן, ונמחקת כשסוגרים אותה או מתנתקים." },
      { heading: "מצב אורח", text: "חשבון אורח מיועד להדגמה בלבד, עם נתונים פיקטיביים. כל מה שנוצר בו נמחק אוטומטית אחרי 24 שעות." },
    ],
  },
];
