import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
/** The trade animation. Without `at` it plays by itself. Reduced motion shows the dollar amount, still. */
export default function Flow({ at, lift = 0 }: { at?: () => number; lift?: number }) {
  const ref = useRef<HTMLDivElement>(null), live = useRef(at), still = useReducedMotion(); live.current = at;
  useEffect(() => {
    let stop = () => {}, gone = false; 
    Promise.all([import("./flow3d"), document.fonts.load("600 40px 'Geist'").catch(() => {})]).then(([{ cycle, mountFlow }]) => { if (gone || !ref.current) return; const t0 = performance.now(); try { stop = mountFlow(ref.current, () => (still ? 0 : live.current ? live.current() : cycle(performance.now() - t0)), lift, !!still); } catch { /* No WebGL: the words carry it. */ } }).catch(() => {});
    return () => { gone = true; stop(); };
  }, [still, lift]);
  return <div ref={ref} className="fill" />;
}
