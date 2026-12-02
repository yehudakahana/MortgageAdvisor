import "./testEnv";
import { randomUUID } from "crypto";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { app } from "../app";
import { ClientModel } from "../models/Client";
import { UserSettingsModel } from "../models/UserSettings";

// Backend for `npm run guides` (scripts/guides/capture.mjs): the real app on a
// throwaway in-memory MongoDB, seeded with ENTIRELY FICTIONAL clients so the
// help-area screenshots show a realistic, populated workspace. The real
// MONGO_URI is never read; nothing outlives the process.
const PORT = Number(process.env.GUIDES_BACKEND_PORT ?? 3003);
const USER = "testuser"; // matches ALLOWED_USERS in testEnv.ts

const BY_GEMINI = { provider: "gemini", model: "gemini-3.8-flash" };

function doc(type: string, filename: string, daysAgo: number, extractedData?: unknown) {
  return {
    id: randomUUID(),
    type,
    filename,
    key: `uploads/demo/${randomUUID()}.pdf`,
    mimetype: "application/pdf",
    uploadedAt: new Date(Date.now() - daysAgo * 86_400_000),
    extractedData,
  };
}

async function seed(): Promise<void> {
  await ClientModel.create({
    id: randomUUID(),
    userId: USER,
    name: "דנה כהן",
    phone: "050-1234567",
    email: "dana@example.com",
    notes: "שכירה, מבקשת מסלול משולב",
    documents: [
      doc("paystub", "תלוש שכר אוקטובר.pdf", 3, {
        structuredFields: {
          employeeName: "דנה כהן",
          employer: 'חברת הדגמה בע"מ',
          period: "10/2026",
          grossSalary: "18,300 ₪",
          netSalary: "12,450 ₪",
        },
        rawText: "תלוש שכר לדוגמה (נתונים פיקטיביים)",
        extractedBy: BY_GEMINI,
      }),
      doc("bank_statement", "עו״ש ספטמבר.pdf", 3, {
        structuredFields: { accountHolder: "דנה כהן", period: "09/2026", closingBalance: "8,920 ₪" },
        rawText: "דף חשבון לדוגמה (נתונים פיקטיביים)",
        extractedBy: BY_GEMINI,
      }),
      doc("id_card", "תעודת זהות.pdf", 2),
    ],
  });
  const others: [string, string, number][] = [
    ["יוסי לוי", "052-7654321", 2],
    ["מיכל אברהם", "054-1112233", 4],
    ["אבי ונועה שטרן", "053-9988776", 1],
    ["רונית מזרחי", "058-4455667", 0],
  ];
  for (const [name, phone, docs] of others) {
    await ClientModel.create({
      id: randomUUID(),
      userId: USER,
      name,
      phone,
      documents: Array.from({ length: docs }, (_, i) =>
        doc("paystub", `תלוש ${i + 1}.pdf`, 10, { structuredFields: {}, rawText: "-", extractedBy: BY_GEMINI })
      ),
    });
  }
  await UserSettingsModel.create({
    username: USER,
    customKnowledge: [
      { id: randomUUID(), text: "תמיד לציין את המסלול המומלץ בתחילת התשובה", category: "chat" },
      { id: randomUUID(), text: "לפרט סכומים בשקלים עם הפרדת אלפים", category: "chat" },
      { id: randomUUID(), text: "חייבים תלושי שכר מ-3 החודשים האחרונים", category: "document_validation" },
    ],
  });
}

async function main(): Promise<void> {
  const mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri("kay-guides"));
  await seed();
  app.listen(PORT, () => console.log(`[guides] backend ready on http://localhost:${PORT}`));
}

main().catch((err) => {
  console.error("[guides] server failed to start:", err);
  process.exit(1);
});
