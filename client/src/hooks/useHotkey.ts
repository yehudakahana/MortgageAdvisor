import { useEffect, useRef } from "react";

// Ctrl+<key> (Cmd+<key> on macOS) global shortcut. Matches on event.code too,
// so it still fires when the keyboard is on the Hebrew layout (where "k"
// types "ל").
export function useHotkey(key: string, handler: () => void): void {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    const code = `Key${key.toUpperCase()}`;
    function onKeyDown(e: KeyboardEvent) {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
      if (e.key.toLowerCase() !== key && e.code !== code) return;
      e.preventDefault();
      handlerRef.current();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [key]);
}
