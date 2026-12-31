// The home headline. Words come into focus one by one, then a band of light crosses the letters every few seconds and a glow follows the mouse.
// Every word paints its own piece of one shared light: --l and --t say where the word sits in the headline.
import { Fragment, useLayoutEffect, useRef, useState } from "react";
export default function Headline({ text }: { text: string }) {
  const ref = useRef<HTMLHeadingElement>(null), [on, setOn] = useState(false);
  useLayoutEffect(() => {
    const h = ref.current!, words = [...h.querySelectorAll<HTMLElement>("span")]; let gone = false;
    const place = () => { h.style.setProperty("--w", `${h.offsetWidth}px`); words.forEach((w) => { w.style.setProperty("--l", `${w.offsetLeft}px`); w.style.setProperty("--t", `${w.offsetTop}px`); }); };
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; const b = h.getBoundingClientRect(); h.style.setProperty("--mx", `${e.clientX - b.left}px`); h.style.setProperty("--my", `${e.clientY - b.top}px`); };
    const ro = new ResizeObserver(place), io = new IntersectionObserver((all) => { const e = all[all.length - 1]; h.toggleAttribute("data-away", !e.isIntersecting); }); ro.observe(h); io.observe(h);
    document.fonts.ready.then(() => { if (!gone) { place(); setOn(true); } }); addEventListener("pointermove", move, { passive: true });
    return () => { gone = true; ro.disconnect(); io.disconnect(); removeEventListener("pointermove", move); };
  }, []);
  return <h1 ref={ref} className="focus" data-on={on || undefined}>{text.split(" ").map((w, i) => <Fragment key={i}>{i > 0 && " "}<span style={{ animationDelay: `${0.25 + i * 0.13}s` }}>{w}</span></Fragment>)}</h1>;
}
