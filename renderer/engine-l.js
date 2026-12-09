// =====================================================================
//  STADT-UPGRADE (engine-l)
//  - Hochhäuser mit Fensterrastern (nachts leuchten viele Fenster warm)
//  - Läden mit gestreiften Markisen und Blumenkästen an der Straße des Helden
//  - Straßenlaternen (nachts mit Lichtschein), Zebrastreifen, Ampeln
//  - mehr Leben: Passanten mit Handys, Leute am Café-Tisch
// =====================================================================
const L_ROAD = HERO_X - 3.4;
function lBuildDetail() {
  const unlit = [], lit = [], st = [], keep = seed; seed = 321;
  const glass = C('#a9cbe0'), frame = C('#55626e');
  for (const [x, z, w, d, h] of BUILDINGS) {
    if (h < 9) continue; // nur Hochhäuser bekommen Fensterraster
    for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const span = nx ? d : w, cols = Math.max(2, Math.floor(span / 1.7)), off = (nx ? w : d) / 2 + 0.09;
      for (let y = 1.6; y < h - 1.2; y += 2.25) for (let c = 0; c < cols; c++) {
        const u = -span / 2 + (c + 0.5) * span / cols, px = x + (nx ? nx * off : u), pz = z + (nz ? nz * off : u);
        const m = M.chain(M.T(px, y + 0.2, pz), M.S(nx ? 0.06 : span / cols * 0.62, 1.15, nz ? 0.06 : span / cols * 0.62));
        pushBox(rnd() < 0.42 ? lit : unlit, m, glass);
      }
    }
  }
  // Markisen + Blumenkästen an Häusern entlang der Heldenstraße
  const aw = [C('#d64541'), C('#2e86de'), C('#27ae60'), C('#f39c12')];
  for (const [x, z, w, d, h] of BUILDINGS) {
    if (Math.abs(x - HERO_X) > 9 || x < HERO_X) continue;
    const fx = x - w / 2 - 0.05, col = aw[Math.floor(rnd() * aw.length)];
    for (let k = 0; k < 5; k++) pushBox(st, M.chain(M.T(fx - 0.62, 3.25, z - d / 2 + (k + 0.5) * d / 5), M.RZ(-0.32), M.S(1.3, 0.14, d / 5)), k % 2 ? C('#f4f1ea') : col);
    pushBox(st, M.chain(M.T(fx - 0.2, 0.9, z), M.S(0.35, 0.3, d * 0.6)), C('#7a4b2a'));
    for (let k = 0; k < 6; k++) pushSphere(st, M.chain(M.T(fx - 0.22, 1.25, z - d * 0.27 + k * d * 0.11), M.S(0.16, 0.14, 0.16)), () => C(['#e74c3c', '#f1c40f', '#ffffff', '#e84393'][k % 4]));
  }
  // Zebrastreifen an Kreuzungen + Laternenmasten entlang der Heldenstraße
  for (const rz of roadsX) for (let k = 0; k < 6; k++) pushBox(st, M.chain(M.T(L_ROAD - 2.4 + k * 0.95, 0.04, rz + 3.6), M.S(0.55, 0.012, 1.6)), C('#f3f1ea'));
  for (let z = -HALF; z < HALF; z += 14) { pushBox(st, M.chain(M.T(HERO_X - 5.5, 0, z), M.S(0.14, 4.2, 0.14)), C('#3b4248')); pushBox(st, M.chain(M.T(HERO_X - 5.0, 4.1, z), M.S(1.1, 0.12, 0.14)), C('#3b4248')); }
  for (const rz of roadsX) { pushBox(st, M.chain(M.T(HERO_X - 5.5, 0, rz + 3.3), M.S(0.12, 3.2, 0.12)), C('#2d3236')); pushBox(st, M.chain(M.T(HERO_X - 5.5, 3.2, rz + 3.3), M.S(0.34, 0.9, 0.3)), C('#1f2326')); }
  seed = keep;
  return { lit: vao(lit), unlit: vao(unlit), st: vao(st) };
}
let L_DET = null;
const lNight = s => ['darkness', 'sun_gone'].includes(s.event) || s.mood === 'night' || s.mood === 'dusk';
// kleine Leute-Gruppen: Passanten mit Handy auf dem Gegen-Gehweg, Café-Tisch
function lLife(t, s, hz) {
  const X2 = HERO_X - 7.0, ev = s.event || 'none', panic = ['fire', 'quake', 'flood', 'meteors', 'asteroid', 'tornado', 'lava'].includes(ev);
  const shirts = [C('#e07a5f'), C('#3d405b'), C('#81b29a'), C('#f2cc8f'), C('#6d597a'), C('#2a9d8f')], skins = [C('#f1c27d'), C('#e0ac69'), C('#c68642'), C('#8d5524')];
  for (let j = 0; j < 7; j++) { const dir = j % 2 ? 1 : -1, sp = panic ? 4.2 : 1.2, z = hz - 30 + (((j * 9.7 + t * sp * dir) % 60) + 60) % 60, x = X2 + (j % 3 - 1) * 0.7;
    const p = { shirt: shirts[j % 6], pants: C('#2f3b45'), skin: skins[j % 4], hair: C('#2b2018'), phase: j };
    person(x, 0, z, dir > 0 ? 0 : Math.PI, t * (panic ? 14 : 7) + j, p, 0.95, { amp: panic ? 0.9 : 0.5, freq: 1, run: panic, armsOut: panic && j % 3 === 0 });
    if (!panic && j % 3 === 1) { const b = M.chain(M.T(x, 0.22, z), M.RY(dir > 0 ? 0 : Math.PI), M.S(0.95, 0.95, 0.95)); add(M.chain(b, M.T(0.32, 1.45, 0.42), M.RX(-0.6), M.S(0.16, 0.28, 0.03)), C('#1c1c1e')); add(M.chain(b, M.T(0.32, 1.47, 0.44), M.RX(-0.6), M.S(0.13, 0.24, 0.01)), C('#9fd3ff'), 1); } }
  // Café-Tisch mit zwei Gästen vor einem Laden (nur ohne Katastrophe)
  const cz0 = Math.round(hz / 28) * 28 - 10, cx0 = HERO_X + 2.3; if (!panic && gFree(cx0, cz0, 1.0)) { const cz = cz0, cx = cx0;
    add(M.chain(M.T(cx, 0.22, cz), M.S(0.08, 0.75, 0.08)), C('#2b2b2b')); add(M.chain(M.T(cx, 0.97, cz), M.S(0.8, 0.05, 0.8)), C('#f4f1ea'));
    add(M.chain(M.T(cx, 1.02, cz), M.S(0.1, 0.12, 0.1)), C('#8b5a2b'));
    for (const dz of [-0.75, 0.75]) person(cx, -0.45, cz + dz, dz > 0 ? Math.PI : 0, t * 2 + dz, { shirt: dz > 0 ? C('#e9c46a') : C('#264653'), pants: C('#3d405b'), skin: C('#f1c27d'), hair: C('#4a2f27'), phase: 3 }, 0.95, { still: true }); }
}
{ const _bdL = buildDrawList; buildDrawList = function (t) {
  _bdL(t); const s = SC[sceneAt(t)], w = s.world || 'city'; if (!isCityWorld(w) || STICK) return;
  if (!L_DET) L_DET = lBuildDetail(); const night = lNight(s), I = M.ident();
  drawList.push({ m: I, col: [1, 1, 1], emi: 0, mesh: L_DET.st }, { m: I, col: [1, 1, 1], emi: 0, mesh: L_DET.unlit });
  drawList.push(night ? { m: I, col: C('#ffd27a'), emi: 1, mesh: L_DET.lit } : { m: I, col: [1, 1, 1], emi: 0, mesh: L_DET.lit });
  const hz = heroAt(t)[2];
  // Laternen: Lampenkopf (nachts leuchtend mit Lichtkegel)
  for (let zz = -HALF; zz < HALF; zz += 14) { if (zz < hz - 60 || zz > hz + 30) continue; add(M.chain(M.T(HERO_X - 4.6, 3.95, zz), M.S(0.42, 0.16, 0.3)), night ? C('#fff1c4') : C('#d8d8d0'), night ? 1 : 0.2);
    if (night) addA(M.chain(M.T(HERO_X - 4.6, 0.02, zz), M.S(3.2, 3.9, 3.2)), C('#ffe9b0'), 0.07, 1); }
  // Ampel: wechselt rot/grün
  const green = Math.sin(t * 0.5) > 0; for (const rz of roadsX) if (Math.abs(rz - hz) < 60) { add(M.chain(M.T(HERO_X - 5.5, 3.55, rz + 3.48), M.S(0.16, 0.16, 0.02)), green ? C('#333') : C('#ff3b30'), green ? 0 : 1); add(M.chain(M.T(HERO_X - 5.5, 3.3, rz + 3.48), M.S(0.16, 0.16, 0.02)), green ? C('#2ecc71') : C('#333'), green ? 1 : 0); }
  lLife(t, s, hz);
}; }
