// Scroll progress as a plain value. The library's own one hands work to the browser's scroll timeline, which
// samples curved transforms at the wrong points, so scenes would jump between sizes.
import { useEffect } from "react";
import { useMotionValue, useScroll as base } from "motion/react";
export function useScroll(o?: Parameters<typeof base>[0]) {
  const { scrollYProgress: p } = base(o), q = useMotionValue(0);
  useEffect(() => { q.set(p.get()); return p.on("change", (v) => q.set(v)); }, [p, q]);
  return { scrollYProgress: q };
}
