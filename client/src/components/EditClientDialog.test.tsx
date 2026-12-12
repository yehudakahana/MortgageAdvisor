import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { server } from "../test/setup";
import { ClientsProvider } from "../context/ClientsContext";
import EditClientDialog from "./EditClientDialog";
import { CLIENT_EDIT_TEXT } from "@/lib/strings";
import type { Client } from "../types/client";

const base: Client = { id: "c1", name: "דנה כהן", phone: "050-1234567", email: "", notes: "", documents: [] };

function renderDialog(client: Client) {
  server.use(http.get("*/api/clients", () => HttpResponse.json([base])));
  return render(
    <ClientsProvider>
      <EditClientDialog client={client} onClose={() => {}} />
    </ClientsProvider>
  );
}

describe("EditClientDialog", () => {
  it("keeps what the advisor typed when the list refreshes the same client", async () => {
    const { rerender } = renderDialog(base);
    const notes = await screen.findByLabelText(CLIENT_EDIT_TEXT.notesLabel);
    fireEvent.change(notes, { target: { value: "עצמאית, הון עצמי 400 אלף" } });

    // Extraction polling replaces the client object (same id, new reference).
    rerender(
      <ClientsProvider>
        <EditClientDialog client={{ ...base, documents: [] }} onClose={() => {}} />
      </ClientsProvider>
    );
    expect((screen.getByLabelText(CLIENT_EDIT_TEXT.notesLabel) as HTMLTextAreaElement).value).toBe(
      "עצמאית, הון עצמי 400 אלף"
    );
  });
});
