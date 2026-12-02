import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

// Maps the assistant's markdown onto calm reading typography: hierarchy from
// size and color (not heavy weights), generous line height, tabular figures.
const CHAT_MARKDOWN_COMPONENTS: Components = {
  h1: ({ children }) => <p className="mt-4 mb-1.5 text-[17px] font-semibold first:mt-0">{children}</p>,
  h2: ({ children }) => <p className="mt-4 mb-1.5 font-semibold first:mt-0">{children}</p>,
  h3: ({ children }) => <p className="mt-3 mb-1 font-medium first:mt-0">{children}</p>,
  p: ({ children }) => <p className="my-2 first:mt-0 last:mb-0">{children}</p>,
  ul: ({ children }) => <ul className="my-2 list-disc space-y-1 ps-5 marker:text-muted-foreground">{children}</ul>,
  ol: ({ children }) => <ol className="my-2 list-decimal space-y-1 ps-5 marker:text-muted-foreground">{children}</ol>,
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  table: ({ children }) => (
    <div className="my-3 overflow-x-auto rounded-lg border">
      <table className="w-full text-sm tabular-nums">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="border-b bg-muted px-3 py-2 text-start font-medium">{children}</th>,
  td: ({ children }) => <td className="border-b px-3 py-2 last:border-b-0">{children}</td>,
  code: ({ children }) => <code className="rounded bg-muted px-1 py-0.5 text-[0.9em]">{children}</code>,
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-brand underline underline-offset-2">
      {children}
    </a>
  ),
};

export default function ChatMarkdown({ content }: { content: string }) {
  // GFM adds tables (salary/month comparisons are common answers) and
  // strikethrough; raw HTML stays disabled.
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={CHAT_MARKDOWN_COMPONENTS}>
      {content}
    </ReactMarkdown>
  );
}
