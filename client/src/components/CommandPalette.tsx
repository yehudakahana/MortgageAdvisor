import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";
import { PALETTE_TEXT } from "@/lib/strings";
import { usePaletteItems, type PaletteItem } from "@/hooks/usePaletteItems";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
}

// Ctrl/Cmd+K command palette in the cmdk style (Linear, Vercel, Raycast): type
// to filter clients and actions, arrows to move, Enter to run. Built on the
// existing Radix Dialog (focus trap, Esc, scroll lock) with combobox/listbox
// ARIA instead of pulling in another dependency.
export default function CommandPalette({ open, onOpenChange, onOpenSettings, onOpenHelp }: Props) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const items = usePaletteItems({ onOpenSettings, onOpenHelp });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? items.filter((i) => i.search.toLowerCase().includes(q)) : items;
  }, [items, query]);

  useEffect(() => setActive(0), [query, open]);
  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  function run(item: PaletteItem | undefined) {
    if (!item) return;
    onOpenChange(false);
    // Let the dialog close (and return focus) before the action opens another layer.
    window.setTimeout(item.run, 0);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (filtered.length ? (i + step + filtered.length) % filtered.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(filtered[active]);
    }
  }

  let lastGroup = "";
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/30" />
        <DialogPrimitive.Content
          className="fixed inset-x-0 top-[12vh] z-50 mx-auto w-[calc(100%-2rem)] max-w-lg overflow-hidden rounded-2xl border bg-popover text-popover-foreground shadow-2xl focus:outline-none"
          aria-describedby={undefined}
        >
          <DialogPrimitive.Title className="sr-only">{PALETTE_TEXT.open}</DialogPrimitive.Title>
          <div className="flex items-center gap-2 border-b px-4">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.5} aria-hidden="true" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={PALETTE_TEXT.placeholder}
              role="combobox"
              aria-expanded="true"
              aria-controls="palette-list"
              aria-activedescendant={filtered[active] ? `palette-${filtered[active].id}` : undefined}
              className="h-12 flex-1 bg-transparent text-[15px] placeholder:text-muted-foreground focus:outline-none"
            />
          </div>
          <ul id="palette-list" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
            {filtered.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted-foreground">{PALETTE_TEXT.empty}</li>}
            {filtered.map((item, i) => {
              const header = item.group !== lastGroup ? item.group : null;
              lastGroup = item.group;
              const Icon = item.icon;
              return (
                <li key={item.id} role="presentation">
                  {header && <p className="px-3 pb-1 pt-3 text-xs text-muted-foreground first:pt-1">{header}</p>}
                  <div
                    id={`palette-${item.id}`}
                    role="option"
                    aria-selected={i === active}
                    onMouseMove={() => setActive(i)}
                    onClick={() => run(item)}
                    className={cn(
                      "flex h-10 cursor-pointer items-center gap-3 rounded-lg px-3 text-sm",
                      i === active ? "bg-accent text-foreground" : "text-foreground/90"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.5} aria-hidden="true" />
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.meta && <span className="text-xs text-muted-foreground" dir="ltr">{item.meta}</span>}
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="border-t px-4 py-2 text-[11px] text-muted-foreground">{PALETTE_TEXT.hint}</p>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
