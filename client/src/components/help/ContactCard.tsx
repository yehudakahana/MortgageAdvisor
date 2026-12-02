import { useState } from "react";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CONTACT_LINKS } from "@/lib/contact";
import { CONTACT_TEXT } from "@/lib/strings";

// lucide-react v1 dropped brand icons, so LinkedIn is a small inline SVG.
function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm7 0h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05C21.6 8.65 22 11.2 22 14.5V21h-4v-5.8c0-1.4-.03-3.2-1.95-3.2-1.95 0-2.25 1.52-2.25 3.1V21h-4V9Z" />
    </svg>
  );
}

const secondary = [
  { href: CONTACT_LINKS.phone, label: CONTACT_TEXT.call, Icon: Phone, external: false },
  { href: `mailto:${CONTACT_LINKS.email}`, label: CONTACT_TEXT.email, Icon: Mail, external: false },
  { href: CONTACT_LINKS.linkedin, label: CONTACT_TEXT.linkedin, Icon: LinkedInIcon, external: true },
];

const EXTERNAL = { target: "_blank", rel: "noopener noreferrer" } as const;

// A personal contact card: who answers, one clear primary channel (WhatsApp —
// the fastest reply), and the other channels as quiet icon buttons.
export default function ContactCard() {
  const [photoFailed, setPhotoFailed] = useState(false);

  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex items-center gap-3">
        {photoFailed ? (
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-[15px] font-medium text-primary-foreground ring-2 ring-brand ring-offset-2 ring-offset-card">
            {CONTACT_TEXT.initials}
          </span>
        ) : (
          <img
            src={CONTACT_LINKS.photo}
            alt={CONTACT_TEXT.name}
            onError={() => setPhotoFailed(true)}
            className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-brand ring-offset-2 ring-offset-card"
          />
        )}
        <div className="min-w-0">
          <p className="font-medium leading-tight">{CONTACT_TEXT.name}</p>
          <p className="mt-0.5 text-[13px] text-muted-foreground">{CONTACT_TEXT.role}</p>
        </div>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{CONTACT_TEXT.pitch}</p>
      <div className="mt-4 flex gap-2">
        <Button asChild className="h-10 flex-1">
          <a href={CONTACT_LINKS.whatsapp} {...EXTERNAL}>
            <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
            {CONTACT_TEXT.whatsapp}
          </a>
        </Button>
        {secondary.map(({ href, label, Icon, external }) => (
          <Button key={label} asChild variant="outline" size="icon" className="h-10 w-10 shrink-0">
            <a href={href} aria-label={label} title={label} {...(external ? EXTERNAL : {})}>
              <Icon className="h-4 w-4" />
            </a>
          </Button>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground" dir="ltr" style={{ textAlign: "end" }}>
        {CONTACT_LINKS.phoneDisplay} · {CONTACT_LINKS.email}
      </p>
    </div>
  );
}
