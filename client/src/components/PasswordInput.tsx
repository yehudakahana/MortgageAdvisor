import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LOGIN_TEXT } from "@/lib/strings";

interface Props {
  value: string;
  onChange: (value: string) => void;
  invalid: boolean;
  describedBy?: string;
}

// Password field with a show/hide toggle and a Caps Lock warning - the two
// things that cause most "wrong password" errors.
export default function PasswordInput({ value, onChange, invalid, describedBy }: Props) {
  const [visible, setVisible] = useState(false);
  const [capsLock, setCapsLock] = useState(false);

  function trackCaps(e: React.KeyboardEvent<HTMLInputElement>) {
    setCapsLock(e.getModifierState?.("CapsLock") ?? false);
  }

  return (
    <div className="space-y-1.5">
      <Label htmlFor="password">{LOGIN_TEXT.passwordLabel}</Label>
      <div className="relative">
        <Input
          id="password"
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={trackCaps}
          onKeyUp={trackCaps}
          onBlur={() => setCapsLock(false)}
          autoComplete="current-password"
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          dir="ltr"
          className="h-11 pe-11 text-base"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? LOGIN_TEXT.hidePassword : LOGIN_TEXT.showPassword}
          aria-pressed={visible}
          className="absolute inset-y-0 end-0 flex w-11 items-center justify-center rounded-e-lg text-muted-foreground transition-colors hover:text-foreground"
        >
          {visible ? <EyeOff className="h-4 w-4" strokeWidth={1.5} /> : <Eye className="h-4 w-4" strokeWidth={1.5} />}
        </button>
      </div>
      {capsLock && <p className="text-xs text-warning" role="status">{LOGIN_TEXT.capsLockOn}</p>}
    </div>
  );
}
