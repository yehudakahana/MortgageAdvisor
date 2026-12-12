import { useState, useRef, useEffect } from "react";
import { sendChatMessage, resetChat, type ChatMessage } from "../api";
import { useClients } from "../context/ClientsContext";
import { useGuestMode } from "../context/GuestModeContext";
import { CHAT_TEXT } from "@/lib/strings";
import { toast } from "@/lib/toast";
import { chatErrorText } from "@/lib/chatErrors";
import { announceChatScope, onChatFocusRequest, onNewConversationRequest } from "@/lib/chatEvents";
import * as chatStorage from "@/lib/chatStorage";

// Shown only when the server greeting (/api/chat/reset) fails to load.
const FALLBACK_GREETING: ChatMessage = { role: "assistant", content: CHAT_TEXT.fallbackGreeting };

export function useChat() {
  const { clients, isLoading: clientsLoading } = useClients();
  const { setRemainingMessages } = useGuestMode();
  const [scopeId, setScopeId] = useState(""); // "" = all clients (global chat)
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  // True until the initial scope's greeting arrives, so sends stay blocked.
  const [loading, setLoading] = useState(true);
  // Committed history sent to the LLM: only successful user→assistant pairs
  // (never the greeting or failed turns).
  const historyRef = useRef<ChatMessage[]>([]);
  // Drops out-of-order responses after the scope changed mid-flight.
  const resetSeqRef = useRef(0);
  const initializedRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const scopeRef = useRef(scopeId);
  scopeRef.current = scopeId;

  // Persist the visible transcript per scope (sessionStorage - see chatStorage).
  useEffect(() => {
    if (messages.length > 1) chatStorage.saveChat(scopeId, { messages, history: historyRef.current });
  }, [messages, scopeId]);

  // Open a scope: restore its saved conversation from this tab, or fetch a
  // fresh greeting. `force` (New conversation) always starts over.
  async function startFresh(id: string, force = false) {
    abortRef.current?.abort();
    const seq = ++resetSeqRef.current;
    const saved = force ? null : chatStorage.loadChat(id);
    if (force) chatStorage.clearChat(id);
    if (saved) {
      historyRef.current = saved.history;
      setMessages(saved.messages);
      setLoading(false);
      return;
    }
    setLoading(true);
    historyRef.current = [];
    setMessages([]);
    try {
      const { greeting } = await resetChat(id || undefined);
      if (seq !== resetSeqRef.current) return;
      setMessages([{ role: "assistant", content: greeting }]);
    } catch {
      if (seq !== resetSeqRef.current) return;
      setMessages([FALLBACK_GREETING]);
    } finally {
      if (seq === resetSeqRef.current) setLoading(false);
    }
  }

  function changeScope(id: string) {
    setScopeId(id);
    announceChatScope(id);
    void startFresh(id);
  }

  // Initial scope: once the clients list finishes loading, default to the
  // first client; fall back to global chat when the list is empty.
  useEffect(() => {
    if (initializedRef.current || clientsLoading) return;
    initializedRef.current = true;
    changeScope(clients[0]?.id ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientsLoading, clients]);

  // Scoped client deleted in the panel → fall back to global chat.
  useEffect(() => {
    if (!initializedRef.current || clientsLoading) return;
    if (scopeId && !clients.some((c) => c.id === scopeId)) {
      chatStorage.clearChat(scopeId);
      changeScope("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clients, clientsLoading, scopeId]);

  // External requests (client panel "chat about client", command palette).
  useEffect(() => {
    const offFocus = onChatFocusRequest((id) => {
      if (id !== scopeRef.current) changeScope(id);
    });
    const offReset = onNewConversationRequest(() => void startFresh(scopeRef.current, true));
    return () => { offFocus(); offReset(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearChat = () => (loading && !abortRef.current ? undefined : startFresh(scopeId, true));

  const stop = () => abortRef.current?.abort();

  // `override` sends a suggestion or retries a failed turn without touching
  // whatever the user is typing.
  async function send(override?: string) {
    const text = (override ?? input).trim();
    if (!text || loading) return;
    if (override === undefined) setInput("");
    const userMessage: ChatMessage = { role: "user", content: text };
    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);
    const controller = new AbortController();
    abortRef.current = controller;
    const seq = resetSeqRef.current;
    try {
      const reply = await sendChatMessage(text, historyRef.current, scopeId || undefined, controller.signal);
      if (seq !== resetSeqRef.current) return; // scope changed mid-flight
      if (typeof reply.remainingMessages === "number") setRemainingMessages(reply.remainingMessages);
      // Commit the exchange only after a successful round trip.
      historyRef.current = [...historyRef.current, userMessage, reply];
      setMessages((prev) => [...prev, reply]);
    } catch (err) {
      if (seq !== resetSeqRef.current) return;
      const { content, quotaHit } = chatErrorText(err);
      if (quotaHit) {
        setRemainingMessages(0);
        toast(content);
      }
      setMessages((prev) => [...prev, { role: "assistant", content, failed: true }]);
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      if (seq === resetSeqRef.current) setLoading(false);
    }
  }

  // Retry the user turn that preceded a failed reply: drop both, resend.
  function retry(failedIndex: number) {
    const question = messages[failedIndex - 1];
    if (!question || question.role !== "user" || loading) return;
    setMessages((prev) => prev.slice(0, failedIndex - 1));
    void send(question.content);
  }

  return {
    clients, scopeId, changeScope,
    messages, input, setInput, loading, send, stop, retry, clearChat,
  };
}
