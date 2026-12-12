// Neutral initials disc. Color is reserved for content and state, so avatars
// stay quiet (no gradient per client).
export default function ClientAvatar({ name }: { name: string }) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] ?? "")
    .join("");
  return (
    <span
      aria-hidden="true"
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-background text-xs font-medium text-muted-foreground"
    >
      {initials}
    </span>
  );
}
