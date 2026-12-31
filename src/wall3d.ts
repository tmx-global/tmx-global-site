// A full screen wall of small metal tiles. Every tile turns over, so one picture becomes the next:
// blue metal, gold metal, the card, then moving line drawings of what the money buys. All of it is drawn in code.
import * as T from "three";
import { paint } from "./cards3d";
import { SCENES } from "./spend2d";
const VS = `
attribute vec2 cell;attribute float rnd;attribute float hot;
uniform vec2 grid,wall,card;uniform float f,ga,gb,A,B,cardY,time,tilt;
varying vec2 vUv,vIn;varying float vKind,vTurn,vSide,vRnd,vCard,vFace;
const float PI=3.14159265;float E(float x){x=clamp(x,0.,1.);return x*x*x*(x*(6.*x-15.)+10.);}
void main(){
  vec2 c=(cell+.5)/grid;float into=step(ga,gb)*step(.5,abs(gb-ga)),out_=step(gb,ga)*step(.5,abs(gb-ga));
  float wait=c.x*.62+rnd*.16+(1.-c.y)*.12,q=E((f*1.9-wait)/1.),h=E(hot),ang=PI*(q+h);
  float g=mix(ga,gb,E((f*1.7-wait*.7)/1.));
  vKind=q<.5?A:B;if(h>.5)vKind=vKind==1.?0.:1.;
  vec2 cs=wall/grid,s=mix(cs,card/grid,g);
  vec3 p=position*vec3(s,min(s.x,s.y)*.16);float ca=cos(ang),sa=sin(ang);
  p=vec3(p.x*ca+p.z*sa,p.y,-p.x*sa+p.z*ca);
  vec3 W=vec3((c-.5)*wall,0.),K=vec3((c-.5)*card,0.);float ry=tilt+sin(time*.5)*.1,rx=-.05;
  K=vec3(K.x*cos(ry),K.y,-K.x*sin(ry));K.yz=mat2(cos(rx),sin(rx),-sin(rx),cos(rx))*K.yz;K.y+=cardY;K.z+=wall.y*.04;
  vec3 at=mix(W,K,g);float fly=sin(g*PI);at.z+=fly*(rnd-.25)*wall.y*.55+sin(PI*q)*cs.y*1.1+sin(PI*h)*cs.y*.7;at.xy+=fly*vec2(sin(rnd*40.),cos(rnd*57.))*wall.y*.07;
  vec3 r=p;if(g>0.){float a=ry*g;r=vec3(p.x*cos(a)+p.z*sin(a),p.y,-p.x*sin(a)+p.z*cos(a));}
  gl_Position=projectionMatrix*viewMatrix*vec4(at+r,1.);
  vSide=1.-step(.5,abs(normal.z));vec2 l=position.xy+.5;if(normal.z<0.)l.x=1.-l.x;vIn=l;vUv=(cell+l)/grid;vTurn=max(sin(PI*q),sin(PI*h));vFace=ca;vRnd=rnd;vCard=g;
}`;
const FS = `
uniform sampler2D t2,t3,t4;uniform vec2 ptr,card,grid;uniform float time,lit;
varying vec2 vUv,vIn;varying float vKind,vTurn,vSide,vRnd,vCard,vFace;
float N(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 metal(vec2 u,float gold){
  float j=(vRnd-.5)*.16,b=u.x*.75-u.y*.42+j+time*.045+(ptr.x-.5)*.18;
  float w=.5+.5*sin(b*6.2832),a=pow(w,7.),b2=pow(.5+.5*sin(b*15.+1.7),10.)*.35,br=(N(vec2(floor(u.y*900.),floor(u.x*7.)))-.5)*.06;
  vec3 lo=mix(vec3(.012,.052,.115),vec3(.115,.068,.018),gold),mi=mix(vec3(.03,.2,.43),vec3(.47,.31,.105),gold),hi=mix(vec3(.4,.76,1.),vec3(1.,.83,.5),gold);
  vec3 c=mix(lo,mi,.25+.75*w)+hi*(a*.5+b2*.35)+br*mi*2.;
  c*=.86+.28*vRnd;float e=min(min(vIn.x,1.-vIn.x),min(vIn.y,1.-vIn.y));c=mix(c*.42,c,smoothstep(0.,.045,e));c+=hi*.16*(smoothstep(.93,.97,vIn.y)-smoothstep(.97,1.,vIn.y));return c;}
vec3 shot(sampler2D t,vec2 u){float j=(vRnd-.5)*.16,w=.5+.5*sin((u.x*.75-u.y*.42+j+time*.03)*6.2832);vec3 c=mix(vec3(.010,.032,.068),vec3(.022,.085,.165),w)*(.85+.3*vRnd);float e=min(min(vIn.x,1.-vIn.x),min(vIn.y,1.-vIn.y));c*=mix(.5,1.,smoothstep(0.,.045,e));vec4 k=texture2D(t,u);return c+k.rgb*(.92+.16*vRnd)*mix(.72,1.,smoothstep(0.,.04,e));}
void main(){
  if(vCard>.72){vec2 p=abs(vUv-.5)*card,r=vec2(card.y*.06),d=p-card*.5+r;float o=length(max(d,0.))-r.x;if(o>0.&&vSide<.5)discard;}
  if(vSide>.5&&vTurn<.05)discard;
  vec3 c;
  if(vKind<.5)c=metal(vUv,0.);else if(vKind<1.5)c=metal(vUv,1.);
  else if(vKind<2.5){vec3 k=texture2D(t2,vUv).rgb;float b=vUv.x*.8+vUv.y*.5-fract(time*.09)*2.4+.5;k+=vec3(.42,.46,.52)*pow(max(0.,1.-abs(b)*2.2),3.)*.55+.035*(1.-vUv.y);vec2 p=abs(vUv-.5)*card;float e=min(card.x*.5-p.x,card.y*.5-p.y);k+=vec3(.75,.66,.5)*(1.-smoothstep(0.,card.y*.008,e))*.6;c=k;}
  else if(vKind<3.5)c=shot(t3,vUv);else c=shot(t4,vUv);
  float g=smoothstep(.02,.3,vTurn);float k=abs(vFace);
  c=mix(c,c*(.35+.65*k)+vec3(1.,.93,.8)*pow(max(0.,1.-abs(k-.72)*3.4),3.)*.34,g);
  if(vSide>.5)c=mix(vec3(.10,.2,.32),vec3(.95,.78,.46),step(.5,vKind))*(.35+.65*vRnd);
  gl_FragColor=vec4(c,1.);
}`;
export type WallView = { from: number; to: number; f: number; card: [number, number, number] };
export function mountWall(host: HTMLElement, still: boolean, onReady: () => void) {
  const r = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" }); r.outputColorSpace = T.LinearSRGBColorSpace; host.append(r.domElement);
  const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 100), z = 1 / Math.tan((15 * Math.PI) / 180); cam.position.z = z; // the wall is 2 units tall and fills the view
  const [face, junk] = paint("Black"); face.colorSpace = T.NoColorSpace; face.generateMipmaps = true; junk.dispose();
  const U: Record<string, { value: any }> = { grid: { value: new T.Vector2() }, wall: { value: new T.Vector2() }, card: { value: new T.Vector2() }, ptr: { value: new T.Vector2(0.5, 0.5) }, f: { value: 0 }, ga: { value: 0 }, gb: { value: 0 }, A: { value: 0 }, B: { value: 0 }, cardY: { value: 0 }, time: { value: 0 }, tilt: { value: 0 }, lit: { value: 1 }, t2: { value: face } };
  const slots = [0, 1].map((i) => { const e = document.createElement("canvas"), g = e.getContext("2d")!, t = new T.CanvasTexture(e); t.colorSpace = T.NoColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter; U["t" + (i + 3)] = { value: t }; return { e, g, t, n: -1, born: 0 }; });
  const m = new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: U, side: T.DoubleSide }), box = new T.BoxGeometry(1, 1, 1);
  let mesh: T.Mesh | null = null, hot = new Float32Array(0), heat = new Float32Array(0), at: T.InstancedBufferAttribute, X = 0, Y = 0, W = 0, H = 0, slow = 0.016, soft = 1, since = 0; // soft: how sharp to draw, lowered by itself on a slow machine
  const size = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h || (w === W && h === H)) return; W = w; H = h; r.setPixelRatio(Math.min(devicePixelRatio || 1, w < 821 ? 2 : 1.6) * soft); r.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); const q = Math.min(w < 821 ? 2 : 1.25, 1800 / w) * soft; for (const o of slots) { o.e.width = Math.round(w * q); o.e.height = Math.round(h * q); o.t.dispose(); }
    const px = w < 821 ? 30 : Math.max(38, w / 34); X = Math.ceil(w / px); Y = Math.ceil(h / px); const n = X * Y, g = new T.InstancedBufferGeometry(); g.index = box.index; g.attributes = { ...box.attributes }; g.instanceCount = n;
    const cell = new Float32Array(n * 2), rnd = new Float32Array(n); hot = new Float32Array(n); heat = new Float32Array(n); for (let i = 0; i < n; i++) { cell[i * 2] = i % X; cell[i * 2 + 1] = (i / X) | 0; const q = Math.sin(i * 127.1 + 3.7) * 43758.5; rnd[i] = q - Math.floor(q); }
    g.setAttribute("cell", new T.InstancedBufferAttribute(cell, 2)); g.setAttribute("rnd", new T.InstancedBufferAttribute(rnd, 1)); at = new T.InstancedBufferAttribute(hot, 1); at.setUsage(T.DynamicDrawUsage); g.setAttribute("hot", at);
    if (mesh) { s.remove(mesh); mesh.geometry.dispose(); } mesh = new T.Mesh(g, m); mesh.frustumCulled = false; s.add(mesh); U.grid.value.set(X, Y); U.wall.value.set((2 * w) / h, 2);
  };
  const kind = (n: number) => (n < 3 ? n : 3 + ((n - 3) % 2));
  const ro = new ResizeObserver(size); ro.observe(host); size(); onReady();
  return {
    /** Warm the tiles under the pointer; x and y run from 0 to 1. */
    touch(x: number, y: number) { const cx = x * X - 0.5, cy = (1 - y) * Y - 0.5; for (let j = Math.max(0, Math.floor(cy - 2)); j <= Math.min(Y - 1, Math.ceil(cy + 2)); j++) for (let i = Math.max(0, Math.floor(cx - 2)); i <= Math.min(X - 1, Math.ceil(cx + 2)); i++) { const d = Math.hypot(i - cx, j - cy); if (d < 1.75) heat[j * X + i] = Math.max(heat[j * X + i], 1.45 - d * 0.18); } },
    draw(v: WallView, t: number, d: number, px: number, py: number) {
      if (!mesh) return; slow += ((d > 0 ? d : 0.016) - slow) * 0.05; if (slow > 0.03 && soft > 0.5 && t - since > 1.5) { soft = soft > 0.8 ? 0.7 : 0.5; since = t; W = 0; size(); } let any = false; for (let i = 0; i < hot.length; i++) { if (heat[i] > 0) heat[i] -= d * 0.9; const to = heat[i] > 0.4 ? 1 : 0; if (hot[i] !== to) { hot[i] += Math.sign(to - hot[i]) * Math.min(Math.abs(to - hot[i]), d * 2.6); any = true; } } if (any) at.needsUpdate = true;
      U.A.value = kind(v.from); U.B.value = kind(v.to);
      for (const [n, seen] of [[v.from, v.f < 0.98], [v.to, v.f > 0.01]] as const) if (n > 2 && seen) { const o = slots[(n - 3) % 2]; if (o.n !== n) { o.n = n; o.born = t; } const q = o.e.width / W; o.g.setTransform(q, 0, 0, q, 0, 0); o.g.fillStyle = "#000"; o.g.fillRect(0, 0, W, H); SCENES[n - 3](o.g, W, H, still ? 9 : t - o.born); o.t.needsUpdate = true; } U.f.value = v.f; U.ga.value = v.from === 2 ? 1 : 0; U.gb.value = v.to === 2 ? 1 : 0; const k = 2 / H; U.card.value.set(v.card[0] * k, v.card[1] * k); U.cardY.value = v.card[2] * k; U.time.value = t; U.ptr.value.x += (px - U.ptr.value.x) * 0.05; U.ptr.value.y += (py - U.ptr.value.y) * 0.05; U.tilt.value = (U.ptr.value.x - 0.5) * 0.5; r.render(s, cam);
    },
    stop() { ro.disconnect(); mesh?.geometry.dispose(); m.dispose(); box.dispose(); face.dispose(); slots.forEach((o) => o.t.dispose()); r.dispose(); r.domElement.remove(); },
  };
}
