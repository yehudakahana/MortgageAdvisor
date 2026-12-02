import { Request, Response } from "express";
import { randomUUID } from "crypto";
import { ClientModel } from "../models/Client";
import { Document } from "../types";
import { extractFromBuffer } from "../services/extractionService";
import {
  uploadObject,
  safeDeleteObject,
  buildContentDisposition,
} from "../services/storageService";
import { isDocumentType } from "../validation/validators";
import { decodeOriginalName, formatExtractionError, setExtraction } from "./documentHelpers";
import { refundGuestQuota } from "../services/guestQuotaService";
import { CLIENT_MESSAGES, DOCUMENT_MESSAGES, UPLOAD_MESSAGES } from "../constants/messages";
import { recordUsage } from "../services/usageService";

// guestUploadQuota charged this upload before the handler ran. A failed
// upload stored nothing, so give the unit back (best-effort, never masks the
// original error response).
async function refundUpload(req: Request): Promise<void> {
  if (!req.user?.isGuest) return;
  await refundGuestQuota(req.user.id, "upload").catch((err) =>
    console.error("[upload] quota refund failed:", err)
  );
}

// Verify ownership, upload to R2, then embed metadata on the client (never the
// binary). Ownership comes first so no request can write objects under another
// tenant's client prefix, even transiently.
export async function uploadDocument(req: Request, res: Response) {
  const file = req.file;
  const resolved = req.resolvedFile;
  if (!file || !resolved) return res.status(400).json({ error: UPLOAD_MESSAGES.noFile });

  const { clientId } = req.params;
  const userId = req.user?.id ?? "";
  const rawType = (req.body as Record<string, unknown>).type;
  let docType: Document["type"] = "other";
  if (rawType !== undefined) {
    if (!isDocumentType(rawType)) {
      await refundUpload(req);
      return res.status(400).json({ error: DOCUMENT_MESSAGES.invalidType });
    }
    docType = rawType;
  }

  try {
    if (!(await ClientModel.exists({ id: clientId, userId }))) {
      await refundUpload(req);
      return res.status(404).json({ error: CLIENT_MESSAGES.notFound });
    }
  } catch (err) {
    console.error("[upload] ownership lookup failed:", err);
    await refundUpload(req);
    return res.status(500).json({ error: CLIENT_MESSAGES.fetchFailed });
  }

  // Key extension comes from the RESOLVED mime, never the client filename.
  const uuid = randomUUID();
  const key = `uploads/${clientId}/${uuid}.${resolved.ext}`;
  const originalName = decodeOriginalName(file.originalname);

  try {
    await uploadObject({
      key,
      body: file.buffer,
      contentType: resolved.mime,
      contentDisposition: buildContentDisposition(resolved.mime, originalName),
    });
  } catch (err) {
    console.error("[upload] R2 upload failed:", err);
    await refundUpload(req);
    return res.status(500).json({ error: UPLOAD_MESSAGES.uploadFailed });
  }

  const doc: Document = {
    id: uuid,
    type: docType,
    filename: originalName,
    key,
    mimetype: resolved.mime,
    uploadedAt: new Date(),
  };

  let updated;
  try {
    // Scoped by userId: uploading to another user's client 404s like a
    // missing client (no existence leak).
    updated = await ClientModel.findOneAndUpdate(
      { id: clientId, userId },
      { $push: { documents: doc } },
      { returnDocument: "after" }
    );
  } catch (err) {
    console.error("[upload] failed to attach document:", err);
    await safeDeleteObject(key); // avoid an orphaned R2 object
    await refundUpload(req);
    return res.status(500).json({ error: UPLOAD_MESSAGES.saveFailed });
  }
  if (!updated) {
    // Deleted between the ownership check and the update.
    await safeDeleteObject(key);
    await refundUpload(req);
    return res.status(404).json({ error: CLIENT_MESSAGES.notFound });
  }
  res.status(201).json(updated);
  void recordUsage(req.user?.id ?? "", "upload");

  // Non-blocking background extraction — never delays the upload response.
  // Reuses the in-memory buffer, so no disk read is involved.
  void (async () => {
    try {
      const data = await extractFromBuffer(file.buffer, resolved.mime);
      await setExtraction(clientId, uuid, data);
      console.log(`[extraction] completed for doc ${uuid}`);
      void recordUsage(req.user?.id ?? "", "extraction_done");
    } catch (err) {
      const reason = formatExtractionError(err);
      console.error(`[extraction] failed for doc ${uuid}:`, reason);
      await setExtraction(clientId, uuid, { error: reason });
      void recordUsage(req.user?.id ?? "", "extraction_failed");
    }
  })();
}
