import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { subscribe, dismissToast, type Toast } from "@/lib/toast";
import { COMMON_TEXT } from "@/lib/strings";

// Renders the active toasts (sonner-style: one neutral card, a status dot, and
// a polite live region so screen readers hear them without being interrupted;
// errors use role="alert"). Mount once, near the app root.
export default function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  useEffect(() => subscribe(setToasts), []);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-[100] mx-auto flex w-[calc(100%-2rem)] max-w-sm flex-col items-center gap-2 max-md:bottom-[max(env(safe-area-inset-bottom),1rem)]"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role={t.variant === "error" ? "alert" : "status"}
          className="pointer-events-auto flex w-full items-center gap-3 rounded-xl border bg-popover px-4 py-3 text-sm text-popover-foreground shadow-lg"
        >
          <span
            aria-hidden="true"
            className={cn("h-2 w-2 shrink-0 rounded-full", t.variant === "error" ? "bg-destructive" : "bg-success")}
          />
          <span className="flex-1">{t.message}</span>
          <button
            type="button"
            aria-label={COMMON_TEXT.close}
            onClick={() => dismissToast(t.id)}
            className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>
      ))}
    </div>
  );
}
