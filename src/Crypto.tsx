// Crypto to dollars. The whole opening is the conversion: a wall of metal turns from blue to gold while the amount rolls over,
// the gold folds into the card, and the card opens into what the money buys. It plays by itself and can be dragged.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Faq, Grid, Join } from "./Pages";
import { calm, clamp, ease } from "./kit";
import { usd } from "./parts";
type Wall = ReturnType<typeof import("./wall3d").mountWall>;
const SPEND = [["Hotel", 41200], ["Flight", 53820], ["Dinner", 7450], ["Cash", 20000]] as const;
let left = 500000;
/** name on the bar, the big amount, what is happening, and one line under it */
const ACTS: [string, string, string, string][] = [
  ["Crypto", "5,000 USDT", "You send crypto", "USDT or USDC, straight to your TMX account."],
  ["Dollars", "$5,000.00", "TMX converts it to dollars", "You see the amount and the fee before you agree."],
  ["Card", "$5,000.00", "Your card is loaded", "Ready for any store, website or ATM."],
  ...SPEND.map(([n, c]) => [n, usd((left -= c)), `${n}, ${usd(c)}`, `Still on your card: ${usd(left)}`] as [string, string, string, string]),
];
const N = ACTS.length, HOLD = [1.5, 1.7, 2.1, 3.6, 3.6, 3.6, 3.6], MOVE = [3.4, 2, 2, 1.8, 1.8, 1.8, 2.2];
const mixed = (x: number, y: number, k: number) => x + (y - x) * k;
const GLYPH = "0123456789";
/** One amount. k = 0 is there, below 0 is still to come, above 0 has gone. Letters go in turn from left to right, rolling as they do. */
function put(el: HTMLElement, k: number, same: boolean[], t: number) {
  const ch = el.children as HTMLCollectionOf<HTMLElement>, n = ch.length; el.style.visibility = Math.abs(k) >= 1 ? "hidden" : "visible";
  for (let i = 0; i < n; i++) { const c = ch[i], real = c.dataset.c!; if (same[i]) { c.textContent = real; c.style.opacity = k <= 0 ? "1" : "0"; c.style.transform = ""; c.style.filter = ""; continue; }
    const q = k > 0 ? clamp((k * 1.7 - (i / n) * 0.7) / 0.5) : clamp(((1 + k) * 1.7 - 0.45 - (i / n) * 0.7) / 0.55), on = k > 0 ? 1 - q : q, digit = /\d/.test(real), roll = q > 0 && q < 1; c.textContent = digit && roll ? GLYPH[(Math.floor(t * 26 + i * 3.7) % 10 + 10) % 10] : real; c.style.opacity = String(ease(on)); c.style.transform = roll ? `translateY(${(k > 0 ? -1 : 1) * (1 - on) * 0.55}em) rotateX(${(k > 0 ? 1 : -1) * (1 - on) * 70}deg)` : ""; c.style.filter = roll ? `blur(${(1 - on) * 0.05}em)` : ""; }
}
function Conversion() {
  const root = useRef<HTMLElement>(null), pic = useRef<HTMLDivElement>(null), big = useRef<HTMLDivElement>(null), bar = useRef<HTMLInputElement>(null), [now, setNow] = useState(0), go = useRef({ s: 0, aim: null as number | null, rest: 0, held: false });
  useEffect(() => {
    const el = root.current!, box = pic.current!, rows = [...big.current!.children] as HTMLElement[], g = go.current; const mid = { h: 300, y: 0, w: 700 }; let wall: Wall | null = null, id = 0, seen = false, last = 0, t = 0, hold = 0, px = 0.5, py = 0.5, gone = false, shown = -1, drag: { x: number; y: number; s: number; on: boolean } | null = null;
    Promise.all([import("./wall3d"), document.fonts.load('600 40px "Geist"')]).then(([m]) => { if (gone) return; try { wall = m.mountWall(box, calm, () => el.setAttribute("data-on", "")); frame(performance.now()); } catch { /* No WebGL: the amounts and the bar still tell the story on a plain background. */ } });
    const same = (a: number, b: number) => { const A = ACTS[a][1], B = ACTS[b][1]; return [...A].map((c, i) => A.length === B.length && c === B[i]); };
    const frame = (n: number) => {
      const d = clamp((n - last) / 1000, 0, 0.05); last = n; t += d;
      if (g.aim !== null) { const gap = g.aim - g.s, step = d * Math.max(0.7, Math.abs(gap) * 1.5); g.s = calm || Math.abs(gap) <= step ? g.aim : g.s + Math.sign(gap) * step; if (g.s === g.aim) { g.aim = null; hold = 0; } }
      else if (!g.held && !drag?.on) { if (g.rest > 0) { g.rest -= d; if (Math.abs(g.s - Math.round(g.s)) > 0.001) g.aim = Math.round(g.s) % N; } else if (!calm && el.dataset.on !== undefined) { const i = Math.floor(g.s + 1e-6); if (g.s - i < 1e-4) { hold += d; if (hold > HOLD[i % N]) { hold = 0; g.s = i + 0.0002; } } else { g.s += d / MOVE[i % N]; if (g.s >= i + 1) g.s = (i + 1) % N; } } }
      const s = g.s, a = Math.floor(s) % N, f = s - Math.floor(s), b = (a + 1) % N, W = box.clientWidth, H = box.clientHeight, slim = W < 821;
      const cw = Math.min(W * (slim ? 0.84 : 0.4), (mid.h - 20) / 0.66), ch = cw * 0.63, cy = -mid.y; wall?.draw({ from: a, to: b, f, card: [cw, ch, cy] }, t, d, px, py);
      rows.forEach((r, i) => { const k = i === a ? f : i === b ? f - 1 : i === a && !f ? 0 : 2; put(r, k === 0 ? 0 : k, k === 2 ? [] : same(i, i === a ? b : a), t); });
      // On the card the amount shrinks to sit on its face, bottom right.
      const c = !wall ? 0 : a === 2 ? 1 - ease(clamp(f * 1.5)) : b === 2 ? ease(clamp(f * 1.7 - 0.55)) : 0, out = (i: number) => (i > 2 ? 1 : 0), pay = mixed(out(a), out(b), ease(f)), z = (1 - c * (1 - (cw * 0.42) / mid.w)) * (1 - pay * (slim ? 0 : 0.2)); big.current!.style.transform = `translate(${c * cw * 0.2}px, ${c * (ch * 0.33 - cy - Number(big.current!.dataset.off || 0))}px) scale(${z})`;
      const gold = a === 0 ? ease(clamp(f * 1.4 - 0.2)) : a === N - 1 ? 1 - ease(f) : 1; el.style.setProperty("--gold", gold.toFixed(3)); el.style.setProperty("--s", (s / (N - 1)).toFixed(4)); el.style.setProperty("--card", c.toFixed(3)); if (bar.current && !g.held) bar.current.value = String(Math.min(s, N - 1));
      const near = f > 0.5 ? b : a; if (near !== shown) { shown = near; setNow(near); }
    };
    const loop = (n: number) => { if (!seen) return; frame(n); id = requestAnimationFrame(loop); };
    const measure = () => { const m = big.current!.parentElement!.getBoundingClientRect(), v = box.getBoundingClientRect(), foot = el.querySelector(".cxs")!.getBoundingClientRect().top; mid.h = foot - m.top; mid.w = rows[2].offsetWidth || 700; mid.y = m.top + mid.h / 2 - (v.top + v.height / 2); const r = big.current!; r.style.transform = "none"; const b = r.getBoundingClientRect(), o = box.getBoundingClientRect(); r.dataset.off = String(b.top + b.height / 2 - (o.top + o.height / 2)); };
    const ro = new ResizeObserver(measure); ro.observe(box); const io = new IntersectionObserver((all) => { const e = all[all.length - 1]; cancelAnimationFrame(id); seen = e.isIntersecting; if (seen) { last = performance.now(); id = requestAnimationFrame(loop); } }); io.observe(el);
    const move = (e: PointerEvent) => { const r = box.getBoundingClientRect(); px = (e.clientX - r.left) / r.width; py = (e.clientY - r.top) / r.height; if (drag) { const dx = e.clientX - drag.x; if (!drag.on && Math.abs(dx) > 8) { drag.on = true; g.aim = null; el.setAttribute("data-drag", ""); } if (drag.on) { g.s = clamp(drag.s + (-dx / r.width) * -3.2, 0, N - 1); g.rest = 5; } } else if (e.pointerType === "mouse" && !calm && py > 0 && py < 1) wall?.touch(px, py); };
    const down = (e: PointerEvent) => { if ((e.target as HTMLElement).closest("a,button,input")) return; drag = { x: e.clientX, y: e.clientY, s: Math.min(g.s, N - 1), on: false }; }; const up = () => { if (drag?.on) { g.aim = Math.round(g.s); g.rest = 5; } drag = null; el.removeAttribute("data-drag"); };
    el.addEventListener("pointermove", move, { passive: true }); el.addEventListener("pointerdown", down); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    return () => { gone = true; seen = false; cancelAnimationFrame(id); ro.disconnect(); io.disconnect(); el.removeEventListener("pointermove", move); el.removeEventListener("pointerdown", down); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); wall?.stop(); };
  }, []);
  const to = (i: number) => { go.current.aim = i; go.current.rest = 6; };
  return <section className="cx" data-light="50,50,0|50,50,0" ref={root} style={{ "--n": N - 1 } as CSSProperties}><div className="cxp" ref={pic} aria-hidden="true" /><i className="cxv" />
    <div className="cxt"><h1>Turn crypto into money you can spend</h1><a className="txt" href="/cards">See the cards</a></div>
    <div className="cxm"><div className="cxn" ref={big} aria-hidden="true">{ACTS.map(([n, v]) => <b key={n}>{[...v].map((c, i) => <span key={i} data-c={c}>{c}</span>)}</b>)}</div></div>
    <div className="cxb"><div className="cxs" key={now} aria-live="off"><strong>{ACTS[now][2]}</strong><span>{ACTS[now][3]}</span></div>
      <div className="cxr"><i /><input ref={bar} type="range" min={0} max={N - 1} step={0.001} defaultValue={0} aria-label="Move through the conversion" aria-valuetext={`${ACTS[now][2]}: ${ACTS[now][1]}`} onChange={(e) => { const g = go.current; g.aim = null; g.held = true; g.s = +e.target.value; g.rest = 5; }} onPointerUp={() => { go.current.held = false; go.current.aim = Math.round(go.current.s); }} onKeyDown={(e) => { const k = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0; if (k) { e.preventDefault(); to(clamp(Math.round(go.current.s) + k, 0, N - 1)); } }} onBlur={() => { go.current.held = false; }} /></div>
      <div className="cxl">{ACTS.map(([n], i) => <button key={n} aria-pressed={i === now} onClick={() => to(i)}>{n}</button>)}</div><small>Example at 1 USDT = $1.00, before fees.</small></div></section>;
}
export default function Crypto() {
  return <main><Conversion />
    <section className="band tbl" data-light="30,50,.45"><div className="w"><Grid cap="What each membership pays" names={["Load card", "Unload card", "Digital asset wallet", "ATM withdrawal"]} /><p className="note">Published rates. Percentage fees apply to the transaction value, and where a minimum is shown, the greater of the two applies.</p></div></section>
    <Faq keys={["crypto", "phone", "size", "cost"]} /><Join h="Make your crypto useful" /></main>;
}
