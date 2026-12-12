import { BookOpen, FileText, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Guide } from "@/lib/guides";
import { HELP_TEXT } from "@/lib/strings";

function meta(guide: Guide): string {
  if (guide.kind === "tour") return HELP_TEXT.stepsCount(guide.steps.length);
  if (guide.kind === "document") return HELP_TEXT.documentMeta;
  return HELP_TEXT.readMinutes(guide.minutes);
}

function thumbnail(guide: Guide): string | null {
  if (guide.kind === "tour") return guide.steps[0]?.image ?? null;
  if (guide.kind === "document") return guide.image;
  return null;
}

const ICONS = { tour: PlayCircle, document: FileText, article: BookOpen } as const;

// A guide as a card. Visual guides show a real preview of their first image;
// text guides stay compact. The featured card (the tour) is larger.
export default function GuideCard({ guide, featured, onOpen }: { guide: Guide; featured?: boolean; onOpen: () => void }) {
  const thumb = thumbnail(guide);
  const Icon = ICONS[guide.kind];

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex h-full w-full flex-col overflow-hidden rounded-xl border bg-card text-start transition-colors hover:border-brand/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {thumb && (
        <span className={cn("relative block w-full overflow-hidden border-b bg-muted", featured ? "aspect-[16/9]" : "aspect-[16/7]")}>
          <img src={thumb} alt="" loading="lazy" className="h-full w-full object-cover object-top" />
          {guide.kind === "tour" && (
            <span className="absolute inset-0 flex items-center justify-center bg-black/10 opacity-0 transition-opacity group-hover:opacity-100">
              <PlayCircle className="h-10 w-10 text-white drop-shadow" strokeWidth={1.25} />
            </span>
          )}
        </span>
      )}
      <span className="flex flex-1 flex-col gap-1 p-3.5">
        <span className="flex items-center gap-2 text-sm font-medium">
          {!thumb && <Icon className="h-4 w-4 shrink-0 text-brand" strokeWidth={1.5} aria-hidden="true" />}
          {guide.title}
        </span>
        <span className="text-[13px] leading-snug text-muted-foreground">{guide.summary}</span>
        <span className="mt-auto pt-1 text-xs text-muted-foreground">{meta(guide)}</span>
      </span>
    </button>
  );
}
