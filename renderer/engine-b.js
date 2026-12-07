// =====================================================================
//  ZEITLEISTE: Szenen, Heldenweg, dauerhafte Ereignisse
// =====================================================================
const SC = PLAN.scenes;
let acc = 0; SC.forEach(s => { if (s.start == null) s.start = acc; acc = s.start + s.dur; });
const TOTAL = PLAN.duration || acc;
const sceneAt = t => { for (let i = SC.length - 1; i >= 0; i--) if (t >= SC[i].start) return i; return 0; };
const SPEED = { walk: 1.6, run: 4.2 };
// Heldenposition vorab integrieren (läuft nur bei walk/run weiter)
const heroZ = []; { let z = 92; for (let f = 0; f <= Math.ceil(TOTAL * FPS) + 2; f++) { heroZ.push(z); const s = SC[sceneAt(f / FPS)]; z -= (SPEED[s.hero] || 0) / FPS; if (z < -HALF + 20) z = -HALF + 20; } }
const heroAt = t => [HERO_X, 0, heroZ[clamp(Math.round(t * FPS), 0, heroZ.length - 1)]];

// Einschläge/Feuer/Flut bleiben nach ihrer Szene bestehen (Folgen sind sichtbar)
const impacts = [], fires = [];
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
  if (s.event === 'fire') { for (let k = 0; k < 16; k++) { const b = pick(BUILDINGS); fires.push({ t0: s.start + rnd() * s.dur * 0.6, b }); } }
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
function person(x, y, z, rotY, t, p, scale, ex) {
  ex = ex || {}; scale = scale || 1;
  const sw = ex.still ? 0 : Math.sin(t * (ex.run ? 14 : 9) + (p.phase || 0)) * (ex.run ? 0.9 : 0.6);
  const base = M.chain(M.T(x, 0.22 + y, z), M.RY(rotY), ex.tumble ? M.RX(ex.tumble) : M.ident(), M.S(scale, scale, scale));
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
function sceneProgress(t) { const i = sceneAt(t), s = SC[i]; return { i, s, lt: t - s.start, k: clamp((t - s.start) / s.dur, 0, 1) }; }
const isCityWorld = w => w === 'city' || w === 'ice' || w === 'desert';

function buildDrawList(t) {
  drawList = [];
  const { s, lt, k } = sceneProgress(t);
  const world = s.world || 'city';
  const ev = s.event || 'none';
  const panic = ['meteors','asteroid','flood','fire','quake','tornado','lava','sun_grow','darkness'].includes(ev) && lt > 1.2;
  const grav = ev === 'gravity_off' ? ease((lt - 0.4) / 2.5) : 0;
  const flood = floodLevel(t), lava = lavaLevel(t);
  const frozen = ev === 'freeze';
  if (isCityWorld(world)) {
    for (const c of cars) {
      const slow = panic ? Math.max(0.15, 1 - lt * 0.4) : frozen ? 0 : 1;
      const sp = ((c.off + c.dir * c.speed * (frozen ? s.start : t) * slow) % (2*HALF) + 2*HALF) % (2*HALF) - HALF;
      const lift = grav * (6 + c.ph * 5) + (flood > 1.2 ? flood - 1 : 0);
      const tum = grav ? grav * (c.ph + lt) * 0.7 : 0;
      if (c.alongX) car(sp, lift, c.lane, c.dir > 0 ? Math.PI/2 : -Math.PI/2, c, tum); else car(c.lane, lift, sp, c.dir > 0 ? 0 : Math.PI, c, tum);
    }
    for (const p of people) {
      const run = panic ? 2.6 : 1, tt = frozen ? s.start : t;
      const u = (p.off + p.speed * tt * run) % 1, half = BLOCK / 2 - 0.75, seg = Math.floor(u * 4), f = u * 4 - seg;
      let x, z, r;
      if (seg === 0) { x = p.cx - half + f * 2 * half; z = p.cz - half; r = Math.PI/2; }
      else if (seg === 1) { x = p.cx + half; z = p.cz - half + f * 2 * half; r = 0; }
      else if (seg === 2) { x = p.cx + half - f * 2 * half; z = p.cz + half; r = -Math.PI/2; }
      else { x = p.cx - half; z = p.cz + half - f * 2 * half; r = Math.PI; }
      const lift = grav * (3 + p.fl * 10);
      person(x, lift + Math.max(0, flood - 1.6), z, r, tt * run, p, 0.95, { run: panic, still: frozen, shiver: ev === 'freeze' || ev === 'cold', tumble: grav ? grav * (p.fl + lt) * 0.8 : 0, armsOut: grav > 0.2 });
    }
  }
  // Held
  const hp = heroAt(t), act = s.hero || 'walk';
  if (world !== 'space') {
    const hy = (grav ? grav * 4 : 0) + (world === 'ocean' ? 1.2 : 0) + (isCityWorld(world) ? Math.max(0, flood - 1.4) : 0);
    const hx = world === 'ocean' ? 2 : hp[0], hz = world === 'ocean' ? 4 : hp[2];
    person(hx, hy, hz, Math.PI, t, HERO, 1.05, { still: !['walk','run'].includes(act), run: act === 'run', lookUp: ['look_up','point'].includes(act), armUp: act === 'point', shiver: act === 'shiver', armsOut: act === 'float' || grav > 0.2, tumble: grav ? Math.sin(lt) * 0.3 : 0 });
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
    const [bx, bz, bw, bd, bh] = f.b, age = t - f.t0;
    for (let j = 0; j < 9; j++) { const fl = 0.6 + 0.4 * Math.sin(t * 9 + j * 1.3), sz = (1.8 + (j % 3) * 1.1) * fl * Math.min(1, age); add(M.chain(M.T(bx + Math.sin(j*2.1) * bw * 0.3, bh + 0.5 + j * 0.6 * fl, bz + Math.cos(j*1.7) * bd * 0.3), M.RY(j + t), M.S(sz, sz * 1.4, sz)), j % 2 ? hex('#ff7a1a') : hex('#ffc94a'), 1); }
    for (let j = 0; j < 5; j++) { const sz = 1.5 + j * 0.7; add(M.chain(M.T(bx + Math.sin(j + t * .3) * 1.2, bh + 4 + j * 2.6 + (age % 3), bz), M.RY(j), M.S(sz, sz, sz)), hex('#3a3838')); }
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
  if (world === 'space') {
    for (let j = 0; j < 220; j++) { const a = j * 2.39996, e = ((j * 0.618) % 1) * 2 - 1, r = 400; add(M.chain(M.T(Math.cos(a) * Math.sqrt(1 - e*e) * r, e * r, Math.sin(a) * Math.sqrt(1 - e*e) * r), M.S(1.6, 1.6, 1.6)), hex('#ffffff'), 1); }
    if (ev === 'black_hole') { const r = lerp(4, 22, ease(lt / s.dur)); add(M.chain(M.T(70, 10, -60), M.S(r, r, r)), hex('#050505'), 1); drawList[drawList.length - 1].mesh = sphereMesh; for (let j = 0; j < 60; j++) { const a = j / 60 * Math.PI * 2 + t * 1.5, rr = r * 1.9; add(M.chain(M.T(70 + Math.cos(a) * rr, 10 + Math.sin(a) * rr * 0.18, -60 + Math.sin(a) * rr), M.RY(-a), M.S(r * 0.22, r * 0.06, r * 0.12)), j % 2 ? hex('#ff9a3c') : hex('#ffd36b'), 1); } }
    if (ev === 'sun_grow' || ev === 'none' || ev === 'sun_gone') { if (ev !== 'sun_gone') { add(M.chain(M.T(-160, 40, -260), M.S(30, 30, 30)), hex('#ffd36b'), 1); drawList[drawList.length - 1].mesh = sphereMesh; } }
    add(M.chain(M.T(-70, 30, -90), M.S(7, 7, 7)), hex('#bdbdbd')); drawList[drawList.length - 1].mesh = sphereMesh; // Mond
  }
}

