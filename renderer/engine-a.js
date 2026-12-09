// =====================================================================
//  WhatIf Studio – Render-Engine
//  Liest window.PLAN (Szenen, Wort-Zeiten, HUD) und zeichnet Bild für Bild.
//  Keine externen Bibliotheken: eigenes WebGL2, damit nichts kaputtgehen kann.
// =====================================================================
const PLAN = window.PLAN;
const W = PLAN.width || 1080, H = PLAN.height || 1920, FPS = PLAN.fps || 30;
const glc = document.getElementById('gl'); glc.width = W; glc.height = H;
const gl = glc.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true });
const out = document.getElementById('out'); out.width = W; out.height = H;
const ctx = out.getContext('2d');

// ---------- Zufall (deterministisch pro Video) ----------
let seed = (PLAN.seed || 7) | 0 || 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const pick = a => a[Math.floor(rnd() * a.length)];

// ---------- Mathe ----------
const M = {
  ident: () => [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1],
  mul(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k*4+r] * b[c*4+k]; o[c*4+r] = s; } return o; },
  T: (x,y,z) => [1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1],
  S: (x,y,z) => [x,0,0,0, 0,y,0,0, 0,0,z,0, 0,0,0,1],
  RX(a) { const c=Math.cos(a), s=Math.sin(a); return [1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]; },
  RY(a) { const c=Math.cos(a), s=Math.sin(a); return [c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]; },
  RZ(a) { const c=Math.cos(a), s=Math.sin(a); return [c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]; },
  chain(...ms) { return ms.reduce((a, b) => M.mul(a, b)); },
  persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2); return [t/asp,0,0,0, 0,t,0,0, 0,0,(f+n)/(n-f),-1, 0,0,2*f*n/(n-f),0]; },
  ortho(l,r,b,t,n,f) { return [2/(r-l),0,0,0, 0,2/(t-b),0,0, 0,0,-2/(f-n),0, -(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1]; },
  lookAt(e, c, u) { let z = norm(sub(e, c)), x = norm(cross(u, z)), y = cross(z, x); return [x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0, -dot(x,e),-dot(y,e),-dot(z,e),1]; },
  apply(m, p) { return [m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12], m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13], m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]]; },
  applyN(m, n) { return norm([m[0]*n[0]+m[4]*n[1]+m[8]*n[2], m[1]*n[0]+m[5]*n[1]+m[9]*n[2], m[2]*n[0]+m[6]*n[1]+m[10]*n[2]]); }
};
function sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}
function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
function norm(a){const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];}
const lerp = (a,b,t) => a + (b-a)*t;
const lerp3 = (a,b,t) => [lerp(a[0],b[0],t), lerp(a[1],b[1],t), lerp(a[2],b[2],t)];
const clamp = (x,a,b) => Math.max(a, Math.min(b, x));
const ease = t => { t = clamp(t,0,1); return t*t*(3-2*t); };
const hex = h => [parseInt(h.slice(1,3),16)/255, parseInt(h.slice(3,5),16)/255, parseInt(h.slice(5,7),16)/255];

// ---------- Geometrie ----------
const FACES = [
  [[0,0,1],  [[-.5,0,.5],[.5,0,.5],[.5,1,.5],[-.5,1,.5]]],
  [[0,0,-1], [[.5,0,-.5],[-.5,0,-.5],[-.5,1,-.5],[.5,1,-.5]]],
  [[1,0,0],  [[.5,0,.5],[.5,0,-.5],[.5,1,-.5],[.5,1,.5]]],
  [[-1,0,0], [[-.5,0,-.5],[-.5,0,.5],[-.5,1,.5],[-.5,1,-.5]]],
  [[0,1,0],  [[-.5,1,.5],[.5,1,.5],[.5,1,-.5],[-.5,1,-.5]]],
  [[0,-1,0], [[-.5,0,-.5],[.5,0,-.5],[.5,0,.5],[-.5,0,.5]]]
];
function pushBox(arr, m, col, top) {
  for (const [n, q] of FACES) {
    const nn = M.applyN(m, n), c = (n[1] > 0 && top) ? top : col;
    for (const i of [0,1,2,0,2,3]) { const p = M.apply(m, q[i]); arr.push(p[0],p[1],p[2], nn[0],nn[1],nn[2], c[0],c[1],c[2]); }
  }
}
function pushTri(arr, m, a, b, c, col) {
  const A = M.apply(m,a), B = M.apply(m,b), C = M.apply(m,c), n = norm(cross(sub(B,A), sub(C,A)));
  for (const p of [A,B,C]) arr.push(p[0],p[1],p[2], n[0],n[1],n[2], col[0],col[1],col[2]);
}
function pushRoof(arr, m, col) {
  const a=[-.5,0,.5], b=[.5,0,.5], c=[.5,0,-.5], d=[-.5,0,-.5], e=[-.5,1,0], f=[.5,1,0];
  pushTri(arr,m,a,b,f,col); pushTri(arr,m,a,f,e,col); pushTri(arr,m,c,d,e,col); pushTri(arr,m,c,e,f,col); pushTri(arr,m,b,c,f,col); pushTri(arr,m,d,a,e,col);
}
// Low-Poly-Kugel (Ikosaeder, 1x unterteilt) – Mittelpunkt im Ursprung, Radius 1
function icoTris() {
  const t = (1 + Math.sqrt(5)) / 2;
  let v = [[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(norm);
  let f = [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  const tris = [];
  for (const [a,b,c] of f) { const ab = norm(lerp3(v[a],v[b],.5)), bc = norm(lerp3(v[b],v[c],.5)), ca = norm(lerp3(v[c],v[a],.5)); tris.push([v[a],ab,ca],[ab,v[b],bc],[ca,bc,v[c]],[ab,bc,ca]); }
  return tris;
}
const ICO = icoTris();
function pushSphere(arr, m, colFn) { ICO.forEach((tr, i) => pushTri(arr, m, tr[0], tr[1], tr[2], colFn(tr, i))); }

// ---------- Shader ----------
function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
function prog(vs, fs) { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; }
const mainP = prog(`#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aC;
uniform mat4 uVP, uM, uL; out vec3 vN, vC, vW; out vec4 vL;
void main(){ vec4 w = uM*vec4(aP,1.); vW=w.xyz; vN=normalize(mat3(uM)*aN); vC=aC; vL=uL*w; gl_Position=uVP*w; }`,
`#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vN, vC, vW; in vec4 vL; out vec4 o;
uniform vec3 uCol, uSun, uSunCol, uAmb, uFog, uEye; uniform float uEmi, uFogD, uShadowOn, uAlpha; uniform sampler2DShadow uSh;
void main(){
  vec3 c = vC*uCol;
  vec3 p = vL.xyz/vL.w*.5+.5; float s = 0.;
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) s += texture(uSh, vec3(p.xy+vec2(x,y)/2048., p.z-.0015));
  s/=9.; if(p.x<0.||p.x>1.||p.y<0.||p.y>1.||uShadowOn<.5) s=1.;
  float d = max(dot(normalize(vN), uSun), 0.);
  float hemi = .55+.45*vN.y;
  vec3 lit = c*(uAmb*hemi + uSunCol*d*(.25+.75*s));
  lit = mix(lit, c*1.6, uEmi);
  float f = 1.-exp(-pow(length(vW-uEye)*uFogD, 1.6));
  o = vec4(mix(lit, uFog, clamp(f,0.,1.)*(1.-uEmi*.7)), uAlpha);
}`);
const depthP = prog(`#version 300 es
layout(location=0) in vec3 aP; uniform mat4 uL, uM; void main(){ gl_Position=uL*uM*vec4(aP,1.); }`,
`#version 300 es
precision highp float; out vec4 o; void main(){ o=vec4(1.); }`);
const skyP = prog(`#version 300 es
layout(location=0) in vec2 aP; out vec2 v; void main(){ v=aP*.5+.5; gl_Position=vec4(aP,.9999,1.); }`,
`#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform vec3 uTop, uBot;
void main(){ o=vec4(mix(uBot,uTop,smoothstep(0.,1.,v.y)),1.); }`);

function vao(data) {
  const va = gl.createVertexArray(); gl.bindVertexArray(va);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,3,gl.FLOAT,false,36,0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1,3,gl.FLOAT,false,36,12);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2,3,gl.FLOAT,false,36,24);
  return { va, n: data.length / 9 };
}
const quad = (() => { const va = gl.createVertexArray(); gl.bindVertexArray(va); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]),gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,8,0); return va; })();
const SHS = 2048;
const shTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, shTex);
gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHS, SHS);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
const shFB = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, shFB); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shTex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);

// =====================================================================
//  WELTEN
// =====================================================================
const BLOCK = 22, ROAD = 6, N = 9, HALF = (N * (BLOCK + ROAD)) / 2;
const THEMES = {
  city:   { grass: '#8fbf6a', walk: '#c9c3b5', road: '#5d6168', leaf: ['#5d9a4a','#6aa653','#4f8a43','#77b05c'], roofTint: null, trees: 1 },
  ice:    { grass: '#e8eef2', walk: '#d5dde3', road: '#7d8791', leaf: ['#dfe9ee','#cfdde5','#e9f1f4'], roofTint: '#f4f7f9', trees: 0.7 },
  desert: { grass: '#d8b77a', walk: '#cdb48a', road: '#8a7a64', leaf: ['#7a8f4a','#8a9a55'], roofTint: null, trees: 0.25 }
};
const PAL = {
  walls: ['#e9d8c4','#f1e3d3','#d9c6b0','#c9d6df','#e8cfc1','#d7dccb','#f0e6c8','#cdbfb0'].map(hex),
  towers: ['#b8c7d3','#d4d9de','#c2b8ad','#a9b9c6','#dcd3c6'].map(hex),
  roofs: ['#b5574b','#8d5a44','#6f7a86','#a8664e','#5f6b5d'].map(hex),
  glass: hex('#6f8fa8'), trunk: hex('#7a5a3c'), line: hex('#f2f0e6'),
  car: ['#d64541','#f2c14e','#3f7cbf','#ffffff','#2f3b45','#5aa469'].map(hex)
};
const SOLIDS = [];       // Gebäude-Boxen für die Kamera-Prüfung
const BUILDINGS = [];    // für Feuer/Effekte: [x, z, w, d, h]
const sidewalkPaths = [], roadsX = [];
const worlds = {};
function buildCity(theme) {
  const T = THEMES[theme]; const st = [];
  const keepSeed = seed; seed = CITY_SEED; // jede Stadt anders (je Video), innerhalb eines Videos gleich
  const grass = hex(T.grass), walk = hex(T.walk), road = hex(T.road), leaf = T.leaf.map(hex);
  const first = !SOLIDS.length;
  pushBox(st, M.chain(M.T(0,-0.1,0), M.S(600,0.1,600)), grass);
  for (let i = 0; i <= N; i++) {
    const c = -HALF + i * (BLOCK + ROAD) - ROAD / 2;
    if (first) roadsX.push(c);
    pushBox(st, M.chain(M.T(c,0,0), M.S(ROAD,0.02,2*HALF+ROAD)), road);
    pushBox(st, M.chain(M.T(0,0.005,c), M.S(2*HALF+ROAD,0.02,ROAD)), road);
    for (let k = -HALF; k < HALF; k += 4) {
      pushBox(st, M.chain(M.T(c,0.03,k), M.S(0.25,0.01,1.6)), PAL.line);
      pushBox(st, M.chain(M.T(k,0.035,c), M.S(1.6,0.01,0.25)), PAL.line);
    }
  }
  const tree = (x, z, s) => {
    if (rnd() > T.trees) return;
    pushBox(st, M.chain(M.T(x,0.2,z), M.S(0.5*s,1.8*s,0.5*s)), PAL.trunk);
    const c = pick(leaf);
    pushBox(st, M.chain(M.T(x,1.6*s,z), M.RY(rnd()), M.S(2.6*s,1.8*s,2.6*s)), c);
    pushBox(st, M.chain(M.T(x,3.2*s,z), M.RY(rnd()), M.S(1.7*s,1.3*s,1.7*s)), c);
  };
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x0 = -HALF + i * (BLOCK + ROAD), z0 = -HALF + j * (BLOCK + ROAD), cx = x0 + BLOCK/2, cz = z0 + BLOCK/2;
    pushBox(st, M.chain(M.T(cx,0,cz), M.S(BLOCK,0.18,BLOCK)), walk);
    pushBox(st, M.chain(M.T(cx,0,cz), M.S(BLOCK-3,0.22,BLOCK-3)), grass);
    if (first) sidewalkPaths.push([cx, cz]);
    const downtown = Math.hypot(cx, cz) < 40;
    if (i === 4 && j === 4) { for (let t = 0; t < 10; t++) tree(cx + (rnd()-.5)*14, cz + (rnd()-.5)*14, 0.9 + rnd()*0.6); pushBox(st, M.chain(M.T(cx,0.2,cz), M.S(5,0.3,5)), hex(theme === 'ice' ? '#bfe3f2' : '#7fb3d5')); continue; }
    if (downtown) {
      for (const [ox, oz] of [[-5,-5],[5,-5],[-5,5],[5,5]]) {
        const h = 14 + rnd() * 34, w = 7 + rnd() * 2, d = 7 + rnd() * 2, col = pick(PAL.towers);
        pushBox(st, M.chain(M.T(cx+ox,0.2,cz+oz), M.S(w,h,d)), col, T.roofTint ? hex(T.roofTint) : hex('#9aa3ab'));
        for (let y = 2.5; y < h - 1; y += 3) pushBox(st, M.chain(M.T(cx+ox,0.2+y,cz+oz), M.S(w+0.12,1.2,d+0.12)), PAL.glass);
        pushBox(st, M.chain(M.T(cx+ox+1,0.2+h,cz+oz-1), M.S(2,1.2,2)), hex('#8a9096'));
        if (first) { SOLIDS.push([cx+ox-w/2, 0, cz+oz-d/2, cx+ox+w/2, h+1.4, cz+oz+d/2]); BUILDINGS.push([cx+ox, cz+oz, w, d, h]); }
      }
    } else {
      for (const [ox, oz] of [[-5.8,-5.8],[5.8,-5.8],[-5.8,5.8],[5.8,5.8]]) {
        if (rnd() < 0.18) { tree(cx+ox, cz+oz, 1 + rnd()*.5); continue; }
        const w = 6 + rnd() * 1.4, d = 6 + rnd() * 1.4, h = 3.5 + rnd() * 2.5, rot = rnd() < .5 ? 0 : Math.PI/2;
        const base = M.chain(M.T(cx+ox,0.2,cz+oz), M.RY(rot));
        pushBox(st, M.chain(base, M.S(w,h,d)), pick(PAL.walls));
        pushRoof(st, M.chain(base, M.T(0,h,0), M.S(w+0.6,2.6,d+0.6)), T.roofTint ? hex(T.roofTint) : pick(PAL.roofs));
        pushBox(st, M.chain(base, M.T(0,0,d/2), M.S(1.2,2.2,0.12)), hex('#6b4a33'));
        for (const wx of [-w/3, w/3]) pushBox(st, M.chain(base, M.T(wx,1.6,d/2), M.S(1.1,1.1,0.1)), PAL.glass);
        if (first) { const hw = Math.max(w,d)/2 + 0.4; SOLIDS.push([cx+ox-hw, 0, cz+oz-hw, cx+ox+hw, h+2.8, cz+oz+hw]); BUILDINGS.push([cx+ox, cz+oz, w, d, h + 1.3]); }
        if (rnd() < .6) tree(cx+ox + (ox>0?-4:4), cz+oz + (oz>0?-4.5:4.5), .8 + rnd()*.4);
      }
    }
  }
  seed = keepSeed;
  return vao(st);
}
function buildOcean() {
  const st = [];
  pushBox(st, M.chain(M.T(0,-0.6,0), M.S(900,0.5,900)), hex('#2f6f9f'));
  // kleine Küsteninsel mit Leuchtturm-artigem Turm und Strand
  pushBox(st, M.chain(M.T(0,-0.3,0), M.S(40,0.6,30)), hex('#e3cf98'));
  pushBox(st, M.chain(M.T(0,0,0), M.S(28,1.2,18)), hex('#8fbf6a'));
  for (let k = 0; k < 6; k++) { const x = -10 + k * 4, z = -4 + (k % 2) * 6; pushBox(st, M.chain(M.T(x,1.2,z), M.S(3,3,3)), pick(PAL.walls)); pushRoof(st, M.chain(M.T(x,4.2,z), M.S(3.4,1.6,3.4)), pick(PAL.roofs)); }
  return vao(st);
}
function buildSpace() {
  const st = [];
  // Sterne als kleine leuchtende Würfel werden dynamisch gezeichnet; hier nur die Erde
  const land = hex('#5aa469'), sea = hex('#2f78b5'), ice = hex('#eef4f7');
  pushSphere(st, M.S(30,30,30), (tr, i) => { const y = (tr[0][1] + tr[1][1] + tr[2][1]) / 3; if (Math.abs(y) > 0.85) return ice; return (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1 > 0.62 ? land : sea; });
  return vao(st);
}
const cube = (() => { const a = []; pushBox(a, M.ident(), [1,1,1]); return vao(a); })();
const sphereMesh = (() => { const a = []; pushSphere(a, M.ident(), () => [1,1,1]); return vao(a); })();
function worldMesh(name) { if (!worlds[name]) worlds[name] = name === 'ocean' ? buildOcean() : name === 'space' ? buildSpace() : name === 'home' ? buildHome() : name === 'body' ? buildBody() : name === 'sea' ? buildSea() : name === 'core' ? buildCore() : name === 'dunes' ? buildDunes(false) : name === 'mars' ? buildDunes(true) : buildCity(name); return worlds[name]; }
// ABWECHSLUNG je Video: Stadt-Aufbau und Hausfarben wechseln mit dem Seed des Videos
const CITY_SEED = 7 + ((PLAN.seed | 0) % 60) * 7919;
{ const v = (((PLAN.seed | 0) >> 2) % 4 + 4) % 4; const P2 = [null,
  { walls: ['#f2d7c9', '#e6c3b3', '#f5e1c8', '#d9b8a6', '#efd0b5', '#e3cdb8'], roofs: ['#8c3b30', '#a24a3a', '#6e3a2e', '#b0603f'] },
  { walls: ['#dfe8ee', '#cfdde6', '#e8eef2', '#c6d4de', '#f0f3f5', '#d5e0e6'], roofs: ['#4f6272', '#5b6e7e', '#3f5160', '#6a7d8c'] },
  { walls: ['#f6e7b4', '#cfe7d0', '#f3c8c8', '#c8daf3', '#f7d7a8', '#d9c8f0'], roofs: ['#c0504d', '#4f81bd', '#9bbb59', '#8064a2'] }][v];
  if (P2) { PAL.walls = P2.walls.map(hex); PAL.roofs = P2.roofs.map(hex); } }
worldMesh('city');

// ---------- bewegliche Stadtbewohner ----------
const cars = [], people = [];
for (let k = 0; k < 70; k++) { const alongX = rnd() < .5, lane = pick(roadsX), dir = rnd() < .5 ? 1 : -1; cars.push({ alongX, lane: lane + dir * 1.4, dir, off: rnd() * 2 * HALF, speed: 6 + rnd() * 5, col: pick(PAL.car), ph: rnd() * 6 }); }
const SHIRTS = ['#3f7cbf','#e07a5f','#81b29a','#f2cc8f','#6d597a','#2a9d8f','#e9c46a'].map(hex);
const HERO_BLOCK_CX = -HALF + 4*(BLOCK+ROAD) + BLOCK/2;
// Fussgaenger: pro Block gleich schnell und gleichmaessig verteilt (niemand laeuft durch andere), nicht auf der Strasse des Helden
for (const [cx, cz] of sidewalkPaths) { if (Math.abs(cx - HERO_BLOCK_CX) < 1) continue; const bs = 0.028 + rnd() * 0.012, n = 2, o0 = rnd(); for (let q = 0; q < n; q++) people.push({ cx, cz, off: (o0 + q / n + (rnd() - 0.5) * 0.08) % 1, speed: bs, shirt: pick(SHIRTS), pants: pick([hex('#2f3b45'),hex('#4a4e69'),hex('#3d405b')]), skin: pick([hex('#f1c27d'),hex('#e0ac69'),hex('#c68642'),hex('#8d5524')]), phase: rnd() * 6, fl: rnd() }); }
const HC = PLAN.hero || {};
const HERO = { shirt: hex(HC.shirt || '#c0392b'), pants: hex(HC.pants || '#4b5563'), skin: hex(HC.skin || '#f1c27d'), hair: hex(HC.hair || '#5a3825'), phase: 0 };
const HERO_X = -HALF + 4*(BLOCK+ROAD) - ROAD/2 + 3.4;

