// Decoupled "focus the chat on this client" signal. The client panel and the
// command palette live outside the chat's state tree, so instead of lifting
// the chat scope into a shared context they dispatch this DOM event and
// useChat switches scope. "" means global chat (all clients).
const FOCUS_EVENT = "chat:focus-client";

export function focusChatOnClient(clientId: string): void {
  window.dispatchEvent(new CustomEvent<string>(FOCUS_EVENT, { detail: clientId }));
}

export function onChatFocusRequest(handler: (clientId: string) => void): () => void {
  const listener = (e: Event) => handler((e as CustomEvent<string>).detail ?? "");
  window.addEventListener(FOCUS_EVENT, listener);
  return () => window.removeEventListener(FOCUS_EVENT, listener);
}

// The other direction: useChat owns the scope and announces every change, so
// the clients panel can highlight the client the chat is actually about. The
// last value is kept for panels that mount later (the mobile drawer).
const SCOPE_EVENT = "chat:scope-changed";
let currentScope = "";

export function announceChatScope(clientId: string): void {
  currentScope = clientId;
  window.dispatchEvent(new CustomEvent<string>(SCOPE_EVENT, { detail: clientId }));
}

export function getChatScope(): string {
  return currentScope;
}

export function onChatScopeChange(handler: (clientId: string) => void): () => void {
  const listener = (e: Event) => handler((e as CustomEvent<string>).detail ?? "");
  window.addEventListener(SCOPE_EVENT, listener);
  return () => window.removeEventListener(SCOPE_EVENT, listener);
}

// Same pattern for "start a new conversation" (palette action).
const RESET_EVENT = "chat:new-conversation";

export function requestNewConversation(): void {
  window.dispatchEvent(new Event(RESET_EVENT));
}

export function onNewConversationRequest(handler: () => void): () => void {
  window.addEventListener(RESET_EVENT, handler);
  return () => window.removeEventListener(RESET_EVENT, handler);
}
