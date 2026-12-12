// Scroll reveals for blocks marked data-reveal. They are hidden only once this
// runs (the .motion-ready class), so without JS or with reduced motion the page
// shows everything as is. Each block fades up the first time it enters view.
export function initReveal(root: Document = document): void {
  if (typeof IntersectionObserver === "undefined") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  const blocks = root.querySelectorAll<HTMLElement>("[data-reveal]");
  root.documentElement.classList.add("motion-ready");
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute("data-shown", "");
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
  );
  blocks.forEach((block) => observer.observe(block));
}
