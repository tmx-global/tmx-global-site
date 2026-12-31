// Shared drawing tools: a frame loop that rests off screen, a canvas, and a full-size shader.
import { useEffect, useRef, type RefObject } from "react";
export const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const phone = innerWidth < 821;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (v: number) => { v = clamp(v); return v * v * (3 - 2 * v); };
export type Ptr = { x: number; y: number; on: boolean };
/** Calls fn(seconds, delta) each frame while the element is on screen. Reduced motion draws only when something changes. */
export function useFrame(ref: RefObject<Element | null>, fn: (t: number, d: number) => void) {
  const f = useRef(fn); f.current = fn;
  useEffect(() => {
    let id = 0, last = 0, clock = 0, seen = false;
    const go = (n: number) => { const d = clamp((n - last) / 1000, 0, 0.05); last = n; clock += d; f.current(calm ? 4 : clock, d); if (seen) id = requestAnimationFrame(go); };
    const io = new IntersectionObserver((all) => { const e = all[all.length - 1]; seen = e.isIntersecting; cancelAnimationFrame(id); if (seen) { last = performance.now(); id = requestAnimationFrame(go); } });
    io.observe(ref.current!); return () => { seen = false; io.disconnect(); cancelAnimationFrame(id); };
  }, [ref]);
}
/** Where the pointer is inside an element, from 0 to 1. */
export function usePointer(ref: RefObject<HTMLElement | null>) {
  const p = useRef<Ptr>({ x: 0.5, y: 0.5, on: false });
  useEffect(() => {
    const move = (v: PointerEvent) => { const r = ref.current!.getBoundingClientRect(); p.current = { x: (v.clientX - r.left) / r.width, y: (v.clientY - r.top) / r.height, on: v.clientY > r.top && v.clientY < r.bottom && v.clientX > r.left && v.clientX < r.right }; };
    addEventListener("pointermove", move, { passive: true }); return () => removeEventListener("pointermove", move);
  }, [ref]);
  return p;
}
export function Canvas({ draw, className = "fill" }: { draw: (g: CanvasRenderingContext2D, w: number, h: number, t: number, p: Ptr) => void; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null), p = usePointer(ref);
  useFrame(ref, (t) => {
    const c = ref.current; if (!c) return; const k = Math.min(2, devicePixelRatio), w = c.clientWidth, h = c.clientHeight;
    if (c.width !== Math.round(w * k) || c.height !== Math.round(h * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); }
    const g = c.getContext("2d")!; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); draw(g, w, h, t, p.current);
  });
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
const HEAD = `precision highp float;uniform vec2 R;uniform float T;uniform float A;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
`;
/** A shader that fills its box. "at" feeds the A value. Output is light over a clear background. */
export function Shader({ frag, at }: { frag: string; at: () => number }) {
  const ref = useRef<HTMLCanvasElement>(null), s = useRef<{ g: WebGLRenderingContext; u: Record<string, WebGLUniformLocation | null> } | null>(null);
  useEffect(() => {
    const g = ref.current!.getContext("webgl", { antialias: false, alpha: true, premultipliedAlpha: true }); if (!g) return;
    const pr = g.createProgram()!;
    for (const [t, src] of [[g.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}"], [g.FRAGMENT_SHADER, HEAD + frag]] as const) { const o = g.createShader(t)!; g.shaderSource(o, src); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); g.attachShader(pr, o); }
    g.linkProgram(pr); g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const l = g.getAttribLocation(pr, "p"); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
    s.current = { g, u: Object.fromEntries(["R", "T", "A"].map((k) => [k, g.getUniformLocation(pr, k)])) };
    return () => { s.current = null; };
  }, [frag]);
  useFrame(ref, (t) => {
    const c = ref.current, q = s.current; if (!c || !q) return; const { g, u } = q, k = Math.min(1.5, devicePixelRatio), w = Math.round(c.clientWidth * k), h = Math.round(c.clientHeight * k);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; g.viewport(0, 0, w, h); }
    g.uniform2f(u.R, w, h); g.uniform1f(u.T, t); g.uniform1f(u.A, at()); g.drawArrays(g.TRIANGLES, 0, 3);
  });
  return <canvas ref={ref} className="fill" />;
}
