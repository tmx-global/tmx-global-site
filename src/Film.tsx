import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
/** A silent film that plays only while it is on screen. Reduced motion, or a browser that cannot play it, shows the still. */
export function Film({ name, on = true, loop = true, className = "film" }: { name: string; on?: boolean; loop?: boolean; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null), still = useReducedMotion();
  useEffect(() => {
    const v = ref.current; if (!v || still) return; v.muted = true; let seen = false;
    const run = () => { if (seen && on) { v.play().catch(() => {}); } else v.pause(); }; if (on && !loop) v.currentTime = 0;
    const io = new IntersectionObserver((all) => { const x = all[all.length - 1]; seen = x.isIntersecting; run(); }); io.observe(v);
    const near = new IntersectionObserver((all) => { const x = all[all.length - 1]; if (x.isIntersecting) { v.preload = "auto"; near.disconnect(); } }, { rootMargin: "900px 0px" }); near.observe(v); return () => { io.disconnect(); near.disconnect(); };
  }, [on, still, loop]);
  if (still) return <img className={className} src={`/${name}.webp`} alt="" />;
  return <video ref={ref} className={className} poster={`/${name}.webp`} muted loop={loop} playsInline preload="none" aria-hidden="true" tabIndex={-1}><source src={`/${name}.webm`} type="video/webm" /><source src={`/${name}.mp4`} type="video/mp4" /></video>;
}
/** A still photograph behind a section. */
export const Photo = ({ name }: { name: string }) => <div className="photo" aria-hidden="true"><img src={`/${name}.webp`} alt="" /></div>;
