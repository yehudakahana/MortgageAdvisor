import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { GUEST_TEXT } from "@/lib/strings";
import { useAuth } from "../auth/AuthContext";
import { useGuestMode } from "../context/GuestModeContext";

// Header badge for guest mode. The quota part appears once the first chat
// response reports remainingMessages (the backend is the source of truth).
export default function GuestBadge({ className }: { className?: string }) {
  const { isGuest } = useAuth();
  const { remainingMessages } = useGuestMode();

  if (!isGuest) return null;

  return (
    <Badge
      variant="secondary"
      className={cn(
        "gap-1.5 whitespace-nowrap border-brand/30 bg-brand-soft font-normal text-foreground hover:bg-brand-soft",
        className
      )}
    >
      <span>{GUEST_TEXT.badge}</span>
      {remainingMessages !== null && (
        <span className="tabular-nums text-muted-foreground max-md:hidden">
          · {GUEST_TEXT.badgeQuota(remainingMessages)}
        </span>
      )}
    </Badge>
  );
}
