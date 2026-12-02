import type { ValidationReport } from "@/api";
import { DOCUMENTS_TEXT } from "@/lib/strings";

// Outcome of a single file within an upload batch, shown in the final dialog.
export interface UploadResult {
  filename: string;
  ok: boolean;
  reason?: string;
}

// Live stage of the automatic post-upload flow, surfaced inline as a progress
// indicator: upload -> background extraction -> validation against rules.
export type FlowStage = "idle" | "uploading" | "extracting" | "validating" | "done";

// Everything the end-of-flow dialog shows: per-file upload outcomes plus the
// validation report (null when the validation call itself failed). `uploads`
// is empty when the advisor ran the document check on demand.
export interface FlowReport {
  uploads: UploadResult[];
  validation: ValidationReport | null;
  validationError: boolean;
}

// File types the extraction pipeline reads well: PDFs and phone photos. The
// backend validates magic bytes regardless; this only shapes the picker.
export const UPLOAD_ACCEPT = "application/pdf,image/jpeg,image/png,image/webp,.pdf,.jpg,.jpeg,.png,.webp";

export function formatUploadError(err: unknown): string {
  if (err instanceof TypeError) return DOCUMENTS_TEXT.networkError;
  if (err instanceof Error && err.message) return err.message;
  return DOCUMENTS_TEXT.uploadFailed;
}
