import { cn } from "@/lib/utils";
import { APP_TEXT } from "@/lib/strings";

// The kay.ai mark: Kaya's initial in ink, ringed with the teal of her avatar —
// the one place the brand accent is used as decoration.
export default function BrandMark({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground ring-2 ring-brand ring-offset-2 ring-offset-card",
        size === "lg" ? "h-11 w-11 text-lg" : "h-7 w-7 text-[13px]"
      )}
    >
      {APP_TEXT.initial}
    </span>
  );
}
