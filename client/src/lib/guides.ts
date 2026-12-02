// Content of the help area. Images are generated from the real UI by
// `npm run guides` (scripts/guides/) — re-run it after any visual change; the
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
    summary: "שמונה צעדים קצרים — מהתיק הראשון ועד בדיקת מסמכים",
    steps: [
      { image: tour(1), mobileImage: tourMobile(1), title: "רשימת הלקוחות", text: "כל התיקים במקום אחד — בצד ימין במחשב, ובטלפון מאייקון האנשים שבראש המסך. מחפשים לפי שם או טלפון, ורואים כמה מסמכים יש בכל תיק." },
      { image: tour(2), mobileImage: tourMobile(2), title: "פותחים תיק", text: "לחיצה על לקוח פותחת את המסמכים שלו — וקאיה עוברת אוטומטית לשיחה על הלקוח הזה." },
      { image: tour(3), mobileImage: tourMobile(3), title: "מעלים מסמכים", text: "בוחרים סוג מסמך וגוררים קבצים לתיבה, או לוחצים כדי לבחור. אפשר PDF וגם צילום מהטלפון. החילוץ רץ ברקע." },
      { image: tour(4), mobileImage: tourMobile(4), title: "סיכום AI של מסמך", text: "כפתור הניצוצות בשורת המסמך מציג את מה שקאיה חילצה: הסכומים המרכזיים, פרטי המסמך והטקסט המלא." },
      { image: tour(5), mobileImage: tourMobile(5), title: "שואלים את קאיה", text: "כותבים שאלה חופשית או בוחרים הצעה מוכנה. כל תשובה מבוססת רק על המסמכים שבתיק — ואם משהו חסר, קאיה אומרת את זה." },
      { image: tour(6), mobileImage: tourMobile(6), title: "בדיקת מסמכים מול הכללים", text: "הכפתור ״בדיקת מסמכים״ בודק את התיק מול הדרישות שהגדרתם: תקין, בעיה או לא ודאי — עם הראיה מהמסמך." },
      { image: tour(7), mobileImage: tourMobile(7), title: "חיפוש מהיר", text: "מכל מקום: Ctrl+K במחשב (⌘K במק), או אייקון החיפוש בטלפון. מקלידים שם או טלפון ועוברים ישר לשיחה על הלקוח." },
      { image: tour(8), mobileImage: tourMobile(8), title: "כללים מותאמים", text: "בהגדרות קובעים איך קאיה עונה בצ'אט ואילו מסמכים חובה בתיק. הכללים נכנסים לתוקף מההודעה הבאה." },
    ],
  },
  {
    id: "overview",
    kind: "document",
    title: "kay.ai במבט אחד",
    summary: "עמוד אחד שמסביר מה קאיה עושה — אפשר להוריד ולשתף",
    image: "/guides/overview/1.png",
    downloadName: "kay-ai-overview.png",
  },
  {
    id: "questions",
    kind: "article",
    title: "איך לשאול את קאיה",
    summary: "דוגמאות לשאלות שמקבלות את התשובות הכי טובות",
    minutes: 1,
    sections: [
      { heading: "ממוקד או כללי", text: "כשתיק פתוח, קאיה עונה על הלקוח הזה בלבד. כדי לשאול על כל התיקים יחד, בוחרים ״כלל הלקוחות״ בראש הצ'אט." },
      { heading: "שאלות שעובדות טוב", text: "״מה השכר הנטו הממוצע לפי התלושים?״, ״אילו מסמכים חסרים לתיק?״, ״יש חריגות בדפי החשבון?״, ״תנסחי הודעה ללקוחה שתשלח תלושים של אוגוסט וספטמבר.״" },
      { heading: "כשקאיה לא יודעת", text: "אם המידע לא מופיע במסמכים, קאיה אומרת את זה במפורש ולא משלימה מהראש. זה סימן להעלות את המסמך החסר." },
      { heading: "שיחה חדשה", text: "״שיחה חדשה״ מנקה את ההקשר. השיחה נשמרת אם מרעננים את הדף, ונמחקת כשסוגרים את הלשונית או מתנתקים." },
    ],
  },
  {
    id: "rules",
    kind: "article",
    title: "כללים מותאמים",
    summary: "איך מלמדים את קאיה לעבוד כמו המשרד שלכם",
    minutes: 2,
    sections: [
      { heading: "שני סוגי כללים", text: "בהגדרות יש שתי לשוניות: כללי צ'אט — איך קאיה עונה; ובדיקת מסמכים — דרישות שהתיק צריך לעמוד בהן." },
      { heading: "כללי צ'אט", text: "לדוגמה: ״תמיד לציין את המסלול המומלץ בתחילת התשובה״. הכלל משפיע מההודעה הבאה, בכל התיקים." },
      { heading: "כללי בדיקת מסמכים", text: "לדוגמה: ״חייבים תלושי שכר מ-3 החודשים האחרונים״. הבדיקה רצה אוטומטית אחרי כל העלאה, ואפשר להריץ אותה בכל רגע מהכפתור ״בדיקת מסמכים״." },
      { heading: "קריאת הדוח", text: "לכל כלל מופיע תקין, בעיה או לא ודאי, עם הראיה מהמסמך. ״לא ודאי״ אומר שלא היה מספיק מידע כדי להכריע. זו בדיקת עזר — תמיד מאמתים מול המסמך עצמו." },
    ],
  },
  {
    id: "privacy",
    kind: "article",
    title: "פרטיות ואבטחה",
    summary: "איפה המסמכים נשמרים ומי יכול לראות אותם",
    minutes: 1,
    sections: [
      { heading: "כל יועץ — התיקים שלו", text: "כל חשבון רואה רק את הלקוחות והמסמכים שלו. אין דרך לגשת לתיק של חשבון אחר." },
      { heading: "אחסון פרטי", text: "הקבצים נשמרים באחסון פרטי ומוצגים רק דרך קישור זמני שתוקפו פג אחרי 15 דקות." },
      { heading: "השיחות", text: "היסטוריית הצ'אט נשמרת רק בלשונית הדפדפן, ונמחקת כשסוגרים אותה או מתנתקים." },
      { heading: "מצב אורח", text: "חשבון אורח מיועד להדגמה בלבד, עם נתונים פיקטיביים. כל מה שנוצר בו נמחק אוטומטית אחרי 24 שעות." },
    ],
  },
];
