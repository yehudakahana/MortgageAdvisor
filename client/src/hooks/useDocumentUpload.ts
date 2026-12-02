import { useState, useRef } from "react";
import { reExtractDocument, uploadDocument, getValidation } from "../api";
import type { ValidationReport } from "../api";
import type { Client } from "../types/client";
import { useClients } from "../context/ClientsContext";
import { useExtractionPoll } from "./useExtractionPoll";
import { formatUploadError, type FlowReport, type FlowStage, type UploadResult } from "@/lib/uploadFlow";

export type { FlowReport, FlowStage, UploadResult } from "@/lib/uploadFlow";

// Document upload (file picker or drag-and-drop), extraction polling, and the
// document check against the advisor's rules — automatic after an upload, or
// on demand from the client's toolbar.
export function useDocumentUpload(selectedId: string | null) {
  const { clients, setClients } = useClients();
  const [uploadType, setUploadType] = useState<string>("paystub");
  const [uploadProgress, setUploadProgress] = useState<{ current: number; total: number } | null>(null);
  const [flowStage, setFlowStage] = useState<FlowStage>("idle");
  const [flowReport, setFlowReport] = useState<FlowReport | null>(null);
  const [reExtractingId, setReExtractingId] = useState<string | null>(null);
  const { pollExtraction, timedOutDocIds, clearDocTimeout } = useExtractionPoll();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const selectedIdRef = useRef(selectedId);
  selectedIdRef.current = selectedId;

  // Stale-selection guard: the user switched clients mid-flow, so drop the flow
  // silently rather than popping a dialog under the wrong client.
  function abandoned(clientId: string): boolean {
    if (selectedIdRef.current === clientId) return false;
    setFlowStage("idle");
    return true;
  }

  async function validate(clientId: string, uploads: UploadResult[]) {
    setFlowStage("validating");
    let validation: ValidationReport | null = null;
    let validationError = false;
    try {
      validation = await getValidation(clientId);
    } catch {
      validationError = true;
    }
    if (abandoned(clientId)) return;
    setFlowReport({ uploads, validation, validationError });
    setFlowStage("done");
  }

  async function handleFiles(files: File[]) {
    if (files.length === 0 || !selectedId || uploadProgress) return;
    const clientId = selectedId;
    setFlowReport(null);
    setFlowStage("uploading");

    let knownIds = new Set(clients.find((c) => c.id === clientId)?.documents.map((d) => d.id) ?? []);
    const uploads: UploadResult[] = [];
    const newDocIds: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setUploadProgress({ current: i + 1, total: files.length });
      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("type", uploadType);
        const updated: Client = await uploadDocument(clientId, formData);
        setClients((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
        const newDoc = updated.documents.find((d) => !knownIds.has(d.id));
        knownIds = new Set(updated.documents.map((d) => d.id));
        if (newDoc) newDocIds.push(newDoc.id);
        uploads.push({ filename: file.name, ok: true });
      } catch (err) {
        uploads.push({ filename: file.name, ok: false, reason: formatUploadError(err) });
      }
    }
    setUploadProgress(null);
    if (abandoned(clientId)) return;

    // Nothing extracted (every upload failed): report the uploads and stop.
    if (newDocIds.length === 0) {
      setFlowReport({ uploads, validation: null, validationError: false });
      setFlowStage("done");
      return;
    }
    setFlowStage("extracting");
    await Promise.all(newDocIds.map((id) => pollExtraction(clientId, id)));
    if (abandoned(clientId)) return;
    await validate(clientId, uploads);
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    void handleFiles(files);
  }

  // On-demand document check for the selected client (toolbar button).
  async function runValidation() {
    if (!selectedId || flowStage !== "idle") return;
    setFlowReport(null);
    await validate(selectedId, []);
  }

  function closeReport() {
    setFlowReport(null);
    setFlowStage("idle");
  }

  async function handleReExtract(docId: string) {
    if (!selectedId) return;
    setReExtractingId(docId);
    clearDocTimeout(docId);
    try {
      const updated: Client = await reExtractDocument(selectedId, docId);
      setClients((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    } catch {
      // Keep the existing error state so the user can try again.
    } finally {
      setReExtractingId(null);
    }
  }

  return {
    uploadType, setUploadType,
    isUploading: uploadProgress !== null, uploadProgress,
    flowStage, flowReport, closeReport, runValidation,
    handleFileSelect, handleFiles, fileInputRef,
    handleReExtract, reExtractingId, timedOutDocIds,
    clearDocTimeout,
    resetUploadState: () => {
      setFlowReport(null);
      setFlowStage("idle");
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
  };
}
