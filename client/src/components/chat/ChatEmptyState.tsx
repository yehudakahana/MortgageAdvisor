import { CHAT_TEXT } from "@/lib/strings";
import BrandMark from "../layout/BrandMark";

interface Props {
  greeting?: string;
  title: string;
  suggestions: string[];
  onPick: (text: string) => void;
  disabled: boolean;
}

// First screen of a conversation: Kaya's greeting, a plain question, and a few
// starter prompts (the "suggested actions" pattern from vercel/chatbot and
// assistant-ui). One tap sends - no blank-page paralysis.
export default function ChatEmptyState({ greeting, title, suggestions, onPick, disabled }: Props) {
  return (
    <div className="mx-auto flex min-h-full max-w-2xl flex-col justify-center px-6 py-10 max-md:px-4">
      <BrandMark size="lg" />
      <h2 className="mt-6 text-2xl font-medium tracking-tight text-foreground">{title}</h2>
      {greeting && <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{greeting}</p>}

      <p className="mt-8 text-sm text-muted-foreground">{CHAT_TEXT.suggestionsTitle}</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {suggestions.map((text) => (
          <li key={text}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onPick(text)}
              className="h-full w-full rounded-xl border bg-card px-4 py-3 text-start text-sm leading-snug text-foreground transition-colors hover:border-brand/40 hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            >
              {text}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
