import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Users, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { CLIENTS_TEXT, COMMON_TEXT } from "@/lib/strings";
import { useClientPanel } from "../hooks/useClientPanel";
import NewClientForm from "./NewClientForm";
import ClientDocuments from "./ClientDocuments";
import ClientRow from "./ClientRow";
import ConfirmDialog from "./ConfirmDialog";
import EditClientDialog from "./EditClientDialog";

// The clients sidebar. Quiet list (name + phone, counts as muted meta), the
// open client expands in place with its documents. Opening a client also
// points the chat at it.
export default function ClientPanel({ variant = "static" }: { variant?: "static" | "drawer" }) {
  const panel = useClientPanel();
  const { clients, filteredClients, isLoading, loadError, loadClients, selectedId } = panel;
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = clients.find((c) => c.id === editingId) ?? null;

  return (
    <aside
      aria-label={CLIENTS_TEXT.title}
      className={cn(
        "flex flex-col overflow-hidden bg-card",
        variant === "drawer" ? "h-full w-full" : "w-[23rem] shrink-0 border-e xl:w-[26rem]"
      )}
    >
      <div className={cn("flex h-12 shrink-0 items-center gap-2 px-4", variant === "drawer" && "pe-16")}>
        <h2 className="text-sm font-semibold">{CLIENTS_TEXT.title}</h2>
        {clients.length > 0 && <span className="text-sm tabular-nums text-muted-foreground">{clients.length}</span>}
        <Button
          size="sm"
          variant={panel.isCreatingClient ? "ghost" : "outline"}
          className="ms-auto h-8 max-md:h-10"
          onClick={() => { panel.setIsCreatingClient((v) => !v); panel.setFormError(""); }}
        >
          {panel.isCreatingClient ? <X className="h-4 w-4" strokeWidth={1.5} /> : <Plus className="h-4 w-4" strokeWidth={1.5} />}
          {panel.isCreatingClient ? COMMON_TEXT.cancel : CLIENTS_TEXT.newClient}
        </Button>
      </div>

      {clients.length > 0 && (
        <div className="px-3 pb-2">
          <div className="relative">
            <Search className="pointer-events-none absolute start-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" strokeWidth={1.5} />
            <Input
              type="search"
              placeholder={CLIENTS_TEXT.searchPlaceholder}
              aria-label={CLIENTS_TEXT.searchPlaceholder}
              value={panel.searchQuery}
              onChange={(e) => panel.setSearchQuery(e.target.value)}
              className="h-9 border-transparent bg-muted ps-8 text-sm shadow-none focus-visible:bg-card max-md:h-11 max-md:text-base"
            />
          </div>
        </div>
      )}

      {panel.deleteError && <p className="px-4 py-2 text-sm text-destructive" role="alert">{panel.deleteError}</p>}

      {panel.isCreatingClient && (
        <NewClientForm
          name={panel.name} setName={panel.setName} phone={panel.phone} setPhone={panel.setPhone}
          email={panel.email} setEmail={panel.setEmail} saving={panel.saving} formError={panel.formError}
          onSubmit={panel.handleCreate}
        />
      )}

      <div className="flex-1 overflow-y-auto border-t">
        {isLoading ? (
          <div className="space-y-1 p-3" aria-busy="true" aria-label={CLIENTS_TEXT.loading}>
            {[0, 1, 2, 3].map((i) => <div key={i} className="h-14 animate-pulse rounded-lg bg-muted" />)}
          </div>
        ) : loadError ? (
          <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
            <p className="text-sm text-muted-foreground">{CLIENTS_TEXT.loadFailed}</p>
            <Button size="sm" variant="outline" onClick={() => loadClients()}>{COMMON_TEXT.retry}</Button>
          </div>
        ) : clients.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
            <Users className="h-6 w-6 text-muted-foreground" strokeWidth={1.5} />
            <p className="text-sm font-medium">{CLIENTS_TEXT.emptyList}</p>
            <p className="text-sm text-muted-foreground">{CLIENTS_TEXT.emptyListHint}</p>
          </div>
        ) : filteredClients.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-muted-foreground">{CLIENTS_TEXT.noSearchResults}</p>
        ) : (
          <ul className="p-2">
            {filteredClients.map((c) => (
              <li key={c.id}>
                <ClientRow
                  client={c}
                  selected={c.id === selectedId}
                  deleting={panel.deletingClientId === c.id}
                  onSelect={() => panel.selectClient(c.id)}
                  onDelete={() => panel.handleDeleteClient(c.id)}
                />
                {c.id === selectedId && (
                  <ClientDocuments
                    clientId={c.id}
                    documents={c.documents}
                    upload={panel}
                    onDeleteDocument={panel.handleDeleteDocument}
                    deletingDocId={panel.deletingDocId}
                    onEdit={() => setEditingId(c.id)}
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmDialog open={panel.pendingDelete !== null} message={panel.deleteConfirmMessage} onConfirm={panel.confirmDelete} onCancel={panel.cancelDelete} />
      <EditClientDialog client={editing} onClose={() => setEditingId(null)} />
    </aside>
  );
}
