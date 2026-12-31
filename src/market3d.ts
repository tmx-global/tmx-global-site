// A field of metal bars, like the depth of a market seen from above. Blue is digital assets, gold is dollars.
// Each trade sends a crest across the field, and everything behind it changes hands. The bars are a picture, not prices.
import * as T from "three";
const VS = `attribute vec2 cell;attribute float rnd;uniform vec2 grid,ptr;uniform float time,edge,go,way,press;
varying vec3 vN,vP;varying float vH,vGold,vCrest,vR,vY;
float h1(float x){return fract(sin(x*91.7)*4375.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=h1(i.x+i.y*57.),b=h1(i.x+1.+i.y*57.),c=h1(i.x+(i.y+1.)*57.),d=h1(i.x+1.+(i.y+1.)*57.);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
void main(){vec2 u=(cell+.5)/grid;float x=u.x*2.-1.,z=u.y*2.-1.;
 float side=x-edge+(rnd-.5)*.07+sin(z*3.+time*.4)*.05;vGold=way>0.?smoothstep(.02,-.02,side):smoothstep(-.02,.02,side);
 float far=abs(side),book=.16+pow(clamp(far,0.,1.6),1.25)*1.05,wave=n2(vec2(x*7.-time*.35,z*4.+time*.22))*.75+n2(vec2(x*19.+time*.5,z*9.))*.35;
 float crest=exp(-side*side*70.)*go,tail=exp(-pow(side*4.+way*1.1,2.))*go*.35;float bump=exp(-dot((vec2(x,z)-ptr)*vec2(5.2,3.4),(vec2(x,z)-ptr)*vec2(5.2,3.4)))*press;
 float H=max(.05,(book*(.35+wave)+crest*(.62+rnd*.62)+tail+bump*.6)*(.62+.38*u.y)*1.25);
 vCrest=clamp(crest+bump*.45,0.,1.);vH=H;vR=rnd;vec3 p=position;p.y+=.5;vY=p.y;p*=vec3(.82,H,.82);vec3 at=vec3((cell.x-grid.x*.5+.5)*.25,0.,(cell.y-grid.y*.5+.5)*-.25);
 vN=normal;vP=at+p;gl_Position=projectionMatrix*viewMatrix*vec4(at+p*vec3(.25,1.,.25),1.);}`;
const FS = `varying vec3 vN,vP;varying float vH,vGold,vCrest,vR,vY;uniform float time;uniform vec3 eye;
void main(){vec3 lo=mix(vec3(.010,.042,.095),vec3(.085,.048,.012),vGold),mi=mix(vec3(.035,.26,.56),vec3(.60,.39,.13),vGold),hi=mix(vec3(.55,.84,1.),vec3(1.,.87,.58),vGold);
 vec3 V=normalize(eye-vP);float top=step(.5,vN.y),sweep=pow(.5+.5*sin(vP.x*1.1-vP.z*.8-time*.55+vR*.7),6.);
 vec3 c=mix(lo*(.5+1.4*vY)+mi*pow(vY,2.6)*.85,mi*(.6+.5*vR)+hi*sweep*.55,top);if(top<.5)c*=.62+.38*abs(vN.z)+.25*vR;
 float rim=smoothstep(.965,1.,vY)*(1.-top);c+=hi*rim*.8;c+=hi*vCrest*(.12+.88*pow(vY,3.))*.5;
 float d=length(eye-vP),fog=smoothstep(7.,11.5,d);gl_FragColor=vec4(c,(1.-fog)*smoothstep(-.02,.18,vY*vH));}`;
export function mountMarket(host: HTMLElement) {
  const r = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" }); r.outputColorSpace = T.LinearSRGBColorSpace; host.append(r.domElement);
  const s = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, 0.1, 60), box = new T.BoxGeometry(1, 1, 1), U = { grid: { value: new T.Vector2() }, ptr: { value: new T.Vector2(9, 9) }, time: { value: 0 }, edge: { value: 1 }, go: { value: 0 }, way: { value: 1 }, press: { value: 0 }, eye: { value: cam.position } };
  const m = new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: U, transparent: true }), ray = new T.Raycaster(), floor = new T.Plane(new T.Vector3(0, 1, 0), -0.5), hit = new T.Vector3(), at = new T.Vector2();
  let mesh: T.Mesh | null = null, W = 0, H = 0, X = 0, Z = 0, slow = 0.016, soft = 1, since = 0;
  const size = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h || (w === W && h === H)) return; W = w; H = h; const slim = w < 821; r.setPixelRatio(Math.min(devicePixelRatio || 1, slim ? 2 : 1.6) * soft); r.setSize(w, h); cam.aspect = w / h; cam.position.set(0, slim ? 3.4 : 2.7, slim ? 7 : 6); cam.lookAt(0, 0.62, -0.4); cam.updateProjectionMatrix();
    X = Math.min(76, Math.max(24, Math.ceil(cam.aspect * 22))) | 1; Z = 22; const n = X * Z, g = new T.InstancedBufferGeometry(); g.index = box.index; g.attributes = { ...box.attributes }; g.instanceCount = n; const cell = new Float32Array(n * 2), rnd = new Float32Array(n);
    // Far rows first, so nearer bars draw over them.
    for (let i = 0; i < n; i++) { cell[i * 2] = i % X; cell[i * 2 + 1] = Z - 1 - ((i / X) | 0); const q = Math.sin(i * 127.1 + 3.7) * 43758.5; rnd[i] = q - Math.floor(q); }
    g.setAttribute("cell", new T.InstancedBufferAttribute(cell, 2)); g.setAttribute("rnd", new T.InstancedBufferAttribute(rnd, 1)); if (mesh) { s.remove(mesh); mesh.geometry.dispose(); } mesh = new T.Mesh(g, m); mesh.frustumCulled = false; s.add(mesh); U.grid.value.set(X, Z);
  };
  const ro = new ResizeObserver(size); ro.observe(host); size();
  return {
    /** q runs 0 to 1 through a trade. sell turns the field gold, buy turns it blue. */
    draw(q: number, sell: boolean, t: number, d: number, p: { x: number; y: number; on: boolean }) {
      if (!mesh) return; slow += ((d > 0 ? d : 0.016) - slow) * 0.05; if (slow > 0.03 && soft > 0.5 && t - since > 1.5) { soft = soft > 0.8 ? 0.7 : 0.5; since = t; W = 0; size(); }
      U.time.value = t; U.edge.value = sell ? -1.35 + q * 2.7 : 1.35 - q * 2.7; U.go.value = Math.sin(Math.PI * q) ** 0.5;
      if (p.on) { at.set(p.x * 2 - 1, 1 - p.y * 2); ray.setFromCamera(at, cam); if (ray.ray.intersectPlane(floor, hit)) { U.ptr.value.x += (hit.x / (X * 0.125) - U.ptr.value.x) * 0.14; U.ptr.value.y += (-hit.z / (Z * 0.125) - U.ptr.value.y) * 0.14; } } U.press.value += ((p.on ? 1 : 0) - U.press.value) * 0.06; r.render(s, cam);
    },
    stop() { ro.disconnect(); mesh?.geometry.dispose(); m.dispose(); box.dispose(); r.dispose(); r.domElement.remove(); },
  };
}
