import { useState } from "react";
import { CircleHelp, LogOut, Moon, Search, Settings, Sun, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { APP_TEXT, HELP_TEXT, PALETTE_TEXT, SETTINGS_TEXT } from "@/lib/strings";
import { isDarkActive, setTheme } from "@/lib/theme";
import { useAuth } from "../../auth/AuthContext";
import GuestBadge from "../GuestBadge";
import BrandMark from "./BrandMark";

interface Props {
  onOpenPalette: () => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  // Mobile only: the clients list lives in a drawer.
  onOpenClients?: () => void;
}

// Quiet app bar: brand on the start side, search in the middle, a few icon
// actions on the end. Neutral surface + hairline border — no gradient, no
// shadow — so the conversation, not the chrome, carries the screen.
export default function AppHeader({ onOpenPalette, onOpenSettings, onOpenHelp, onOpenClients }: Props) {
  const { username, isGuest, logout } = useAuth();
  const [dark, setDark] = useState(isDarkActive);

  function toggleTheme() {
    setTheme(dark ? "light" : "dark");
    setDark(!dark);
  }

  const actions = [
    { label: dark ? APP_TEXT.themeToLight : APP_TEXT.themeToDark, icon: dark ? Sun : Moon, onClick: toggleTheme },
    { label: HELP_TEXT.open, icon: CircleHelp, onClick: onOpenHelp },
    { label: SETTINGS_TEXT.openSettings, icon: Settings, onClick: onOpenSettings },
    { label: APP_TEXT.logout, icon: LogOut, onClick: logout },
  ];

  return (
    <TooltipProvider delayDuration={300}>
      <header className="flex h-14 shrink-0 items-center gap-3 border-b bg-card px-4 max-md:px-2">
        {onOpenClients && (
          <Button variant="ghost" size="icon" onClick={onOpenClients} aria-label={APP_TEXT.openClientsPanel} className="h-11 w-11">
            <Users className="h-[18px] w-[18px]" strokeWidth={1.5} />
          </Button>
        )}
        <div className="flex min-w-0 items-center gap-2.5">
          <BrandMark />
          <span className="text-[15px] font-semibold tracking-tight">{APP_TEXT.title}</span>
          <span className="text-sm text-muted-foreground max-lg:hidden">{APP_TEXT.tagline}</span>
        </div>

        <button
          type="button"
          onClick={onOpenPalette}
          className="mx-auto flex h-9 w-full max-w-sm items-center gap-2 rounded-lg border bg-background px-3 text-sm text-muted-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring max-sm:w-9 max-sm:justify-center max-sm:px-0"
          aria-label={PALETTE_TEXT.open}
          aria-keyshortcuts="Control+K Meta+K"
        >
          <Search className="h-4 w-4 shrink-0" strokeWidth={1.5} />
          <span className="flex-1 text-start max-sm:hidden">{PALETTE_TEXT.placeholder}</span>
          <kbd dir="ltr" className="rounded border bg-muted px-1.5 font-sans text-[11px] text-muted-foreground max-sm:hidden">
            {PALETTE_TEXT.shortcut}
          </kbd>
        </button>

        <div className="flex shrink-0 items-center gap-1">
          <GuestBadge />
          {username && !isGuest && (
            <span className="me-1 text-sm text-muted-foreground max-md:hidden" title={APP_TEXT.signedInAs(username)}>
              {username}
            </span>
          )}
          {actions.map(({ label, icon: Icon, onClick }) => (
            <Tooltip key={label}>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={onClick} aria-label={label} className="h-9 w-9 text-muted-foreground hover:text-foreground max-md:h-11 max-md:w-11">
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{label}</TooltipContent>
            </Tooltip>
          ))}
        </div>
      </header>
    </TooltipProvider>
  );
}
