// =====================================================================
//  ZEITLEISTE: Szenen, Heldenweg, dauerhafte Ereignisse
// =====================================================================
const SC = PLAN.scenes;
let acc = 0; SC.forEach(s => { if (s.start == null) s.start = acc; acc = s.start + s.dur; });
const TOTAL = PLAN.duration || acc;
const sceneAt = t => { for (let i = SC.length - 1; i >= 0; i--) if (t >= SC[i].start) return i; return 0; };
const SPEED = { walk: 1.6, run: 4.2 };
// Heldenposition vorab integrieren (läuft nur bei walk/run weiter)
const NF = Math.ceil(TOTAL * FPS) + 3;
const PANIC_EV = ['meteors','asteroid','flood','fire','quake','tornado','lava','sun_grow','darkness'];
// Held: Position, Schrittphase und Schrittweite werden Bild fuer Bild weich integriert (keine Spruenge, kein Laufen auf der Stelle)
const heroZ = [], heroPh = [], heroAmp = [];
{ let z = 92, ph = 0, amp = 0, v = 0; for (let f = 0; f < NF; f++) { heroZ.push(z); heroPh.push(ph); heroAmp.push(amp);
    const s = SC[sceneAt(f / FPS)]; let tv = SPEED[s.hero] || 0; if (z <= -HALF + 20.5) tv = 0;
    v += (tv - v) * Math.min(1, 6 / FPS); z -= v / FPS; if (z < -HALF + 20) { z = -HALF + 20; v = 0; }
    const tAmp = v < 0.05 ? 0 : v > 3 ? 0.9 : 0.6; amp += (tAmp - amp) * Math.min(1, 8 / FPS); ph += (v / 1.6) * 9 / FPS; } }
const fIdx = t => clamp(Math.round(t * FPS), 0, NF - 1);
const heroAt = t => [HERO_X, 0, heroZ[fIdx(t)]];
// Fussgaenger- und Autophase: Tempo-Wechsel (Panik, Einfrieren) weich integriert statt ruckartig
const pedPh = [], carPh = [], pedRun = [];
{ let pp = 0, cp = 0, pf = 1, cf = 1; for (let f = 0; f < NF; f++) { pedPh.push(pp); carPh.push(cp); pedRun.push(pf);
    const t = f / FPS, s = SC[sceneAt(t)], lt = t - s.start, ev = s.event || 'none', panic = PANIC_EV.includes(ev) && lt > 1.2, frozen = ev === 'freeze';
    const tp = frozen ? 0 : panic ? 2.6 : 1, tc = frozen ? 0 : panic ? Math.max(0.15, 1 - (lt - 1.2) * 0.4) : 1;
    pf += (tp - pf) * Math.min(1, 3 / FPS); cf += (tc - cf) * Math.min(1, 3 / FPS); pp += pf / FPS; cp += cf / FPS; } }
// Keine Autos auf der Strasse des Helden und auf den Querstrassen, die er ueberquert (nichts faehrt durch ihn oder die Kamera)
{ const zs = heroZ, zmin = Math.min(...zs) - 6, zmax = Math.max(...zs) + 6;
  for (let k = cars.length - 1; k >= 0; k--) { const c = cars[k], road = c.lane - c.dir * 1.4;
    if (!c.alongX && Math.abs(road - (HERO_X - 3.4)) < 1) cars.splice(k, 1);
    else if (c.alongX && road > zmin && road < zmax) cars.splice(k, 1); } }

// Einschläge/Feuer/Flut bleiben nach ihrer Szene bestehen (Folgen sind sichtbar)
const impacts = [], fires = [], bursts = [];
SC.forEach((s, si) => {
  if (s.event === 'meteors' || s.event === 'asteroid') {
    const hz = heroAt(s.start)[2], n = s.event === 'asteroid' ? 1 : 10 + Math.round((s.intensity || 1) * 6);
    for (let k = 0; k < n; k++) {
      const big = s.event === 'asteroid';
      const tx = big ? HERO_X - 10 : HERO_X + (rnd()-.5) * 150, tz = big ? hz - 70 : hz - 40 + (rnd()-.5) * 120;
      const fall = big ? Math.min(3.5, s.dur * 0.7) : 1.5;
      impacts.push({ t0: s.start + (big ? 0.2 : 0.3 + (k / n) * Math.max(0.5, s.dur - fall - 0.4)), dur: fall, target: [tx, 0.3, tz], from: [tx + (big ? 160 : 70 + rnd()*30), big ? 320 : 170, tz - (big ? 200 : 60 + rnd()*30)], size: big ? 14 : 3 + rnd() * 3, big });
    }
  }
  if (s.event === 'fire') {
    const hz = heroAt(s.start)[2], near = BUILDINGS.filter(b => Math.hypot(b[0] - HERO_X, b[1] - hz) < 90 && Math.abs(b[0] - HERO_X) > 6);
    const want = Math.max(6, Math.min(22, 44 - fires.length));
    // Wow-Moment: Gebaeude vor dem Helden explodieren in einem Feuerball
    // Gebaeude direkt an der Strasse des Helden, vor ihm (im Bild sichtbar)
    const ahead = BUILDINGS.filter(b => b[1] < hz - 18 && b[1] > hz - 62 && Math.abs(b[0] - HERO_X) > 4 && Math.abs(b[0] - HERO_X) < 17);
    const nb = s.dur > 5 ? 2 : 1;
    for (let q = 0; q < nb && ahead.length; q++) { const b = ahead.splice(Math.floor(rnd() * ahead.length), 1)[0]; const tb = s.start + 0.5 + q * Math.min(3, s.dur * 0.45); const side = b[0] > HERO_X ? -1 : 1;
      bursts.push({ t0: tb, pos: [b[0] + side * b[2] * 0.5, Math.min(b[4] * 0.55, 9), b[1]], size: 5.5, seed: rnd() * 10 }); if (!fires.some(f => f.b === b)) fires.push({ t0: tb + 0.15, b, seed: rnd() * 10 }); }
    for (let k = 0; k < want; k++) { const b = (k < want * 0.6 && near.length) ? pick(near) : pick(BUILDINGS); if (fires.some(f => f.b === b)) continue; fires.push({ t0: s.start + 0.2 + (k / want) * s.dur * 0.7, b, seed: rnd() * 10 }); }
  }
});
function floodLevel(t) {
  let lv = 0;
  for (const s of SC) if (s.event === 'flood' && t > s.start) lv = Math.max(lv, ease((t - s.start) / s.dur) * (s.level || 2.6));
  return lv;
}
function lavaLevel(t) { let lv = 0; for (const s of SC) if (s.event === 'lava' && t > s.start) lv = Math.max(lv, ease((t - s.start) / s.dur) * 2.2); return lv; }

// =====================================================================
//  ZEICHENLISTE
// =====================================================================
let drawList = [];
const add = (m, col, emi) => drawList.push({ m, col, emi: emi || 0 });

// ---------- Strichmännchen-Stil (PLAN.style === 'stick', Kanal Stick Xplained) ----------
const STICK = PLAN.style === 'stick' || PLAN.channel === 'stick';
const INK = hex('#17171a'), HEAD_W = hex('#f6f6f3');
// base: Fußpunkt-Matrix, legA/legB: Bein-Winkel (vor/zurück), L/R: Arm [vor/zurück, seitlich], tilt: Kopfneigung
let CUR_WORLD = 'city';
function stickFigure(base, legA, legB, L, R, tilt, put, ex) {
  ex = ex || {};
  const sitK = ex.sit ? 1 : 0, th = 0.13;
  const sph = (m, col, emi) => { if (ex.alpha != null) drawList.push({ m, col, emi: emi || 0, alpha: ex.alpha, mesh: sphereMesh }); else drawList.push({ m, col, emi: emi || 0, mesh: sphereMesh }); };
  for (const [sx, a] of [[-0.13, legA], [0.13, legB]]) {
    if (sitK) { put(M.chain(base, M.T(sx, 0.95, 0), M.RX(-1.5), M.T(0, -0.55, 0), M.S(th, 0.55, th)), INK); put(M.chain(base, M.T(sx, 0.95, 0.52), M.T(0, -0.95, 0), M.S(th, 0.95, th)), INK); continue; }
    const leg = M.chain(base, M.T(sx, 1.02, 0), M.RX(a), M.RZ(sx > 0 ? 0.1 : -0.1));
    put(M.chain(leg, M.T(0, -1.02, 0), M.S(th, 1.02, th)), INK);
    put(M.chain(leg, M.T(0, -1.02, 0.08), M.S(0.2, 0.09, 0.3)), INK); // Fuß
  }
  put(M.chain(base, M.T(0, 0.98, 0), M.S(0.14, 1.02, 0.14)), INK);
  const acc = ex.accent || hex('#e74c3c');
  // Halstuch in der Heldenfarbe
  put(M.chain(base, M.T(0, 1.84, 0), M.S(0.4, 0.14, 0.3)), acc);
  put(M.chain(base, M.T(0.1, 1.62, -0.13), M.RZ(-0.3), M.S(0.12, 0.26, 0.05)), acc);
  for (const [sx, a] of [[-0.06, L], [0.06, R]]) { const arm = M.chain(base, M.T(sx, 1.86, 0), M.RX(a[0]), M.RZ(a[1] + (sx > 0 ? 0.32 : -0.32) + (ex.shiver ? Math.sin((ex.ph || 0) * 40) * 0.06 : 0)));
    put(M.chain(arm, M.T(0, -0.9, 0), M.S(0.12, 0.9, 0.12)), INK); sph(M.chain(arm, M.T(0, -0.95, 0), M.S(0.11, 0.11, 0.11)), INK); }
  const head = M.chain(base, M.T(0, 2.43, 0), M.RX(tilt || 0));
  sph(M.chain(head, M.S(0.44, 0.44, 0.44)), HEAD_W, 0.3);
  // Gesicht: große Cartoon-Augen mit Glanzpunkt, Augenbrauen, Mund je nach Gefühl
  const scared = !!ex.scared, sleep = !!ex.sleep;
  for (const e2 of [-0.14, 0.14]) {
    if (sleep) { put(M.chain(head, M.T(e2, 0.06, 0.41), M.S(0.11, 0.02, 0.03)), INK); continue; }
    const eh = scared ? 0.17 : 0.14;
    sph(M.chain(head, M.T(e2, 0.06, 0.36), M.S(0.065, eh * 0.62, 0.06)), INK);
    put(M.chain(head, M.T(e2 + 0.02, 0.11, 0.42), M.S(0.035, 0.035, 0.02)), hex('#ffffff'));
    const brow = scared ? (e2 < 0 ? -0.35 : 0.35) : (e2 < 0 ? 0.15 : -0.15);
    put(M.chain(head, M.T(e2, scared ? 0.25 : 0.22, 0.4), M.RZ(brow), M.S(0.13, 0.03, 0.03)), INK);
  }
  if (scared) sph(M.chain(head, M.T(0, -0.17, 0.39), M.S(0.07, 0.085, 0.04)), INK);
  else { put(M.chain(head, M.T(0, -0.19, 0.41), M.S(0.12, 0.03, 0.03)), INK); for (const sx of [-1, 1]) put(M.chain(head, M.T(sx * 0.075, -0.165, 0.405), M.RZ(sx * 0.6), M.S(0.06, 0.03, 0.03)), INK); }
  // Kopfbedeckung je nach Welt
  const w = CUR_WORLD;
  if (w === 'rome') { sph(M.chain(head, M.T(0, 0.12, -0.02), M.S(0.47, 0.36, 0.47)), hex('#a9b1ba'), 0.15); put(M.chain(head, M.T(0, 0.4, -0.05), M.S(0.08, 0.26, 0.66)), hex('#d0312d')); }
  else if (w === 'medieval') { put(M.chain(head, M.T(0, 0.33, 0), M.S(0.62, 0.07, 0.62)), hex('#3e6b34')); put(M.chain(head, M.T(0, 0.36, -0.03), M.RX(-0.25), M.S(0.42, 0.24, 0.42)), hex('#3e6b34')); put(M.chain(head, M.T(0.18, 0.5, -0.08), M.RZ(-0.7), M.S(0.04, 0.36, 0.04)), hex('#c0392b')); }
  else if (w === 'stoneage') { for (let i = 0; i < 5; i++) put(M.chain(head, M.T((i - 2) * 0.12, 0.36, -0.05), M.RZ((i - 2) * 0.35), M.S(0.07, 0.24, 0.07)), hex('#3b2a1a')); }
  else if (w === 'snow' || w === 'ice' || w === 'mars') { sph(M.chain(head, M.T(0, 0.18, -0.02), M.S(0.46, 0.32, 0.46)), acc); put(M.chain(head, M.T(0, 0.18, 0), M.S(0.9, 0.1, 0.9)), hex('#f4f4f4')); sph(M.chain(head, M.T(0, 0.52, 0), M.S(0.11, 0.11, 0.11)), hex('#f4f4f4')); }
  else if (w !== 'body' && w !== 'space') { sph(M.chain(head, M.T(0, 0.2, -0.02), M.S(0.45, 0.28, 0.45)), acc); put(M.chain(head, M.T(0, 0.22, 0.42), M.S(0.5, 0.04, 0.34)), acc); }
}
function person(x, y, z, rotY, t, p, scale, ex) {
  ex = ex || {}; scale = scale || 1;
  const sw = ex.still ? 0 : Math.sin(t * (ex.freq || (ex.run ? 14 : 9)) + (p.phase || 0)) * (ex.amp != null ? ex.amp : (ex.run ? 0.9 : 0.6));
  const base = M.chain(M.T(x, 0.22 + y, z), M.RY(rotY), ex.tumble ? M.RX(ex.tumble) : M.ident(), M.S(scale, scale, scale));
  if (STICK) { const au = ex.armUp ? -2.6 : ex.armsOut ? -1.4 : 0; stickFigure(base, sw, -sw, [-sw * 0.8 + au, 0], [sw * 0.8 + (ex.armsOut ? -1.4 : 0), 0], ex.lookUp ? -0.55 : 0, add, { shiver: ex.shiver, ph: t, accent: p.shirt }); return; }
  add(M.chain(base, M.T(-0.22,1.0,0), M.RX(sw), M.T(0,-1.0,0), M.S(0.36,1.0,0.4)), p.pants);
  add(M.chain(base, M.T(0.22,1.0,0), M.RX(-sw), M.T(0,-1.0,0), M.S(0.36,1.0,0.4)), p.pants);
  add(M.chain(base, M.T(0,1.0,0), M.S(0.9,1.05,0.5)), p.shirt);
  const armUp = ex.armUp ? -2.6 : ex.armsOut ? -1.4 : 0;
  add(M.chain(base, M.T(-0.6,1.95,0), M.RX(-sw*0.8 + armUp), ex.shiver ? M.RZ(Math.sin(t*40)*0.08) : M.ident(), M.T(0,-0.95,0), M.S(0.3,0.95,0.34)), p.shirt);
  add(M.chain(base, M.T(0.6,1.95,0), M.RX(sw*0.8 + (ex.armsOut ? -1.4 : 0)), M.T(0,-0.95,0), M.S(0.3,0.95,0.34)), p.shirt);
  const tilt = ex.lookUp ? -0.55 : 0;
  add(M.chain(base, M.T(ex.shiver ? Math.sin(t*45)*0.03 : 0,2.05,0), M.RX(tilt), M.S(0.62,0.62,0.62)), p.skin);
  if (p.hair) add(M.chain(base, M.T(0,2.05,0), M.RX(tilt), M.T(0,0.5,-0.04), M.S(0.66,0.2,0.7)), p.hair);
  const face = M.chain(base, M.T(0,2.05,0), M.RX(tilt));
  for (const ex2 of [-0.14, 0.14]) add(M.chain(face, M.T(ex2,0.36,0.31), M.S(0.09,0.11,0.02)), hex('#1d1d1f'));
  add(M.chain(face, M.T(0,0.17,0.31), M.S(0.18,0.035,0.02)), hex('#7a3b2e'));
}
function car(x, y, z, rotY, c, tumble) {
  const b = M.chain(M.T(x, 0.25 + y, z), M.RY(rotY), tumble ? M.RX(tumble) : M.ident());
  add(M.chain(b, M.T(0,0.35,0), M.S(1.9,0.75,3.8)), c.col);
  add(M.chain(b, M.T(0,1.1,-0.2), M.S(1.7,0.65,2.0)), hex('#9fb7c9'));
  for (const [wx, wz] of [[-0.95,1.2],[0.95,1.2],[-0.95,-1.2],[0.95,-1.2]]) add(M.chain(b, M.T(wx,0,wz), M.S(0.3,0.7,0.7)), hex('#222222'));
}
function pedPos(p, PP) {
  const u = (p.off + p.speed * PP) % 1, half = BLOCK / 2 - 0.55, seg = Math.floor(u * 4), f = u * 4 - seg;
  let x, z, r;
  if (seg === 0) { x = p.cx - half + f * 2 * half; z = p.cz - half; r = Math.PI/2; }
  else if (seg === 1) { x = p.cx + half; z = p.cz - half + f * 2 * half; r = 0; }
  else if (seg === 2) { x = p.cx + half - f * 2 * half; z = p.cz + half; r = -Math.PI/2; }
  else { x = p.cx - half; z = p.cz + half - f * 2 * half; r = Math.PI; }
  if (f < 0.05) r += Math.PI / 4 * (1 - f / 0.05); else if (f > 0.95) r -= Math.PI / 4 * ((f - 0.95) / 0.05);
  return [x, z, r];
}
function sceneProgress(t) { const i = sceneAt(t), s = SC[i]; return { i, s, lt: t - s.start, k: clamp((t - s.start) / s.dur, 0, 1) }; }
const isCityWorld = w => w === 'city' || w === 'ice' || w === 'desert';

function buildDrawList(t) {
  drawList = [];
  const { s, lt, k } = sceneProgress(t);
  const world = s.world || 'city';
  if (world === 'home') return drawHome(t, s, lt);
  if (world === 'body') return drawBody(t, s, lt);
  if (world === 'sea') return drawSea(t, s, lt);
  if (world === 'core') return drawCore(t, s, lt);
  if (world === 'dunes') return drawDunes(t, s, lt, false);
  if (world === 'mars') return drawDunes(t, s, lt, true);
  const ev = s.event || 'none';
  const panic = ['meteors','asteroid','flood','fire','quake','tornado','lava','sun_grow','darkness'].includes(ev) && lt > 1.2;
  const grav = ev === 'gravity_off' ? ease((lt - 0.4) / 2.5) : 0;
  const flood = floodLevel(t), lava = lavaLevel(t);
  const frozen = ev === 'freeze';
  if (isCityWorld(world)) {
    for (const c of cars) {
      const sp = ((c.off + c.dir * c.speed * carPh[fIdx(t)]) % (2*HALF) + 2*HALF) % (2*HALF) - HALF;
      const lift = grav * (6 + c.ph * 5) + (flood > 1.2 ? flood - 1 : 0);
      const tum = grav ? grav * (c.ph + lt) * 0.7 : 0;
      if (c.alongX) car(sp, lift, c.lane, c.dir > 0 ? Math.PI/2 : -Math.PI/2, c, tum); else car(c.lane, lift, sp, c.dir > 0 ? 0 : Math.PI, c, tum);
    }
    const PP = pedPh[fIdx(t)], PR = pedRun[fIdx(t)];
    for (const p of people) {
      const [x, z, r] = pedPos(p, PP);
      const lift = grav * (3 + p.fl * 10);
      person(x, lift + Math.max(0, flood - 1.6), z, r, PP * 9, p, 0.95, { freq: 1, amp: PR < 0.05 ? 0 : 0.6 + 0.3 * clamp((PR - 1) / 1.6, 0, 1), still: frozen && PR < 0.05, shiver: ev === 'freeze' || ev === 'cold', tumble: grav ? grav * (p.fl + lt) * 0.8 : 0, armsOut: grav > 0.2 });
    }
  }
  // Held
  const hp = heroAt(t), act = s.hero || 'walk';
  if (world !== 'space') {
    const hy = (grav ? grav * 4 : 0) + (world === 'ocean' ? 1.2 : 0) + (isCityWorld(world) ? Math.max(0, flood - 1.4) : 0) - heroSink(t, s);
    const hx = world === 'ocean' ? 2 : hp[0], hz = world === 'ocean' ? 4 : hp[2];
    person(hx, hy, hz, Math.PI, heroPh[fIdx(t)], HERO, 1.05, { freq: 1, amp: heroAmp[fIdx(t)], lookUp: ['look_up','point'].includes(act), armUp: act === 'point', shiver: act === 'shiver', armsOut: act === 'float' || grav > 0.2, tumble: grav ? Math.sin(lt) * 0.3 : 0 });
  }
  // ---------- Ereignisse ----------
  const cityW = isCityWorld(world);
  for (const m of (cityW ? impacts : [])) {
    const kk = (t - m.t0) / m.dur;
    if (kk < 0) continue;
    if (kk < 1) {
      const p = lerp3(m.from, m.target, kk * kk);
      add(M.chain(M.T(p[0], p[1], p[2]), M.RY(t*3), M.RX(t*2), M.S(m.size, m.size, m.size)), hex('#ffcf6b'), 1);
      for (let j = 1; j <= 7; j++) { const q = lerp3(m.from, m.target, Math.max(0, kk - j * 0.035) ** 2), sz = m.size * (1 - j * 0.11); add(M.chain(M.T(q[0], q[1], q[2]), M.RY(j), M.S(sz, sz, sz)), j < 3 ? hex('#ff9a3c') : hex('#e2552b'), 1); }
    } else {
      const age = t - (m.t0 + m.dur), ms = Math.min(m.size, m.big ? 9 : 4.5);
      if (age < 2.2) for (let j = 0; j < 14; j++) {
        const a = j * 2.4, sp = 6 + (j % 5) * 3, r = sp * Math.min(age, 0.8) * (ms / 3.5);
        const y = Math.max(0.3, (8 + j % 4 * 3) * Math.min(age, 0.8) - 2.9 * age * age), sz = ms * 0.75 * Math.max(0, 1 - age / 2.0);
        if (sz > 0.05) add(M.chain(M.T(m.target[0] + Math.cos(a) * r, y, m.target[2] + Math.sin(a) * r), M.RY(a), M.S(sz, sz, sz)), j % 3 ? hex('#ff8a2a') : hex('#ffd36b'), 1);
      }
      for (let j = 0; j < 9; j++) { const sz = (1.4 + j * 0.45) * (ms / 3.5) * Math.min(1, age * 1.2); add(M.chain(M.T(m.target[0] + Math.sin(j * 1.7 + age) * 1.5, 1 + j * 2.6 * (ms / 4) + Math.min(age, 6) * 3, m.target[2] + Math.cos(j * 2.3) * 1.5), M.RY(j + age * .5), M.S(sz, sz, sz)), j < 2 ? hex('#5a3a2a') : hex('#3e3c3c')); }
      add(M.chain(M.T(m.target[0], 0.25, m.target[2]), M.S(ms*2.6, 0.08, ms*2.6)), hex('#2b2522'));
      const g = Math.max(0.15, 1 - age / 4); add(M.chain(M.T(m.target[0], 0.3, m.target[2]), M.RY(0.6), M.S(ms*1.3*g, 0.12, ms*1.3*g)), hex('#ff6a1f'), 1);
    }
  }
  for (const f of (cityW ? fires : [])) {
    if (t < f.t0) continue;
    const [bx, bz, bw, bd, bh] = f.b, age = t - f.t0, g = Math.min(1, age / 1.2) * (1 + Math.min(age, 8) * 0.06);
    const far = Math.hypot(bx - camState.eye[0], bz - camState.eye[2]) > 170, sd = f.seed || 0;
    // Glutschein am Boden
    add(M.chain(M.T(bx, 0.3, bz), M.S(bw + 2.5 * g, 0.06, bd + 2.5 * g)), hex('#ff4a12'), 1);
    // Flammen: gross, flackernd, wachsen mit der Zeit
    const nf = far ? 5 : 14;
    for (let j = 0; j < nf; j++) { const fl = 0.65 + 0.35 * Math.sin(t * 12 + j * 1.3 + sd), sz = (1.3 + (j % 3) * 0.8) * fl * g; add(M.chain(M.T(bx + Math.sin(j*2.1+sd) * bw * 0.32, bh + 0.3 + j * 0.5 * fl * g, bz + Math.cos(j*1.7+sd) * bd * 0.35), M.RY(j + t * 1.5), M.S(sz, sz * 1.5, sz)), j % 3 === 0 ? hex('#ff3d0a') : j % 3 === 1 ? hex('#ff8a1a') : hex('#ffd04a'), 1); }
    // dicke schwarze Rauchsaeule
    const ns = far ? 3 : 7;
    for (let j = 0; j < ns; j++) { const rise = ((age * 2.0 + j * 3.1) % 22), sz = (1.1 + rise * 0.17) * Math.min(1, age / 1.5); add(M.chain(M.T(bx + Math.sin(j + t * .35 + sd) * 1.6 + rise * 0.35, bh + 3 + rise, bz + Math.cos(j * 1.3) * 1.2), M.RY(j + t * 0.2), M.S(sz, sz * 0.85, sz)), j % 2 ? hex('#3a3434') : hex('#4c4545')); }
    // Flammen schlagen aus den Fenstern hoher Gebaeude
    if (!far && bh > 8) for (let j = 0; j < 6; j++) { const fy = bh * (0.25 + 0.11 * j), side = j % 2 ? 1 : -1, on = Math.min(1, (age - j * 0.35) / 0.6); if (on <= 0) continue; const fl = 0.7 + 0.3 * Math.sin(t * 14 + j * 2.1 + sd), sz = 1.0 * fl * on; add(M.chain(M.T(bx + side * (bw / 2 + 0.35 * sz), fy, bz + Math.sin(j * 1.9 + sd) * bd * 0.3), M.RY(t + j), M.S(sz * 0.9, sz * 1.6, sz)), j % 3 ? hex('#ff6a14') : hex('#ffc23a'), 1); }
    // Funkenflug
    if (!far) for (let j = 0; j < 7; j++) { const ph = (age * 0.9 + j * 0.37 + sd) % 1.6; add(M.chain(M.T(bx + Math.sin(j * 3.7 + sd) * (1 + ph * 3), bh + 1 + ph * 9, bz + Math.cos(j * 2.9) * (1 + ph * 3)), M.S(0.28, 0.28, 0.28)), hex('#ffdf6b'), 1); }
  }
  for (const bu of (cityW ? bursts : [])) {
    const a = t - bu.t0; if (a < 0 || a > 4.5) continue;
    const [px, py, pz] = bu.pos, S = bu.size;
    if (a < 1.7) { const r = S * ease(Math.min(1, a / 0.45)) * (1 + a * 0.25), pal = ['#fff4c2','#ffd04a','#ffa02a','#ff6a14','#d9420f','#8a2a12'], sh = Math.min(3, Math.floor(a / 0.4));
      // Feuerball als Wolke aus mehreren Kugeln (Low-Poly-Explosion)
      for (let j = 0; j < 9; j++) { const an = j * 2.39996 + bu.seed, el = (j % 3 - 1) * 0.6, d = j === 0 ? 0 : r * 0.55, rr = r * (j === 0 ? 0.8 : 0.42 + (j % 4) * 0.08) * (1 - Math.max(0, a - 1.1) * 0.6);
        const ci = Math.min(pal.length - 1, (j === 0 ? 0 : 1 + (j % 3)) + sh);
        add(M.chain(M.T(px + Math.cos(an) * Math.cos(el) * d, py + a * 2.5 + Math.sin(el) * d + (j ? r * 0.15 : 0), pz + Math.sin(an) * Math.cos(el) * d), M.S(rr, rr, rr)), hex(pal[ci]), ci < 5 ? 1 : 0); drawList[drawList.length - 1].mesh = sphereMesh; } }
    if (a > 0.6) { const k2 = (a - 0.6) / 3.9, r = S * (0.9 + k2 * 1.4); add(M.chain(M.T(px, py + 4 + k2 * 22, pz), M.S(r, r * 0.8, r)), hex('#2f2a2a')); drawList[drawList.length - 1].mesh = sphereMesh; }
    if (a < 2.4) for (let j = 0; j < 18; j++) { const an = j * 2.39996 + bu.seed, el = 0.4 + (j % 5) * 0.22, sp = 9 + (j % 4) * 4; const dx = Math.cos(an) * Math.cos(el) * sp * a, dz = Math.sin(an) * Math.cos(el) * sp * a, dy = Math.sin(el) * sp * a - 6 * a * a; if (py + dy < 0.2) continue; const sz = 0.5 + (j % 3) * 0.3; add(M.chain(M.T(px + dx, py + dy, pz + dz), M.RX(a * 6 + j), M.RY(a * 4), M.S(sz, sz, sz)), j % 3 === 0 ? hex('#ffd04a') : hex('#3a302c'), j % 3 === 0 ? 1 : 0); }
  }
  if (cityW && flood > 0.05) add(M.chain(M.T(0, flood - 0.5 + Math.sin(t * 1.3) * 0.08, 0), M.S(600, 0.5, 600)), hex('#3d7fb3'));
  if (cityW && lava > 0.05) { add(M.chain(M.T(0, lava - 0.5, 0), M.S(600, 0.5, 600)), hex('#ff5a1a'), 0.85); for (let j = 0; j < 30; j++) { const a = j * 2.39996, r = 8 + (j * 7.3) % 90; add(M.chain(M.T(hp[0] + Math.cos(a) * r, lava + ((t * 2 + j) % 3) * 0.6, hp[2] - 30 + Math.sin(a) * r), M.S(0.6, 0.6, 0.6)), hex('#ffd24a'), 1); } }
  if (ev === 'snow' || ev === 'freeze' || ev === 'cold' || world === 'ice') {
    const cam = camState; for (let j = 0; j < 260; j++) { const a = (j * 12.9898) % 1, b = (j * 78.233) % 1; const x = cam.at[0] + (((j * 37.1) % 80) - 40), z = cam.at[2] + (((j * 53.7) % 80) - 40), y = ((60 - ((t * (2 + (j % 5) * 0.4) + j * 3.3) % 60)) + 0); add(M.chain(M.T(x + Math.sin(t + j) * 0.8, y, z), M.S(0.18, 0.18, 0.18)), hex('#ffffff'), 0.9); }
  }
  if (ev === 'tornado') {
    const cx = hp[0] - 20 + lt * 3, cz = hp[2] - 55;
    for (let j = 0; j < 70; j++) { const y = j * 0.9, r = 1.5 + y * 0.28, a = t * 5 + j * 0.7; add(M.chain(M.T(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r), M.RY(a), M.S(1.3 + y * 0.05, 1.3, 1.3)), j % 3 ? hex('#7d7f86') : hex('#5d5f66')); }
    for (let j = 0; j < 14; j++) { const a = t * 4 + j, r = 6 + (j % 4) * 3; add(M.chain(M.T(cx + Math.cos(a) * r, 4 + (j * 2.1 + t * 6) % 40, cz + Math.sin(a) * r), M.RY(a), M.RX(a), M.S(0.9, 0.9, 0.9)), pick(PAL.roofs)); }
  }
  if (ev === 'quake' && lt > 0.3) for (let j = 0; j < 20; j++) { const b = BUILDINGS[(j * 7) % BUILDINGS.length], fall = ((lt * 1.3 + j * 0.37) % 2); add(M.chain(M.T(b[0] + Math.sin(j) * b[2] * 0.4, Math.max(0.4, b[4] - fall * fall * 6), b[1] + Math.cos(j) * b[3] * 0.4), M.RY(j + lt), M.RX(lt * 3 + j), M.S(0.9, 0.9, 0.9)), hex('#8a8279')); }
  if (ev === 'sun_grow' || s.sky === 'big_sun') { const r = lerp(18, 90, ease(lt / s.dur)); add(M.chain(M.T(hp[0] + 140, 120, hp[2] - 360), M.S(r, r, r)), hex('#ffd36b'), 1, 'sphere'); drawList[drawList.length - 1].mesh = sphereMesh; }
  if (isCityWorld(world)) cityExtras(t, s, lt, hp, world);
  if (world === 'space') {
    for (let j = 0; j < 220; j++) { const a = j * 2.39996, e = ((j * 0.618) % 1) * 2 - 1, r = 400; add(M.chain(M.T(Math.cos(a) * Math.sqrt(1 - e*e) * r, e * r, Math.sin(a) * Math.sqrt(1 - e*e) * r), M.S(1.6, 1.6, 1.6)), hex('#ffffff'), 1); }
    if (ev === 'black_hole') { const r = lerp(4, 22, ease(lt / s.dur)); add(M.chain(M.T(70, 10, -60), M.S(r, r, r)), hex('#050505'), 1); drawList[drawList.length - 1].mesh = sphereMesh; for (let j = 0; j < 60; j++) { const a = j / 60 * Math.PI * 2 + t * 1.5, rr = r * 1.9; add(M.chain(M.T(70 + Math.cos(a) * rr, 10 + Math.sin(a) * rr * 0.18, -60 + Math.sin(a) * rr), M.RY(-a), M.S(r * 0.22, r * 0.06, r * 0.12)), j % 2 ? hex('#ff9a3c') : hex('#ffd36b'), 1); } }
    if (ev === 'sun_grow' || ev === 'none' || ev === 'sun_gone') { if (ev !== 'sun_gone') { add(M.chain(M.T(-160, 40, -260), M.S(30, 30, 30)), hex('#ffd36b'), 1); drawList[drawList.length - 1].mesh = sphereMesh; } }
    add(M.chain(M.T(-70, 30, -90), M.S(7, 7, 7)), hex('#bdbdbd')); drawList[drawList.length - 1].mesh = sphereMesh; // Mond
  }
}

