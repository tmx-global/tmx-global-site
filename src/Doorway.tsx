// The closing picture: the Black card stands up like a door and swings open onto light.
import { useEffect, useRef } from "react";
import { calm, clamp, Shader, useFrame, usePointer } from "./kit";
import { Near } from "./parts";
const LIGHT = `void main(){vec2 u=(gl_FragCoord.xy*2.-R)/R.y;const float W=.328,TOP=.78,LOW=-.26;float ang=A*1.36,xe=-W+2.*W*cos(ang),c=(xe+W)*.5,o=max((W-xe)*.5,0.);
vec3 L=vec3(.80,.92,1.);float wall=step(LOW,u.y),x=u.x-c;float d=length(vec2(max(abs(x)-o,0.),max(max(u.y-TOP,LOW-u.y),0.)));
vec3 col=L*exp(-d*5.2)*(.05+A*.62)*wall+vec3(.16,.47,.78)*exp(-d*1.55)*(.10+A*.36)*mix(exp(-(LOW-u.y)*3.4),1.,wall);
vec2 q=vec2(abs(u.x)-W,abs(u.y-.26)-.52);float rim=abs(length(max(q,0.))+min(max(q.x,q.y),0.));col+=L*exp(-rim*95.)*.75*(1.-A*.5)+vec3(.25,.6,.95)*exp(-rim*15.)*.3;
if(u.y<LOW){float z=LOW-u.y,w=o*(1.+z*3.2)+.004,f=exp(-z*1.75),e=smoothstep(w+.03+z*.42,w-.02-z*.1,abs(x-z*.25*(1.-A)));col+=L*e*f*(.12+A*.62)*(.9+.1*ns(vec2(u.x*46./(z+.2),z*50.)));}
float in_=step(xe,u.x)*step(u.x,W)*step(LOW,u.y)*step(u.y,TOP)*step(.002,A);col=mix(col,mix(L,vec3(1.),smoothstep(LOW,TOP,u.y)*.7),in_);
float edge=smoothstep(0.,.35,1.-abs(gl_FragCoord.x/R.x*2.-1.))*smoothstep(0.,.12,gl_FragCoord.y/R.y);col*=edge;col+=(h1(gl_FragCoord.xy)-.5)*.012*edge;
col=clamp(col,0.,1.);gl_FragColor=vec4(col,max(col.r,max(col.g,col.b)));}`;
/** "at" gives how far open the door should be, 0 to 1. The door eases toward it, and leans a little with the pointer. */
export default function Doorway({ at }: { at: () => number }) {
  const box = useRef<HTMLDivElement>(null), leaf = useRef<HTMLDivElement>(null), a = useRef(0), last = useRef(0), p = usePointer(box);
  useFrame(box, () => { const now = performance.now(), dt = Math.min(0.05, (now - last.current) / 1000); last.current = now; const to = clamp(at() + (p.current.on && at() > 0.05 ? 0.07 * (p.current.x - 0.5) : 0)); a.current += (to - a.current) * (calm ? 1 : 1 - Math.exp(-dt * 7.5)); if (leaf.current) leaf.current.style.transform = `rotateY(${(-a.current * 1.36 * 180) / Math.PI}deg)`; });
  return <div className="door" ref={box} aria-hidden="true"><Near className="fill"><Shader frag={LIGHT} at={() => a.current} /></Near><div className="leafbox"><div className="leaf" ref={leaf}><b>TMX</b><i /><span>Black</span></div></div></div>;
}
/** How far an element has come into view, eased for the door. */
export function useArrive(ref: React.RefObject<HTMLElement | null>) {
  const v = useRef(0);
  useEffect(() => { const f = () => { const r = ref.current?.getBoundingClientRect(); if (r) v.current = calm ? 0.8 : clamp((innerHeight * 0.75 - r.top) / (innerHeight * 0.7)); }; f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, [ref]);
  return v;
}
