import { apiError, authFetch, BASE, type LLMSource } from "./index";

// Client CRUD, documents (upload/view/re-extract/delete) and validation.

export async function getClients() {
  const res = await authFetch(`${BASE}/clients`);
  if (!res.ok) throw new Error("Failed to fetch clients");
  return res.json();
}

export async function getClient(id: string) {
  const res = await authFetch(`${BASE}/clients/${id}`);
  if (!res.ok) throw new Error("Failed to fetch client");
  return res.json();
}

// Upload a document for a client. Routes through BASE so it reaches the backend
// in production (a relative /api path would hit the static site and 405).
// On failure, throws with the server's error message (Hebrew, from
// UPLOAD_MESSAGES) so the UI can show the real reason per file.
export async function uploadDocument(clientId: string, form: FormData) {
  const res = await authFetch(`${BASE}/upload/${clientId}`, { method: "POST", body: form });
  if (!res.ok) {
    let message = "";
    try {
      const body = await res.json();
      if (typeof body?.error === "string") message = body.error;
    } catch {
      // non-JSON body (proxy/HTML error page) — leave message empty
    }
    throw new Error(message);
  }
  return res.json();
}

// Fetch a short-lived presigned URL for a document. mode "view" previews inline
// (PDF/image); "download" forces an attachment with the original filename.
export async function getDocumentUrl(
  clientId: string,
  docId: string,
  mode: "view" | "download" = "view"
) {
  const query = mode === "download" ? "?mode=download" : "";
  const res = await authFetch(`${BASE}/upload/${clientId}/${docId}/view${query}`);
  if (!res.ok) throw new Error("Failed to get document URL");
  return res.json() as Promise<{ url: string }>;
}

// Retry extraction for an already-uploaded document. Returns the updated client.
export async function reExtractDocument(clientId: string, docId: string) {
  const res = await authFetch(`${BASE}/upload/${clientId}/${docId}/re-extract`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Re-extract failed");
  return res.json();
}

// Delete a client; the backend also removes their stored files from R2.
// Throws with the HTTP status so callers can treat 404 as "already gone".
export async function deleteClient(id: string) {
  const res = await authFetch(`${BASE}/clients/${id}`, { method: "DELETE" });
  if (!res.ok) throw await apiError(res, "Failed to delete client");
  return res.json();
}

// Delete a single document (stored file + metadata). Returns the updated client.
// Throws with the HTTP status so callers can treat 404 as "already gone".
export async function deleteDocument(clientId: string, docId: string) {
  const res = await authFetch(`${BASE}/upload/${clientId}/${docId}`, { method: "DELETE" });
  if (!res.ok) throw await apiError(res, "Failed to delete document");
  return res.json();
}

export async function createClient(data: { name: string; phone: string; email?: string }) {
  const res = await authFetch(`${BASE}/clients`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  // Server message matters here: guest client-cap 403s carry Hebrew text.
  if (!res.ok) throw await apiError(res, "Failed to create client");
  return res.json();
}

// Partial update of a client's profile. Notes feed the chat context.
export async function updateClient(
  id: string,
  data: { name?: string; phone?: string; email?: string; notes?: string }
) {
  const res = await authFetch(`${BASE}/clients/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw await apiError(res, "Failed to update client");
  return res.json();
}

// --- Document validation ---------------------------------------------------
export type ValidationStatus = "pass" | "fail" | "uncertain";
export type ValidationResult = {
  id: string;
  rule: string;
  status: ValidationStatus;
  evidence: string;
  reason: string;
};
export type ValidationReport = {
  skipped: boolean;
  results: ValidationResult[];
  llm?: LLMSource;
  checkedAt?: string;
};

// Runs the advisor's document-validation rules against one client's extracted
// documents. { skipped: true } when the advisor has no validation rules.
export async function getValidation(clientId: string): Promise<ValidationReport> {
  const res = await authFetch(`${BASE}/validation/${clientId}`);
  if (!res.ok) throw await apiError(res, "Validation failed");
  return res.json() as Promise<ValidationReport>;
}
