import { useEffect } from "react";

// The landing page's "try it" links open /app/?guest=1: start the guest demo
// right away. The flag leaves the URL before the call, so a refresh or React
// StrictMode's second effect run never creates another guest account.
export function useGuestAutoStart(start: () => void): void {
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("guest") !== "1") return;
    url.searchParams.delete("guest");
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    start();
    // Mount only: `start` is a new closure on every render.
  }, []);
}
