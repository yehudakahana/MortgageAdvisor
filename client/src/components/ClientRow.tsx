import { FileText, Loader2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { CLIENTS_TEXT } from "@/lib/strings";
import type { Client } from "../types/client";
import ClientAvatar from "./ClientAvatar";

interface Props {
  client: Client;
  selected: boolean;
  deleting: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

// One client in the sidebar. The row itself is a real <button> (the delete
// action is a sibling, not nested inside it), the selected state is a surface
// step plus a teal edge, and the delete icon stays out of the way until the
// row is hovered or focused.
export default function ClientRow({ client, selected, deleting, onSelect, onDelete }: Props) {
  return (
    <div
      className={cn(
        "group relative flex items-center rounded-lg transition-colors",
        selected ? "bg-accent" : "hover:bg-accent/60"
      )}
    >
      {selected && <span aria-hidden="true" className="absolute inset-y-2 start-0 w-0.5 rounded-full bg-brand" />}
      <button
        type="button"
        onClick={onSelect}
        aria-expanded={selected}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-3 py-2.5 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ClientAvatar name={client.name} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{client.name}</span>
          <span className="block truncate text-[13px] tabular-nums text-muted-foreground">
            <bdi>{client.phone}</bdi>
          </span>
        </span>
        {client.documents.length > 0 && (
          <span className="flex shrink-0 items-center gap-1 text-xs tabular-nums text-muted-foreground">
            <FileText className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            {client.documents.length}
          </span>
        )}
      </button>
      <button
        type="button"
        aria-label={`${CLIENTS_TEXT.deleteClient} ${client.name}`}
        disabled={deleting}
        onClick={onDelete}
        className="me-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-[opacity,color,background-color] hover:bg-destructive/10 hover:text-destructive focus-visible:opacity-100 group-hover:opacity-100 disabled:opacity-100 max-md:opacity-100"
      >
        {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" strokeWidth={1.5} />}
      </button>
    </div>
  );
}
