import { useState } from "react";
import { CircleHelp, EllipsisVertical, LogOut, Moon, Search, Settings, ShieldCheck, Sun, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ADMIN_TEXT, APP_TEXT, HELP_TEXT, PALETTE_TEXT, SETTINGS_TEXT } from "@/lib/strings";
import { isDarkActive, setTheme } from "@/lib/theme";
import { useAuth } from "../../auth/AuthContext";
import GuestBadge from "../GuestBadge";
import BrandMark from "./BrandMark";
import HeaderActionsSheet, { type HeaderAction } from "./HeaderActionsSheet";

interface Props {
  onOpenPalette: () => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  // Superadmin only: opens user management. Omitted for everyone else.
  onOpenAdmin?: () => void;
  // Mobile only: the clients list lives in a drawer.
  onOpenClients?: () => void;
}

// Quiet app bar: brand on the start side, search in the middle, a few icon
// actions on the end. Neutral surface + hairline border - no gradient, no
// shadow - so the conversation, not the chrome, carries the screen. On phones
// the secondary actions fold into one "more" sheet so the row never overflows.
export default function AppHeader({ onOpenPalette, onOpenSettings, onOpenHelp, onOpenAdmin, onOpenClients }: Props) {
  const { username, isGuest, logout } = useAuth();
  const [dark, setDark] = useState(isDarkActive);
  const [moreOpen, setMoreOpen] = useState(false);

  function toggleTheme() {
    setTheme(dark ? "light" : "dark");
    setDark(!dark);
  }

  const actions: HeaderAction[] = [
    { label: dark ? APP_TEXT.themeToLight : APP_TEXT.themeToDark, icon: dark ? Sun : Moon, onClick: toggleTheme },
    { label: HELP_TEXT.open, icon: CircleHelp, onClick: onOpenHelp },
    { label: SETTINGS_TEXT.openSettings, icon: Settings, onClick: onOpenSettings },
    ...(onOpenAdmin ? [{ label: ADMIN_TEXT.open, icon: ShieldCheck, onClick: onOpenAdmin }] : []),
    { label: APP_TEXT.logout, icon: LogOut, onClick: logout },
  ];

  return (
    <TooltipProvider delayDuration={300}>
      <header className="flex h-14 shrink-0 items-center gap-3 border-b bg-card px-4 max-md:px-2 max-sm:gap-1">
        {onOpenClients && (
          <Button variant="ghost" size="icon" onClick={onOpenClients} aria-label={APP_TEXT.openClientsPanel} className="h-11 w-11">
            <Users className="h-[18px] w-[18px]" strokeWidth={1.5} />
          </Button>
        )}
        <div className="flex shrink-0 items-center gap-2.5">
          <BrandMark />
          <span className="text-[15px] font-semibold tracking-tight">{APP_TEXT.title}</span>
          <span className="text-sm text-muted-foreground max-lg:hidden">{APP_TEXT.tagline}</span>
          <GuestBadge className="sm:hidden" />
        </div>

        <button
          type="button"
          onClick={onOpenPalette}
          className="mx-auto flex h-9 w-full min-w-0 max-w-sm items-center gap-2 rounded-lg border bg-background px-3 text-sm text-muted-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring max-sm:me-0 max-sm:h-11 max-sm:w-11 max-sm:justify-center max-sm:border-0 max-sm:bg-transparent max-sm:px-0"
          aria-label={PALETTE_TEXT.open}
          aria-keyshortcuts="Control+K Meta+K"
        >
          <Search className="h-4 w-4 shrink-0" strokeWidth={1.5} />
          <span className="flex-1 truncate text-start max-sm:hidden">{PALETTE_TEXT.placeholder}</span>
          <kbd dir="ltr" className="rounded border bg-muted px-1.5 font-sans text-[11px] text-muted-foreground max-md:hidden">
            {PALETTE_TEXT.shortcut}
          </kbd>
        </button>

        <div className="flex shrink-0 items-center gap-1">
          <GuestBadge className="max-sm:hidden" />
          {username && !isGuest && (
            <span className="me-1 text-sm text-muted-foreground max-md:hidden" title={APP_TEXT.signedInAs(username)}>
              {username}
            </span>
          )}
          {actions.map(({ label, icon: Icon, onClick }) => (
            <Tooltip key={label}>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={onClick} aria-label={label} className="h-9 w-9 text-muted-foreground hover:text-foreground max-md:h-11 max-md:w-11 max-sm:hidden">
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{label}</TooltipContent>
            </Tooltip>
          ))}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMoreOpen(true)}
            aria-label={APP_TEXT.moreActions}
            aria-haspopup="dialog"
            className="h-11 w-11 text-muted-foreground hover:text-foreground sm:hidden"
          >
            <EllipsisVertical className="h-[18px] w-[18px]" strokeWidth={1.5} />
          </Button>
        </div>
      </header>
      <HeaderActionsSheet open={moreOpen} onOpenChange={setMoreOpen} actions={actions} username={username} isGuest={isGuest} />
    </TooltipProvider>
  );
}
