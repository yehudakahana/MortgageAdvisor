import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { GuideStep } from "@/lib/guides";
import { HELP_TEXT } from "@/lib/strings";

interface Props {
  guide: { title: string; steps: GuideStep[] };
  onDone: () => void;
}

// Step player for a tour: the annotated screenshot, its caption beside it
// (below on phones), progress dots, prev/next. Arrow keys follow RTL reading
// order (← = next), and a horizontal swipe flips steps on touch screens.
export default function TourView({ guide, onDone }: Props) {
  const [index, setIndex] = useState(0);
  const touchX = useRef<number | null>(null);
  const total = guide.steps.length;
  const step = guide.steps[index];
  const atEnd = index === total - 1;

  const go = (next: number) => setIndex(Math.max(0, Math.min(total - 1, next)));

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") setIndex((i) => Math.min(total - 1, i + 1));
      if (e.key === "ArrowRight") setIndex((i) => Math.max(0, i - 1));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [total]);

  // Preload the next screenshot (the variant this screen will show) so
  // flipping feels instant.
  useEffect(() => {
    const next = guide.steps[index + 1];
    if (!next) return;
    const small = window.matchMedia?.("(max-width: 767px)").matches ?? false;
    new Image().src = small && next.mobileImage ? next.mobileImage : next.image;
  }, [index, guide.steps]);

  return (
    <div className="flex min-h-0 flex-1 flex-col md:flex-row">
      <div
        className="flex shrink-0 items-center justify-center bg-muted p-3 md:min-h-0 md:flex-1 md:p-6"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 50) go(dx > 0 ? index + 1 : index - 1); // RTL: swipe right = next
        }}
      >
        {/* Phones get the phone capture of the same step (same breakpoint as the app layout). */}
        <picture key={step.image} className="contents">
          {step.mobileImage && <source media="(max-width: 767px)" srcSet={step.mobileImage} />}
          <img
            src={step.image}
            alt={HELP_TEXT.imageAlt(guide.title, index + 1)}
            className="max-h-[52dvh] w-auto max-w-full rounded-lg border bg-card object-contain shadow-sm md:max-h-full"
          />
        </picture>
      </div>

      <aside className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto border-t p-5 md:w-80 md:flex-none md:border-s md:border-t-0 md:p-6">
        <p className="text-xs tabular-nums text-brand" aria-live="polite">{HELP_TEXT.counter(index + 1, total)}</p>
        <div className="space-y-2">
          <h3 className="text-lg font-medium">{step.title}</h3>
          <p className="text-[15px] leading-7 text-muted-foreground">{step.text}</p>
        </div>

        <div className="mt-auto flex flex-wrap gap-1.5" role="tablist" aria-label={guide.title}>
          {guide.steps.map((s, i) => (
            <button
              key={s.image}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={HELP_TEXT.goToStep(i + 1)}
              onClick={() => go(i)}
              className={cn("h-1.5 rounded-full transition-[width,background-color]", i === index ? "w-6 bg-brand" : "w-1.5 bg-border hover:bg-muted-foreground/40")}
            />
          ))}
        </div>

        <div className="flex gap-2">
          <Button variant="outline" className="h-10 flex-1" onClick={() => go(index - 1)} disabled={index === 0}>
            <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
            {HELP_TEXT.prev}
          </Button>
          <Button className="h-10 flex-1" onClick={atEnd ? onDone : () => go(index + 1)}>
            {atEnd ? HELP_TEXT.finish : HELP_TEXT.next}
            {!atEnd && <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />}
          </Button>
        </div>
      </aside>
    </div>
  );
}
