import { useState } from "react";
import { getClient } from "../api";
import type { Client } from "../types/client";
import { useClients } from "../context/ClientsContext";
import { isDocDeleted, stripDeletedDocs } from "@/lib/deletedDocs";

// Polls a freshly uploaded document until its background extraction resolves
// (success or error), refreshing the shared clients list on every tick. The
// ~90s window exceeds the worst-case backend time (Gemini retries + Claude
// fallback); a document still pending after that is flagged as timed out so
// the row can offer a manual re-extract.
export function useExtractionPoll() {
  const { setClients } = useClients();
  const [timedOutDocIds, setTimedOutDocIds] = useState<string[]>([]);

  function clearDocTimeout(docId: string) {
    setTimedOutDocIds((prev) => prev.filter((id) => id !== docId));
  }

  async function refreshClient(clientId: string): Promise<Client | null> {
    try {
      const client = stripDeletedDocs<Client>(await getClient(clientId));
      setClients((prev) => prev.map((c) => (c.id === client.id ? client : c)));
      return client;
    } catch {
      return null;
    }
  }

  async function pollExtraction(clientId: string, docId: string, attempts = 30) {
    let doc: Client["documents"][number] | undefined;
    for (let i = 0; i < attempts; i++) {
      await new Promise((r) => setTimeout(r, 3000));
      if (isDocDeleted(docId)) return;
      const client = await refreshClient(clientId);
      doc = client?.documents.find((d) => d.id === docId);
      if (doc?.extractedData) {
        clearDocTimeout(docId);
        return;
      }
    }
    if (doc) setTimedOutDocIds((prev) => (prev.includes(docId) ? prev : [...prev, docId]));
  }

  return { pollExtraction, timedOutDocIds, clearDocTimeout };
}
