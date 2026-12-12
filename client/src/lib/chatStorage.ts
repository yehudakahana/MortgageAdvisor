import type { ChatMessage } from "@/api";

// Per-tab conversation persistence, so a refresh doesn't wipe a conversation
// mid-work. sessionStorage (not localStorage) on purpose: the transcript holds
// client financial details, so it dies with the tab and is wiped on logout.
// One slot per chat scope ("" = global).
const PREFIX = "kay_chat:";

interface StoredChat {
  messages: ChatMessage[];
  history: ChatMessage[];
}

function isMessage(value: unknown): value is ChatMessage {
  const m = value as ChatMessage | null;
  return !!m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string";
}

export function loadChat(scopeId: string): StoredChat | null {
  try {
    const raw = sessionStorage.getItem(PREFIX + scopeId);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredChat>;
    const messages = Array.isArray(parsed.messages) ? parsed.messages.filter(isMessage) : [];
    const history = Array.isArray(parsed.history) ? parsed.history.filter(isMessage) : [];
    // A lone greeting isn't worth restoring - a fresh one is fetched anyway.
    return messages.length > 1 ? { messages, history } : null;
  } catch {
    return null;
  }
}

export function saveChat(scopeId: string, chat: StoredChat): void {
  try {
    sessionStorage.setItem(PREFIX + scopeId, JSON.stringify(chat));
  } catch {
    // Quota or privacy mode - persistence is a convenience, never required.
  }
}

export function clearChat(scopeId: string): void {
  try {
    sessionStorage.removeItem(PREFIX + scopeId);
  } catch {
    // ignore
  }
}

export function clearAllChats(): void {
  try {
    Object.keys(sessionStorage)
      .filter((key) => key.startsWith(PREFIX))
      .forEach((key) => sessionStorage.removeItem(key));
  } catch {
    // ignore
  }
}
