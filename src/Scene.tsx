// The one background of the site: a night sky with a single light. Sections name where the light should rest
// with data-light="x,y,strength" (percent of the window, and 0 to 1), and an optional phone version after "|".
import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

export default function Scene({ page }: { page: string }) {
  const ref = useRef<HTMLDivElement>(null), still = useReducedMotion();
  useEffect(() => {
    let id = 0, x = 50, y = 60, a = 0, first = true; const el = ref.current!;
    const aim = () => {
      let sx = 0, sy = 0, sa = 0, sum = 0; const h = innerHeight, slim = innerWidth < 821;
      document.querySelectorAll<HTMLElement>("[data-light]").forEach((e) => {
        const b = e.getBoundingClientRect(), seen = Math.min(h, b.bottom) - Math.max(0, b.top); if (seen <= 0) return;
        const v = e.dataset.light!.split("|"), [lx, ly, la] = (slim && v[1] ? v[1] : v[0]).split(",").map(Number), w = (seen / h) ** 2;
        sx += lx * w; sy += ly * w; sa += la * w; sum += w;
      });
      return sum ? [sx / sum, sy / sum, sa / sum] : [50, 60, 0.4];
    };
    const draw = () => {
      id = 0; const [tx, ty, ta] = aim(), k = still || first ? 1 : 0.07; first = false;
      x += (tx - x) * k; y += (ty - y) * k; a += (ta - a) * k;
      el.style.transform = `translate3d(${x}vw,${y}vh,0) translate(-50%,-50%)`; el.style.opacity = a.toFixed(3);
      if (Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(ta - a) * 50 > 0.05) go();
    };
    const go = () => { if (!id) id = requestAnimationFrame(draw); };
    go(); addEventListener("scroll", go, { passive: true }); addEventListener("resize", go);
    return () => { cancelAnimationFrame(id); removeEventListener("scroll", go); removeEventListener("resize", go); };
  }, [page, still]);
  return <div className="scene" aria-hidden="true"><div ref={ref} /></div>;
}
