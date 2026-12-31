// Cursor effects for mouse users: buttons lean toward the pointer, and cards tilt with a light that follows it.
const LEAN = ".btn", TILT = ".rate,.chipc,.whop,.sides>div,.book>div,.fincard", LIT = ".lit,.btn,.calc,.whop,.sheet1,.fincard,.acc,.wbox";
let litNow: HTMLElement | null = null;
export function cursor() {
  if (!matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)").matches) return;
  let held: HTMLElement[] = [];
  const free = (e: HTMLElement) => { ["--rx", "--ry", "--lx", "--ly"].forEach((k) => e.style.removeProperty(k)); e.removeAttribute("data-near"); };
  addEventListener("pointermove", (ev) => {
    const t = ev.target as Element, lit = t.closest?.(LIT) as HTMLElement | null;
    if (litNow && litNow !== lit) litNow.removeAttribute("data-lit"); litNow = lit;
    if (lit) { const b = lit.getBoundingClientRect(); lit.dataset.lit = ""; lit.style.setProperty("--mx", `${ev.clientX - b.left}px`); lit.style.setProperty("--my", `${ev.clientY - b.top}px`); }
    const now = [t.closest?.(LEAN), t.closest?.(TILT)].filter(Boolean) as HTMLElement[];
    held.filter((e) => !now.includes(e)).forEach(free); held = now;
    for (const e of now) { const b = e.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width - 0.5, y = (ev.clientY - b.top) / b.height - 0.5, lean = e.matches(LEAN), f = Math.min(1, 320 / b.width), s = e.style; e.dataset.near = "";
      s.setProperty("--lx", lean ? `${x * 16}px` : `${(x + 0.5) * 100}%`); s.setProperty("--ly", lean ? `${y * 12}px` : `${(y + 0.5) * 100}%`); if (!lean) { s.setProperty("--rx", `${-y * 14 * f}deg`); s.setProperty("--ry", `${x * 18 * f}deg`); } }
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { held.forEach(free); held = []; });
}
