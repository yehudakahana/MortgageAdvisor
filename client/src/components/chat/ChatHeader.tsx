import { SquarePen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CHAT_TEXT } from "@/lib/strings";
import type { Client } from "../../types/client";

const ALL = "all";

interface Props {
  clients: Client[];
  scopeId: string; // "" = all clients
  onScopeChange: (clientId: string) => void;
  onNewConversation: () => void;
  disabled: boolean;
  canReset: boolean;
}

// One quiet line instead of the old two-row scope banner: what the chat is
// about (a compact select) and "new conversation" as an icon on the end.
export default function ChatHeader({ clients, scopeId, onScopeChange, onNewConversation, disabled, canReset }: Props) {
  return (
    <div className="flex h-12 shrink-0 items-center gap-2 border-b px-4 max-md:px-3">
      <span className="text-sm text-muted-foreground">{CHAT_TEXT.scopeLabel}</span>
      <Select value={scopeId || ALL} onValueChange={(v) => onScopeChange(v === ALL ? "" : v)} disabled={disabled}>
        <SelectTrigger
          aria-label={CHAT_TEXT.scopeLabel}
          className="h-8 w-auto min-w-[9rem] max-w-[16rem] gap-2 border-transparent bg-transparent px-2 text-sm font-medium shadow-none hover:bg-accent focus:ring-2 focus:ring-ring"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>{CHAT_TEXT.scopeAll}</SelectItem>
          {clients.map((c) => (
            <SelectItem key={c.id} value={c.id}>
              {c.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        variant="ghost"
        size="sm"
        onClick={onNewConversation}
        disabled={!canReset}
        className="ms-auto h-8 text-muted-foreground hover:text-foreground max-md:h-10"
      >
        <SquarePen className="h-4 w-4" strokeWidth={1.5} />
        <span className="max-sm:sr-only">{CHAT_TEXT.newConversation}</span>
      </Button>
    </div>
  );
}
