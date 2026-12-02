import { SHORTCUTS } from "@/lib/strings";

// Keyboard shortcuts as label + keycaps. Desktop only (hidden on phones).
export default function ShortcutsList() {
  return (
    <dl className="divide-y rounded-xl border bg-card">
      {SHORTCUTS.map(({ keys, label }) => (
        <div key={label} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm">
          <dt>{label}</dt>
          <dd className="flex items-center gap-1" dir="ltr">
            {keys.map((key) => (
              <kbd key={key} className="min-w-6 rounded-md border border-b-2 bg-background px-1.5 py-0.5 text-center font-sans text-[11px] text-muted-foreground">
                {key}
              </kbd>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}
