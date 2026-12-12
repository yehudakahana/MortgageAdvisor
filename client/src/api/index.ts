// In dev, VITE_API_URL is empty so requests stay relative and hit the Vite
// proxy. In production (Cloudflare Pages) set it to the Railway backend origin.
// Trailing slashes are stripped so a value like "https://host/" doesn't
// produce "//api/..." URLs, which Express rejects with a 404.
import { toast } from "@/lib/toast";
import { getDeviceId } from "@/lib/deviceId";
import { clearGuestBrowserData } from "../lib/guestBrowserData";
import { GUEST_TEXT } from "@/lib/strings";

export const BASE = `${(import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "")}/api`;

// Which LLM actually produced a reply/extraction (fallbacks included) - sent
// by the backend so the UI can show the model in use.
export type LLMSource = { provider: string; model: string; usedFallback?: boolean };

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  llm?: LLMSource;
  // UI-only: marks a failed turn (error bubble) so it can offer a retry. Never
  // part of the history sent to the model.
  failed?: boolean;
};

// Chat replies carry the guest's remaining hourly quota (absent for regular users).
export type ChatReply = ChatMessage & { remainingMessages?: number };

// Builds an Error carrying the server's Hebrew message (when present) and the
// HTTP status, so callers can show the real reason (guest caps, quotas).
export async function apiError(res: Response, fallback: string): Promise<Error> {
  let message = fallback;
  let code: string | undefined;
  try {
    const body = await res.json();
    if (typeof body?.error === "string" && body.error) message = body.error;
    if (typeof body?.code === "string") code = body.code;
  } catch {
    // non-JSON body (proxy/HTML error page): keep the fallback
  }
  return Object.assign(new Error(message), { status: res.status, code });
}

// Wraps fetch to inject the Bearer token and auto-logout on auth failure.
// Only 401 clears the session - 403 now means a guest-mode cap, which the
// caller shows in place. Guests get an expiry toast (cleaned-up account).
export async function authFetch(input: string, init: RequestInit = {}) {
  const token = localStorage.getItem("user_token");
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(input, { ...init, headers });
  if (res.status === 401) {
    const wasGuest = localStorage.getItem("is_guest") === "1";
    localStorage.removeItem("user_token");
    localStorage.removeItem("username");
    localStorage.removeItem("is_guest");
    localStorage.removeItem("role");
    if (wasGuest) {
      clearGuestBrowserData({ includeDeviceId: true });
      toast(GUEST_TEXT.sessionExpired);
    }
    window.dispatchEvent(new Event("auth:logout"));
    throw new Error("Unauthorized");
  }
  return res;
}

// Creates a temporary 24h guest account with sample data and returns its JWT.
export async function loginAsGuest() {
  // deviceId lets the backend resume this browser's existing guest account
  // (same data, same remaining TTL, same quota counters) rather than create a
  // new one - without it the caps reset on every sign-in.
  const res = await fetch(`${BASE}/auth/guest`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ deviceId: getDeviceId() }),
  });
  if (!res.ok) throw await apiError(res, "Guest login failed");
  return res.json() as Promise<{ token: string; username: string; isGuest: boolean }>;
}

// Either a session, or (superadmin with 2FA) a pending token for the code step.
export type LoginResult =
  | { token: string; username: string; role?: string; mfaRequired?: undefined }
  | { mfaRequired: true; pendingToken: string };

export async function login(username: string, password: string): Promise<LoginResult> {
  const res = await fetch(`${BASE}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  // Carries the status so a disabled account (403) can show its own message.
  if (!res.ok) throw await apiError(res, "Login failed");
  return res.json() as Promise<LoginResult>;
}

// clientId is optional: omit it for global chat (queries all clients).
// `signal` lets the UI cancel a slow reply (the "stop" button).
export async function sendChatMessage(
  message: string,
  chatHistory: ChatMessage[] = [],
  clientId?: string,
  signal?: AbortSignal
) {
  const history = chatHistory.map(({ role, content }) => ({ role, content }));
  const res = await authFetch(`${BASE}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, chatHistory: history, clientId }),
    signal,
  });
  // Carry the server's Hebrew message + status so the chat UI can show guest
  // quota errors (429/400) verbatim.
  if (!res.ok) throw await apiError(res, "Chat request failed");
  return res.json() as Promise<ChatReply>;
}

// Clear Chat / New Topic: tell the backend to start a fresh session for the
// given scope. Returns an empty history plus the scoped greeting to render.
export async function resetChat(clientId?: string) {
  const res = await authFetch(`${BASE}/chat/reset`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ clientId }),
  });
  if (!res.ok) throw new Error("Chat reset failed");
  return res.json() as Promise<{ greeting: string }>;
}

// Client, document and validation endpoints live in ./clients; re-exported
// so existing `from "../api"` imports keep working.
export * from "./clients";
