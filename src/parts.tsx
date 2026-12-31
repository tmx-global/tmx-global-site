import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { SlidingNumber } from "./ui/sliding-number";
import SplitText from "./rb/SplitText";

/** A visual that fails disappears; the page around it stays. */
export class Safe extends Component<{ children: ReactNode }> { state = { bad: false }; static getDerivedStateFromError() { return { bad: true }; } render() { return this.state.bad ? null : this.props.children; } }
/** Mounts a heavy visual only near the screen and gives its WebGL context back when it leaves, so phones never run out. */
export function Near({ children, className = "bg" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null), [on, setOn] = useState(false);
  useEffect(() => {
    const e = ref.current!;
    const io = new IntersectionObserver((all) => { const x = all[all.length - 1];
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


export const usd = (cents: number) => `$${Math.floor(cents / 100).toLocaleString("en-US")}.${String(cents % 100).padStart(2, "0")}`;
export function Money({ cents }: { cents: number }) {
  const text = usd(cents);
  // keyed from the right, so each digit keeps its place when the number gets longer
  return <b role="img" aria-label={text}>{[...text].map((ch, i) => (/\d/.test(ch) ? <SlidingNumber key={text.length - i} value={+ch} /> : <span key={text.length - i}>{ch}</span>))}</b>;
}
