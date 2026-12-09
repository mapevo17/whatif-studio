// =====================================================================
//  WELTEN-BAUKASTEN (engine-e): neue Orte nach viralen Vorbildern
//  snow (Berg im Schnee), jungle, cave, island, beach, river (Fluss mit Brücke),
//  medieval (Mittelalter-Dorf mit Burg), rome (altes Rom), stoneage (Steinzeit)
//  Held läuft wie in der Wüste auf der Linie x = 0 Richtung -z.
// =====================================================================
const TERRAIN_WORLDS = ['snow', 'jungle', 'cave', 'island', 'beach', 'river', 'medieval', 'rome', 'stoneage'];
NEW_WORLDS.push(...TERRAIN_WORLDS);
const isTerrain = w => TERRAIN_WORLDS.includes(w);
const tHero = t => [0, 0, heroZ[fIdx(t)] - 92];
const T_CROWNS = {}; let T_CUR = null; // Baumkronen je Welt (Kamera darf nicht hinein)

// ---------- kleine Bausteine ----------
function tPine(st, x, z, s, snow) { const tr = C('#5a3d26'), g = C(snow ? '#2f5d45' : '#2e6b3a'), w = C('#f4f8fb');
  pushBox(st, M.chain(M.T(x, 0, z), M.S(0.5 * s, 1.6 * s, 0.5 * s)), tr);
  if (T_CUR) { T_CUR.push([x, 2.2 * s, z, 2.4 * s]); T_CUR.push([x, 4.2 * s, z, 1.6 * s]); }
  for (let i = 0; i < 3; i++) { const y = (1.2 + i * 1.3) * s, r = (2.2 - i * 0.6) * s; pushRoof(st, M.chain(M.T(x, y, z), M.S(r, 1.8 * s, r)), g); pushRoof(st, M.chain(M.T(x, y, z), M.RY(Math.PI / 2), M.S(r, 1.8 * s, r)), g); if (snow) pushRoof(st, M.chain(M.T(x, y + 1.05 * s, z), M.S(r * 0.42, 0.75 * s, r * 0.42)), w); } }
function tPalm(st, x, z, s) { const tr = C('#8a6a43'), g = C('#3f9a46');
  for (let i = 0; i < 6; i++) pushBox(st, M.chain(M.T(x + i * 0.18 * s, i * 0.9 * s, z), M.RZ(-0.12), M.S(0.42 * s, 0.95 * s, 0.42 * s)), tr);
  const tx = x + 1.1 * s, ty = 5.4 * s; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; pushBox(st, M.chain(M.T(tx, ty, z), M.RY(a), M.RX(1.15), M.S(0.7 * s, 3.2 * s, 0.12 * s)), g); } }
function tJungleTree(st, x, z, s) { const tr = C('#5b4128'), g = [C('#2f7d34'), C('#3d9440'), C('#276b2d')];
  pushBox(st, M.chain(M.T(x, 0, z), M.S(0.8 * s, 7 * s, 0.8 * s)), tr);
  for (let i = 0; i < 4; i++) pushSphere(st, M.chain(M.T(x + Math.sin(i * 2.1) * 1.6 * s, (6.5 + (i % 2) * 1.2) * s, z + Math.cos(i * 2.1) * 1.6 * s), M.S(2.4 * s, 1.8 * s, 2.4 * s)), () => g[i % 3]);
  if (T_CUR) for (let i = 0; i < 4; i++) T_CUR.push([x + Math.sin(i * 2.1) * 1.6 * s, (6.5 + (i % 2) * 1.2) * s, z + Math.cos(i * 2.1) * 1.6 * s, 2.6 * s]);
  for (let i = 0; i < 3; i++) pushBox(st, M.chain(M.T(x + (i - 1) * 0.9, 0, z + 1.2), M.RZ((i - 1) * 0.5), M.S(0.12, 2.2 * s, 1.1)), g[(i + 1) % 3]); }
function tRock(st, x, z, s, col) { pushSphere(st, M.chain(M.T(x, 0.25 * s, z), M.RY(x * 0.7 + z), M.S(1.5 * s, 1.0 * s, 1.2 * s)), () => col); }
function tMountain(st, x, z, r, h, col, cap) { const n = 7; for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2; const p0 = [x + Math.cos(a0) * r, 0, z + Math.sin(a0) * r], p1 = [x + Math.cos(a1) * r, 0, z + Math.sin(a1) * r], top = [x, h, z];
    pushTri(st, M.ident(), p0, top, p1, col); if (cap) { const q0 = lerp3(p0, top, 0.62), q1 = lerp3(p1, top, 0.62); pushTri(st, M.ident(), q0, top, q1, cap); } } }
function tHouse(st, x, z, w, d, h, wall, roof, rot) { const m = M.chain(M.T(x, 0, z), M.RY(rot || 0)); pushBox(st, M.chain(m, M.S(w, h, d)), wall); pushRoof(st, M.chain(m, M.T(0, h, 0), M.S(w + 0.6, h * 0.7, d + 0.6)), roof);
  pushBox(st, M.chain(m, M.T(0, 0, d / 2 + 0.02), M.S(w * 0.22, h * 0.55, 0.05)), C('#4a3020')); for (const sx of [-0.3, 0.3]) pushBox(st, M.chain(m, M.T(sx * w, h * 0.55, d / 2 + 0.02), M.S(w * 0.16, h * 0.18, 0.05)), C('#2a3448')); }
function tColumn(st, x, z, h, col) { pushBox(st, M.chain(M.T(x, 0, z), M.S(1.3, 0.4, 1.3)), col); pushBox(st, M.chain(M.T(x, 0.4, z), M.S(0.8, h - 0.8, 0.8)), col); pushBox(st, M.chain(M.T(x, h - 0.4, z), M.S(1.3, 0.4, 1.3)), col); }

// ---------- Welt-Bau ----------
function buildTerrain(name) {
  const st = []; const keep = seed; seed = 23 + name.length + ((PLAN.seed | 0) % 50) * 977; T_CUR = T_CROWNS[name] = [];
  const G = { snow: ['#e2ebf4', '#d2dfec'], jungle: ['#3f7a3a', '#346b30'], cave: ['#4a4038', '#3d342d'], island: ['#ead39f', '#dfc58c'], beach: ['#ecd9a9', '#e2cc94'], river: ['#6f9a52', '#628c48'], medieval: ['#6f8f4e', '#64834a'], rome: ['#cdb88e', '#c2ab7f'], stoneage: ['#7d8a52', '#717d4a'] }[name];
  const g1 = C(G[0]), g2 = C(G[1]);
  const water = name === 'island' || name === 'beach';
  // Boden (bei Insel/Strand nur der Sandstreifen, rechts Meer)
  if (water) { pushBox(st, M.chain(M.T(-60, -0.3, -150), M.S(160, 0.3, 600)), g1); pushBox(st, M.chain(M.T(260, -0.6, -150), M.S(480, 0.3, 900)), C('#2f8fc4')); pushBox(st, M.chain(M.T(24, -0.32, -150), M.S(14, 0.3, 600)), C('#d8c390')); }
  else pushBox(st, M.chain(M.T(0, -0.3, -150), M.S(900, 0.3, 900)), g1);
  // Weg für den Helden
  if (['medieval', 'rome', 'stoneage', 'jungle', 'river'].includes(name)) pushBox(st, M.chain(M.T(0, -0.28, -120), M.S(4.2, 0.3, 420)), C(name === 'rome' ? '#b9a27a' : name === 'river' ? '#9a9a92' : '#8d7550'));
  for (let i = 0; i < 40; i++) { const x = (rnd() - 0.5) * 300, z = -rnd() * 360 + 40; if (Math.abs(x) < 10 || (water && x > 14)) continue; pushBox(st, M.chain(M.T(x, -0.29, z), M.S(6 + rnd() * 14, 0.3, 6 + rnd() * 14)), g2); }
  if (name === 'snow') {
    tMountain(st, -60, -230, 70, 90, C('#9fb1c4'), C('#f7fafc')); tMountain(st, 40, -260, 85, 115, C('#8ea2b8'), C('#ffffff')); tMountain(st, 120, -200, 60, 70, C('#a7b8ca'), C('#f7fafc')); tMountain(st, -140, -170, 55, 60, C('#a0b2c6'), C('#ffffff'));
    for (let i = 0; i < 70; i++) { const x = (rnd() - 0.5) * 140, z = -rnd() * 220 + 30; if (Math.abs(x) < 6) continue; tPine(st, x, z, 0.8 + rnd() * 0.9, true); }
    for (let i = 0; i < 25; i++) { const x = (rnd() - 0.5) * 120, z = -rnd() * 200 + 20; if (Math.abs(x) < 5) continue; pushSphere(st, M.chain(M.T(x, -0.4, z), M.S(3 + rnd() * 4, 1.2 + rnd(), 3 + rnd() * 4)), () => C('#f6f9fc')); }
  }
  if (name === 'jungle') {
    for (let i = 0; i < 110; i++) { const x = (rnd() - 0.5) * 120, z = -rnd() * 240 + 30; if (Math.abs(x) < 5.5) continue; tJungleTree(st, x, z, 0.8 + rnd() * 0.8); }
    pushBox(st, M.chain(M.T(-26, -0.25, -60), M.RY(0.35), M.S(9, 0.3, 260)), C('#3b7fa0'));
    for (let i = 0; i < 40; i++) { const x = (rnd() - 0.5) * 30, z = -rnd() * 200 + 20; if (Math.abs(x) < 3.5) continue; pushSphere(st, M.chain(M.T(x, 0, z), M.S(1.2, 0.8, 1.2)), () => C(i % 2 ? '#3a8a3c' : '#4fa04a')); }
  }
  if (name === 'cave') {
    for (let z = 40; z > -260; z -= 5) for (const side of [-1, 1]) { const x = side * (8 + rnd() * 2.5); pushSphere(st, M.chain(M.T(x, 4, z), M.S(4 + rnd() * 2, 7, 4 + rnd() * 2)), () => C(rnd() > 0.5 ? '#4f453c' : '#5b5046')); }
    for (let z = 40; z > -260; z -= 6) { pushSphere(st, M.chain(M.T((rnd() - 0.5) * 6, 13.5, z), M.S(9, 3, 5)), () => C('#3e352e')); }
    for (let i = 0; i < 60; i++) { const x = (rnd() - 0.5) * 13, z = -rnd() * 260 + 30; if (Math.abs(x) < 2.5) continue; const h = 1 + rnd() * 3; pushRoof(st, M.chain(M.T(x, 12 - h, z), M.RX(Math.PI), M.T(0, -h, 0), M.S(0.7, h, 0.7)), C('#6d6157')); pushRoof(st, M.chain(M.T(x + 0.5, 0, z + 0.7), M.S(0.6, h * 0.6, 0.6)), C('#6d6157')); }
    for (let i = 0; i < 18; i++) { const x = (rnd() - 0.5) * 12, z = -rnd() * 240 + 20; if (Math.abs(x) < 3) continue; pushSphere(st, M.chain(M.T(x, 0.3, z), M.S(0.35, 0.6, 0.35)), () => C('#7fe0ff')); }
  }
  if (name === 'island' || name === 'beach') {
    for (let i = 0; i < (name === 'island' ? 26 : 12); i++) { const x = -12 - rnd() * 40, z = -rnd() * 260 + 40; tPalm(st, x, z, 0.8 + rnd() * 0.6); }
    if (name === 'island') { for (let i = 0; i < 8; i++) tRock(st, 10 + rnd() * 8, -rnd() * 200 + 20, 1 + rnd(), C('#8d8478')); pushBox(st, M.chain(M.T(-5, 0, -30), M.S(3.5, 0.15, 3.5)), C('#6d5a3e')); }
    if (name === 'beach') { const cols = ['#e74c3c', '#f1c40f', '#3498db', '#2ecc71', '#ff7fa8']; for (let i = 0; i < 26; i++) { const x = -4 - rnd() * 22, z = -rnd() * 220 + 30; if (Math.abs(x) < 3) continue; const c = C(cols[i % 5]); pushBox(st, M.chain(M.T(x, 0, z), M.S(0.12, 2.6, 0.12)), C('#dddddd')); pushRoof(st, M.chain(M.T(x, 2.4, z), M.S(3, 0.8, 3)), c); pushRoof(st, M.chain(M.T(x, 2.4, z), M.RY(Math.PI / 2), M.S(3, 0.8, 3)), c); pushBox(st, M.chain(M.T(x + 1.2, 0, z), M.S(1.0, 0.06, 2.0)), C(cols[(i + 2) % 5])); }
      for (let i = 0; i < 10; i++) tHouse(st, -48 - rnd() * 20, -i * 24 + 20, 6, 6, 5 + rnd() * 6, C('#f3efe6'), C('#c96a43'), 0); }
  }
  if (name === 'river') {
    pushBox(st, M.chain(M.T(0, -0.6, -40), M.S(900, 0.35, 26)), C('#2f7fb3'));
    pushBox(st, M.chain(M.T(0, 1.6, -40), M.S(6, 0.6, 30)), C('#a59a8a')); for (const sx of [-2.7, 2.7]) pushBox(st, M.chain(M.T(sx, 2.2, -40), M.S(0.3, 1.0, 30)), C('#8a7f70'));
    for (const z of [-48, -40, -32]) pushBox(st, M.chain(M.T(0, -0.6, z), M.S(4, 2.2, 1.6)), C('#8a7f70'));
    pushBox(st, M.chain(M.T(0, 0, -25), M.RX(-0.1), M.S(6, 0.3, 4)), C('#a59a8a')); pushBox(st, M.chain(M.T(0, 0, -55), M.RX(0.1), M.S(6, 0.3, 4)), C('#a59a8a'));
    for (let i = 0; i < 40; i++) { const x = (rnd() - 0.5) * 260, z = -70 - rnd() * 140; if (Math.abs(x) < 6) continue; const h = 10 + rnd() * 50; pushBox(st, M.chain(M.T(x, 0, z), M.S(8 + rnd() * 6, h, 8 + rnd() * 6)), C(['#c9ced6', '#aeb6c2', '#d8d2c4', '#9aa6b4'][i % 4])); }
    for (let i = 0; i < 30; i++) { const x = (rnd() - 0.5) * 120, z = -rnd() * 30 + 20; if (Math.abs(x) < 6) continue; tPine(st, x, z, 0.8 + rnd() * 0.5, false); }
  }
  if (name === 'medieval') {
    for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, z = 20 - Math.floor(i / 2) * 13 + rnd() * 3; tHouse(st, side * (7.5 + rnd() * 3), z, 6, 5, 3.5 + rnd() * 1.5, C(['#efe4c8', '#e2d2ae', '#d9c7a3'][i % 3]), C(['#8a4a2f', '#6f5132', '#9b5b36'][i % 3]), side > 0 ? -Math.PI / 2 : Math.PI / 2); }
    const cz = -190, stn = C('#9a958c'), stn2 = C('#858077');
    pushBox(st, M.chain(M.T(0, 0, cz), M.S(46, 14, 30)), stn); for (const [dx, dz] of [[-23, -15], [23, -15], [-23, 15], [23, 15]]) { pushBox(st, M.chain(M.T(dx, 0, cz + dz), M.S(8, 22, 8)), stn2); pushRoof(st, M.chain(M.T(dx, 22, cz + dz), M.S(9, 7, 9)), C('#4a5a78')); }
    for (let i = -10; i <= 10; i += 2) pushBox(st, M.chain(M.T(i * 2.1, 14, cz + 15), M.S(2, 1.6, 1.2)), stn2);
    pushBox(st, M.chain(M.T(0, 0, cz + 15.1), M.S(7, 9, 0.5)), C('#3a2a1c'));
    for (let i = 0; i < 40; i++) { const x = (rnd() - 0.5) * 200, z = -rnd() * 200 - 20; if (Math.abs(x) < 25) continue; tPine(st, x, z, 0.9 + rnd() * 0.6, false); }
    pushBox(st, M.chain(M.T(4, 0, -8), M.S(2.4, 1.0, 2.4)), C('#7a746a')); pushBox(st, M.chain(M.T(4, 1.0, -8), M.S(2.6, 0.2, 2.6)), C('#5a3a22'));
  }
  if (name === 'rome') {
    const marble = C('#efe9dc'), m2 = C('#e2dac9');
    for (let i = 0; i < 16; i++) { const side = i % 2 ? 1 : -1, z = 20 - Math.floor(i / 2) * 16; tHouse(st, side * 11, z, 8, 7, 5 + rnd() * 3, C(['#e9d3b0', '#dcbf98', '#f0dfc2'][i % 3]), C('#b5583a'), side > 0 ? -Math.PI / 2 : Math.PI / 2); }
    for (let i = 0; i < 12; i++) for (const side of [-1, 1]) tColumn(st, side * 5.5, 14 - i * 11, 6, marble);
    const tz = -130; pushBox(st, M.chain(M.T(0, 0, tz), M.S(30, 2, 20)), m2); for (let i = 0; i < 8; i++) tColumn(st, -12.6 + i * 3.6, tz + 9, 12, marble); pushBox(st, M.chain(M.T(0, 13.5, tz), M.S(31, 1.6, 21)), m2); pushRoof(st, M.chain(M.T(0, 15.1, tz), M.RY(Math.PI / 2), M.S(21, 5, 31)), C('#d8cfbd'));
    const cx = 70, cz = -200, R = 40; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, x = cx + Math.cos(a) * R, z = cz + Math.sin(a) * R * 0.8; pushBox(st, M.chain(M.T(x, 0, z), M.RY(-a), M.S(1.6, 24, 6.8)), C('#d9c7a2')); for (let lv = 0; lv < 3; lv++) pushBox(st, M.chain(M.T(x, 2 + lv * 7.5, z), M.RY(-a), M.S(1.7, 4.2, 4)), C('#8a7a5e')); }
    for (let i = 0; i < 20; i++) { const x = -30 - rnd() * 80, z = -rnd() * 200; tPine(st, x, z, 1 + rnd() * 0.5, false); }
  }
  if (name === 'stoneage') {
    tMountain(st, -90, -240, 80, 70, C('#7a7062'), null); tMountain(st, 60, -260, 90, 85, C('#6e6556'), null);
    pushSphere(st, M.chain(M.T(-18, 0, -40), M.S(14, 11, 12)), () => C('#7d7365')); pushSphere(st, M.chain(M.T(-12, 0, -34), M.S(4.5, 5, 3)), () => C('#1d1915'));
    for (let i = 0; i < 40; i++) { const x = (rnd() - 0.5) * 160, z = -rnd() * 220 + 30; if (Math.abs(x) < 6) continue; if (i % 3) tRock(st, x, z, 1 + rnd() * 2, C('#857b6c')); else tPine(st, x, z, 0.9 + rnd() * 0.6, false); }
    pushBox(st, M.chain(M.T(4, 0, -12), M.S(2.2, 0.3, 2.2)), C('#6b6358'));
    for (let i = 0; i < 3; i++) { const x = 9 + i * 3.5, z = -18 - i * 2; pushRoof(st, M.chain(M.T(x, 0, z), M.S(3, 3.4, 3)), C('#8a6b47')); pushRoof(st, M.chain(M.T(x, 0, z), M.RY(Math.PI / 2), M.S(3, 3.4, 3)), C('#7a5d3d')); }
  }
  seed = keep; T_CUR = null; return vao(st);
}

// ---------- Figuren, Ereignisse ----------
const TPEOPLE = {};
function crowdFor(name) { if (TPEOPLE[name]) return TPEOPLE[name]; const keep = seed; seed = 77 + name.length; const arr = [];
  const n = { beach: 26, medieval: 16, rome: 18, river: 10, stoneage: 6, island: 0, snow: 3, jungle: 0, cave: 0 }[name] || 0;
  const shirts = ['#e74c3c', '#2980b9', '#27ae60', '#f39c12', '#8e44ad', '#ecf0f1', '#d35400'];
  for (let i = 0; i < n; i++) { let x = (rnd() > 0.5 ? 1 : -1) * (3 + rnd() * 5), z = 15 - rnd() * 120; if (name === 'beach') x = -3 - rnd() * 20;
    const old = name === 'rome' || name === 'medieval', cave = name === 'stoneage';
    arr.push({ x, z, r: rnd() * 6.28, ph: rnd() * 6, walk: rnd() > 0.6, p: { shirt: C(cave ? '#8a6b47' : old ? ['#e8dfc8', '#c0392b', '#7f8c8d', '#d4c19c'][i % 4] : shirts[i % 7]), pants: C(cave ? '#6b5236' : old ? '#7a6a52' : ['#2c3e50', '#34495e', '#f5f5f5', '#c0392b'][i % 4]), skin: C(['#f1c27d', '#e0ac69', '#c68642', '#8d5524'][i % 4]), hair: C(['#2b1d14', '#5a3825', '#d9b36c', '#1a1a1a'][i % 4]) } }); }
  seed = keep; TPEOPLE[name] = arr; return arr; }
function tFlame(x, y, z, t, sc) { for (let j = 0; j < 7; j++) { const q = ((t * 1.6 + j / 7) % 1), s = sc * (1 - q) * 0.9; addA(M.chain(M.T(x + Math.sin(j * 2.3 + t * 5) * 0.25 * sc, y + q * 2.4 * sc, z + Math.cos(j * 1.7) * 0.25 * sc), M.RY(t * 3 + j), M.S(s, s * 1.4, s)), C(q < 0.4 ? '#ffd23a' : '#ff6a1a'), 0.85 * (1 - q), 1); } }
function drawTerrain(t, s, lt) {
  const name = s.world, ev = s.event || 'none', hp = tHero(t), act = s.hero || 'walk';
  // Wasser bewegt sich leicht (Insel/Strand): helle Wellenstreifen
  if (name === 'island' || name === 'beach') for (let i = 0; i < 18; i++) { const z = hp[2] + 30 - i * 9, x = 19 + ((t * 2 + i * 1.7) % 6); addA(M.chain(M.T(x, -0.25, z), M.S(0.5, 0.05, 7)), C('#ffffff'), 0.55, 0.4); }
  // Leute
  for (const c of crowdFor(name)) { const zz = c.z + (c.walk ? Math.sin(t * 0.3 + c.ph) * 3 : 0); person(c.x, 0, zz, c.r, t * 6 + c.ph, c.p, 0.95, { freq: 1, amp: c.walk ? 0.5 : 0, shiver: ev === 'cold', armsOut: ev === 'tsunami' && lt > 2, lookUp: ['volcano', 'avalanche', 'tsunami'].includes(ev) }); }
  // Held
  const moving = ['walk', 'run'].includes(act), scared = ['avalanche', 'tsunami', 'volcano', 'fire', 'flood'].includes(ev);
  let hy = 0; if (name === 'river' && hp[2] < -26 && hp[2] > -54) hy = 1.9 - Math.abs(hp[2] + 40) * 0.0; // auf der Brücke
  figure(hp[0], hy, hp[2], Math.PI, heroPh[fIdx(t)], name === 'stoneage' ? { shirt: C('#8a6b47'), pants: C('#6b5236'), skin: HERO.skin, hair: HERO.hair } : HERO, 1.05, { amp: moving ? heroAmp[fIdx(t)] : 0, lookUp: act === 'look_up' || scared, armUp: act === 'point', shiver: act === 'shiver' || ev === 'cold', scared, wave: act === 'wave' });
  // Feuer: Lagerfeuer (Steinzeit) immer, sonst bei fire
  if (name === 'stoneage') tFlame(4, 0.3, -12, t, 1.1);
  if (ev === 'fire') { const spots = name === 'medieval' ? [[8, -20], [-8, -46], [9, -72]] : name === 'rome' ? [[11, -30], [-11, -62]] : [[7, hp[2] - 25], [-9, hp[2] - 40], [12, hp[2] - 60]]; for (const [x, z] of spots) tFlame(x, 3, z, t + x, 3.2); }
  // Schnee/Regen/Sandsturm
  if (ev === 'storm' || ev === 'cold' || (name === 'snow' && ev !== 'heat')) { const n = ev === 'storm' ? 260 : 90, col = C(name === 'snow' || ev === 'cold' ? '#ffffff' : '#dfeaf5'); for (let j = 0; j < n; j++) { const x = hp[0] + ((j * 37.1 + t * (ev === 'storm' ? 18 : 3)) % 44) - 22, z = hp[2] + ((j * 53.7) % 44) - 30, y = 14 - ((t * (name === 'snow' || ev === 'cold' ? 3 : 24) + j * 7.3) % 15); addA(M.chain(M.T(x, y, z), M.S(0.12, name === 'snow' || ev === 'cold' ? 0.12 : 1.1, 0.12)), col, 0.7, 0.4); } }
  if (ev === 'rain' && name !== 'snow') rain(hp[0], hp[2] - 10, t, 300);
  // Lawine (Schnee): weiße Wand rollt von hinten den Berg herunter
  if (ev === 'avalanche') { const k = ease(lt / Math.max(2, s.dur)), z = hp[2] - 120 + k * 112; for (let i = 0; i < 26; i++) { const x = (i - 13) * 4.5, r = 5 + (i % 3) * 2; add(M.chain(M.T(x, r * 0.6 + Math.sin(t * 3 + i) * 0.4, z + Math.sin(i * 1.7) * 3), M.S(r, r, r)), C(i % 2 ? '#ffffff' : '#e8eef5')); drawList[drawList.length - 1].mesh = sphereMesh; } }
  // Tsunami (Strand/Insel): Wasserwand kommt vom Meer
  if (ev === 'tsunami' && (name === 'beach' || name === 'island')) { const k = ease(lt / Math.max(2, s.dur)), x = 140 - k * 128, h = 6 + k * 16; addA(M.chain(M.T(x, -0.5, hp[2] - 40), M.S(10, h, 260)), C('#2a7fb8'), 0.92, 0.1); addA(M.chain(M.T(x - 4, h - 1.6, hp[2] - 40), M.S(4, 2.2, 260)), C('#e8f6ff'), 0.9, 0.4); }
  // Hochwasser am Fluss
  if (ev === 'flood' && name === 'river') { const lv = ease(lt / Math.max(2, s.dur)) * 3.2; addA(M.chain(M.T(0, -0.5, -40), M.S(900, 0.4 + lv, 120)), C('#3a7fa8'), 0.85, 0.1); }
  // Vulkan (z. B. Pompeji im alten Rom)
  if (ev === 'volcano') { add(M.chain(M.T(-60, 0, hp[2] - 230), M.S(1.4, 1.6, 1.4)), C('#5b4a42')); drawList[drawList.length - 1].mesh = volcanoMesh; const a = clamp(lt / 1.2, 0, 4.5); for (let j = 0; j < 40; j++) { const q = ((lt * 0.5 + j / 40) % 1); add(M.chain(M.T(-60 + Math.sin(j * 2.3) * 14 * q, 88 + q * 90 * Math.min(1, a), hp[2] - 230 + Math.cos(j * 1.7) * 10 * q), M.S(6 + q * 14, 6 + q * 14, 6 + q * 14)), C(j % 3 ? '#3a3330' : '#5a4d47')); drawList[drawList.length - 1].mesh = sphereMesh; }
    for (let j = 0; j < 120; j++) { const x = hp[0] + ((j * 37.1) % 50) - 25, z = hp[2] + ((j * 53.7) % 50) - 35, y = 16 - ((t * 2 + j * 7.3) % 17); addA(M.chain(M.T(x, y, z), M.S(0.14, 0.14, 0.14)), C('#6a625c'), 0.7); } }
  // Wärme-Flimmern
  if (ev === 'heat') for (let j = 0; j < 30; j++) { const q = ((lt * 0.4 + j / 30) % 1); addA(M.chain(M.T(hp[0] + Math.sin(j * 2.3) * 12, q * 6, hp[2] - 8 + Math.cos(j * 1.7) * 10), M.S(1.5, 0.06, 0.06)), C('#fff2c4'), 0.25 * (1 - q), 0.5); }
  // Höhle: Taschenlampen-Licht
  if (name === 'cave') addA(M.chain(M.T(hp[0] + 0.5, 1.6, hp[2] - 4), M.S(1.2, 1.2, 6)), C('#fff4c8'), 0.08, 1);
}
function cameraTerrain(world, kind, t, s, lt, k, e) {
  const hp = tHero(t), cave = world === 'cave';
  let hy = 2.2; if (world === 'river' && hp[2] < -26 && hp[2] > -54) hy += 1.9;
  let c;
  switch (kind) {
    case 'closeup_hero': c = { eye: [hp[0] - 2.2, hy + 0.3, hp[2] - 4.2], at: [hp[0], hy - 0.2, hp[2]], fov: 42 }; break;
    case 'street_follow': c = { eye: [hp[0] - 2.6, hy + 1.2, hp[2] + 9], at: [hp[0], hy - 0.4, hp[2] - 8], fov: 48 }; break;
    case 'frog_up': c = { eye: [hp[0] - 2, hy - 1.6, hp[2] + 6], at: [hp[0], hy + 1.3, hp[2] - 6], fov: 56 }; break;
    case 'drone_descend': c = { eye: lerp3([50, 60, hp[2] + 70], [hp[0] - 4, hy + 1.8, hp[2] - 7], e), at: lerp3([0, 0, hp[2] - 25], [hp[0], hy - 0.3, hp[2]], e), fov: 48 }; break;
    case 'drone_orbit': { const a = -0.8 + k * 1.2, r = cave ? 6 : 18; c = { eye: [hp[0] + Math.sin(a) * r, cave ? 4 : 9, hp[2] + Math.cos(a) * r], at: [hp[0], 1.2, hp[2]], fov: 48 }; break; }
    case 'flyover': c = { eye: [hp[0] - 25 + k * 50, 22, hp[2] + 20], at: [hp[0], 0, hp[2] - 25], fov: 52 }; break;
    case 'pullback_wide': c = { eye: lerp3([hp[0] - 2, hy + 0.5, hp[2] - 4.5], [hp[0] + 30, 26, hp[2] + 50], e), at: lerp3([hp[0], hy - 0.2, hp[2]], [hp[0], 0, hp[2] - 15], e), fov: 48 }; break;
    default: c = { eye: [hp[0] + 16, 9, hp[2] + 22], at: [hp[0], 1, hp[2] - 6], fov: 48 };
  }
  if (cave) { c.eye[0] = clamp(c.eye[0], -5, 5); c.eye[1] = clamp(c.eye[1], 1.2, 8.5); c.at[1] = Math.min(c.at[1], 8); }
  if (world === 'island' || world === 'beach') c.eye[1] = Math.max(c.eye[1], 0.8);
  // Kamera nie in einer Baumkrone: Richtung Held schieben, bis frei
  const cr = T_CROWNS[world]; if (cr && cr.length) for (let k = 0; k < 14; k++) { const e0 = c.eye; if (!cr.some(q => Math.hypot(e0[0] - q[0], e0[1] - q[1], e0[2] - q[2]) < q[3] + 0.7)) break; c.eye = lerp3(c.eye, c.at, 0.15); }
  return c;
}

// ---------- Anschluss an die bestehende Engine ----------
{ const _wm = worldMesh; worldMesh = function (n) { if (isTerrain(n)) { if (!worlds[n]) worlds[n] = buildTerrain(n); return worlds[n]; } return _wm(n); }; }
{ const _bd = buildDrawList; buildDrawList = function (t) { const p = sceneProgress(t); CUR_WORLD = p.s.world || 'city'; if (isTerrain(p.s.world)) { drawList = []; return drawTerrain(t, p.s, p.lt); } return _bd(t); }; }
{ const _cn = cameraNew; cameraNew = function (world, kind, t, s, lt, k, e) { if (isTerrain(world)) return cameraTerrain(world, kind, t, s, lt, k, e); return _cn(world, kind, t, s, lt, k, e); }; }
Object.assign(NEW_MOODS, {
  snow: { top: '#4f8fd6', bot: '#cfe0f0', sunCol: [0.95, 0.93, 0.9], amb: [0.5, 0.55, 0.62], fog: '#c9d9ea', fogD: 0.0018 },
  snow_storm: { top: '#7d8a98', bot: '#c9d2db', sunCol: [0.7, 0.72, 0.76], amb: [0.5, 0.53, 0.57], fog: '#bfc9d3', fogD: 0.007 },
  jungle: { top: '#6fb1d8', bot: '#cfe8c8', sunCol: [1.1, 1.02, 0.85], amb: [0.5, 0.6, 0.48], fog: '#a9cfa0', fogD: 0.006 },
  cave: { top: '#0b0907', bot: '#1f1912', sunCol: [1.0, 0.9, 0.72], amb: [0.5, 0.45, 0.4], fog: '#120e0a', fogD: 0.018 },
  beach: { top: '#3f95d9', bot: '#cfeaf7', sunCol: [1.2, 1.08, 0.9], amb: [0.6, 0.62, 0.62], fog: '#cde6f2', fogD: 0.0022 },
  river: { top: '#5a9fdc', bot: '#dbe9f3', sunCol: [1.1, 1.02, 0.9], amb: [0.58, 0.6, 0.62], fog: '#cfdde8', fogD: 0.0028 },
  medieval: { top: '#79a9d6', bot: '#efe3c6', sunCol: [1.12, 1.0, 0.85], amb: [0.58, 0.56, 0.52], fog: '#e4dcc6', fogD: 0.0028 },
  rome: { top: '#4d9ee0', bot: '#f6e7c4', sunCol: [1.22, 1.08, 0.88], amb: [0.62, 0.58, 0.52], fog: '#f0e2c2', fogD: 0.0024 },
  stoneage: { top: '#e39a5a', bot: '#f4d7a6', sunCol: [1.15, 0.92, 0.7], amb: [0.58, 0.5, 0.44], fog: '#e7c79a', fogD: 0.003 },
  terrain_night: { top: '#03060f', bot: '#14213d', sunCol: [0.32, 0.36, 0.55], amb: [0.22, 0.25, 0.36], fog: '#0e1830', fogD: 0.006 }
});
{ const _nm = newMoodOf; newMoodOf = function (s) { const w = s.world, ev = s.event || 'none'; if (!isTerrain(w)) return _nm(s);
  if (ev === 'darkness' || s.mood === 'night') return 'terrain_night';
  if (w === 'snow' || ev === 'cold') return ev === 'storm' || ev === 'avalanche' ? 'snow_storm' : 'snow';
  if (ev === 'volcano') return 'volcano'; if (ev === 'tsunami') return 'tsunami'; if (['storm', 'rain'].includes(ev)) return 'storm';
  if (w === 'island') return 'beach'; return w; }; }
