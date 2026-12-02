import { useState } from "react";
import { GUIDES, type Guide } from "@/lib/guides";
import { HELP_TEXT } from "@/lib/strings";
import BrandMark from "../layout/BrandMark";
import ContactCard from "./ContactCard";
import GuideCard from "./GuideCard";
import GuideViewer from "./GuideViewer";
import ShortcutsList from "./ShortcutsList";

// Shared body of the help sheet (app) and help dialog (login page): a short
// welcome, the guides as cards (the tour featured first), keyboard shortcuts,
// and a personal contact card. A guide opens in a large viewer on top, so the
// list keeps its place when you come back.
export default function HelpContent() {
  const [active, setActive] = useState<Guide | null>(null);
  const [featured, ...rest] = GUIDES;

  return (
    <div className="space-y-8">
      <div className="flex items-start gap-3">
        <BrandMark />
        <div>
          <p className="text-[15px] font-medium">{HELP_TEXT.introTitle}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">{HELP_TEXT.introText}</p>
        </div>
      </div>

      <section aria-labelledby="help-guides" className="space-y-3">
        <h3 id="help-guides" className="text-xs font-medium text-muted-foreground">{HELP_TEXT.guidesHeading}</h3>
        {GUIDES.length === 0 ? (
          <p className="text-sm text-muted-foreground">{HELP_TEXT.noGuides}</p>
        ) : (
          <ul className="space-y-2.5">
            {featured && (
              <li>
                <GuideCard guide={featured} featured onOpen={() => setActive(featured)} />
              </li>
            )}
            {rest.map((guide) => (
              <li key={guide.id}>
                <GuideCard guide={guide} onOpen={() => setActive(guide)} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="help-shortcuts" className="space-y-3 max-md:hidden">
        <h3 id="help-shortcuts" className="text-xs font-medium text-muted-foreground">{HELP_TEXT.shortcutsHeading}</h3>
        <ShortcutsList />
      </section>

      <section aria-labelledby="help-contact" className="space-y-3">
        <h3 id="help-contact" className="text-xs font-medium text-muted-foreground">{HELP_TEXT.contactHeading}</h3>
        <ContactCard />
      </section>

      <GuideViewer guide={active} onClose={() => setActive(null)} />
    </div>
  );
}
