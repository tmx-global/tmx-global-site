import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { SlidingNumber } from "./ui/sliding-number";
import SplitText from "./rb/SplitText";
import { motion, useReducedMotion, useTransform } from "motion/react";
import { useScroll } from "./scroll";

/** A visual that fails disappears; the page around it stays. */
export class Safe extends Component<{ children: ReactNode }> { state = { bad: false }; static getDerivedStateFromError() { return { bad: true }; } render() { return this.state.bad ? null : this.props.children; } }
/** Mounts a heavy visual only near the screen and gives its WebGL context back when it leaves, so phones never run out. */
export function Near({ children, className = "bg" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null), [on, setOn] = useState(false);
  useEffect(() => {
    const e = ref.current!;
    const io = new IntersectionObserver(([x]) => {
      if (!x.isIntersecting) e.querySelectorAll("canvas").forEach((c) => ((c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null)?.getExtension("WEBGL_lose_context")?.loseContext());
      setOn(x.isIntersecting);
    }, { rootMargin: "700px 0px" });
    io.observe(e); return () => io.disconnect();
  }, []);
  return <div ref={ref} className={className} aria-hidden="true">{on && <Safe>{children}</Safe>}</div>;
}
export const Title = ({ children, as = "h2" }: { children: string; as?: "h1" | "h2" }) => (
  <SplitText tag={as} text={children} splitType="words" effect="rise" delay={45} duration={0.9} textAlign="left" />
);


/** The one section transition: the next section arrives as a clean inset panel and opens to full width. `under` is the colour it rises over. */
/** Opens a section as it arrives. With `slit` it widens from a narrow strip in the centre. */
export function Rise({ children, under, slit }: { children: ReactNode; under: string; slit?: boolean }) {
  const ref = useRef<HTMLDivElement>(null), still = useReducedMotion(), { scrollYProgress: p } = useScroll({ target: ref, offset: ["start 95%", "start 15%"] });
  const clipPath = useTransform(p, (v) => { const k = still ? 0 : Math.pow(1 - v, 1.6); if (slit) return k < 0.002 ? "none" : `inset(0 ${k * 45}% round ${Math.min(1, k * 3) * 28}px)`; return k < 0.002 ? "none" : `inset(0 ${k * 3.4}% 0 ${k * 3.4}% round ${k * 28}px ${k * 28}px 0 0)`; });
  return <div ref={ref} style={{ background: under }}><motion.div style={{ clipPath, background: "#050b14" }}>{children}</motion.div></div>;
}

export const usd = (cents: number) => `$${Math.floor(cents / 100).toLocaleString("en-US")}.${String(cents % 100).padStart(2, "0")}`;
export function Money({ cents }: { cents: number }) {
  const d = Math.floor(cents / 100), k = Math.floor(d / 1000), c = cents % 100;
  return <b role="img" aria-label={`$${d.toLocaleString("en-US")}.${String(c).padStart(2, "0")}`}>${k > 0 && <>{k.toLocaleString("en-US")},</>}{k > 0
    ? [100, 10, 1].map((p) => <SlidingNumber key={p} value={Math.floor((d % 1000) / p) % 10} />) : <SlidingNumber value={d} />}.<SlidingNumber value={Math.floor(c / 10)} /><SlidingNumber value={c % 10} /></b>;
}
