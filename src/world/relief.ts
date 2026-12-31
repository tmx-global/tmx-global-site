// Wraps the terrain picture (84 north to 58 south) around the same shape the map is drawn in, at any point between globe and flat.
// For every pixel it works backwards to a place on Earth, undoing the unroll and then the turn, and reads the picture there.
const VS = "#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FS = `#version 300 es
precision highp float;uniform sampler2D t;uniform vec2 o;uniform float R,k,H,lod;uniform vec2 turn;out vec4 c;const float PI=3.14159265;
void main(){vec2 q=vec2(gl_FragCoord.x-o.x,o.y-(H-gl_FragCoord.y))/R;float l,p;c=vec4(0.);
if(k<.001){l=q.x;p=q.y;}else{float a=q.y*k;if(abs(a)>=1.)return;p=asin(a)/k;float b=q.x*k/cos(k*p);if(abs(b)>=1.)return;l=asin(b)/k;}
if(abs(p)>PI*.5||abs(l)>PI)return;
float x=cos(l)*cos(p),y=sin(l)*cos(p),z=sin(p),cs=cos(turn.y),sn=sin(turn.y);
float lon=atan(y,x*cs-z*sn)+turn.x,lat=asin(clamp(z*cs+x*sn,-1.,1.));
float v=(84.-degrees(lat))/142.;if(v<0.||v>1.)return;c=textureLod(t,vec2(lon/(2.*PI)+.5,v),lod);}`;
export function mountRelief(src: string, ready: () => void) {
  const e = document.createElement("canvas"), g = e.getContext("webgl2", { alpha: true, antialias: false, preserveDrawingBuffer: true }), img = new Image(); let ok = false, was = "";
  if (!g) return { e, draw: () => false, stop: () => {} };
  const pr = g.createProgram()!; for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]] as const) { const h = g.createShader(t)!; g.shaderSource(h, s); g.compileShader(h); g.attachShader(pr, h); }
  g.linkProgram(pr); g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const a = g.getAttribLocation(pr, "p"); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0); const U = (n: string) => g.getUniformLocation(pr, n), u = { o: U("o"), R: U("R"), k: U("k"), H: U("H"), lod: U("lod"), turn: U("turn") };
  img.onload = () => { if (g.isContextLost()) return; g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.REPEAT); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); ok = true; ready(); };
  img.src = src;
  return { e,
    /** Sizes are in real pixels, the turn in degrees. Returns false until the picture is in. */
    draw(w: number, h: number, x: number, y: number, R: number, k: number, lon: number, lat: number) {
      if (!ok || g.isContextLost()) return false; const key = [w, h, x, y, R, k, lon, lat].join(); if (key === was) return true; was = key;
      if (e.width !== w || e.height !== h) { e.width = w; e.height = h; } g.viewport(0, 0, w, h);
      g.uniform2f(u.o, x, y); g.uniform1f(u.R, R); g.uniform1f(u.k, k); g.uniform1f(u.H, h); g.uniform2f(u.turn, (lon * Math.PI) / 180, (lat * Math.PI) / 180); g.uniform1f(u.lod, Math.max(0, Math.log2(img.naturalWidth / (2 * Math.PI * R)))); g.drawArrays(g.TRIANGLES, 0, 3); return true;
    },
    stop() { img.onload = null; g.getExtension("WEBGL_lose_context")?.loseContext(); } };
}
