import { useState } from "react";
import { Check, Copy, RotateCw } from "lucide-react";
import type { ChatMessage } from "@/api";
import { cn } from "@/lib/utils";
import { CHAT_TEXT } from "@/lib/strings";
import { toast } from "@/lib/toast";
import ChatMarkdown from "../ChatMarkdown";
import LLMSourceNote from "../LLMSourceNote";

interface Props {
  message: ChatMessage;
  onRetry?: () => void;
  // The opening greeting: no action row (nothing worth copying).
  quiet?: boolean;
}

// One turn. The advisor's own words sit in a quiet neutral bubble on the end
// side; Kaya's answers are plain reading text with a small action row (copy,
// model note) - the Claude/ChatGPT pattern, so long answers read like a page.
export default function MessageItem({ message, onRetry, quiet }: Props) {
  const [copied, setCopied] = useState(false);

  if (message.role === "user") {
    return (
      <div className="max-w-[85%] self-end whitespace-pre-wrap break-words rounded-2xl bg-secondary px-4 py-2.5 text-[15px] leading-relaxed">
        {message.content}
      </div>
    );
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      toast(CHAT_TEXT.copied, "success");
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      toast(CHAT_TEXT.copyFailed);
    }
  }

  return (
    <div className="group flex flex-col gap-2">
      <div
        className={cn(
          "break-words text-[15px] leading-7",
          message.failed ? "text-destructive" : "text-foreground"
        )}
      >
        {message.failed ? message.content : <ChatMarkdown content={message.content} />}
      </div>
      {!quiet && <div className="flex min-h-6 items-center gap-1 text-muted-foreground">
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs transition-colors hover:bg-accent hover:text-foreground"
          >
            <RotateCw className="h-3.5 w-3.5" strokeWidth={1.5} />
            {CHAT_TEXT.retry}
          </button>
        ) : (
          !message.failed && (
            <button
              type="button"
              onClick={copy}
              aria-label={CHAT_TEXT.copy}
              title={CHAT_TEXT.copy}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md opacity-60 transition-[opacity,background-color] hover:bg-accent hover:opacity-100 focus-visible:opacity-100 group-hover:opacity-100 max-md:opacity-100"
            >
              {copied ? <Check className="h-3.5 w-3.5" strokeWidth={1.5} /> : <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />}
            </button>
          )
        )}
        {message.llm && <LLMSourceNote source={message.llm} className="ms-1" />}
      </div>}
    </div>
  );
}
