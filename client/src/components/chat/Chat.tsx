import { useEffect, useRef } from "react";
import { ArrowDown, Loader2 } from "lucide-react";
import { CHAT_TEXT } from "@/lib/strings";
import { useChat } from "../../hooks/useChat";
import { useStickToBottom } from "../../hooks/useStickToBottom";
import ChatHeader from "./ChatHeader";
import ChatEmptyState from "./ChatEmptyState";
import ChatComposer from "./ChatComposer";
import MessageItem from "./MessageItem";

// The main surface. A readable center column (like Claude / ChatGPT): Kaya's
// answers as plain text, the advisor's turns in a quiet bubble, one composer.
// An empty conversation shows the greeting plus suggested first questions.
export default function Chat() {
  const chat = useChat();
  const { clients, scopeId, messages, loading } = chat;
  const { scrollRef, atBottom, scrollToBottom } = useStickToBottom(messages.length + (loading ? 1 : 0));
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const scopedName = clients.find((c) => c.id === scopeId)?.name;
  const isEmpty = messages.length <= 1;

  // Sending always brings the conversation back to the latest turn.
  useEffect(() => {
    if (messages[messages.length - 1]?.role === "user") scrollToBottom();
  }, [messages, scrollToBottom]);

  return (
    <section aria-label={CHAT_TEXT.messagesLabel} className="relative flex min-w-0 flex-1 flex-col bg-background">
      <ChatHeader
        clients={clients}
        scopeId={scopeId}
        onScopeChange={chat.changeScope}
        onNewConversation={chat.clearChat}
        disabled={loading}
        canReset={!isEmpty}
      />

      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        {isEmpty ? (
          <ChatEmptyState
            greeting={messages[0]?.content}
            title={scopedName ? CHAT_TEXT.emptyTitleScoped(scopedName) : CHAT_TEXT.emptyTitleGlobal}
            suggestions={scopeId ? CHAT_TEXT.suggestionsScoped : CHAT_TEXT.suggestionsGlobal}
            onPick={(text) => void chat.send(text)}
            disabled={loading}
          />
        ) : (
          <div role="log" aria-live="polite" aria-relevant="additions" className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-8 max-md:px-4">
            {messages.map((msg, i) => (
              <MessageItem key={i} message={msg} quiet={i === 0 && !msg.llm} onRetry={msg.failed ? () => chat.retry(i) : undefined} />
            ))}
            {loading && (
              <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} aria-hidden="true" />
                {CHAT_TEXT.thinking}
              </p>
            )}
          </div>
        )}
      </div>

      {!atBottom && !isEmpty && (
        <button
          type="button"
          onClick={() => scrollToBottom()}
          aria-label={CHAT_TEXT.jumpToLatest}
          className="absolute inset-x-0 bottom-28 mx-auto flex h-9 w-9 items-center justify-center rounded-full border bg-card text-muted-foreground shadow-sm transition-colors hover:text-foreground"
        >
          <ArrowDown className="h-4 w-4" strokeWidth={1.5} />
        </button>
      )}

      <ChatComposer
        ref={inputRef}
        value={chat.input}
        onChange={chat.setInput}
        onSend={() => void chat.send()}
        onStop={chat.stop}
        loading={loading}
      />
    </section>
  );
}
