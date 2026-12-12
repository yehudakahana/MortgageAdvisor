import { useState } from "react";
import Chat from "./components/chat/Chat";
import ClientPanel from "./components/ClientPanel";
import CommandPalette from "./components/CommandPalette";
import GuestWelcomeDialog from "./components/GuestWelcomeDialog";
import HelpSheet from "./components/help/HelpSheet";
import AppHeader from "./components/layout/AppHeader";
import SettingsSheet from "./components/SettingsSheet";
import AdminSheet from "./components/admin/AdminSheet";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { CLIENTS_TEXT } from "@/lib/strings";
import { ClientsProvider } from "./context/ClientsContext";
import { GuestModeProvider } from "./context/GuestModeContext";
import { useMediaQuery } from "./hooks/useMediaQuery";
import { useHotkey } from "./hooks/useHotkey";
import { useAuth } from "./auth/AuthContext";

// App shell: quiet header, clients sidebar on the start side (right in RTL -
// where the eye starts), the conversation as the main surface. On mobile the
// sidebar becomes a drawer. ClientPanel mounts in exactly one place to avoid
// double data fetching.
export default function App() {
  const { role } = useAuth();
  const isSuperadmin = role === "superadmin";
  const isDesktop = useMediaQuery("(min-width: 900px)");
  const [panelOpen, setPanelOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  // Ctrl/Cmd+K anywhere - the cmdk convention.
  useHotkey("k", () => setPaletteOpen((open) => !open));

  return (
    <GuestModeProvider>
      <ClientsProvider>
        <div className="flex h-dvh flex-col">
          <AppHeader
            onOpenPalette={() => setPaletteOpen(true)}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenHelp={() => setHelpOpen(true)}
            onOpenAdmin={isSuperadmin ? () => setAdminOpen(true) : undefined}
            onOpenClients={isDesktop ? undefined : () => setPanelOpen(true)}
          />
          <main className="flex min-h-0 flex-1">
            {isDesktop ? (
              <ClientPanel />
            ) : (
              <Sheet open={panelOpen} onOpenChange={setPanelOpen}>
                <SheetContent side="start" className="w-[22rem] max-w-[90vw] p-0">
                  <SheetTitle className="sr-only">{CLIENTS_TEXT.title}</SheetTitle>
                  <ClientPanel variant="drawer" />
                </SheetContent>
              </Sheet>
            )}
            <Chat />
          </main>
          <CommandPalette
            open={paletteOpen}
            onOpenChange={setPaletteOpen}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenHelp={() => setHelpOpen(true)}
          />
        </div>
        <SettingsSheet open={settingsOpen} onOpenChange={setSettingsOpen} />
        <HelpSheet open={helpOpen} onOpenChange={setHelpOpen} />
        {isSuperadmin && <AdminSheet open={adminOpen} onOpenChange={setAdminOpen} />}
        <GuestWelcomeDialog />
      </ClientsProvider>
    </GuestModeProvider>
  );
}
