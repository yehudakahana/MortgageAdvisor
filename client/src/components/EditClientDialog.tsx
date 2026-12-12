import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { updateClient } from "@/api";
import { toast } from "@/lib/toast";
import { CLIENT_EDIT_TEXT, CLIENTS_TEXT, COMMON_TEXT } from "@/lib/strings";
import { useClients } from "../context/ClientsContext";
import type { Client } from "../types/client";

// Mirrors CLIENT_FIELD_LIMITS on the backend (routes/clients.ts).
const NOTES_MAX = 5000;

// Edit a client's details and notes. Notes are part of the context Kaya sees
// for the client, so this is where advisors add what no document says.
export default function EditClientDialog({ client, onClose }: { client: Client | null; onClose: () => void }) {
  const { setClients } = useClients();
  const [form, setForm] = useState({ name: "", phone: "", email: "", notes: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Reset only when a different client opens. The `client` object itself is
  // replaced on every list refresh (e.g. extraction polling), and keying on
  // it would wipe whatever the advisor is typing.
  useEffect(() => {
    if (client) setForm({ name: client.name, phone: client.phone, email: client.email ?? "", notes: client.notes ?? "" });
    setError("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client?.id]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!client) return;
    if (!form.name.trim() || !form.phone.trim()) return setError(CLIENTS_TEXT.requiredFields);
    setSaving(true);
    try {
      const updated: Client = await updateClient(client.id, form);
      setClients((prev) => prev.map((c) => (c.id === updated.id ? { ...c, ...updated } : c)));
      toast(CLIENT_EDIT_TEXT.saved, "success");
      onClose();
    } catch (err) {
      setError(err instanceof Error && /[֐-׿]/.test(err.message) ? err.message : CLIENT_EDIT_TEXT.failed);
    } finally {
      setSaving(false);
    }
  }

  const field = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  return (
    <Dialog open={client !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogTitle>{CLIENT_EDIT_TEXT.title}</DialogTitle>
        <DialogDescription className="mt-1 text-sm">{CLIENT_EDIT_TEXT.description}</DialogDescription>
        <form onSubmit={submit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="edit-name">{CLIENTS_TEXT.nameLabel}</Label>
              <Input id="edit-name" autoComplete="off" maxLength={120} {...field("name")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-phone">{CLIENTS_TEXT.phoneLabel}</Label>
              <Input id="edit-phone" type="tel" inputMode="tel" dir="ltr" maxLength={30} {...field("phone")} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="edit-email">{CLIENTS_TEXT.emailLabel}</Label>
            <Input id="edit-email" type="email" dir="ltr" maxLength={200} {...field("email")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="edit-notes">{CLIENT_EDIT_TEXT.notesLabel}</Label>
            <Textarea id="edit-notes" rows={4} maxLength={NOTES_MAX} placeholder={CLIENT_EDIT_TEXT.notesPlaceholder} {...field("notes")} />
          </div>
          {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>{COMMON_TEXT.cancel}</Button>
            <Button type="submit" disabled={saving}>{saving ? CLIENT_EDIT_TEXT.saving : CLIENT_EDIT_TEXT.save}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
