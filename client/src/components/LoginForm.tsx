import { useState } from "react";
import { login as loginRequest, loginAsGuest } from "../api";
import { useAuth } from "../auth/AuthContext";
import { useGuestAutoStart } from "../hooks/useGuestAutoStart";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { APP_TEXT, GUEST_TEXT, HELP_TEXT, LOGIN_TEXT } from "@/lib/strings";
import HelpDialog from "./help/HelpDialog";
import BrandMark from "./layout/BrandMark";
import PasswordInput from "./PasswordInput";
import LoginMfaStep from "./LoginMfaStep";

// Server messages are Hebrew (rate limit, guest caps); English ones are
// internal fallbacks and never shown.
function hebrewMessage(err: unknown): string {
  return err instanceof Error && /[֐-׿]/.test(err.message) ? err.message : "";
}

// Calm, single-column sign-in: brand mark, one clear primary action, the guest
// demo as the secondary path. No full-bleed gradient - the form is the page.
export default function LoginForm() {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  // Set when a superadmin with 2FA passed the password step.
  const [pendingToken, setPendingToken] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!username.trim() || !password) return setError(LOGIN_TEXT.missingFields);
    setLoading(true);
    try {
      const data = await loginRequest(username.trim(), password);
      if (data.mfaRequired) setPendingToken(data.pendingToken);
      else login(data.token, data.username, false, data.role);
    } catch (err) {
      // 401 carries "wrong credentials"; 403 a disabled account and 429 the
      // brute-force lockout, both with the server's Hebrew message.
      const status = (err as { status?: number }).status;
      setError(status === 401 ? LOGIN_TEXT.badCredentials : hebrewMessage(err) || LOGIN_TEXT.badCredentials);
    } finally {
      setLoading(false);
    }
  }

  async function handleGuestLogin() {
    setError("");
    setGuestLoading(true);
    try {
      const data = await loginAsGuest();
      login(data.token, GUEST_TEXT.displayName, true);
    } catch (err) {
      setError(hebrewMessage(err) || GUEST_TEXT.loginFailed);
    } finally {
      setGuestLoading(false);
    }
  }

  useGuestAutoStart(handleGuestLogin);

  const clearError = () => error && setError("");

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-[22rem]">
        <BrandMark size="lg" />
        <h1 className="mt-6 text-2xl font-medium tracking-tight">{APP_TEXT.title}</h1>
        <p className="mt-1 text-[15px] text-muted-foreground">{LOGIN_TEXT.tagline}</p>

        {pendingToken ? (
          <div className="mt-8">
            <LoginMfaStep pendingToken={pendingToken} onBack={() => setPendingToken(null)} />
          </div>
        ) : (
          <>
            <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="username">{LOGIN_TEXT.usernameLabel}</Label>
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => { setUsername(e.target.value); clearError(); }}
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  autoFocus
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? "login-error" : undefined}
                  className="h-11 text-base"
                />
              </div>
              <PasswordInput
                value={password}
                onChange={(v) => { setPassword(v); clearError(); }}
                invalid={!!error}
                describedBy={error ? "login-error" : undefined}
              />
              {error && <p id="login-error" role="alert" className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="h-11 w-full text-[15px]" disabled={loading || guestLoading}>
                {loading ? LOGIN_TEXT.submitting : LOGIN_TEXT.submit}
              </Button>
            </form>

            <div className="my-6 h-px bg-border" />
            <Button type="button" variant="outline" className="h-11 w-full text-[15px]" onClick={handleGuestLogin} disabled={guestLoading || loading}>
              {guestLoading ? GUEST_TEXT.loggingIn : GUEST_TEXT.loginButton}
            </Button>
          </>
        )}
        <button
          type="button"
          onClick={() => setHelpOpen(true)}
          className="mt-4 min-h-11 w-full text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
        >
          {HELP_TEXT.loginHowItWorks} · {HELP_TEXT.loginContact}
        </button>
      </div>
      <HelpDialog open={helpOpen} onOpenChange={setHelpOpen} />
    </main>
  );
}
