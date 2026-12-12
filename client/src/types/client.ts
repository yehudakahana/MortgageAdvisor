export interface Document {
  id: string;
  type: string;
  filename: string;
  // Resolved MIME of the stored file; used to decide inline preview vs download.
  mimetype?: string;
  uploadedAt: string;
  // Set asynchronously by the backend after Gemini extraction. Absent while
  // pending, { error } on failure, otherwise the extracted blob on success.
  extractedData?: {
    structuredFields?: unknown;
    rawText?: unknown;
    error?: string;
    // Which model produced this extraction (fallbacks included).
    extractedBy?: { provider: string; model: string; usedFallback?: boolean };
  } | null;
}

// Only PDFs and images render inline in a browser tab; Word/Excel files can
// only be downloaded. Legacy records may lack `mimetype`, so fall back to the
// filename extension. Used to decide whether to offer an inline "view" action.
export function canPreviewInline(doc: Document): boolean {
  const mt = doc.mimetype ?? "";
  if (mt === "application/pdf" || mt.startsWith("image/")) return true;
  if (mt) return false;
  return /\.(pdf|jpe?g|png|webp)$/i.test(doc.filename);
}

export type ExtractionStatus = "pending" | "success" | "error";

// Derive the user-facing extraction state of a document from its extractedData.
export function getExtractionStatus(doc: Document): ExtractionStatus {
  const ed = doc.extractedData;
  if (!ed) return "pending";
  if (ed.error) return "error";
  return "success";
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
  notes?: string;
  documents: Document[];
}

export const DOC_TYPE_LABELS: Record<string, string> = {
  paystub: "תלוש שכר",
  bank_statement: "דף חשבון",
  id_card: "תעודת זהות",
  other: "אחר",
};

// Category color as a small dot (not a filled badge): color marks the kind of
// document, the label stays quiet text.
export const DOC_TYPE_DOT: Record<string, string> = {
  paystub: "bg-emerald-500",
  bank_statement: "bg-sky-500",
  id_card: "bg-amber-500",
  other: "bg-muted-foreground/50",
};

export function formatUploadDate(dateStr: string): string {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "";
  return `${d.getDate().toString().padStart(2, "0")}/${(d.getMonth() + 1).toString().padStart(2, "0")}`;
}
