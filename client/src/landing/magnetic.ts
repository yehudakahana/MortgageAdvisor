// Main call-to-action buttons lean slightly toward the pointer. Mouse and
// trackpad only; touch screens and reduced motion get plain buttons.
const PULL_X = 10;
const PULL_Y = 8;

export function initMagnetic(root: Document = document): void {
  const fine = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (!fine || reduced) return;

  root.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const box = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${((e.clientX - box.left) / box.width - 0.5) * PULL_X}px`);
      el.style.setProperty("--my", `${((e.clientY - box.top) / box.height - 0.5) * PULL_Y}px`);
    });
    el.addEventListener("pointerleave", () => {
      el.style.removeProperty("--mx");
      el.style.removeProperty("--my");
    });
  });
}
