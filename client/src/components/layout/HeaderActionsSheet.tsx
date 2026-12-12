import { useRef } from "react";
import type { LucideIcon } from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { APP_TEXT } from "@/lib/strings";
import GuestBadge from "../GuestBadge";

export interface HeaderAction {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  actions: HeaderAction[];
  username: string | null;
  isGuest: boolean;
}

// Phone-only bottom sheet with the header's secondary actions, so the bar keeps
// just the brand, search and one "more" button. The chosen action runs after
// the sheet has closed: help and settings open dialogs of their own, and the
// sheet must hand focus back before the next dialog takes it.
export default function HeaderActionsSheet({ open, onOpenChange, actions, username, isGuest }: Props) {
  const pending = useRef<(() => void) | null>(null);

  function choose(action: () => void) {
    pending.current = action;
    onOpenChange(false);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        aria-describedby={undefined}
        className="px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2"
        onCloseAutoFocus={(e) => {
          const run = pending.current;
          pending.current = null;
          if (!run) return;
          e.preventDefault();
          run();
        }}
      >
        <SheetTitle className="sr-only">{APP_TEXT.moreActions}</SheetTitle>
        <div className="flex min-h-11 items-center px-3 pe-14 text-sm text-muted-foreground">
          {isGuest ? <GuestBadge /> : username && APP_TEXT.signedInAs(username)}
        </div>
        <ul>
          {actions.map(({ label, icon: Icon, onClick }, i) => (
            <li key={label} className={cn(i === actions.length - 1 && "mt-1 border-t pt-1")}>
              <button
                type="button"
                onClick={() => choose(onClick)}
                className="flex h-12 w-full items-center gap-3 rounded-lg px-3 text-start text-[15px] transition-colors hover:bg-accent active:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Icon className="h-[18px] w-[18px] text-muted-foreground" strokeWidth={1.5} />
                {label}
              </button>
            </li>
          ))}
        </ul>
      </SheetContent>
    </Sheet>
  );
}
