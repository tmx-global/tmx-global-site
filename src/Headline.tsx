// The home headline. Small squares fly in and lock together into the letters, left to right. Once whole, the letters stay solid
// and a band of light crosses them every few seconds, with a glow under the mouse.
// The entrance follows the "assemble" intro of Tech Text from React Bits, redrawn here over real, wrapping text.
import { Fragment, useLayoutEffect, useRef, useState } from "react";
const TIME = 2200, PAD = 90;
type Cell = { x: number; y: number; w: number; h: number; dx: number; dy: number; start: number; land: number; done?: boolean };
function assemble(h: HTMLElement, words: HTMLElement[], done: () => void) {
  const cv = document.createElement("canvas"), c = cv.getContext("2d"), text = document.createElement("canvas"), t = text.getContext("2d", { willReadFrequently: true }), built = document.createElement("canvas"), b = built.getContext("2d");
  if (!c || !t || !b) { done(); return () => {}; }
  const css = getComputedStyle(h), px = parseFloat(css.fontSize), dpr = Math.min(devicePixelRatio || 1, 2), box = h.getBoundingClientRect(), fx = box.left - Math.floor(box.left), fy = box.top - Math.floor(box.top); // sit on whole pixels, so nothing shifts at the end
  const W = Math.ceil((h.offsetWidth + PAD * 2) * dpr), H = Math.ceil((h.offsetHeight + PAD * 2) * dpr);
  for (const k of [cv, text, built]) { k.width = W; k.height = H; }
  cv.setAttribute("aria-hidden", "true"); cv.style.cssText = `position:absolute;left:${-PAD - fx}px;top:${-PAD - fy}px;width:${W / dpr}px;height:${H / dpr}px;max-width:none;pointer-events:none`;
  // Draw every word exactly where the page puts it, then cut the drawing into squares.
  t.scale(dpr, dpr); t.font = `${css.fontWeight} ${px}px ${css.fontFamily}`; t.letterSpacing = css.letterSpacing; t.fillStyle = "#dbe5ef";
  const up = t.measureText("H").fontBoundingBoxAscent, r = document.createRange();
  for (const w of words) { r.selectNodeContents(w); const q = r.getBoundingClientRect(); t.fillText(w.textContent!, q.left - box.left + PAD + fx, Math.round((q.top + up) * dpr) / dpr - box.top + PAD + fy); }
  const data = t.getImageData(0, 0, W, H).data, s = Math.max(3, Math.round((px / 26) * dpr)), cells: Cell[] = [];
  for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) {
    let ink = false;
    for (let j = y; j < Math.min(H, y + s) && !ink; j++) for (let i = x; i < Math.min(W, x + s); i++) if (data[(j * W + i) * 4 + 3] > 8) { ink = true; break; }
    if (!ink) continue;
    const a = Math.random() * Math.PI * 2, d = px * dpr * (0.25 + 0.6 * Math.random()), start = 0.03 + 0.36 * Math.min(1, Math.max(0, (x / dpr - PAD) / h.offsetWidth)) + 0.12 * Math.random();
    cells.push({ x, y, w: s, h: s, dx: Math.cos(a) * d, dy: Math.sin(a) * d * 0.7, start, land: start + 0.3 + 0.14 * Math.random() });
  }
  h.append(cv);
  let id = 0, t0 = 0;
  const stop = () => { cancelAnimationFrame(id); removeEventListener("resize", end); cv.remove(); }, end = () => { stop(); done(); };
  const frame = () => {
    const now = performance.now(); t0 ||= now; const p = (now - t0 - 150) / TIME;
    if (p >= 1) return end();
    c.clearRect(0, 0, W, H);
    for (const q of cells) if (!q.done && p >= q.land) { q.done = true; b.drawImage(text, q.x, q.y, q.w, q.h, q.x, q.y, q.w, q.h); }
    c.drawImage(built, 0, 0); c.fillStyle = "#58aef2";
    for (const q of cells) {
      if (q.done || p < q.start) continue;
      const u = (p - q.start) / (q.land - q.start), e = 1 - (1 - u) ** 4, z = q.w * (0.4 + 0.6 * e);
      c.globalAlpha = Math.min(1, u * 4) * (0.55 + 0.45 * e); c.fillRect(Math.round(q.x + (q.w - z) / 2 + q.dx * (1 - e)), Math.round(q.y + (q.h - z) / 2 + q.dy * (1 - e)), Math.max(1, Math.round(z)), Math.max(1, Math.round(z)));
    }
    c.globalAlpha = 1; id = requestAnimationFrame(frame);
  };
  addEventListener("resize", end); id = requestAnimationFrame(frame);
  return stop;
}
export default function Headline({ text }: { text: string }) {
  const ref = useRef<HTMLHeadingElement>(null), [on, setOn] = useState(false);
  useLayoutEffect(() => {
    const h = ref.current!, words = [...h.querySelectorAll<HTMLElement>("span")]; let gone = false, stop = () => {};
    const place = () => { h.style.setProperty("--w", `${h.offsetWidth}px`); words.forEach((w) => { w.style.setProperty("--l", `${w.offsetLeft}px`); w.style.setProperty("--t", `${w.offsetTop}px`); }); };
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; const b = h.getBoundingClientRect(); h.style.setProperty("--mx", `${e.clientX - b.left}px`); h.style.setProperty("--my", `${e.clientY - b.top}px`); };
    const ro = new ResizeObserver(place), io = new IntersectionObserver((all) => { const e = all[all.length - 1]; h.toggleAttribute("data-away", !e.isIntersecting); }); ro.observe(h); io.observe(h);
    document.fonts.ready.then(() => { if (gone) return; place(); if (matchMedia("(prefers-reduced-motion: reduce)").matches) setOn(true); else stop = assemble(h, words, () => setOn(true)); }); addEventListener("pointermove", move, { passive: true });
    return () => { gone = true; stop(); ro.disconnect(); io.disconnect(); removeEventListener("pointermove", move); };
  }, []);
  return <h1 ref={ref} className="focus" data-on={on || undefined}>{text.split(" ").map((w, i) => <Fragment key={i}>{i > 0 && " "}<span>{w}</span></Fragment>)}</h1>;
}
/** The line under the headline. It waits for the headline to lock, then lands letter by letter while two fine lines draw outward. */
export function Welcome() {
  let n = 0; const letters = (t: string) => t.split(" ").map((w, i) => <Fragment key={i}>{i > 0 && " "}<i>{[...w].map((c, k) => <i key={k} style={{ animationDelay: `${0.1 + n++ * 0.032}s` }}>{c}</i>)}</i></Fragment>);
  return <p className="welc"><span className="sr">Welcome to TMX Global.</span><span className="wl" aria-hidden="true">{letters("Welcome to")} <b>{letters("TMX Global.")}</b></span></p>;
}
