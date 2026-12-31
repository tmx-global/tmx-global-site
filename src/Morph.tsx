import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
function Stage({ run }: { run: (host: HTMLElement, still: boolean) => Promise<() => void> }) {
  const ref = useRef<HTMLDivElement>(null), still = useReducedMotion(), go = useRef(run); go.current = run;
  useEffect(() => { let stop = () => {}, gone = false; document.fonts.load("600 40px 'Geist'").catch(() => {}).then(async () => { if (gone || !ref.current) return; const end = await go.current(ref.current, !!still); gone ? end() : (stop = end); }).catch(() => { /* No WebGL: the dark page and its words remain. */ }); return () => { gone = true; stop(); }; }, [still]);
  return <div ref={ref} className="fill" />;
}
/** The shape-changing cloud of light on the Accounts page. */
export const Morph = ({ at }: { at: () => number }) => { const live = useRef(at); live.current = at; return <Stage run={async (h, s) => (await import("./morph3d")).mountMorph(h, () => live.current(), s)} />; };
