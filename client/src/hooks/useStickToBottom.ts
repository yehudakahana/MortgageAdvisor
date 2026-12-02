import { useCallback, useEffect, useRef, useState } from "react";

// Auto-scroll that respects the reader (the assistant-ui pattern): follow new
// messages only while the user is already at the bottom. Scrolling up to
// re-read pauses it and surfaces a "jump to latest" button instead of yanking
// the view away mid-sentence.
const THRESHOLD_PX = 80;

export function useStickToBottom<T>(dependency: T) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [atBottom, setAtBottom] = useState(true);
  const atBottomRef = useRef(true);

  const scrollToBottom = useCallback((smooth = true) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    function onScroll() {
      if (!el) return;
      const near = el.scrollHeight - el.scrollTop - el.clientHeight < THRESHOLD_PX;
      atBottomRef.current = near;
      setAtBottom(near);
    }
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (atBottomRef.current) scrollToBottom();
  }, [dependency, scrollToBottom]);

  return { scrollRef, atBottom, scrollToBottom };
}
