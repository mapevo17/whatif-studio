// =====================================================================
//  UNTERWASSER-WELT (engine-h): world "deep"
//  - Meeresboden mit Felsen, Korallen, wogendem Seetang
//  - Pottwal (schwimmt, öffnet das Maul), Haie, Fischschwärme, Quallen
//  - Luftblasen, Schwebeteilchen, Lichtstrahlen, Wasseroberfläche von unten
//  - Ereignisse: whale, swallow (Wal kommt mit offenem Maul), xray (Schnittbild
//    mit Beschriftung), inside (im Wal), shark, darkness/pressure (Tiefsee)
//  - AIR-Leiste oben rechts, wird rot und leer
// =====================================================================
NEW_WORLDS.push('deep');
const H_TITLE = String(PLAN.title || '') + ' ' + (PLAN.scenes || []).map(s => s.text || '').join(' ');
const H_WHALE = /\bwhales?\b|sperm whale|swallowed|moby/i.test(H_TITLE);
const H_SHARK = /\bsharks?\b|megalodon/i.test(H_TITLE);
const H_JELLY = /jelly ?fish/i.test(H_TITLE);
const H_SURF = 15, H_FLOOR = -13, H_IN = [700, 0, 0];
const hHero = t => [Math.sin(t * 0.21) * 0.6, Math.sin(t * 0.8) * 0.35, -t * 0.45];
const hEv = s => s.event || (H_WHALE ? 'whale' : H_SHARK ? 'shark' : 'none');
const hDark = s => ['darkness', 'pressure', 'deep'].includes(s.event) || s.mood === 'night';

// ---------- statischer Meeresboden ----------
function buildDeep() {
  const st = [], keep = seed; seed = 4242;
  pushBox(st, M.chain(M.T(0, H_FLOOR - 0.5, -60), M.S(700, 0.5, 700)), C('#c9b78a'));
  for (let i = 0; i < 160; i++) { const x = (rnd() - 0.5) * 160, z = 30 - rnd() * 200, s = 0.6 + rnd() * 2.6;
    pushSphere(st, M.chain(M.T(x, H_FLOOR + s * 0.25, z), M.RY(rnd() * 6), M.S(s * 1.4, s * 0.8, s)), () => C(rnd() < 0.5 ? '#6f6a63' : '#857b6c')); }
  const coral = ['#ff7b6b', '#ffb347', '#e86aa8', '#9b6cf0', '#ffd166', '#5fd3c6'];
  for (let i = 0; i < 120; i++) { const x = (rnd() - 0.5) * 120, z = 25 - rnd() * 170, c = C(coral[i % coral.length]), s = 0.5 + rnd() * 1.2;
    if (i % 3 === 0) pushSphere(st, M.chain(M.T(x, H_FLOOR + s * 0.5, z), M.S(s, s * 0.9, s)), () => c);
    else for (let b = 0; b < 4; b++) { const a = b * 1.6 + i; pushBox(st, M.chain(M.T(x + Math.cos(a) * 0.3 * s, H_FLOOR, z + Math.sin(a) * 0.3 * s), M.RZ(Math.cos(a) * 0.35), M.RX(Math.sin(a) * 0.35), M.S(0.22 * s, 1.6 * s * (0.6 + (b % 2) * 0.5), 0.22 * s)), c); } }
  seed = keep; return vao(st);
}
{ const _wm = worldMesh; worldMesh = function (n) { if (n === 'deep') { if (!worlds[n]) worlds[n] = buildDeep(); return worlds[n]; } return _wm(n); }; }

// ---------- Tiere ----------
const H_KELP = (() => { const a = [], keep = seed; seed = 99; for (let i = 0; i < 46; i++) a.push([(rnd() - 0.5) * 90, 20 - rnd() * 150, 6 + rnd() * 7, rnd() * 6]); seed = keep; return a; })();
function hKelp(t, hp) { const g = [C('#3c8d3a'), C('#4fa14a'), C('#2f7a35')];
  for (const [x, z, n, ph] of H_KELP) { if (Math.abs(z - hp[2]) > 70) continue; let px = x, py = H_FLOOR, pz = z;
    for (let k = 0; k < n; k++) { const a = Math.sin(t * 0.9 + ph + k * 0.45) * 0.18 * (k / n + 0.3); gBox(M.chain(M.T(px, py, pz), M.RZ(a), M.S(0.28, 1.05, 0.12)), g[k % 3]); px -= Math.sin(a) * 1.0; py += Math.cos(a) * 1.0; } } }

// glatte Formen: Superellipsoid (e=1 Kugel, e<1 abgerundeter Kasten), Mittelpunkt 0, Radius 1
function hSuperMesh(e1, e2, nu, nv) { const a = [], sg = (x, e) => Math.sign(x) * Math.pow(Math.abs(x), e);
  const P = (u, v) => [sg(Math.cos(u), e1) * sg(Math.cos(v), e2), sg(Math.sin(u), e1), sg(Math.cos(u), e1) * sg(Math.sin(v), e2)];
  const N = (u, v) => norm([sg(Math.cos(u), 2 - e1) * sg(Math.cos(v), 2 - e2) + 1e-6, sg(Math.sin(u), 2 - e1), sg(Math.cos(u), 2 - e1) * sg(Math.sin(v), 2 - e2)]);
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u0 = -Math.PI / 2 + i / nu * Math.PI, u1 = -Math.PI / 2 + (i + 1) / nu * Math.PI, v0 = -Math.PI + j / nv * 2 * Math.PI, v1 = -Math.PI + (j + 1) / nv * 2 * Math.PI;
    for (const [u, v] of [[u0, v0], [u1, v1], [u1, v0], [u0, v0], [u0, v1], [u1, v1]]) { const p = P(u, v), n = N(u, v); a.push(p[0], p[1], p[2], n[0], n[1], n[2], 1, 1, 1); } }
  return vao(a); }
const H_SM = hSuperMesh(1, 1, 14, 22), H_RB = hSuperMesh(0.45, 0.45, 14, 22);
const hPart = (m, col, mesh, alpha, emi) => { drawList.push(alpha != null ? { m, col, emi: emi || 0, alpha, mesh } : { m, col, emi: emi || 0, mesh }); };

// Pottwal: Kopf vorne (+z), Länge ~24 Einheiten (16 m bei Held 1,8 m ≈ 2,6 Einheiten)
function hWhale(x, y, z, rot, t, open, alpha, pitch) {
  const A = alpha, col = C(A != null ? '#b4d6ee' : '#5d636b'), dark = C(A != null ? '#8fbcd8' : '#474c53'), belly = C('#b9bcc0');
  const base = M.chain(M.T(x, y, z), M.RY(rot), M.RX(pitch || 0));
  const sw = k => Math.sin(t * 1.5 - k * 0.55) * 0.55 * k * k / 16; // Schwanzschlag (k = 0..4)
  // Kopf: abgerundeter Kasten, vorne stumpf
  hPart(M.chain(base, M.T(0, 0.2, 3.2), M.S(1.95, 2.25, 5.2)), col, H_RB, A);
  // Körper: zwei glatte Teile, dann Schwanzstiel
  hPart(M.chain(base, M.T(0, -0.1, -2.6), M.S(2.15, 2.35, 5.0)), col, H_SM, A);
  hPart(M.chain(base, M.T(0, 0.1 + sw(2), -7.8), M.RX(-sw(2) * 0.15), M.S(1.45, 1.55, 3.6)), col, H_SM, A);
  hPart(M.chain(base, M.T(0, 0.25 + sw(3), -11.4), M.S(0.75, 0.95, 2.8)), dark, H_SM, A);
  // Fluke (Schwanzflosse), breit und flach
  const fl = M.chain(base, M.T(0, 0.3 + sw(4), -13.9), M.RX(Math.cos(t * 1.5 - 2.2) * 0.4));
  for (const sx of [-1, 1]) hPart(M.chain(fl, M.T(sx * 1.55, 0, -0.5), M.RY(sx * 0.45), M.S(1.9, 0.18, 0.95)), dark, H_SM, A);
  // Rückenhöcker + Hautfalten an der Seite
  hPart(M.chain(base, M.T(0, 1.95, -5.6), M.S(0.45, 0.45, 1.3)), dark, H_SM, A);
  if (A == null) for (let k = 0; k < 7; k++) for (const sx of [-1, 1]) hPart(M.chain(base, M.T(sx * (2.05 - k * 0.07), -0.2 + Math.sin(k) * 0.4, -0.8 - k * 1.1), M.RZ(sx * 0.1), M.S(0.06, 1.1 - k * 0.06, 0.07)), dark, cube);
  // Unterkiefer: schmal, lang, mit Zähnen; Gelenk hinten
  const jaw = M.chain(base, M.T(0, -2.0, -0.9), M.RX(open * 0.85));
  hPart(M.chain(jaw, M.T(0, 0, 3.4), M.S(0.62, 0.32, 3.7)), belly, H_SM, A);
  if (open > 0.03) for (let k = 0; k < 10; k++) for (const sx of [-0.32, 0.32]) hPart(M.chain(jaw, M.T(sx, 0.18, 1.2 + k * 0.55), M.S(0.12, 0.3, 0.12)), C('#f3efe2'), cube, A);
  if (open > 0.05) hPart(M.chain(base, M.T(0, -1.7, 2.6), M.S(1.4, 0.3, 4.0)), C('#c96a6a'), H_SM, A, 0.15); // Gaumen
  // Flossen, Auge, Bauch hell
  for (const sx of [-1, 1]) hPart(M.chain(base, M.T(sx * 2.0, -1.5, -0.4), M.RZ(sx * (0.9 + Math.sin(t * 1.2) * 0.15)), M.RX(0.4), M.S(0.18, 1.1, 0.6)), dark, H_SM, A);
  for (const sx of [-1, 1]) hPart(M.chain(base, M.T(sx * 1.78, -1.0, -0.2), M.S(0.12, 0.16, 0.18)), C('#101010'), H_SM, A);
  hPart(M.chain(base, M.T(0, -1.75, -3.2), M.S(1.3, 0.6, 3.6)), C('#7c8188'), H_SM, A);
}
function hShark(x, y, z, rot, t) {
  const b = M.chain(M.T(x, y, z), M.RY(rot)), g = C('#7b8794'), w = C('#e8ecef'), sw = Math.sin(t * 6) * 0.25;
  hPart(M.chain(b, M.S(0.7, 0.75, 2.6)), g, H_SM); hPart(M.chain(b, M.T(0, -0.28, 0.3), M.S(0.58, 0.45, 2.1)), w, H_SM);
  gBox(M.chain(b, M.T(0, 0.55, 0.1), M.RX(-0.5), M.S(0.12, 1.1, 0.8)), g);
  gBox(M.chain(b, M.T(0, 0, -2.4), M.RY(sw), M.T(0, 0, -0.4), M.S(0.12, 1.6, 0.7)), g);
  for (const sx of [-0.8, 0.8]) gBox(M.chain(b, M.T(sx, -0.3, 0.6), M.RZ(sx > 0 ? -0.5 : 0.5), M.S(0.9, 0.08, 0.5)), g);
  for (const sx of [-0.42, 0.42]) gBall(M.chain(b, M.T(sx, 0.18, 1.7), M.S(0.07, 0.07, 0.07)), C('#111'));
}
function hFish(cx, cy, cz, t, n, r, col, sp) { for (let i = 0; i < n; i++) { const a = t * sp + i * (6.283 / n) + Math.sin(i * 7.1) * 0.4, rr = r + Math.sin(i * 3.7) * r * 0.25, y = cy + Math.sin(i * 2.3 + t) * 1.2;
  const x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr, b = M.chain(M.T(x, y, z), M.RY(-a)); hPart(M.chain(b, M.S(0.1, 0.17, 0.32)), col, H_SM); gBox(M.chain(b, M.T(0, 0.0, -0.34), M.RY(Math.sin(t * 12 + i) * 0.4), M.S(0.04, 0.25, 0.2)), col); } }
function hJelly(x, y, z, t, i) { const p = 1 + Math.sin(t * 2 + i) * 0.12; addA(M.chain(M.T(x, y, z), M.S(0.9 * p, 0.6 / p, 0.9 * p)), C('#ff9de0'), 0.55, 0.8); drawList[drawList.length - 1].mesh = sphereMesh;
  for (let k = 0; k < 5; k++) addA(M.chain(M.T(x + Math.cos(k * 1.26) * 0.4, y - 0.3, z + Math.sin(k * 1.26) * 0.4), M.RZ(Math.sin(t * 2 + k) * 0.2), M.T(0, -1.2, 0), M.S(0.04, 1.2, 0.04)), C('#ffc8ef'), 0.5, 0.6); }

// ---------- Umgebung ----------
function hAmbient(t, s, hp, dark) {
  // Schwebeteilchen um die Kamera
  const c = camState.eye; for (let j = 0; j < 140; j++) { const x = c[0] + ((j * 37.13 + t * 0.3) % 30) - 15, y = c[1] + ((j * 17.71 - t * 0.25) % 20 + 20) % 20 - 10, z = c[2] + ((j * 53.7) % 30) - 22;
    if (Math.hypot(x - c[0], y - c[1], z - c[2]) < 2.5) continue;
    addA(M.chain(M.T(x, y, z), M.S(0.05, 0.05, 0.05)), C('#e8f6ff'), 0.6, 0.7); }
  // Luftblasen vom Helden + einzelne Ketten
  for (let j = 0; j < 14; j++) { const q = (t * 0.55 + j / 14) % 1, r = 0.06 + (j % 3) * 0.04; addA(M.chain(M.T(hp[0] + Math.sin(j * 2.1 + t * 3) * 0.25, hp[1] + 2.3 + q * 9, hp[2] + 0.3 + Math.cos(j * 1.3) * 0.2), M.S(r, r, r)), C('#dff6ff'), 0.75 * (1 - q * 0.6), 0.6); drawList[drawList.length - 1].mesh = sphereMesh; }
  for (const [bx, bz] of [[-9, -14], [11, -22], [-15, -35]]) for (let j = 0; j < 10; j++) { const q = (t * 0.35 + j / 10) % 1; addA(M.chain(M.T(hp[0] + bx + Math.sin(t + j) * 0.3, H_FLOOR + q * 26, hp[2] + bz), M.S(0.14, 0.14, 0.14)), C('#dff6ff'), 0.6, 0.6); drawList[drawList.length - 1].mesh = sphereMesh; }
  if (dark) return;
  // Wasseroberfläche von unten + Lichtstrahlen
  addA(M.chain(M.T(hp[0], H_SURF, hp[2] - 40), M.S(500, 0.05, 500)), C('#9fdcf5'), 0.5, 0.3);
  for (let j = 0; j < 9; j++) { const ox = ((j * 7.3) % 40) - 20, oz = -6 - j * 6, w = 0.8 + (j % 3) * 0.7, a = 0.05 + 0.03 * Math.sin(t * 0.7 + j);
    addA(M.chain(M.T(hp[0] + ox + Math.sin(t * 0.2 + j) * 1.5, H_FLOOR, hp[2] + oz), M.RZ(-0.28), M.RX(0.12), M.S(w, H_SURF - H_FLOOR, w)), C('#d8f6ff'), a, 1); }
}

// ---------- im Wal ----------
function hInside(t, s, lt) {
  const o = H_IN, wall = [C('#7a2a2c'), C('#8e3a36'), C('#5e1f22'), C('#a04a44')];
  for (let r = 0; r < 26; r++) { const z = o[2] + 8 - r * 1.6, n = 14, rad = 5.2 + Math.sin(r * 0.7) * 0.6 + Math.sin(t * 1.5 + r * 0.4) * 0.15;
    for (let k = 0; k < n; k++) { const a = k / n * 6.283; gBall(M.chain(M.T(o[0] + Math.cos(a) * rad, o[1] + 0.8 + Math.sin(a) * rad, z), M.S(1.7, 1.7, 1.2)), wall[(k + r) % 4], 0.22); }
    if (r % 3 === 0) for (let k = 0; k < n; k++) { const a = k / n * 6.283; gBox(M.chain(M.T(o[0] + Math.cos(a) * (rad - 1.1), o[1] + 0.8 + Math.sin(a) * (rad - 1.1), z), M.RZ(a), M.S(0.25, 1.5, 0.35)), C('#d9a8a2'), 0.3); } }
  // Magensaft am Boden mit Blasen, Fischreste
  addA(M.chain(M.T(o[0], o[1] - 2.4, o[2] - 12), M.S(11, 0.1, 44)), C('#8a7a2e'), 0.85, 0.35);
  for (let j = 0; j < 24; j++) { const q = (t * 0.6 + j / 24) % 1; addA(M.chain(M.T(o[0] + ((j * 3.7) % 8) - 4, o[1] - 2.3 + q * 0.6, o[2] - ((j * 5.3) % 30)), M.S(0.12, 0.12, 0.12)), C('#d8d29a'), 0.8 * (1 - q), 0.5); drawList[drawList.length - 1].mesh = sphereMesh; }
  for (let j = 0; j < 7; j++) hFish(o[0] + ((j * 2.9) % 6) - 3, o[1] - 2.0, o[2] - 4 - j * 3, 0, 1, 0.01, C('#9aa6ad'), 0);
  // Held mit Handy-Licht
  figure(o[0], o[1] - 2.35, o[2], Math.PI, t * 2, HERO, 1.0, { phone: true, scared: true, shiver: true });
  addA(M.chain(M.T(o[0] + 0.45, o[1] - 0.9, o[2] + 0.5), M.S(0.35, 0.35, 0.35)), C('#fff1c4'), 0.5, 1); drawList[drawList.length - 1].mesh = sphereMesh;
}

// ---------- Szene zusammenbauen ----------
function drawDeep(t, s, lt) {
  const ev = hEv(s), dark = hDark(s), hp = hHero(t), k = clamp(lt / Math.max(1, s.dur), 0, 1), e = ease(k);
  if (ev === 'inside') return hInside(t, s, lt);
  hKelp(t, hp);
  const xr = ev === 'xray';
  // Held schwimmt (im Schnittbild klein im Magen)
  if (!xr) figure(hp[0], hp[1], hp[2], Math.PI, t * 3.2, HERO, 1.0, { tilt: 1.15, tread: true, scared: ['swallow', 'shark'].includes(ev) });
  // Wal
  if (ev === 'swallow') { const wz = lerp(-48, -7, e), op = clamp((k - 0.25) / 0.4, 0, 1); hWhale(hp[0], hp[1] + 2.0, hp[2] + wz, 0, t, op); }
  else if (xr) { const wz = hp[2] - 14; hWhale(hp[0], hp[1] + 1, wz, Math.PI / 2, t, 0, 0.5);
    figure(hp[0] - 3.2, hp[1] - 0.9, wz, Math.PI / 2, t * 2, HERO, 0.6, { scared: true });
    addA(M.chain(M.T(hp[0] - 3.2, hp[1] - 0.1, wz), M.S(1.3, 1.3, 1.3)), C('#ffd60a'), 0.35, 1); drawList[drawList.length - 1].mesh = H_SM; }
  else if (H_WHALE || ev === 'whale') { const wx = lerp(-26, 22, lt / Math.max(s.dur, 4)); hWhale(hp[0] + wx, hp[1] - 4.0, hp[2] - 15, Math.PI / 2, t, 0.05 + 0.05 * Math.sin(t)); }
  // Haie kreisen
  if (H_SHARK || ev === 'shark') for (let j = 0; j < 3; j++) { const a = t * (0.35 + j * 0.06) + j * 2.1, r = 8 + j * 3; hShark(hp[0] + Math.cos(a) * r, hp[1] + (j - 1) * 1.6, hp[2] - 4 + Math.sin(a) * r, -a, t + j); }
  // Fische und Quallen (Leben!)
  if (!dark) { hFish(hp[0] - 6, hp[1] + 1, hp[2] - 12, t, 22, 3.2, C('#ffd166'), 0.6); hFish(hp[0] + 9, hp[1] - 4, hp[2] - 18, t, 18, 2.6, C('#7fd3ff'), -0.5); hFish(hp[0] + 2, H_FLOOR + 3, hp[2] - 8, t, 10, 1.6, C('#ff8a5c'), 0.9); }
  if (H_JELLY || dark) for (let j = 0; j < 6; j++) hJelly(hp[0] - 8 + j * 3.4, hp[1] + 1 + Math.sin(t * 0.5 + j) * 2, hp[2] - 6 - (j % 3) * 5, t, j);
  if (dark) {
    for (let j = 0; j < 16; j++) gBall(M.chain(M.T(hp[0] + ((j * 13.7) % 40) - 20, hp[1] + ((j * 7.1) % 14) - 7, hp[2] - 10 - (j * 5.3) % 30), M.S(0.12, 0.12, 0.12)), C(j % 2 ? '#7ff7ff' : '#b4ff8a'), 1); }
  hAmbient(t, s, hp, dark);
}
{ const _bdH = buildDrawList; buildDrawList = function (t) { const p = sceneProgress(t); if ((p.s.world || 'city') !== 'deep') return _bdH(t); CUR_WORLD = 'deep'; drawList = []; drawDeep(t, p.s, p.lt); }; }

// harte Schnitte, wenn Ort wechselt (Wal innen/außen, Schnittbild)
const hPlace = s => (s.world || 'city') !== 'deep' ? 'x' : hEv(s) === 'inside' ? 'in' : hEv(s) === 'xray' ? 'xr' : 'out';
SC.forEach((s, i) => { if (i > 0 && (s.world || 'city') === 'deep' && hPlace(s) !== hPlace(SC[i - 1])) s.cut = true; });
{ const _mH = mood; mood = function (t) { const i = sceneAt(t), s = SC[i]; if (i > 0 && (s.world || 'city') === 'deep' && (hPlace(s) === 'in') !== (hPlace(SC[i - 1]) === 'in')) { const m = MOODS[moodOf(s)], h2 = v => typeof v === 'string' ? hex(v) : v; return { top: h2(m.top), bot: h2(m.bot), sunCol: m.sunCol, amb: m.amb, fog: h2(m.fog), fogD: m.fogD, sun: norm([0.55, 0.8, 0.35]) }; } return _mH(t); }; }

// ---------- Kamera ----------
function cameraDeep(kind, t, s, lt, k, e) {
  const ev = hEv(s), hp = hHero(t);
  if (ev === 'inside') { const o = H_IN; return { eye: [o[0] + 1.8 + Math.sin(lt * 0.4) * 0.5, o[1] + 0.6, o[2] + 7.5], at: [o[0], o[1] - 0.6, o[2] - 6], fov: 58 }; }
  if (ev === 'swallow') return { eye: [hp[0] + 6.5 - e * 1.2, hp[1] + 1.6, hp[2] + 7.5], at: [hp[0] - 1.4, hp[1] + 0.6, hp[2] - 10 + e * 4], fov: 58 };
  if (ev === 'xray') return { eye: [hp[0] + 2, hp[1] + 0.5, hp[2] + 22], at: [hp[0] + 1, hp[1] - 1.2, hp[2] - 14], fov: 58 };
  let c;
  switch (kind) {
    case 'closeup_hero': c = { eye: [hp[0] + 2.4 + Math.sin(lt * 0.3) * 0.5, hp[1] + 1.0, hp[2] + 4.8], at: [hp[0], hp[1] + 0.4, hp[2]], fov: 44 }; break;
    case 'street_follow': c = { eye: [hp[0] - 2.8, hp[1] + 1.6, hp[2] + 8], at: [hp[0], hp[1], hp[2] - 8], fov: 50 }; break;
    case 'frog_up': c = { eye: [hp[0] + 1.6, hp[1] - 3.2, hp[2] + 4.5], at: [hp[0], hp[1] + 7, hp[2] - 5], fov: 60 }; break;
    case 'drone_descend': c = { eye: lerp3([hp[0] + 4, H_SURF - 1.5, hp[2] + 14], [hp[0] + 2.5, hp[1] + 1.2, hp[2] + 5.5], e), at: lerp3([hp[0], hp[1] + 2, hp[2] - 8], [hp[0], hp[1] + 0.3, hp[2]], e), fov: 50 }; break;
    case 'drone_orbit': { const a = -0.8 + k * 1.3, r = 10; c = { eye: [hp[0] + Math.sin(a) * r, hp[1] + 2.5, hp[2] + Math.cos(a) * r], at: [hp[0], hp[1], hp[2] - 2], fov: 50 }; break; }
    case 'flyover': c = { eye: [hp[0] - 10 + k * 20, hp[1] + 4, hp[2] + 12], at: [hp[0], hp[1] - 1, hp[2] - 10], fov: 52 }; break;
    case 'pullback_wide': c = { eye: lerp3([hp[0] + 2.4, hp[1] + 1, hp[2] + 5], [hp[0] + 10, hp[1] + 5, hp[2] + 30], e), at: lerp3([hp[0], hp[1] + 0.3, hp[2]], [hp[0], hp[1] - 1, hp[2] - 14], e), fov: 52 }; break;
    default: c = { eye: [hp[0] + 6, hp[1] + 2, hp[2] + 14], at: [hp[0], hp[1], hp[2] - 8], fov: 50 };
  }
  c.eye[1] = clamp(c.eye[1], H_FLOOR + 1.5, H_SURF - 1.2);
  return c;
}
{ const _cnH = cameraNew; cameraNew = function (world, kind, t, s, lt, k, e) { if (world === 'deep') return cameraDeep(kind, t, s, lt, k, e); return _cnH(world, kind, t, s, lt, k, e); }; }

// ---------- Licht ----------
Object.assign(MOODS, {
  deep: { top: '#3fa9d8', bot: '#05304f', sunCol: [0.75, 0.92, 1.0], amb: [0.42, 0.58, 0.68], fog: '#0f5a86', fogD: 0.022 },
  deep_dark: { top: '#0e4266', bot: '#06223a', sunCol: [0.35, 0.48, 0.62], amb: [0.34, 0.46, 0.58], fog: '#0b3858', fogD: 0.032 },
  whale_in: { top: '#2a0608', bot: '#0b0203', sunCol: [0.7, 0.42, 0.36], amb: [0.55, 0.36, 0.34], fog: '#1c0506', fogD: 0.05 }
});
{ const _nmH = newMoodOf; newMoodOf = function (s) { if ((s.world || 'city') !== 'deep') return _nmH(s); if (hEv(s) === 'inside') return 'whale_in'; return hDark(s) ? 'deep_dark' : 'deep'; }; }

// ---------- 2D: AIR-Leiste, Schnittbild-Beschriftung, Maul schließt ----------
const H_DEEP_T = (() => { let tot = 0; for (const s of SC) if ((s.world || 'city') === 'deep') tot += s.dur; return tot; })();
function hAir(t) { let used = 0; for (const s of SC) { if ((s.world || 'city') !== 'deep') continue; if (t >= s.start + s.dur) used += s.dur; else if (t > s.start) used += t - s.start; } return clamp(1 - used / Math.max(1, H_DEEP_T) * 0.93, 0.04, 1); }
function hProject(p) { const c = camState, VP = M.mul(M.persp(c.fov * Math.PI / 180, W / H, 0.3, 1200), M.lookAt(c.eye, c.at, [0, 1, 0]));
  const v = [0, 1, 2, 3].map(i => VP[i] * p[0] + VP[4 + i] * p[1] + VP[8 + i] * p[2] + VP[12 + i]); if (v[3] <= 0) return null; return [(v[0] / v[3] * 0.5 + 0.5) * 1080, (1 - (v[1] / v[3] * 0.5 + 0.5)) * 1920]; }
function hRound(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
{ const _ovH = overlay; overlay = function (t) {
  _ovH(t);
  const { s, lt } = sceneProgress(t); if ((s.world || 'city') !== 'deep') return;
  const ev = hEv(s); ctx.save(); const S = out.width / 1080; ctx.setTransform(S, 0, 0, S, 0, 0);
  // Unterwasser-Vignette
  const vg = ctx.createRadialGradient(540, 960, 500, 540, 960, 1150); vg.addColorStop(0, 'rgba(0,20,40,0)'); vg.addColorStop(1, ev === 'inside' ? 'rgba(20,0,0,0.55)' : 'rgba(0,18,40,0.5)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, 1080, 1920);
  // Maul schließt sich am Ende von "swallow"
  if (ev === 'swallow') { const q = clamp((lt - (s.dur - 1.0)) / 0.8, 0, 1); if (q > 0) { const hh = 820 * ease(q); ctx.fillStyle = '#050101'; ctx.fillRect(0, 0, 1080, hh); ctx.fillRect(0, 1920 - hh, 1080, hh); } }
  // Schnittbild-Beschriftung
  if (ev === 'xray' && lt > 0.4) { const hp = hHero(t), wz = hp[2] - 14, wy = hp[1] + 1, a = clamp((lt - 0.4) / 0.6, 0, 1);
    const L = [['MOUTH', [hp[0] + 6.6, wy - 2.2, wz], 1], ['STOMACH', [hp[0] - 4.6, wy + 0.4, wz], -1], ['YOU', [hp[0] - 3.2, wy - 1.1, wz], 1]];
    ctx.globalAlpha = a; ctx.font = '800 40px Montserrat'; ctx.textBaseline = 'middle';
    L.forEach(([txt, p, side], i) => { const q = hProject(p); if (!q) return; const ty = clamp(q[1] - 260 + i * 150, 260, 1000), tx = clamp(q[0] + side * 170, 120, 960);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(tx, ty); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(q[0], q[1], 9, 0, 6.283); ctx.fill();
      const tw = ctx.measureText(txt).width + 36, bx = clamp(tx - tw / 2, 60, 1020 - tw); hRound(bx, ty - 34, tw, 68, 14); ctx.fillStyle = txt === 'YOU' ? '#ffd60a' : 'rgba(10,14,22,0.82)'; ctx.fill();
      ctx.fillStyle = txt === 'YOU' ? '#111' : '#fff'; ctx.textAlign = 'center'; ctx.fillText(txt, bx + tw / 2, ty + 2); });
    ctx.textAlign = 'center'; ctx.font = '900 46px Montserrat'; const msg = 'NO WAY BACK UP', mw = ctx.measureText(msg).width + 48; hRound(540 - mw / 2, 1330, mw, 80, 18); ctx.fillStyle = '#e63946'; ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(msg, 540, 1372);
    ctx.globalAlpha = 1; ctx.textBaseline = 'alphabetic'; }
  // AIR-Leiste oben rechts
  if (t >= 0.8) { const air = hAir(t), x = 640, y = 300, w = 340, h = 30, pct = Math.round(air * 100), blink = air < 0.2 && Math.sin(t * 9) > 0;
    const col = air > 0.5 ? '#3ddc84' : air > 0.25 ? '#ffd60a' : '#ff3b30';
    ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.font = '800 34px Montserrat'; ctx.letterSpacing = '4px'; ctx.fillText('AIR', x, y - 14); ctx.letterSpacing = '0px';
    ctx.textAlign = 'right'; ctx.fillStyle = blink ? '#ff3b30' : '#fff'; ctx.fillText(pct + '%', x + w, y - 14);
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; hRound(x, y, w, h, 15); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); hRound(x + 4, y + 4, (w - 8) * air, h - 8, 11); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(x, y, w, h); ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; for (let i = 1; i < 10; i++) ctx.fillRect(x + w * i / 10 - 1.5, y + 5, 3, h - 10); }
  ctx.restore();
}; }
