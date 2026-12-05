import { flushSync } from "react-dom";

// Navigate inside a View Transition when the browser has one, so the product photo flies from
// the grid card to the product page (both carry view-transition-name: product-<id>).
export function withTransition(update: () => void) {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (!doc.startViewTransition || reduce) return update();
  doc.startViewTransition(() => flushSync(update));
}
