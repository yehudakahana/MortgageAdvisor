import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Download, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Guide } from "@/lib/guides";
import { COMMON_TEXT, HELP_TEXT } from "@/lib/strings";
import TourView from "./TourView";

// Opens a guide in a large viewer: full-screen on phones, a wide centered
// panel on desktop. Tours get the step player; the overview gets a scrollable
// page with a download button; articles render as short sections.
export default function GuideViewer({ guide, onClose }: { guide: Guide | null; onClose: () => void }) {
  return (
    <DialogPrimitive.Root open={guide !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className={cn(
            "fixed inset-0 z-50 flex flex-col bg-card focus:outline-none md:inset-x-6 md:mx-auto md:rounded-2xl md:border md:shadow-2xl",
            guide?.kind === "article"
              ? "md:inset-y-auto md:top-1/2 md:max-h-[85dvh] md:max-w-xl md:-translate-y-1/2"
              : guide?.kind === "document"
                ? "md:inset-y-8 md:max-w-3xl"
                : "md:inset-y-8 md:max-w-6xl"
          )}
        >
          {guide && (
            <>
              <div className="flex h-14 shrink-0 items-center gap-3 border-b px-4 md:px-6">
                <DialogPrimitive.Title className="min-w-0 flex-1 truncate text-[15px] font-medium">{guide.title}</DialogPrimitive.Title>
                {guide.kind === "document" && (
                  <Button asChild variant="outline" size="sm" className="h-9">
                    <a href={guide.image} download={guide.downloadName}>
                      <Download className="h-4 w-4" strokeWidth={1.5} />
                      {HELP_TEXT.download}
                    </a>
                  </Button>
                )}
                <DialogPrimitive.Close
                  aria-label={COMMON_TEXT.close}
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  <X className="h-5 w-5" strokeWidth={1.5} />
                </DialogPrimitive.Close>
              </div>

              {guide.kind === "tour" && <TourView guide={guide} onDone={onClose} />}

              {guide.kind === "document" && (
                <div className="flex-1 overflow-y-auto bg-muted p-4 md:p-8">
                  <img src={guide.image} alt={guide.title} className="mx-auto w-full max-w-2xl rounded-xl border bg-card shadow-sm" />
                </div>
              )}

              {guide.kind === "article" && (
                <div className="flex-1 overflow-y-auto px-5 py-6 md:px-8 md:py-7">
                  <div className="mx-auto max-w-xl space-y-6">
                    <p className="text-[15px] text-muted-foreground">{guide.summary}</p>
                    {guide.sections.map((section) => (
                      <section key={section.heading} className="space-y-1.5">
                        <h3 className="text-[15px] font-medium">{section.heading}</h3>
                        <p className="text-[15px] leading-7 text-foreground/90">{section.text}</p>
                      </section>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
