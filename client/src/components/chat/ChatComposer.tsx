import { forwardRef, useLayoutEffect, useRef, type MutableRefObject } from "react";
import { ArrowUp, Square } from "lucide-react";
import { CHAT_TEXT } from "@/lib/strings";

interface Props {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
  loading: boolean;
}

const MAX_HEIGHT_PX = 200;

// A single rounded field with the send/stop control inside it. The textarea
// grows with its content up to a cap (JS sizing - `field-sizing: content` is
// not Baseline yet). While a reply is pending the button becomes "stop".
const ChatComposer = forwardRef<HTMLTextAreaElement, Props>(function ChatComposer(
  { value, onChange, onSend, onStop, loading },
  forwardedRef
) {
  const innerRef = useRef<HTMLTextAreaElement | null>(null);

  useLayoutEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_HEIGHT_PX)}px`;
  }, [value]);

  function setRefs(el: HTMLTextAreaElement | null) {
    innerRef.current = el;
    if (typeof forwardedRef === "function") forwardedRef(el);
    else if (forwardedRef) (forwardedRef as MutableRefObject<HTMLTextAreaElement | null>).current = el;
  }

  const canSend = !loading && value.trim().length > 0;

  return (
    <div className="shrink-0 px-6 pb-4 pt-2 max-md:px-3 max-md:pb-[max(env(safe-area-inset-bottom),0.75rem)]">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-end gap-2 rounded-2xl border bg-card p-2 transition-colors focus-within:border-ring/60 focus-within:ring-2 focus-within:ring-ring/15">
          <textarea
            ref={setRefs}
            rows={1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                if (canSend) onSend();
              }
            }}
            placeholder={CHAT_TEXT.inputPlaceholder}
            aria-label={CHAT_TEXT.inputPlaceholder}
            enterKeyHint="send"
            dir="auto"
            className="max-h-[200px] min-h-[40px] flex-1 resize-none bg-transparent px-2 py-2 text-[15px] leading-6 placeholder:text-muted-foreground focus:outline-none"
          />
          {loading ? (
            <button
              type="button"
              onClick={onStop}
              aria-label={CHAT_TEXT.stop}
              title={CHAT_TEXT.stop}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-transform active:scale-95"
            >
              <Square className="h-3.5 w-3.5 fill-current" strokeWidth={1.5} />
            </button>
          ) : (
            <button
              type="button"
              onClick={onSend}
              disabled={!canSend}
              aria-label={CHAT_TEXT.send}
              title={CHAT_TEXT.send}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-[opacity,transform] active:scale-95 disabled:opacity-25"
            >
              <ArrowUp className="h-[18px] w-[18px]" strokeWidth={2} />
            </button>
          )}
        </div>
        <p className="mt-1.5 text-center text-[11px] text-muted-foreground max-md:hidden">{CHAT_TEXT.composerHint}</p>
      </div>
    </div>
  );
});

export default ChatComposer;
