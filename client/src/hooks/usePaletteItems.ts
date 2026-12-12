import { useMemo } from "react";
import { CircleHelp, LogOut, MessagesSquare, Settings, SquarePen, User, type LucideIcon } from "lucide-react";
import { PALETTE_TEXT } from "@/lib/strings";
import { focusChatOnClient, requestNewConversation } from "@/lib/chatEvents";
import { useClients } from "../context/ClientsContext";
import { useAuth } from "../auth/AuthContext";

export interface PaletteItem {
  id: string;
  group: string;
  label: string;
  // Text matched by the filter (label plus extra keys such as the phone).
  search: string;
  meta?: string;
  icon: LucideIcon;
  run: () => void;
}

// Everything the command palette can do: jump the chat to a client, or run an
// app-level action. Clients come first - that's what advisors search for.
export function usePaletteItems({ onOpenSettings, onOpenHelp }: { onOpenSettings: () => void; onOpenHelp: () => void }) {
  const { clients } = useClients();
  const { logout } = useAuth();

  return useMemo<PaletteItem[]>(() => {
    const clientItems: PaletteItem[] = clients.map((c) => ({
      id: `client-${c.id}`,
      group: PALETTE_TEXT.clientsGroup,
      label: PALETTE_TEXT.chatWith(c.name),
      search: `${c.name} ${c.phone}`,
      meta: c.phone,
      icon: User,
      run: () => focusChatOnClient(c.id),
    }));
    const actions: PaletteItem[] = [
      { id: "new", label: PALETTE_TEXT.newConversation, icon: SquarePen, run: requestNewConversation },
      { id: "global", label: PALETTE_TEXT.globalChat, icon: MessagesSquare, run: () => focusChatOnClient("") },
      { id: "settings", label: PALETTE_TEXT.openSettings, icon: Settings, run: onOpenSettings },
      { id: "help", label: PALETTE_TEXT.openHelp, icon: CircleHelp, run: onOpenHelp },
      { id: "logout", label: PALETTE_TEXT.logout, icon: LogOut, run: logout },
    ].map((a) => ({ ...a, group: PALETTE_TEXT.actionsGroup, search: a.label }));
    return [...clientItems, ...actions];
  }, [clients, logout, onOpenSettings, onOpenHelp]);
}
