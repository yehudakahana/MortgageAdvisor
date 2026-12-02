import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { server } from "../test/setup";
import CommandPalette from "./CommandPalette";
import { AuthProvider } from "../auth/AuthContext";
import { ClientsProvider } from "../context/ClientsContext";
import { PALETTE_TEXT } from "@/lib/strings";

const clients = [
  { id: "c1", name: "דנה כהן", phone: "050-1111111", email: "", documents: [] },
  { id: "c2", name: "יוסי לוי", phone: "052-2222222", email: "", documents: [] },
];

function renderPalette(onOpenSettings = vi.fn()) {
  server.use(http.get("*/api/clients", () => HttpResponse.json(clients)));
  render(
    <AuthProvider>
      <ClientsProvider>
        <CommandPalette open onOpenChange={() => {}} onOpenSettings={onOpenSettings} onOpenHelp={() => {}} />
      </ClientsProvider>
    </AuthProvider>
  );
}

describe("CommandPalette", () => {
  it("lists clients and filters them by name or phone", async () => {
    renderPalette();
    expect(await screen.findByText(PALETTE_TEXT.chatWith("דנה כהן"))).toBeTruthy();
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "052" } });
    expect(screen.queryByText(PALETTE_TEXT.chatWith("דנה כהן"))).toBeNull();
    expect(screen.getByText(PALETTE_TEXT.chatWith("יוסי לוי"))).toBeTruthy();
  });

  it("runs the highlighted action on Enter", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const onOpenSettings = vi.fn();
    renderPalette(onOpenSettings);
    await screen.findByText(PALETTE_TEXT.chatWith("דנה כהן"));
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: PALETTE_TEXT.openSettings } });
    fireEvent.keyDown(input, { key: "Enter" });
    vi.runAllTimers();
    expect(onOpenSettings).toHaveBeenCalledOnce();
    vi.useRealTimers();
  });
});
