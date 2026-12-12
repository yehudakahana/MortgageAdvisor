import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CLIENTS_TEXT } from "@/lib/strings";

interface Props {
  name: string; setName: (v: string) => void;
  phone: string; setPhone: (v: string) => void;
  email: string; setEmail: (v: string) => void;
  saving: boolean;
  formError: string;
  onSubmit: (e: React.FormEvent) => void;
}

// Inline "new client" form at the top of the sidebar. Proper input types so
// phones get the numeric / email keyboards; LTR for phone and email.
export default function NewClientForm({ name, setName, phone, setPhone, email, setEmail, saving, formError, onSubmit }: Props) {
  return (
    <form onSubmit={onSubmit} className="mx-3 mb-3 space-y-3 rounded-xl border bg-background p-3">
      <div className="space-y-1.5">
        <Label htmlFor="client-name">{CLIENTS_TEXT.nameLabel}</Label>
        <Input id="client-name" autoFocus autoComplete="off" maxLength={120} placeholder={CLIENTS_TEXT.namePlaceholder} value={name} onChange={(e) => setName(e.target.value)} className="h-9 max-md:h-11 max-md:text-base" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1.5">
          <Label htmlFor="client-phone">{CLIENTS_TEXT.phoneLabel}</Label>
          <Input id="client-phone" type="tel" inputMode="tel" dir="ltr" maxLength={30} placeholder={CLIENTS_TEXT.phonePlaceholder} value={phone} onChange={(e) => setPhone(e.target.value)} className="h-9 max-md:h-11 max-md:text-base" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="client-email">{CLIENTS_TEXT.emailLabel}</Label>
          <Input id="client-email" type="email" dir="ltr" maxLength={200} placeholder={CLIENTS_TEXT.emailPlaceholder} value={email} onChange={(e) => setEmail(e.target.value)} className="h-9 max-md:h-11 max-md:text-base" />
        </div>
      </div>
      {formError && <p className="text-sm text-destructive" role="alert">{formError}</p>}
      <Button type="submit" disabled={saving} className="h-9 w-full max-md:h-11">
        {saving ? CLIENTS_TEXT.saving : CLIENTS_TEXT.addClient}
      </Button>
    </form>
  );
}
