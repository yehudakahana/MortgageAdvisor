import { ClientModel } from "../models/Client";
import { Document } from "../types";

// Helpers shared by the upload and re-extract flows.

// busboy (via multer) decodes multipart filenames as latin1, so UTF-8 names —
// typically Hebrew here — arrive as mojibake ("×§×××¥ ..."). Re-encode the
// latin1 bytes back to UTF-8 to recover the original name. If the string already
// contains chars outside the latin1 range it was decoded correctly, so leave it.
export function decodeOriginalName(name: string): string {
  if (/[^\x00-\xff]/.test(name)) return name;
  return Buffer.from(name, "latin1").toString("utf8");
}

// LLM/provider errors often arrive as a JSON blob (e.g. Gemini's
// {"error":{"code":503,"message":"...high demand..."}}). Surface the human
// message when present so the client can show something readable.
// Shared with documentController (re-extract flow).
export function formatExtractionError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  try {
    const parsed = JSON.parse(raw);
    const message = parsed?.error?.message;
    if (typeof message === "string" && message.trim()) return message;
  } catch {
    // not JSON — fall through to the raw string
  }
  return raw;
}

// Patch only the matching embedded document's extractedData via the positional
// operator. Shared by the upload (background) and re-extract flows.
export function setExtraction(clientId: string, docId: string, data: Document["extractedData"]) {
  return ClientModel.findOneAndUpdate(
    { id: clientId, "documents.id": docId },
    { $set: { "documents.$.extractedData": data } },
    { returnDocument: "after" }
  );
}
