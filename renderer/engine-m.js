// =====================================================================
//  NEUE ORTE (engine-m): Krankenhaus, Stadion, Gewitter im Gelände
//  + Zeitleiste oben (1 SEC • 1 MIN • 1 DAY ...), nur aus echten Zeitangaben
// =====================================================================
NEW_WORLDS.push('hospital', 'stadium');
const M_MED = /\b(heart attack|stroke|hospital|coma|surgery|cancer|virus|flu|pandemic|disease|infection|ambulance|icu|sepsis|bleed\w*|blood loss|poison\w*|overdose|cardiac|ataque card\w*|hospital\w*)\b/i.test(String(PLAN.title || ''));

// ---------- Krankenhaus ----------
function buildHospital() {
  const st = [], floor = C('#cfd8d4'), wall = C('#e8efec'), wall2 = C('#dde6e2');
  pushBox(st, M.chain(M.T(0, -0.6, 0), M.S(60, 0.4, 60)), C('#2c303a'));
  pushBox(st, M.chain(M.T(0, -0.2, -0.5), M.S(14, 0.2, 11)), floor);
  for (let i = -6.5; i <= 6.5; i += 1) pushBox(st, M.chain(M.T(i, 0.001, -0.5), M.S(0.03, 0.005, 11)), C('#b9c4bf'));
  pushBox(st, M.chain(M.T(0, -0.2, -5.15), M.S(14.4, 6.2, 0.3)), wall);
  pushBox(st, M.chain(M.T(-7.15, -0.2, -0.5), M.S(0.3, 6.2, 11.2)), wall2);
  pushBox(st, M.chain(M.T(0, 1.2, -4.98), M.S(14, 0.08, 0.06)), C('#9fb7ad'));           // Wandleiste
  pushBox(st, M.chain(M.T(-3.6, 1.7, -4.97), M.S(3.2, 2.4, 0.06)), C('#f6f6f2'));         // Fensterrahmen
  pushBox(st, M.chain(M.T(-3.6, 1.8, -4.95), M.S(2.9, 2.2, 0.03)), C('#bfe2f2'));
  for (let y = 1.9; y < 4.0; y += 0.22) pushBox(st, M.chain(M.T(-3.6, y, -4.92), M.S(2.9, 0.05, 0.02)), C('#f2f2ee')); // Jalousie
  // Bett
  pushBox(st, M.chain(M.T(0, 0, -2.45), M.S(1.7, 0.45, 3.9)), C('#8e9aa3'));
  pushBox(st, M.chain(M.T(0, 0.45, -2.45), M.S(1.6, 0.3, 3.8)), C('#f4f6f7'));
  pushBox(st, M.chain(M.T(0, 0.45, -4.4), M.S(1.8, 1.2, 0.1)), C('#6f7d87'));
  for (const sx of [-0.85, 0.85]) pushBox(st, M.chain(M.T(sx, 0.75, -2.4), M.S(0.06, 0.3, 2.2)), C('#9aa6ae'));
  pushBox(st, M.chain(M.T(0, 0.75, -3.85), M.S(1.0, 0.2, 0.55)), C('#ffffff'));           // Kissen
  // Infusionsständer
  pushBox(st, M.chain(M.T(-1.35, 0, -3.3), M.S(0.06, 2.4, 0.06)), C('#b8c0c6')); pushBox(st, M.chain(M.T(-1.35, 2.3, -3.3), M.S(0.5, 0.05, 0.05)), C('#b8c0c6'));
  pushBox(st, M.chain(M.T(-1.5, 1.85, -3.3), M.S(0.22, 0.38, 0.1)), C('#d8f0ff'));
  // Monitor auf Ständer
  pushBox(st, M.chain(M.T(1.55, 0, -3.6), M.S(0.08, 1.75, 0.08)), C('#7c868d'));
  pushBox(st, M.chain(M.T(1.55, 1.7, -3.6), M.RY(-0.55), M.S(1.05, 0.72, 0.14)), C('#d9dee1'));
  // Schrank + Stuhl
  pushBox(st, M.chain(M.T(-6.2, 0, -3.6), M.S(1.4, 2.2, 2.0)), C('#cbd3cf')); pushBox(st, M.chain(M.T(3.4, 0, -1.2), M.S(0.7, 0.5, 0.7)), C('#6a7f8e'));
  return vao(st);
}
function mMonitor(t, crit) {
  const b = M.chain(M.T(1.55, 1.7, -3.6), M.RY(-0.55));
  add(M.chain(b, M.T(0, 0.06, 0.075), M.S(0.92, 0.6, 0.01)), C('#0b0f12'), 0.4);
  const bpm = crit ? 140 : 88, ph = t * bpm / 60;
  for (let i = 0; i < 46; i++) { const q = ((ph - i / 46 * 2.2) % 1 + 1) % 1; let y = 0; if (q > 0.43 && q < 0.47) y = 0.17; else if (q >= 0.47 && q < 0.5) y = -0.07; else if (q > 0.62 && q < 0.72) y = 0.04;
    add(M.chain(b, M.T(0.4 - i * 0.018, 0.32 + y, 0.082), M.S(0.016, 0.022, 0.005)), C('#4dff8a'), 1); }
  add(M.chain(b, M.T(-0.25, 0.12, 0.082), M.S(0.24, 0.07, 0.005)), C(crit ? '#ff5a4f' : '#ffd166'), 1);
}
function drawHospital(t, s, lt) {
  const ev = s.event || 'none', crit = ['pulse', 'darkness', 'fire', 'cold'].includes(ev) || s.hero === 'shiver';
  figure(0, 0.78, -1.15, 0, t * 2, HERO, 1.0, { lie: true, lieArms: true, sleep: s.hero === 'sleep' });
  add(M.chain(M.T(0, 0.8, -1.95), M.S(1.58, 0.5, 2.5)), C('#a9cfe6')); add(M.chain(M.T(0, 1.3, -3.15), M.S(1.6, 0.02, 0.12)), C('#ffffff')); add(M.chain(M.T(0, 0.8, -1.05), M.S(1.56, 0.78, 0.9)), C('#a9cfe6'));                   // Decke
  mMonitor(t, crit);
  const doc = { shirt: C('#f4f6f7'), pants: C('#5d8aa8'), skin: C('#8d5524'), hair: C('#2b2018'), phase: 1 };
  const nurse = { shirt: C('#7fc8d6'), pants: C('#7fc8d6'), skin: C('#f1c27d'), hair: C('#5a3825'), phase: 2 };
  const dz = s.camera === 'street_follow' ? lerp(3, -1.8, clamp((t - s.start) / 3, 0, 1)) : -1.8;
  person(1.6, -0.22, dz, -Math.PI / 2, t * 6, doc, 1.0, { amp: dz > -1.7 ? 0.5 : 0, freq: 1 });
  add(M.chain(M.T(1.6, 1.9, dz), M.RY(-Math.PI / 2), M.T(0.18, 0, 0.27), M.S(0.36, 0.5, 0.03)), C('#2b2f33'));   // Klemmbrett/Stethoskop-Andeutung
  if (crit) person(-1.7, -0.22, -1.5, Math.PI / 2, t * 6, nurse, 0.97, { amp: 0, freq: 1 });
  for (const x of [-3, 0, 3]) add(M.chain(M.T(x, 5.6, -1), M.S(1.6, 0.05, 0.6)), C('#ffffff'), 1);
}
function cameraHospital(kind, t, s, lt, k, e) {
  const close = { eye: [2.1, 2.3, 1.4], at: [0, 1.05, -2.6], fov: 46 };
  switch (kind) {
    case 'closeup_hero': return { eye: [1.2 + Math.sin(lt * 0.3) * 0.2, 2.0, -0.6], at: [0, 1.0, -3.4], fov: 44 };
    case 'frog_up': return { eye: [0.5, 2.8, 0.6], at: [0.1, 1.2, -3.5], fov: 50 };
    case 'drone_orbit': { const a = 0.2 + k * 1.0, r = 6.5; return { eye: [Math.sin(a) * r, 3.4, -2 + Math.cos(a) * r], at: [0, 1.0, -2.2], fov: 50 }; }
    case 'street_follow': return { eye: [3.8, 2.3, 3.2], at: [0.5, 1.2, -2.2], fov: 50 };
    case 'pullback_wide': return { eye: lerp3(close.eye, [5.5, 4.4, 5.5], e), at: lerp3(close.at, [0, 1, -2], e), fov: 50 };
    case 'flyover': return { eye: [-2 + k * 4, 3.2, 3.2], at: [0, 1, -2.4], fov: 50 };
    case 'drone_descend': return { eye: lerp3([3.5, 5.2, 4.5], close.eye, e), at: close.at, fov: 48 };
    default: return close;
  }
}

// ---------- Stadion ----------
const M_SEAT = [22.7, 0.9, 0]; // Sitzplatz des Helden (erste Reihe, Längsseite)
function buildStadium() {
  const st = [], keep = seed; seed = 909;
  pushBox(st, M.chain(M.T(0, -0.3, 0), M.S(400, 0.3, 400)), C('#3d4a3f'));
  for (let i = 0; i < 12; i++) pushBox(st, M.chain(M.T(0, 0, -32 + i * 5.33 + 2.67), M.S(42, 0.02, 5.33)), C(i % 2 ? '#3f9a46' : '#4aa851'));
  const line = C('#f4f4f4'); pushBox(st, M.chain(M.T(0, 0.03, 0), M.S(40, 0.01, 0.15)), line);
  for (const sx of [-20, 20]) pushBox(st, M.chain(M.T(sx, 0.03, 0), M.S(0.15, 0.01, 64)), line);
  for (const sz of [-32, 32]) pushBox(st, M.chain(M.T(0, 0.03, sz), M.S(40, 0.01, 0.15)), line);
  for (let a = 0; a < 24; a++) { const q = a / 24 * 6.283; pushBox(st, M.chain(M.T(Math.cos(q) * 5, 0.03, Math.sin(q) * 5), M.RY(-q), M.S(0.15, 0.01, 1.4)), line); }
  for (const sz of [-32, 32]) { pushBox(st, M.chain(M.T(0, 0, sz), M.S(7.3, 2.4, 0.12)), C('#ffffff')); }
  // Tribünen ringsum mit Zuschauern
  const crowd = ['#d64541', '#2e86de', '#f2f2f2', '#f1c40f', '#27ae60', '#2b2b2b', '#e67e22', '#8e44ad'].map(C), skin = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524'].map(C);
  for (let k = 0; k < 16; k++) { const y = k * 0.9, inX = 22 + k * 1.4, inZ = 34 + k * 1.4;
    for (const sx of [-1, 1]) { pushBox(st, M.chain(M.T(sx * (inX + 0.7), 0, 0), M.S(1.4, y + 0.9, 2 * inZ)), C(k % 2 ? '#8a9399' : '#7d868c')); pushBox(st, M.chain(M.T(0, 0, sx * (inZ + 0.7)), M.S(2 * inX + 2.8, y + 0.9, 1.4)), C(k % 2 ? '#8a9399' : '#7d868c')); }
    for (let n = 0; n < 2 * inZ / 0.9; n++) for (const sx of [-1, 1]) { const z = -inZ + n * 0.9 + 0.45; if (k === 0 && sx > 0 && Math.abs(z) < 3) continue; if (rnd() < 0.08) continue;
      pushBox(st, M.chain(M.T(sx * (inX + 0.75), y + 0.9, z), M.S(0.5, 0.75, 0.5)), crowd[Math.floor(rnd() * 8)]); pushBox(st, M.chain(M.T(sx * (inX + 0.75), y + 1.65, z), M.S(0.36, 0.36, 0.36)), skin[Math.floor(rnd() * 4)]); }
    for (let n = 0; n < 2 * inX / 0.9; n++) for (const sz of [-1, 1]) { const x = -inX + n * 0.9 + 0.45; if (rnd() < 0.08) continue;
      pushBox(st, M.chain(M.T(x, y + 0.9, sz * (inZ + 0.75)), M.S(0.5, 0.75, 0.5)), crowd[Math.floor(rnd() * 8)]); pushBox(st, M.chain(M.T(x, y + 1.65, sz * (inZ + 0.75)), M.S(0.36, 0.36, 0.36)), skin[Math.floor(rnd() * 4)]); } }
  // Dachring, Flutlichtmasten, Anzeigetafel
  for (const sx of [-1, 1]) { pushBox(st, M.chain(M.T(sx * 46, 17, 0), M.S(10, 0.8, 120)), C('#d7dde2')); pushBox(st, M.chain(M.T(0, 17, sx * 58), M.S(100, 0.8, 10)), C('#d7dde2')); }
  for (const [x, z] of [[-48, -60], [48, -60], [-48, 60], [48, 60]]) { pushBox(st, M.chain(M.T(x, 0, z), M.S(1.2, 30, 1.2)), C('#9aa3aa')); pushBox(st, M.chain(M.T(x, 30, z), M.S(6, 3, 1)), C('#f4f4f4')); }
  pushBox(st, M.chain(M.T(0, 18, -57), M.S(14, 6, 1)), C('#111417'));
  seed = keep; return vao(st);
}
function drawStadium(t, s, lt) {
  const ev = s.event || 'none';
  figure(M_SEAT[0], M_SEAT[1], M_SEAT[2], -Math.PI / 2, t * 2, HERO, 1.0, { sit: s.hero !== 'run', scared: ['pulse', 'fire', 'lightning', 'storm'].includes(ev), armUp: s.hero === 'point' });
  // Spieler auf dem Rasen (zwei Teams) + Ball
  const tA = { shirt: C('#d64541'), pants: C('#ffffff'), skin: C('#e0ac69'), hair: C('#2b2018'), phase: 1 }, tB = { shirt: C('#2e86de'), pants: C('#1b2a3a'), skin: C('#c68642'), hair: C('#2b2018'), phase: 2 };
  const bx = Math.sin(t * 0.4) * 12, bz = Math.sin(t * 0.27) * 20;
  for (let j = 0; j < 12; j++) { const a = t * 0.5 + j * 0.9, x = bx * 0.6 + Math.sin(a + j) * (6 + j % 4 * 2), z = bz * 0.6 + Math.cos(a * 0.8 + j) * (8 + j % 3 * 3);
    person(clamp(x, -19, 19), 0, clamp(z, -31, 31), Math.atan2(bx - x, bz - z), t * 12 + j, j % 2 ? tA : tB, 1.0, { run: true, amp: 0.9 }); }
  gBall(M.chain(M.T(bx, 0.25, bz), M.S(0.25, 0.25, 0.25)), C('#ffffff'));
  // Fans direkt neben dem Helden jubeln (Arme hoch im Takt)
  for (const dz of [-1.8, -0.9, 0.9, 1.8]) person(M_SEAT[0] + 0.2, M_SEAT[1] - 0.22, dz, -Math.PI / 2, t * 3 + dz, { shirt: dz > 0 ? C('#d64541') : C('#f1c40f'), pants: C('#2f3b45'), skin: C('#f1c27d'), hair: C('#3b2a1a'), phase: dz }, 1.0, { still: true, armUp: Math.sin(t * 3 + dz) > 0.3, armsOut: Math.sin(t * 2.2 + dz) > 0.85 });
  for (const [x, z] of [[-48, -60], [48, -60], [-48, 60], [48, 60]]) add(M.chain(M.T(x, 30.2, z + (z > 0 ? -0.6 : 0.6)), M.S(5.6, 2.4, 0.1)), C('#fffbe6'), 1);
  add(M.chain(M.T(0, 18.6, -56.4), M.S(12, 4.6, 0.1)), C('#0e3b5c'), 0.6);
}
function cameraStadium(kind, t, s, lt, k, e) {
  const h = M_SEAT, close = { eye: [h[0] + 1.6, h[1] + 4.4, h[2] + 2.4], at: [h[0] - 9, h[1] + 0.2, h[2] - 4], fov: 52 };
  switch (kind) {
    case 'closeup_hero': return { eye: [h[0] - 3.4, h[1] + 2.4, h[2] + 1.6], at: [h[0], h[1] + 1.7, h[2]], fov: 46 };
    case 'street_follow': return close;
    case 'frog_up': return { eye: [h[0] - 2.6, h[1] + 0.9, h[2] + 1.4], at: [h[0] + 2, h[1] + 6, h[2] - 1], fov: 58 };
    case 'drone_orbit': { const a = 0.4 + k * 1.1; return { eye: [Math.sin(a) * 75, 42, Math.cos(a) * 75], at: [0, 0, 0], fov: 50 }; }
    case 'flyover': return { eye: [-30 + k * 60, 22, 30], at: [-10 + k * 20, 0, 0], fov: 55 };
    case 'pullback_wide': return { eye: lerp3(close.eye, [70, 48, 60], e), at: lerp3(close.at, [0, 0, 0], e), fov: 52 };
    case 'drone_descend': return { eye: lerp3([60, 70, 70], close.eye, e), at: lerp3([0, 0, 0], close.at, e), fov: 52 };
    default: return close;
  }
}

// ---------- Anschluss ----------
{ const _wmM = worldMesh; worldMesh = function (n) { if (n === 'hospital' || n === 'stadium') { if (!worlds[n]) worlds[n] = n === 'hospital' ? buildHospital() : buildStadium(); return worlds[n]; } return _wmM(n); }; }
{ const _bdM = buildDrawList; buildDrawList = function (t) { const p = sceneProgress(t), w = p.s.world || 'city'; if (w !== 'hospital' && w !== 'stadium') return _bdM(t); CUR_WORLD = w; drawList = []; if (w === 'hospital') drawHospital(t, p.s, p.lt); else drawStadium(t, p.s, p.lt); }; }
{ const _cnM = cameraNew; cameraNew = function (world, kind, t, s, lt, k, e) { if (world === 'hospital') return cameraHospital(kind, t, s, lt, k, e); if (world === 'stadium') return cameraStadium(kind, t, s, lt, k, e); return _cnM(world, kind, t, s, lt, k, e); }; }
Object.assign(MOODS, {
  hospital: { top: '#cfd8d4', bot: '#e8efec', sunCol: [0.95, 0.97, 1.0], amb: [0.62, 0.66, 0.66], fog: '#e8efec', fogD: 0.0 },
  hospital_night: { top: '#1b2430', bot: '#2b3644', sunCol: [0.35, 0.4, 0.5], amb: [0.32, 0.36, 0.42], fog: '#2b3644', fogD: 0.0 },
  stadium: { top: '#3a6fb0', bot: '#cfe0ef', sunCol: [1.05, 1.0, 0.92], amb: [0.55, 0.58, 0.62], fog: '#c3d3e2', fogD: 0.002 },
  stadium_night: { top: '#050a18', bot: '#1d2a44', sunCol: [0.9, 0.92, 1.0], amb: [0.45, 0.48, 0.55], fog: '#141d30', fogD: 0.003 }
});
{ const _nmM = newMoodOf; newMoodOf = function (s) { const w = s.world || 'city', night = ['darkness', 'sun_gone'].includes(s.event) || s.mood === 'night';
  if (w === 'hospital') return night ? 'hospital_night' : 'hospital'; if (w === 'stadium') return night || s.event === 'storm' || s.event === 'lightning' ? 'stadium_night' : 'stadium'; return _nmM(s); }; }

// ---------- Gewitter im Gelände: großer Blitz + Lichtblitz ----------
function mBolt(t, cx, cz, seedN) { let x = cx, y = 70, z = cz; const segs = 14;
  for (let i = 0; i < segs; i++) { const nx = x + Math.sin(seedN * 13.7 + i * 2.1) * 3.2, ny = y - 70 / segs, nz = z + Math.cos(seedN * 7.3 + i * 1.7) * 1.5, dx = nx - x, dy = ny - y, dz = nz - z, L = Math.hypot(dx, dy, dz);
    const ang = Math.atan2(dx, -dy);
    add(M.chain(M.T(x, ny, z), M.RZ(-ang), M.S(0.5, L, 0.5)), C('#ffffff'), 1); addA(M.chain(M.T(x, ny, z), M.RZ(-ang), M.S(2.2, L, 2.2)), C('#bcd8ff'), 0.3, 1);
    if (i % 4 === 2) add(M.chain(M.T(x, y - 2, z), M.RZ(1.0 + i), M.S(0.25, 6, 0.25)), C('#e8f2ff'), 1); x = nx; y = ny; z = nz; } }
{ const _bdM2 = buildDrawList; buildDrawList = function (t) { _bdM2(t); const s = SC[sceneAt(t)], w = s.world || 'city';
  if (!(isTerrain(w) || w === 'stadium') || !['lightning', 'storm'].includes(s.event)) return; const lt = t - s.start, cyc = (lt + 0.6) % 2.4;
  if (cyc < 0.3) { const n = Math.floor((lt + 0.6) / 2.4), c = w === 'stadium' ? [0, 0] : [tHero(t)[0], tHero(t)[2]]; mBolt(t, c[0] + Math.sin(n * 5.3) * 20, c[1] - 40 - (n % 3) * 10, n + 1); }
  if (isTerrain(w)) rain(tHero(t)[0], tHero(t)[2] - 10, t, 260); }; }

// ---------- 2D: Lichtblitz + Zeitleiste ----------
const M_UNITS = [['SEC', /\b(sec|secs|second|seconds|s)\b/i], ['MIN', /\b(min|mins|minute|minutes)\b/i], ['HOUR', /\b(h|hr|hrs|hour|hours)\b/i], ['DAY', /\b(day|days)\b/i], ['WEEK', /\b(week|weeks)\b/i], ['MONTH', /\b(month|months)\b/i], ['YEAR', /\b(year|years|yr|yrs)\b/i]];
const M_TL = SC.map(s => { const v = String((s.hud || {}).value || ''); if (!/^\s*[~]?\d/.test(v)) return null; for (let i = 0; i < M_UNITS.length; i++) if (M_UNITS[i][1].test(v)) return { i, label: v.toUpperCase().replace(/\s+/g, ' ').trim() }; return null; });
const M_STAGES = (() => { const seen = []; M_TL.forEach(x => { if (x && !seen.some(y => y.i === x.i)) seen.push(x); }); return seen.length >= 3 ? seen.sort((a, b) => a.i - b.i).slice(0, 5) : []; })();
{ const _ovM = overlay; overlay = function (t) { _ovM(t);
  const { s, lt } = sceneProgress(t), S = out.width / 1080, w = s.world || 'city'; ctx.save(); ctx.setTransform(S, 0, 0, S, 0, 0);
  if ((isTerrain(w) || w === 'stadium') && ['lightning', 'storm'].includes(s.event)) { const cyc = (lt + 0.6) % 2.4; if (cyc < 0.12) { ctx.fillStyle = 'rgba(235,242,255,' + (0.55 * (1 - cyc / 0.12)).toFixed(3) + ')'; ctx.fillRect(0, 0, 1080, 1920); } }
  if (M_STAGES.length && t > 3.2 && !STICK) { let cur = -1; for (let i = 0; i <= sceneAt(t); i++) if (M_TL[i]) cur = Math.max(cur, M_TL[i].i);
    const n = M_STAGES.length, x0 = 540 - (n - 1) * 95, y = 400; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + (n - 1) * 190, y); ctx.stroke();
    M_STAGES.forEach((st, j) => { const x = x0 + j * 190, done = st.i <= cur, now = st.i === cur; ctx.fillStyle = now ? '#ffd60a' : done ? '#ffffff' : 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(x, y, now ? 13 : 9, 0, 6.283); ctx.fill();
      ctx.font = (now ? '800 ' : '700 ') + '26px Montserrat'; ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 8; ctx.fillText(st.label, x, y - 26); ctx.shadowBlur = 0; }); }
  ctx.restore(); }; }
