// =====================================================================
//  NEUE WELTEN: Wohnung (home), Körper-Röntgen (body), offenes Meer mit Schiff (sea)
//  + erweiterte Figur mit Posen (liegen, sitzen, Handy, essen, trinken, schwimmen)
// =====================================================================
const NEW_WORLDS = ['home', 'body', 'sea'];
SC.forEach(s => { if (s.world === 'ocean') s.world = 'sea'; });
const addA = (m, col, alpha, emi) => drawList.push({ m, col, emi: emi || 0, alpha });
const C = h => hex(h);

// ---------- Figur mit Posen ----------
// Ursprung = Fußpunkt, schaut nach +z. Größe ca. 2.7 Einheiten.
function figure(x, y, z, rotY, ph, p, sc, ex) {
  ex = ex || {}; sc = sc || 1;
  const A = ex.alpha;
  const put = (m, col, emi) => A != null ? addA(m, col, A, emi) : add(m, col, emi);
  let base = M.chain(M.T(x, y, z), M.RY(rotY), M.S(sc, sc, sc));
  if (ex.lie) base = M.chain(base, M.T(0, 0.27, 0), M.RX(-Math.PI / 2));
  if (ex.tilt) base = M.chain(base, M.RX(ex.tilt));
  const amp = ex.amp || 0, sw = Math.sin(ph) * amp;
  if (STICK) {
    let L = [-sw * 0.8, 0], R = [sw * 0.8, 0];
    if (ex.armsOut) { L = [-1.4, 0]; R = [-1.4, 0]; }
    if (ex.armUp) R = [-2.7, 0.1];
    if (ex.phone) { L = [-1.15, -0.35]; R = [-1.15, 0.35]; }
    if (ex.drink || ex.eat) R = [-2.35 + Math.sin(ph * 0.5) * 0.12, 0.45];
    if (ex.wave) { L = [-2.9, -0.35 + Math.sin(ph * 2) * 0.35]; R = [-2.9, 0.35 - Math.sin(ph * 2) * 0.35]; }
    if (ex.tread) { L = [-0.35 + Math.sin(ph * 1.6) * 0.25, -0.45]; R = [-0.35 - Math.sin(ph * 1.6) * 0.25, 0.45]; }
    if (ex.lieArms) { L = [0, -0.15]; R = [0, 0.15]; }
    const la = ex.tread ? Math.sin(ph * 1.3) * 0.5 : sw, lb = ex.tread ? -Math.sin(ph * 1.3) * 0.5 : -sw;
    stickFigure(base, la, lb, L, R, ex.lookUp ? -0.55 : ex.lookDown ? 0.4 : 0, put, { sit: ex.sit, shiver: ex.shiver, ph, sleep: ex.sleep, scared: ex.scared, alpha: A, accent: p.shirt });
    if (ex.phone) { const ph2 = M.chain(base, M.T(0, 1.42, 0.62), M.RX(-0.5)); put(M.chain(ph2, M.S(0.34, 0.6, 0.06)), C('#1c1c1e')); add(M.chain(ph2, M.T(0, 0.04, 0.035), M.S(0.29, 0.52, 0.01)), C('#9fd3ff'), 1); }
    return;
  }
  const shoe = C('#2b2b2e');
  // Beine
  if (ex.sit) {
    for (const sx of [-0.22, 0.22]) {
      put(M.chain(base, M.T(sx, 0.86, 0.05), M.S(0.36, 0.34, 0.95)), p.pants);
      put(M.chain(base, M.T(sx, 0, 0.82), M.S(0.34, 0.95, 0.36)), p.pants);
      put(M.chain(base, M.T(sx, 0, 0.9), M.S(0.36, 0.16, 0.5)), shoe);
    }
  } else if (ex.tread) {
    for (const sx of [-0.22, 0.22]) { const a = Math.sin(ph * 1.3 + sx * 9) * 0.5; put(M.chain(base, M.T(sx, 1.0, 0), M.RX(a), M.T(0, -1.0, 0), M.S(0.36, 1.0, 0.4)), p.pants); }
  } else {
    put(M.chain(base, M.T(-0.22, 1.0, 0), M.RX(sw), M.T(0, -1.0, 0), M.S(0.36, 1.0, 0.4)), p.pants);
    put(M.chain(base, M.T(0.22, 1.0, 0), M.RX(-sw), M.T(0, -1.0, 0), M.S(0.36, 1.0, 0.4)), p.pants);
    put(M.chain(base, M.T(-0.22, 1.0, 0), M.RX(sw), M.T(0, -1.0, 0.04), M.S(0.38, 0.14, 0.52)), shoe);
    put(M.chain(base, M.T(0.22, 1.0, 0), M.RX(-sw), M.T(0, -1.0, 0.04), M.S(0.38, 0.14, 0.52)), shoe);
  }
  // Oberkörper + Hals
  const breathe = ex.breath ? 1 + Math.sin(ph * 0.35) * 0.03 : 1;
  put(M.chain(base, M.T(0, 1.0, 0), M.S(0.9 * breathe, 1.05, 0.5 * breathe)), p.shirt);
  put(M.chain(base, M.T(0, 2.0, 0), M.S(0.26, 0.14, 0.26)), p.skin);
  // Arme: [Schulterwinkel vorne/hinten, seitlich]
  let L = [-sw * 0.8, 0], R = [sw * 0.8, 0];
  if (ex.armsOut) { L = [-1.4, 0]; R = [-1.4, 0]; }
  if (ex.armUp) R = [-2.7, 0.1];
  if (ex.phone) { L = [-1.15, -0.35]; R = [-1.15, 0.35]; }
  if (ex.drink || ex.eat) R = [-2.35 + Math.sin(ph * 0.5) * 0.12, 0.45];
  if (ex.wave) { L = [-2.9, -0.35 + Math.sin(ph * 2) * 0.35]; R = [-2.9, 0.35 - Math.sin(ph * 2) * 0.35]; }
  if (ex.tread) { L = [-0.35 + Math.sin(ph * 1.6) * 0.25, -0.45]; R = [-0.35 - Math.sin(ph * 1.6) * 0.25, 0.45]; }
  if (ex.lieArms) { L = [0, -0.15]; R = [0, 0.15]; }
  const arm = (sx, a) => {
    const sh = M.chain(base, M.T(sx, 1.95, 0), M.RX(a[0]), M.RZ(a[1] + (ex.shiver ? Math.sin(ph * 40) * 0.06 : 0)));
    put(M.chain(sh, M.T(0, -0.95, 0), M.S(0.3, 0.95, 0.34)), p.shirt);
    put(M.chain(sh, M.T(0, -1.18, 0), M.S(0.24, 0.24, 0.26)), p.skin);
    return sh;
  };
  arm(-0.6, L); const rs = arm(0.6, R);
  if (ex.phone) {
    const ph2 = M.chain(base, M.T(0, 1.42, 0.62), M.RX(-0.5));
    put(M.chain(ph2, M.S(0.34, 0.6, 0.06)), C('#1c1c1e'));
    add(M.chain(ph2, M.T(0, 0.04, 0.035), M.S(0.29, 0.52, 0.01)), C('#9fd3ff'), 1);
  }
  if (ex.drink) put(M.chain(rs, M.T(0, -1.32, 0.12), M.S(0.26, 0.42, 0.26)), C('#bfe6f5'), 0.3);
  if (ex.eat) put(M.chain(rs, M.T(0, -1.3, 0.14), M.S(0.16, 0.16, 0.34)), C('#e8c07a'));
  // Kopf
  const tilt = ex.lookUp ? -0.55 : ex.lookDown ? 0.4 : 0;
  const head = M.chain(base, M.T(ex.shiver ? Math.sin(ph * 45) * 0.02 : 0, 2.05, 0), M.RX(tilt));
  put(M.chain(head, M.S(0.62, 0.62, 0.62)), p.skin);
  if (p.hair) { put(M.chain(head, M.T(0, 0.5, -0.04), M.S(0.66, 0.2, 0.7)), p.hair); put(M.chain(head, M.T(0, 0.18, -0.3), M.S(0.66, 0.42, 0.08)), p.hair); }
  const eyeH = ex.sleep ? 0.018 : 0.11;
  for (const e2 of [-0.14, 0.14]) put(M.chain(head, M.T(e2, ex.sleep ? 0.4 : 0.36, 0.31), M.S(0.1, eyeH, 0.02)), C('#1d1d1f'));
  const mouthH = ex.chew ? 0.03 + Math.abs(Math.sin(ph * 1.6)) * 0.05 : ex.scared ? 0.09 : 0.035;
  put(M.chain(head, M.T(0, 0.17, 0.31), M.S(ex.scared ? 0.14 : 0.18, mouthH, 0.02)), C('#7a3b2e'));
}

// ---------- Zusatzmeshes ----------
function buildHome() {
  const st = [];
  const wood = C('#b98a5e'), wood2 = C('#9c6f47'), wall = C('#e9e1d3'), wall2 = C('#dcd2c0');
  pushBox(st, M.chain(M.T(0, -0.6, 0), M.S(60, 0.4, 60)), C('#2c303a'));            // Studio-Boden außerhalb
  pushBox(st, M.chain(M.T(0, -0.2, 0), M.S(16, 0.2, 12)), wood);                    // Fußboden
  for (let i = -7; i <= 7; i += 1.4) pushBox(st, M.chain(M.T(i, 0.001, 0), M.S(0.04, 0.005, 12)), wood2);
  pushBox(st, M.chain(M.T(0, -0.2, -6.15), M.S(16.6, 6.4, 0.3)), wall);              // Rückwand
  pushBox(st, M.chain(M.T(-8.15, -0.2, 0), M.S(0.3, 6.4, 12.3)), wall2);            // linke Wand
  pushBox(st, M.chain(M.T(0, 0, -5.97), M.S(16, 0.35, 0.06)), C('#f6f1e8'));       // Sockelleisten
  pushBox(st, M.chain(M.T(-7.97, 0, 0), M.S(0.06, 0.35, 12)), C('#f6f1e8'));
  // Fensterrahmen (Glas wird je nach Tageszeit dynamisch gezeichnet)
  pushBox(st, M.chain(M.T(1.2, 2.1, -5.98), M.S(3.6, 2.6, 0.08)), C('#f8f6f0'));
  pushBox(st, M.chain(M.T(1.2, 2.0, -5.85), M.S(3.9, 0.15, 0.4)), C('#f8f6f0'));
  // Bett
  pushBox(st, M.chain(M.T(-5.6, 0, -2.9), M.S(3.7, 0.5, 6)), wood2);
  pushBox(st, M.chain(M.T(-5.6, 0.5, -2.9), M.S(3.5, 0.45, 5.7)), C('#f4f4f2'));
  pushBox(st, M.chain(M.T(-5.6, 0, -5.85), M.S(3.9, 2.3, 0.3)), wood2);
  // Nachttisch + Lampe
  pushBox(st, M.chain(M.T(-2.9, 0, -5.2), M.S(1.2, 1.1, 1.1)), wood);
  pushBox(st, M.chain(M.T(-2.9, 0.35, -4.66), M.S(0.9, 0.06, 0.02)), wood2);
  pushBox(st, M.chain(M.T(-2.9, 1.1, -5.2), M.S(0.35, 0.12, 0.35)), C('#3b3b40'));
  pushBox(st, M.chain(M.T(-2.9, 1.2, -5.2), M.S(0.08, 0.7, 0.08)), C('#3b3b40'));
  // Schreibtisch, Stuhl, Laptop
  pushBox(st, M.chain(M.T(5.2, 1.45, -5.0), M.S(3.4, 0.15, 1.7)), wood);
  for (const [dx, dz] of [[-1.55, -0.7], [1.55, -0.7], [-1.55, 0.7], [1.55, 0.7]]) pushBox(st, M.chain(M.T(5.2 + dx, 0, -5.0 + dz), M.S(0.14, 1.45, 0.14)), wood2);
  pushBox(st, M.chain(M.T(5.2, 1.6, -5.15), M.S(1.3, 0.06, 0.85)), C('#3a3d44'));
  pushBox(st, M.chain(M.T(5.2, 1.63, -5.6), M.RX(-0.25), M.S(1.3, 0.85, 0.06)), C('#3a3d44'));
  pushBox(st, M.chain(M.T(5.2, 0.9, -3.3), M.S(1.15, 0.12, 1.1)), C('#3d5a80'));
  for (const [dx, dz] of [[-0.5, -0.45], [0.5, -0.45], [-0.5, 0.45], [0.5, 0.45]]) pushBox(st, M.chain(M.T(5.2 + dx, 0, -3.3 + dz), M.S(0.1, 0.9, 0.1)), C('#2b2b2e'));
  pushBox(st, M.chain(M.T(5.2, 0.9, -2.75), M.S(1.15, 1.4, 0.12)), C('#3d5a80'));
  // Regal mit Büchern
  pushBox(st, M.chain(M.T(5.2, 3.6, -5.85), M.S(3.0, 0.12, 0.5)), wood2);
  const books = ['#c0392b', '#2e86c1', '#27ae60', '#f1c40f', '#8e44ad', '#e67e22', '#34495e'];
  for (let i = 0; i < 9; i++) pushBox(st, M.chain(M.T(4.0 + i * 0.28, 3.72, -5.85), M.S(0.22, 0.55 + (i % 3) * 0.12, 0.4)), C(books[i % books.length]));
  // Teppich
  pushBox(st, M.chain(M.T(0.8, 0, 0.8), M.S(5.2, 0.04, 4.2)), C('#c96f4a'));
  pushBox(st, M.chain(M.T(0.8, 0.005, 0.8), M.S(4.6, 0.04, 3.6)), C('#e0a172'));
  // Schrank
  pushBox(st, M.chain(M.T(-7.25, 0, 3.4), M.S(1.4, 4.3, 3.2)), C('#d7c3a3'));
  pushBox(st, M.chain(M.T(-6.53, 0.2, 3.4), M.S(0.04, 3.9, 0.04)), wood2);
  // Pflanze
  pushBox(st, M.chain(M.T(-1.4, 0, -5.3), M.S(0.7, 0.7, 0.7)), C('#c7633d'));
  pushBox(st, M.chain(M.T(-1.4, 0.7, -5.3), M.RY(0.4), M.S(1.1, 1.0, 1.1)), C('#5d9a4a'));
  pushBox(st, M.chain(M.T(-1.4, 1.6, -5.3), M.RY(1.1), M.S(0.7, 0.8, 0.7)), C('#6aa653'));
  // Bild an der linken Wand
  pushBox(st, M.chain(M.T(-7.96, 2.6, -1.0), M.S(0.06, 1.5, 2.2)), C('#3a3a3a'));
  pushBox(st, M.chain(M.T(-7.92, 2.75, -1.0), M.S(0.04, 1.2, 1.9)), C('#7fb3d5'));
  pushBox(st, M.chain(M.T(-7.9, 2.75, -1.3), M.S(0.04, 0.6, 0.9)), C('#5d9a4a'));
  // Esstisch vorne rechts + Stuhl
  pushBox(st, M.chain(M.T(4.2, 1.25, 2.6), M.S(2.2, 0.12, 1.6)), wood);
  pushBox(st, M.chain(M.T(4.2, 0, 2.6), M.S(0.2, 1.25, 0.2)), wood2);
  pushBox(st, M.chain(M.T(4.2, 0, 2.6), M.S(1.0, 0.06, 1.0)), wood2);
  pushBox(st, M.chain(M.T(4.2, 0.9, 1.25), M.S(1.1, 0.12, 1.0)), C('#3d5a80'));
  pushBox(st, M.chain(M.T(4.2, 0, 1.25), M.S(0.12, 0.9, 0.12)), C('#2b2b2e'));
  pushBox(st, M.chain(M.T(4.2, 0.9, 0.7), M.S(1.1, 1.3, 0.12)), C('#3d5a80'));
  pushBox(st, M.chain(M.T(4.0, 1.37, 2.5), M.S(0.9, 0.04, 0.9)), C('#f4f4f2'));
  return vao(st);
}
function buildBody() {
  const st = [];
  pushBox(st, M.chain(M.T(0, -0.6, 0), M.S(200, 0.4, 200)), C('#0d1424'));
  for (let i = -40; i <= 40; i += 4) { pushBox(st, M.chain(M.T(i, -0.19, 0), M.S(0.06, 0.02, 80)), C('#1d3350')); pushBox(st, M.chain(M.T(0, -0.19, i), M.S(80, 0.02, 0.06)), C('#1d3350')); }
  return vao(st);
}
function buildSea() {
  const st = [];
  pushBox(st, M.chain(M.T(0, -40, 0), M.S(2000, 0.5, 2000)), C('#0b2a45'));
  return vao(st);
}
// Kreuzfahrtschiff als eigenes Mesh (Ursprung = Wasserlinie Mitte, Bug zeigt nach -x)
const shipMesh = (() => {
  const a = [], white = C('#f4f6f8'), navy = C('#1f3a5f'), red = C('#b83a3a'), win = C('#2c3e50');
  pushBox(a, M.chain(M.T(0, -2.5, 0), M.S(64, 2.5, 13)), red);
  pushBox(a, M.chain(M.T(0, 0, 0), M.S(64, 4.5, 13)), navy);
  pushTri(a, M.ident(), [-32, -2.5, 6.5], [-40, 4.5, 0], [-32, 4.5, 6.5], navy); pushTri(a, M.ident(), [-32, -2.5, -6.5], [-32, 4.5, -6.5], [-40, 4.5, 0], navy);
  pushTri(a, M.ident(), [-32, 4.5, 6.5], [-40, 4.5, 0], [-32, 4.5, -6.5], white);
  for (let d = 0; d < 4; d++) {
    const len = 58 - d * 7, y = 4.5 + d * 2.6, x = 3 + d * 2;
    pushBox(a, M.chain(M.T(x, y, 0), M.S(len, 2.6, 12 - d * 0.8)), white);
    for (let k = -len / 2 + 2; k < len / 2 - 1; k += 2.2) for (const sz of [1, -1]) pushBox(a, M.chain(M.T(x + k, y + 0.9, sz * (6 - d * 0.4 + 0.02)), M.S(1.3, 0.9, 0.06)), win);
  }
  for (let k = -20; k <= 20; k += 6) for (const sz of [1, -1]) pushBox(a, M.chain(M.T(k, 5.4, sz * 6.7), M.S(4, 1.4, 1.2)), C('#f39c12'));
  pushBox(a, M.chain(M.T(14, 15, 0), M.S(5, 6, 4)), red);
  pushBox(a, M.chain(M.T(14, 20.5, 0), M.S(5.2, 1, 4.2)), C('#222222'));
  pushBox(a, M.chain(M.T(-18, 15, 0), M.S(8, 2.2, 10.5)), white);
  pushBox(a, M.chain(M.T(-18, 15.6, 5.27), M.S(7, 1, 0.06)), win);
  return vao(a);
})();
// Wasseroberfläche: dynamisches Gitter rund um einen Mittelpunkt
const waterMesh = (() => { const va = gl.createVertexArray(); gl.bindVertexArray(va); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 36, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 36, 12); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 36, 24); return { va, buf: b, n: 0 }; })();
let SEA_STORM = 0;
function waveH(x, z, t) { const s = 1 + SEA_STORM * 1.8; return s * (0.55 * Math.sin(0.11 * x + 1.0 * t) + 0.4 * Math.sin(0.17 * z - 0.8 * t + 1.3) + 0.22 * Math.sin(0.31 * (x + z) + 1.7 * t)); }
function updateWater(cx, cz, t, night) {
  const Nn = 56, size = 420, step = size / Nn, x0 = Math.round(cx / step) * step - size / 2, z0 = Math.round(cz / step) * step - size / 2;
  const deep = night ? C('#0c2238') : C('#1f5f8b'), crest = night ? C('#2b4f70') : C('#7fc4e0');
  const data = new Float32Array(Nn * Nn * 6 * 9); let o = 0;
  const P = (i, j) => { const x = x0 + i * step, z = z0 + j * step; return [x, waveH(x, z, t), z]; };
  for (let i = 0; i < Nn; i++) for (let j = 0; j < Nn; j++) {
    const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
    for (const tri of [[a, d, c], [a, c, b]]) {
      const n = norm(cross(sub(tri[1], tri[0]), sub(tri[2], tri[0]))), hgt = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
      const k = clamp((hgt + 1.2) / 2.6, 0, 1), col = lerp3(deep, crest, k * k);
      for (const p of tri) { data[o++] = p[0]; data[o++] = p[1]; data[o++] = p[2]; data[o++] = n[0]; data[o++] = n[1]; data[o++] = n[2]; data[o++] = col[0]; data[o++] = col[1]; data[o++] = col[2]; }
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, waterMesh.buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); waterMesh.n = o / 9;
}

// ---------- Wohnung: Platz des Helden je nach Tätigkeit ----------
const HOME_SPOT = {
  sleep: { pos: [-5.6, 0.95, -2.2], rot: 0, lie: true, sleep: true, lieArms: true },
  sleep_floor: { pos: [0.6, 0.04, 2.3], rot: 0, lie: true, sleep: true, lieArms: true },
  sit: { pos: [5.2, 0.05, -3.45], rot: Math.PI, sit: true, camDir: [0.95, 0.3, 0.25] },
  phone: { pos: [-4.25, 0.05, -1.0], rot: Math.PI / 2, sit: true, phone: true, lookDown: true },
  eat: { pos: [4.2, 0.05, 1.15], rot: 0, sit: true, eat: true, chew: true },
  drink: { pos: [4.2, 0.05, 1.15], rot: 0, sit: true, drink: true },
  chew: { pos: [4.2, 0.05, 1.15], rot: 0, sit: true, chew: true },
  stand: { pos: [1.4, 0, 1.4], rot: 0.5 }
};
function homeSpot(act) { if (HOME_SPOT[act]) return act; if (act === 'walk' || act === 'run') return 'walk'; return 'stand'; }
function homeHero(t, s, lt) {
  const act = s.hero || 'stand', sp = homeSpot(act);
  if (sp === 'walk') { const a = lt * (act === 'run' ? 0.9 : 0.45); return { pos: [0.8 + Math.cos(a) * 2.2, 0, 0.9 + Math.sin(a) * 1.5], rot: Math.atan2(-Math.sin(a) * 2.2, Math.cos(a) * 1.5), amp: act === 'run' ? 0.8 : 0.55, ph: lt * (act === 'run' ? 13 : 8) }; }
  const S = HOME_SPOT[sp]; return { ...S, amp: 0, ph: lt * 6 };
}
// Szenenwechsel mit anderem Platz = harter Schnitt (kein Kameraflug durch Möbel)
SC.forEach((s, i) => { if (i && s.world === 'home' && SC[i - 1].world === 'home' && homeSpot(s.hero) !== homeSpot(SC[i - 1].hero)) s.cut = true; });

function drawHome(t, s, lt) {
  const ev = s.event || 'none', night = ev === 'darkness' || ev === 'sun_gone' || s.mood === 'night';
  // Fenster
  const sky = night ? C('#14213d') : C('#9fd0ee');
  add(M.chain(M.T(1.2, 2.25, -5.93), M.S(3.3, 2.3, 0.04)), sky, 1);
  add(M.chain(M.T(1.2, 2.25, -5.9), M.S(0.08, 2.3, 0.03)), C('#f8f6f0'));
  add(M.chain(M.T(1.2, 3.35, -5.9), M.S(3.3, 0.08, 0.03)), C('#f8f6f0'));
  if (night) add(M.chain(M.T(2.3, 3.7, -5.91), M.S(0.45, 0.45, 0.02)), C('#f4f1de'), 1);
  else add(M.chain(M.T(0.2, 3.5, -5.91), M.S(1.2, 0.4, 0.02)), C('#ffffff'), 0.6);
  // Lampenschirm (nachts leuchtend)
  add(M.chain(M.T(-2.9, 1.85, -5.2), M.S(0.6, 0.5, 0.6)), C('#f6e2b3'), night ? 1 : 0.15);
  // Laptop-Bildschirm
  add(M.chain(M.T(5.2, 1.68, -5.57), M.RX(-0.25), M.S(1.18, 0.72, 0.02)), C('#9fd3ff'), 0.9);
  const H = homeHero(t, s, lt);
  // Kissen (bei "ohne Kissen" weglassen) + Decke
  const noPillow = /pillow/i.test(PLAN.title || '') && /without|no pillow/i.test(PLAN.title || '');
  if (!noPillow) add(M.chain(M.T(-5.6, 0.95, -4.85), M.S(2.2, 0.35, 1.0)), C('#ffffff'));
  const inBed = homeSpot(s.hero) === 'sleep';
  add(M.chain(M.T(-5.6, 0.95, inBed ? -1.85 : -1.4), M.S(3.55, inBed ? 0.62 : 0.18, inBed ? 3.9 : 3.2)), C(PLAN.blanket || '#4f7cac'));
  // Teller/Glas auf dem Tisch
  add(M.chain(M.T(4.6, 1.37, 2.3), M.S(0.3, 0.5, 0.3)), C('#bfe6f5'), 0.3);
  add(M.chain(M.T(3.9, 1.41, 2.5), M.S(0.5, 0.12, 0.4)), C('#e8a15a'));
  figure(H.pos[0], H.pos[1], H.pos[2], H.rot, H.ph, HERO, 1.05, { ...H, amp: H.amp, breath: true, lookUp: s.hero === 'look_up', armUp: s.hero === 'point', shiver: s.hero === 'shiver' || ev === 'cold' || ev === 'freeze', scared: s.hero === 'shiver' });
  // Zzz beim Schlafen
  if (H.sleep) for (let i = 0; i < 3; i++) { const q = ((lt * 0.5 + i / 3) % 1), hp = H.pos; zLetter(hp[0] + 0.5 + q * 0.7, hp[1] + 1.0 + q * 1.6, hp[2] - 2.4, 0.14 + q * 0.2, 1 - q); }
  // Kälte: Atemwolken
  if ((ev === 'cold' || ev === 'freeze') && !H.lie) for (let i = 0; i < 4; i++) { const q = ((lt * 0.8 + i / 4) % 1); addA(M.chain(M.T(H.pos[0] + Math.sin(H.rot) * (0.5 + q), H.pos[1] + 2.3 + q * 0.4, H.pos[2] + Math.cos(H.rot) * (0.5 + q)), M.S(0.3 + q * 0.5, 0.3 + q * 0.5, 0.3 + q * 0.5)), C('#ffffff'), 0.5 * (1 - q)); drawList[drawList.length - 1].mesh = sphereMesh; }
}
function zLetter(x, y, z, sc, a) {
  if (a <= 0.02) return; const col = C('#cfe3ff');
  addA(M.chain(M.T(x, y + sc, z), M.S(sc, sc * 0.18, 0.05)), col, a, 1);
  addA(M.chain(M.T(x, y, z), M.S(sc, sc * 0.18, 0.05)), col, a, 1);
  addA(M.chain(M.T(x, y + sc * 0.09, z), M.RZ(-0.9), M.S(sc * 0.18, sc * 1.25, 0.05)), col, a, 1);
}

// ---------- Körper-Röntgen ----------
const BODY_SC = 4;
const ORGANS = {
  brain: [0, 2.43, 0.0], heart: [0.12, 1.72, 0.08], lungs: [0, 1.74, 0], stomach: [0.16, 1.4, 0.1], gut: [0, 1.18, 0.08], liver: [-0.16, 1.45, 0.08],
  muscles: [0.3, 1.15, 0], bones: [0, 1.6, 0], blood: [0, 1.6, 0], eyes: [0, 2.4, 0.3], teeth: [0, 2.24, 0.3], skin: [0, 1.6, 0.25], body: [0, 1.4, 0]
};
const organWorld = o => { const p = ORGANS[o] || ORGANS.body; return [p[0] * BODY_SC, p[1] * BODY_SC, p[2] * BODY_SC]; };
function drawBody(t, s, lt) {
  const focus = s.organ || 'body', ev = s.event || 'none', S = BODY_SC;
  const B = (m) => M.chain(M.S(S, S, S), m);
  const glow = o => (focus === o ? 0.75 + 0.25 * Math.sin(t * 5) : 0.25);
  const hot = ev === 'heat' || ev === 'fire', cold = ev === 'cold' || ev === 'freeze';
  const rate = ev === 'pulse' || hot ? 2.6 : s.hero === 'sleep' ? 0.9 : 1.3;
  // Plattform
  add(M.chain(M.T(0, -0.2, 0), M.S(9, 0.4, 9)), C('#16324f')); drawList[drawList.length - 1].mesh = sphereMesh;
  add(M.chain(M.T(0, 0.15, 0), M.S(8.4, 0.05, 8.4)), C('#2a7fb0'), 0.25); drawList[drawList.length - 1].mesh = sphereMesh;
  // Skelett
  const bone = C('#f2efe6'), ba = focus === 'bones' ? 1 : 0.55;
  addA(B(M.chain(M.T(0, 1.05, -0.12), M.S(0.09, 1.05, 0.09))), bone, ba, focus === 'bones' ? 0.4 : 0);
  for (let r = 0; r < 6; r++) addA(B(M.chain(M.T(0, 1.5 + r * 0.09, -0.02), M.S(0.66 - Math.abs(r - 2.5) * 0.04, 0.035, 0.32))), bone, ba * 0.8, 0);
  addA(B(M.chain(M.T(0, 0.98, -0.05), M.S(0.62, 0.18, 0.3))), bone, ba, 0);
  for (const sx of [-0.22, 0.22]) { addA(B(M.chain(M.T(sx, 0.05, 0), M.S(0.08, 0.95, 0.08))), bone, ba, 0); addA(B(M.chain(M.T(sx * 2.7, 1.0, 0), M.S(0.07, 0.9, 0.07))), bone, ba, 0); }
  // Organe
  const beat = 1 + Math.max(0, Math.sin(t * rate * Math.PI * 2)) * 0.18;
  const org = (name, m, col, mesh) => { add(B(m), col, glow(name)); if (mesh) drawList[drawList.length - 1].mesh = mesh; };
  org('brain', M.chain(M.T(0, 2.43, 0), M.S(0.23, 0.18, 0.26)), C(hot ? '#ff8a7a' : '#f4a6b8'), sphereMesh);
  org('brain', M.chain(M.T(0, 2.45, 0), M.S(0.01, 0.17, 0.25)), C('#d77a92'));
  org('heart', M.chain(M.T(0.12, 1.72, 0.08), M.S(0.11 * beat, 0.13 * beat, 0.1 * beat)), C('#d62f3c'), sphereMesh);
  const br = 1 + Math.sin(t * (s.hero === 'sleep' ? 1.4 : 2.2)) * 0.06;
  for (const sx of [-0.19, 0.19]) org('lungs', M.chain(M.T(sx, 1.74, -0.01), M.S(0.15 * br, 0.27 * br, 0.14 * br)), C(cold ? '#b8d4f0' : '#f0a3a3'), sphereMesh);
  org('liver', M.chain(M.T(-0.16, 1.45, 0.06), M.S(0.2, 0.09, 0.12)), C('#8e2a2a'), sphereMesh);
  const churn = 1 + Math.sin(t * 3) * 0.05;
  org('stomach', M.chain(M.T(0.16, 1.4, 0.08), M.RZ(0.5), M.S(0.16 * churn, 0.1, 0.1 * churn)), C('#f0a35c'), sphereMesh);
  for (let i = 0; i < 9; i++) { const a = i * 1.9 + t * 0.6; org('gut', M.chain(M.T(Math.cos(a) * 0.16, 1.18 + Math.sin(i * 1.3) * 0.08, 0.08 + Math.sin(a) * 0.04), M.S(0.07, 0.07, 0.07)), C('#e9b48a'), sphereMesh); }
  // Augen und Zähne
  for (const sx of [-0.14, 0.14]) org('eyes', M.chain(M.T(sx, 2.41, 0.26), M.S(0.07, 0.07, 0.07)), C('#ffffff'), sphereMesh);
  for (let i = 0; i < 6; i++) org('teeth', M.chain(M.T(-0.1 + i * 0.04, 2.21, 0.29), M.S(0.032, 0.05, 0.02)), C('#fbfbf5'));
  // Muskeln an Armen/Beinen
  if (focus === 'muscles') for (const sx of [-0.6, 0.6, -0.22, 0.22]) { const leg = Math.abs(sx) < 0.3; addA(B(M.chain(M.T(sx, leg ? 0.08 : 1.05, 0.04), M.S(0.1, leg ? 0.62 : 0.5, 0.1))), C('#e86a5c'), 0.42, 0.45 + 0.25 * Math.sin(t * 4)); drawList[drawList.length - 1].mesh = sphereMesh; }
  // Blutkreislauf
  if (focus === 'blood' || focus === 'heart' || ev === 'pulse') for (let i = 0; i < 26; i++) { const q = ((t * rate * 0.35 + i / 26) % 1), lane = i % 4; const path = [[0.12, 1.72], [lane < 2 ? (lane ? 0.6 : -0.6) : (lane === 2 ? 0.22 : -0.22), lane < 2 ? 1.1 : 0.2]]; const x = lerp(path[0][0], path[1][0], q), y = lerp(path[0][1], path[1][1], q); add(B(M.chain(M.T(x, y, 0.12), M.S(0.035, 0.035, 0.035))), C('#ff3b3b'), 1); drawList[drawList.length - 1].mesh = sphereMesh; }
  // Nervenfunken im Gehirn
  if (focus === 'brain') for (let i = 0; i < 14; i++) { const on = Math.sin(t * 9 + i * 2.7) > 0.4; if (on) { add(B(M.chain(M.T(Math.sin(i * 3.1) * 0.17, 2.43 + Math.cos(i * 1.7) * 0.12, Math.sin(i * 5.3) * 0.19), M.S(0.02, 0.02, 0.02))), C('#fff27a'), 1); drawList[drawList.length - 1].mesh = sphereMesh; } }
  // Glas-Haut (zuletzt, durchsichtig)
  const skinCol = hot ? C('#ff9a6a') : cold ? C('#9ad8ff') : C('#7fd6ff');
  figure(0, 0.0, 0, 0, t * 2, { shirt: skinCol, pants: skinCol, skin: skinCol, hair: null }, S, { alpha: focus === 'skin' ? 0.5 : 0.16, breath: true, sleep: s.hero === 'sleep' });
}

// ---------- Meer ----------
const SHIP_POS = t => [-30 - t * 1.2, 0, -46];
function seaHero(t, s, lt) { const ev = s.event || 'none'; return { x: 0, z: 0 }; }
function drawSea(t, s, lt) {
  const ev = s.event || 'none', night = ev === 'darkness' || ev === 'sun_gone' || s.mood === 'night';
  SEA_STORM = ev === 'storm' || ev === 'tornado' ? Math.min(1, lt / 2) : 0;
  updateWater(camState.at[0], camState.at[2], t, night);
  drawList.push({ m: M.ident(), col: [1, 1, 1], emi: 0, mesh: waterMesh });
  // Schiff
  const sp = SHIP_POS(t), roll = Math.sin(t * 0.5) * 0.02;
  drawList.push({ m: M.chain(M.T(sp[0], 1.2 + Math.sin(t * 0.6) * 0.3, sp[2]), M.RX(roll)), col: [1, 1, 1], emi: 0, mesh: shipMesh });
  if (night) for (let d = 0; d < 4; d++) for (let k = -24; k < 26; k += 4.4) add(M.chain(M.T(sp[0] + 3 + d * 2 + k, 1.2 + 5.4 + d * 2.6, sp[2] + 6.15 - d * 0.4), M.S(1.3, 0.9, 0.05)), C('#ffd77a'), 1);
  // Held im Wasser (oder auf dem Deck bei "fall")
  const hw = waveH(0, 0, t);
  if (ev === 'fall' && lt < 2.2) {
    const q = clamp(lt / 1.6, 0, 1), from = [sp[0] + 10, 17, sp[2] + 6.5], to = [0, hw - 1.6, 0];
    const p = lerp3(from, to, q); p[1] = lerp(from[1], to[1], q * q);
    if (q < 1) figure(p[0], p[1], p[2], Math.PI, t * 10, HERO, 1.05, { armsOut: true, tilt: q * 1.5, scared: true });
    if (q >= 1) splash(0, hw, 0, lt - 1.6);
  } else {
    const act = s.hero || 'tread', floatBack = act === 'float';
    if (floatBack) figure(0, hw - 1.75 + Math.sin(t * 1.2) * 0.08, 0, Math.PI * 0.85, t * 1.4, HERO, 1.05, { tread: true, lookUp: true });
    else figure(0, hw - 1.95 + Math.sin(t * 2.2) * 0.1, 0, Math.PI * 0.85, t * 3, HERO, 1.05, { tread: true, wave: act === 'point' || act === 'look_up', scared: act === 'shiver', shiver: act === 'shiver' || ev === 'cold' || ev === 'freeze', lookUp: act === 'look_up' });
    // Wasserring um den Helden
    addA(M.chain(M.T(0, hw + 0.03, 0), M.S(0.9, 0.03, 0.9)), C('#e8f7ff'), 0.35, 0.3); drawList[drawList.length - 1].mesh = sphereMesh;
  }
  // Rettung
  if (ev === 'rescue') { const q = ease(lt / Math.max(2, s.dur - 0.5)), bx = lerp(-60, -6, q), bz = lerp(-20, -3, q), bh = waveH(bx, bz, t);
    drawList.push({ m: M.chain(M.T(bx, bh - 0.2, bz), M.RY(-0.4), M.RZ(Math.sin(t * 1.5) * 0.05)), col: [1, 1, 1], emi: 0, mesh: boatMesh });
    if (lt > s.dur * 0.5) lifebuoy(-1.6, waveH(-1.6, -1.2, t) + 0.1, -1.2); }
  // Suchscheinwerfer nachts
  if (night && ev !== 'fall') { const a = Math.sin(t * 0.4) * 0.5; addA(M.chain(M.T(sp[0] - 18, 17, sp[2] + 4), M.RY(-0.9 + a), M.RZ(-0.42), M.T(0, -0.6, 0), M.S(70, 1.2, 1.2)), C('#fff6c8'), 0.22, 1); }
  // Haiflossen
  if (ev === 'shark') for (let i = 0; i < 2; i++) { const a = t * 0.6 + i * Math.PI, r = 9 - lt * 0.6; const fx = Math.cos(a) * r, fz = Math.sin(a) * r; add(M.chain(M.T(fx, waveH(fx, fz, t) - 0.2, fz), M.RY(-a), M.S(0.25, 1.4, 1.0)), C('#4a5560')); }
  // Regen
  if (ev === 'storm') rain(camState.at[0], camState.at[2], t, 220);
}
const boatMesh = (() => { const a = [], o = C('#e8641c'), w = C('#f4f6f8'), d = C('#2c3e50');
  pushBox(a, M.chain(M.T(0.6, 0, 0), M.S(7, 1.4, 3.2)), o);
  pushTri(a, M.ident(), [-2.9, 0, 1.6], [-5.2, 1.4, 0], [-2.9, 1.4, 1.6], o); pushTri(a, M.ident(), [-2.9, 0, -1.6], [-2.9, 1.4, -1.6], [-5.2, 1.4, 0], o); pushTri(a, M.ident(), [-2.9, 1.4, 1.6], [-5.2, 1.4, 0], [-2.9, 1.4, -1.6], C('#d4d8dc'));
  pushBox(a, M.chain(M.T(1.2, 1.4, 0), M.S(3, 1.6, 2.6)), w); pushBox(a, M.chain(M.T(1.2, 2.2, 1.31), M.S(2.4, 0.6, 0.04)), d); pushBox(a, M.chain(M.T(-0.31, 2.2, 0), M.S(0.04, 0.6, 2.2)), d);
  pushBox(a, M.chain(M.T(1.2, 3.0, 0), M.S(0.2, 0.8, 0.2)), C('#3a3a3a')); pushBox(a, M.chain(M.T(1.2, 3.8, 0), M.S(0.5, 0.25, 0.5)), C('#ff3b3b'));
  return vao(a); })();
function lifebuoy(x, y, z) { for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; add(M.chain(M.T(x + Math.cos(a) * 0.55, y, z + Math.sin(a) * 0.55), M.RY(-a), M.S(0.24, 0.24, 0.32)), i % 3 ? C('#ff6b1a') : C('#ffffff')); } }
function splash(x, y, z, a) { if (a > 1.6) return; for (let i = 0; i < 16; i++) { const an = i * 2.4, sp = 3 + (i % 3); const px = x + Math.cos(an) * sp * a, pz = z + Math.sin(an) * sp * a, py = y + 6 * a - 9 * a * a; if (py < y - 0.5) continue; addA(M.chain(M.T(px, py, pz), M.S(0.35, 0.35, 0.35)), C('#e8f7ff'), 0.8, 0.5); drawList[drawList.length - 1].mesh = sphereMesh; } }
function rain(cx, cz, t, n) { const e = camState.eye, at = camState.at; const fx = at[0] - e[0], fz = at[2] - e[2], fl = Math.hypot(fx, fz) || 1; const ox = e[0] + fx / fl * 14, oz = e[2] + fz / fl * 14; for (let j = 0; j < n; j++) { const x = ox + ((j * 37.1) % 36) - 18, z = oz + ((j * 53.7) % 36) - 18, y = e[1] + 14 - ((t * 26 + j * 7.3) % 30); if (Math.hypot(x - e[0], z - e[2]) < 7) continue; addA(M.chain(M.T(x, y, z), M.RZ(0.12), M.S(0.03, 1.3, 0.03)), C('#e6f1fb'), 0.38, 0.4); } }

// ---------- Kameras der neuen Welten ----------
function cameraNew(world, kind, t, s, lt, k, e) {
  if (world === 'home') {
    const H = homeHero(t, s, lt), hp = H.pos, head = H.lie ? [hp[0], hp[1] + 0.6, hp[2] - 2.3] : H.sit ? [hp[0], 2.2, hp[2]] : [hp[0], 2.3, hp[2]];
    const wide = { eye: [12.5, 10.5, 14.5], at: [0, 1.2, -1], fov: 44 };
    // Nahaufnahmen immer von der offenen Seite (vorne rechts), damit keine Möbel/Wände im Bild stehen
    const dir = norm(H.lie ? [0.35, 1.0, 0.3] : (H.camDir || [0.62, 0.32, 0.72])), dist = H.lie ? 6.2 : 5.6;
    const front = [head[0] + dir[0] * dist, head[1] + dir[1] * dist, head[2] + dir[2] * dist];
    let c;
    switch (kind) {
      case 'drone_descend': c = { eye: lerp3([16, 17, 18], [hp[0] + 6, 5.5, hp[2] + 7], e), at: lerp3([0, 0, -1], head, e), fov: 46 }; break;
      case 'drone_orbit': { const a = 0.35 + k * 0.7; c = { eye: [Math.sin(a) * 17, 11, Math.cos(a) * 17], at: [0, 1.4, -1], fov: 44 }; break; }
      case 'flyover': c = { eye: [lerp(-2, 12, k), 9, 13], at: [lerp(-4, 3, k), 1.2, -2], fov: 48 }; break;
      case 'street_follow': c = { eye: [hp[0] + 4.2, 3.6, hp[2] + 5.2], at: [hp[0], 1.4, hp[2] - 0.5], fov: 46 }; break;
      case 'closeup_hero': c = { eye: front, at: [head[0], head[1] - 0.35, head[2]], fov: 38 }; break;
      case 'frog_up': { const fd = H.camDir || [0.45, 0, 0.9]; c = { eye: [hp[0] + fd[0] * 4.6, 0.8, hp[2] + fd[2] * 4.6], at: [hp[0], H.lie ? 1.2 : 2.4, hp[2] - 0.3], fov: 54 }; break; }
      case 'pullback_wide': c = { eye: lerp3(front, wide.eye, e), at: lerp3(head, wide.at, e), fov: lerp(38, 44, e) }; break;
      default: c = wide;
    }
    // nie hinter die Wände
    c.eye = [Math.max(c.eye[0], -6.8), c.eye[1], Math.max(c.eye[2], -4.8)];
    return c;
  }
  if (world === 'body') {
    const f = organWorld(s.organ || 'body'), wide = { eye: [0, 7, 24], at: [0, 6, 0], fov: 46 };
    const close = { eye: [f[0] + 2.4, f[1] + 1.0, f[2] + 9.5], at: f, fov: 38 };
    switch (kind) {
      case 'closeup_hero': case 'street_follow': return { eye: [close.eye[0] + Math.sin(lt * 0.3) * 0.8, close.eye[1], close.eye[2]], at: close.at, fov: close.fov };
      case 'drone_orbit': { const a = -0.6 + k * 1.2, r = 18; return { eye: [f[0] + Math.sin(a) * r, f[1] + 2, f[2] + Math.cos(a) * r], at: f, fov: 42 }; }
      case 'drone_descend': return { eye: lerp3([6, 16, 22], close.eye, e), at: lerp3([0, 6, 0], f, e), fov: lerp(46, 36, e) };
      case 'frog_up': return { eye: [2, 1.2, 8], at: [0, 8, 0], fov: 56 };
      case 'flyover': return { eye: [lerp(-8, 8, k), f[1] + 1, 9], at: f, fov: 42 };
      case 'pullback_wide': return { eye: lerp3(close.eye, wide.eye, e), at: lerp3(f, wide.at, e), fov: lerp(36, 46, e) };
      default: return wide;
    }
  }
  if (world === 'core') return cameraCore(kind, t, s, lt, k, e);
  if (world === 'dunes' || world === 'mars') return cameraDunes(kind, t, s, lt, k, e);
  if (world === 'sea') {
    const hw = waveH(0, 0, t), sp = SHIP_POS(t);
    if (s.event === 'fall' && lt < 2.6) { const q = clamp(lt / 1.6, 0, 1), from = [sp[0] + 10, 17, sp[2] + 6.5], to = [0, hw - 1.6, 0]; const fp = lerp3(from, to, q); fp[1] = lerp(from[1], to[1], q * q); const c0 = { eye: [fp[0] + 9, Math.max(fp[1] + 2.5, hw + 1.5), fp[2] + 16], at: fp, fov: 50 }; const wh0 = waveH(c0.eye[0], c0.eye[2], t); if (c0.eye[1] < wh0 + 0.9) c0.eye[1] = wh0 + 0.9; return c0; }
    let c;
    switch (kind) {
      case 'closeup_hero': c = { eye: [3.0, hw + 1.5, 6.2], at: [0, hw + 0.3, 0], fov: 40 }; break;
      case 'street_follow': c = { eye: [3.5, hw + 2.6, 8], at: [-4, hw + 1, -6], fov: 50 }; break;
      case 'frog_up': c = { eye: [3, hw + 1.0, 6], at: [sp[0] + 10, 12, sp[2]], fov: 58 }; break;
      case 'drone_descend': c = { eye: lerp3([40, 70, 60], [8, hw + 6, 12], e), at: lerp3([sp[0] * 0.5, 0, sp[2] * 0.5], [0, hw, 0], e), fov: 50 }; break;
      case 'drone_orbit': { const a = 0.3 + k * 0.9; c = { eye: [Math.sin(a) * 15, 8, Math.cos(a) * 15], at: [0, 0, -3], fov: 48 }; break; }
      case 'flyover': c = { eye: [sp[0] + lerp(-20, 40, k), 30, sp[2] + 50], at: [sp[0] + lerp(-10, 20, k), 6, sp[2]], fov: 50 }; break;
      case 'pullback_wide': c = { eye: lerp3([4.5, hw + 2.4, 8.5], [40, 45, 70], e), at: lerp3([0, hw + 0.5, 0], [-10, 0, -20], e), fov: 48 }; break;
      default: c = { eye: [20, 10, 28], at: [-8, 2, -12], fov: 50 };
    }
    const wh = waveH(c.eye[0], c.eye[2], t); if (c.eye[1] < wh + 0.9) c.eye[1] = wh + 0.9;
    return c;
  }
  return null;
}
// Stimmungen für die neuen Welten
const NEW_MOODS = {
  room: { top: '#2b2f3a', bot: '#4a5160', sunCol: [1.05, 0.98, 0.9], amb: [0.62, 0.6, 0.58], fog: '#4a5160', fogD: 0.0 },
  room_night: { top: '#0b0f1c', bot: '#1a2236', sunCol: [0.35, 0.38, 0.55], amb: [0.28, 0.27, 0.36], fog: '#1a2236', fogD: 0.0 },
  lab: { top: '#04070f', bot: '#0e2038', sunCol: [0.7, 0.85, 1.0], amb: [0.45, 0.55, 0.7], fog: '#0e2038', fogD: 0.004 },
  sea_day: { top: '#4f93cf', bot: '#cfe6f5', sunCol: [1.05, 1.0, 0.92], amb: [0.55, 0.6, 0.68], fog: '#bcd9ec', fogD: 0.0035 },
  sea_night: { top: '#03060f', bot: '#14213d', sunCol: [0.3, 0.36, 0.55], amb: [0.2, 0.24, 0.36], fog: '#0e1830', fogD: 0.0055 },
  sea_storm: { top: '#3b444f', bot: '#7d8894', sunCol: [0.6, 0.64, 0.7], amb: [0.42, 0.46, 0.52], fog: '#6f7a86', fogD: 0.007 }
};
function newMoodOf(s) {
  const w = s.world, ev = s.event || 'none', night = ev === 'darkness' || ev === 'sun_gone' || s.mood === 'night';
  if (w === 'home') return night ? 'room_night' : 'room';
  if (w === 'body') return 'lab';
  if (w === 'sea') return ev === 'storm' ? 'sea_storm' : night ? 'sea_night' : 'sea_day';
  if (w === 'core') return 'core';
  if (w === 'mars') return 'mars';
  if (w === 'dunes') return ev === 'heat' ? 'dunes_heat' : (ev === 'storm' ? 'storm' : 'dunes');
  if (ev === 'tsunami') return 'tsunami';
  if (['rain','lightning','storm'].includes(ev)) return 'storm';
  if (ev === 'volcano') return 'volcano';
  return null;
}

// =====================================================================
//  ZUSATZ-EREIGNISSE IN DER STADT: Regen, Blitz, Vulkan, Tsunami, Treibsand
// =====================================================================
const volcanoMesh = (() => {
  const a = [], rock = C('#5b4a42'), dark = C('#3e322d'), n = 10, R = 60, Rt = 12, Hh = 55;
  for (let i = 0; i < n; i++) {
    const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, j = (i % 2 ? 1 : 0.92);
    const p0 = [Math.cos(a0) * R, 0, Math.sin(a0) * R], p1 = [Math.cos(a1) * R, 0, Math.sin(a1) * R];
    const q0 = [Math.cos(a0) * Rt * j, Hh, Math.sin(a0) * Rt * j], q1 = [Math.cos(a1) * Rt, Hh, Math.sin(a1) * Rt];
    pushTri(a, M.ident(), p0, q0, q1, i % 2 ? rock : dark); pushTri(a, M.ident(), p0, q1, p1, i % 2 ? rock : dark);
    pushTri(a, M.ident(), q0, [0, Hh - 6, 0], q1, C('#2a201c'));
  }
  return vao(a);
})();
function heroSink(t, s) { return (s.event === 'quicksand') ? Math.min((t - s.start) * 0.32, 1.7) : 0; }
function cityExtras(t, s, lt, hp, world) {
  const ev = s.event || 'none';
  // Regen (auch Blitz und Tsunami bringen Regen)
  if (ev === 'rain' || ev === 'lightning' || ev === 'tsunami' || ev === 'storm') rain(hp[0], hp[2] - 10, t, 320);
  // Blitz: alle ~2,5 s ein Einschlag in der Nähe
  if (ev === 'lightning') { const cyc = (lt + 0.4) % 2.6; if (cyc < 0.25) { const n = Math.floor((lt + 0.4) / 2.6), bx = hp[0] + Math.sin(n * 7.1) * 25, bz = hp[2] - 25 - (n % 3) * 12; let y = 80, x = bx, z = bz; for (let i = 0; i < 9; i++) { const ny = y - 9.5, nx = bx + Math.sin(i * 3.7 + n) * 3, nz = bz + Math.cos(i * 2.3 + n) * 2; const mx = (x + nx) / 2, my = (y + ny) / 2, mz = (z + nz) / 2, len = Math.hypot(nx - x, ny - y, nz - z); add(M.chain(M.T(mx, my - len / 2, mz), M.RZ(Math.atan2(nx - x, ny - y) * -1), M.S(0.5, len, 0.5)), C('#f4f7ff'), 1); x = nx; y = ny; z = nz; } } }
  // Vulkan im Hintergrund
  if (ev === 'volcano') {
    const vx = HERO_X - 3.4, vz = hp[2] - 270, VS = 1.6;
    drawList.push({ m: M.chain(M.T(vx, 0, vz), M.S(VS, VS, VS)), col: [1, 1, 1], emi: 0, mesh: volcanoMesh });
    add(M.chain(M.T(vx, 49.5 * VS, vz), M.S(20 * VS, 1.5, 20 * VS)), C('#ff5a1a'), 1); drawList[drawList.length - 1].mesh = sphereMesh;
    for (let k = 0; k < 5; k++) { const a = k * 1.26 + 0.3; const L = Math.min(1, lt / 4) * 50; add(M.chain(M.T(vx + Math.cos(a) * 14 * VS, 54 * VS, vz + Math.sin(a) * 14 * VS), M.RY(-a), M.RZ(-0.82), M.T(0, -L * VS, 0), M.S(3.5, L * VS, 2)), C('#ff7a1a'), 1); }
    for (let j = 0; j < 12; j++) { const q = ((lt * 0.18 + j / 12) % 1), r = 8 + q * 40; add(M.chain(M.T(vx + Math.sin(j * 2.1) * q * 40, 90 + q * 120, vz + Math.cos(j * 1.7) * q * 30), M.S(r * 1.4, r * 1.1, r * 1.4)), j % 2 ? C('#3a3433') : C('#5a5250')); drawList[drawList.length - 1].mesh = sphereMesh; }
    for (let j = 0; j < 10; j++) { const q = ((lt * 0.6 + j * 0.37) % 2.2); const bx = vx + Math.cos(j * 2.4) * q * 28, bz = vz + Math.sin(j * 2.4) * q * 28 + q * 30, by = 88 + 60 * q - 18 * q * q; if (by > 0) { add(M.chain(M.T(bx, by, bz), M.S(2.2, 2.2, 2.2)), C('#ff9a2a'), 1); drawList[drawList.length - 1].mesh = sphereMesh; } }
  }
  // Tsunami-Welle rollt auf die Stadt zu
  if (ev === 'tsunami') {
    const q = ease(lt / Math.max(2, s.dur)), wz = hp[2] - lerp(260, 50, q), Hh = lerp(40, 68, q);
    add(M.chain(M.T(hp[0], 0, wz), M.S(420, Hh, 26)), C('#2a6a99'));
    add(M.chain(M.T(hp[0], 0, wz + 13.2), M.S(420, Hh * 0.9, 0.5)), C('#4a9ccc'));
    add(M.chain(M.T(hp[0], Hh * 0.55, wz + 12), M.RX(-0.5), M.S(420, Hh * 0.5, 10)), C('#3f86b8'));
    add(M.chain(M.T(hp[0], Hh, wz + 5), M.S(420, 3, 16)), C('#eaf6ff'), 0.4);
    for (let j = 0; j < 30; j++) { const x = hp[0] - 120 + j * 8.3, y = Hh + 2 + Math.sin(t * 3 + j) * 2; add(M.chain(M.T(x, y, wz + 8 + Math.sin(j) * 3), M.S(4, 2.5, 4)), C('#ffffff'), 0.3); drawList[drawList.length - 1].mesh = sphereMesh; }
  }
  // Treibsand: dunkle, nasse Sandmulde um den Helden
  if (ev === 'quicksand') { add(M.chain(M.T(hp[0], 0.02, hp[2]), M.S(4.2, 0.05, 4.2)), C('#8a6a3a')); drawList[drawList.length - 1].mesh = sphereMesh; add(M.chain(M.T(hp[0], 0.04, hp[2]), M.S(2.4, 0.05, 2.4)), C('#6e5530')); drawList[drawList.length - 1].mesh = sphereMesh; }
}

// =====================================================================
//  ERD-QUERSCHNITT (core): halbe Erde mit Schichten und Tunnel
// =====================================================================
const NEW_WORLDS2 = ['core'];
NEW_WORLDS.push('core');
function buildCore() {
  const st = [], R = 30;
  const land = C('#5aa469'), sea = C('#2f78b5');
  ICO.forEach((tr, i) => { const cx = (tr[0][0] + tr[1][0] + tr[2][0]) / 3; if (cx > 0.02) return; pushTri(st, M.S(R, R, R), tr[0], tr[1], tr[2], (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1 > 0.6 ? land : sea); });
  // Schnittfläche: Schichten als flache Scheiben (Kugel stark abgeflacht in x)
  const disc = (r, col, dx) => pushSphere(st, M.chain(M.T(dx, 0, 0), M.S(0.2, r, r)), () => col);
  disc(R * 0.995, C('#8a5a3a'), 0.05); disc(R * 0.93, C('#d2552a'), 0.1); disc(R * 0.55, C('#f29a2e'), 0.15); disc(R * 0.33, C('#ffe27a'), 0.2);
  return vao(st);
}
function coreHero(t, s, lt) {
  // Fallweg durch den Tunnel: von oben (y=30) durch die Mitte nach unten
  const q = clamp((t - (s.coreStart ?? s.start)) / Math.max(4, s.coreDur ?? s.dur), 0, 1);
  return { y: lerp(31, -31, s.hero === 'float' ? 0.5 : q) };
}
function drawCore(t, s, lt) {
  for (let j = 0; j < 220; j++) { const a = j * 2.39996, e = ((j * 0.618) % 1) * 2 - 1, r = 400; add(M.chain(M.T(Math.cos(a) * Math.sqrt(1 - e * e) * r, e * r, Math.sin(a) * Math.sqrt(1 - e * e) * r), M.S(1.6, 1.6, 1.6)), C('#ffffff'), 1); }
  // Glühen des Kerns
  add(M.chain(M.T(0.3, 0, 0), M.S(0.1, 10.2 + Math.sin(t * 3) * 0.3, 10.2 + Math.sin(t * 3) * 0.3)), C('#ffd25a'), 0.55); drawList[drawList.length - 1].mesh = sphereMesh;
  // Tunnel
  add(M.chain(M.T(0.36, -30.5, 0), M.S(0.04, 61, 0.8)), C('#3b1d10'));
  { const Hc = coreHero(t, s, lt); for (let j = 0; j < 10; j++) { const yy = Hc.y + 4 - ((t * 18 + j * 1.3) % 10); addA(M.chain(M.T(0.9 + (j % 3) * 0.3, yy, -1.5 + (j % 5) * 0.75), M.S(0.015, 0.6, 0.015)), C('#ffffff'), 0.3, 1); } }
  const H = coreHero(t, s, lt);
  figure(0.6, H.y - 1.2, 0, Math.PI / 2, t * 6, HERO, 0.9, { armsOut: true, scared: true, tilt: Math.sin(t * 1.5) * 0.3 });
}
function cameraCore(kind, t, s, lt, k, e) {
  const H = coreHero(t, s, lt);
  switch (kind) {
    case 'closeup_hero': case 'street_follow': return { eye: [9, H.y + 1, 4], at: [0.6, H.y, 0], fov: 40 };
    case 'pullback_wide': return { eye: lerp3([10, H.y + 1, 5], [95, 10, 45], e), at: lerp3([0.6, H.y, 0], [0, 0, 0], e), fov: 46 };
    case 'drone_descend': return { eye: lerp3([95, 40, 60], [14, H.y + 2, 6], e), at: lerp3([0, 0, 0], [0.6, H.y, 0], e), fov: 46 };
    case 'frog_up': return { eye: [8, H.y - 6, 3], at: [0.6, H.y + 4, 0], fov: 52 };
    default: return { eye: [90, 18, 40], at: [0, 0, 0], fov: 46 };
  }
}
// Fallzeit über mehrere aufeinanderfolgende core-Szenen verteilen
{ let i = 0; while (i < SC.length) { if (SC[i].world === 'core') { let j = i; while (j + 1 < SC.length && SC[j + 1].world === 'core') j++; const st0 = SC[i].start, du = SC[j].start + SC[j].dur - st0; for (let k2 = i; k2 <= j; k2++) { SC[k2].coreStart = st0; SC[k2].coreDur = du; } i = j + 1; } else i++; } }
NEW_MOODS.tsunami = { top: '#4b5866', bot: '#9aa7b3', sunCol: [0.75, 0.8, 0.86], amb: [0.5, 0.54, 0.6], fog: '#8d99a6', fogD: 0.0024 };
NEW_MOODS.volcano = { top: '#1a0606', bot: '#d4532a', sunCol: [1.15, 0.55, 0.35], amb: [0.5, 0.32, 0.3], fog: '#7a2e1c', fogD: 0.0022 };
NEW_MOODS.core = { top: '#000000', bot: '#05060c', sunCol: [1.15, 1.1, 1.0], amb: [0.5, 0.5, 0.55], fog: '#000000', fogD: 0.0 };

// =====================================================================
//  WÜSTE OHNE STADT (dunes) und MARS (mars): Dünen, Kakteen/Felsen, Treibsand
// =====================================================================
NEW_WORLDS.push('dunes', 'mars');
function buildDunes(mars) {
  const st = [], sand = C(mars ? '#c1562f' : '#e2bf7d'), sand2 = C(mars ? '#a8462a' : '#d4ab68'), rockC = C(mars ? '#6e3020' : '#9a8463');
  const keep = seed; seed = 11;
  pushBox(st, M.chain(M.T(0, -0.3, 0), M.S(1200, 0.3, 1200)), sand);
  for (let i = 0; i < 70; i++) { const x = (rnd() - 0.5) * 500, z = -rnd() * 520 + 60, r = 18 + rnd() * 40; if (Math.abs(x) < 9) continue; pushSphere(st, M.chain(M.T(x, -r * 0.82, z), M.S(r * 1.6, r, r)), () => (i % 2 ? sand : sand2)); }
  for (let i = 0; i < 45; i++) { const x = (rnd() - 0.5) * 160, z = -rnd() * 300 + 30; if (Math.abs(x) < 5) continue; const s2 = 0.5 + rnd() * 1.6;
    if (!mars && i % 3 === 0) { const g = C('#5f8f45'); pushBox(st, M.chain(M.T(x, 0, z), M.S(0.7 * s2, 4 * s2, 0.7 * s2)), g); pushBox(st, M.chain(M.T(x + 0.9 * s2, 1.6 * s2, z), M.S(0.5 * s2, 1.6 * s2, 0.5 * s2)), g); pushBox(st, M.chain(M.T(x + 0.55 * s2, 1.6 * s2, z), M.S(0.9 * s2, 0.4 * s2, 0.45 * s2)), g); }
    else pushSphere(st, M.chain(M.T(x, 0.2, z), M.RY(rnd() * 3), M.S(1.4 * s2, 0.9 * s2, 1.1 * s2)), () => rockC); }
  if (mars) { pushSphere(st, M.chain(M.T(-14, 0, -30), M.S(7, 7, 7)), () => C('#eef1f4')); pushBox(st, M.chain(M.T(-14, 0, -22.8), M.S(2.4, 2.6, 1.2)), C('#cfd6dd')); pushBox(st, M.chain(M.T(10, 0.6, -18), M.S(4.5, 1.6, 2.8)), C('#e9ecef')); for (const [dx, dz] of [[-1.6, 1.5], [1.6, 1.5], [-1.6, -1.5], [1.6, -1.5]]) pushBox(st, M.chain(M.T(10 + dx, 0, -18 + dz), M.S(0.9, 1.0, 0.5)), C('#333333')); }
  seed = keep; return vao(st);
}
function dunesHero(t) { return [0, 0, (heroZ[fIdx(t)] - 92)]; }
function drawDunes(t, s, lt, mars) {
  const ev = s.event || 'none', hp = dunesHero(t), act = s.hero || 'walk';
  const sink = heroSink(t, s);
  if (ev === 'quicksand') { add(M.chain(M.T(hp[0], 0.01, hp[2]), M.S(4.5, 0.05, 4.5)), C('#9a7440')); drawList[drawList.length - 1].mesh = sphereMesh; add(M.chain(M.T(hp[0], 0.03, hp[2]), M.S(2.6, 0.05, 2.6)), C('#7a5a2e')); drawList[drawList.length - 1].mesh = sphereMesh; }
  const moving = ['walk', 'run'].includes(act) && ev !== 'quicksand';
  figure(hp[0], -sink, hp[2], Math.PI, heroPh[fIdx(t)], mars ? { shirt: C('#eef1f4'), pants: C('#dfe4e8'), skin: HERO.skin, hair: HERO.hair } : HERO, 1.05, { amp: moving ? heroAmp[fIdx(t)] : 0, lookUp: act === 'look_up', armUp: act === 'point', shiver: act === 'shiver', scared: act === 'shiver' || ev === 'quicksand', armsOut: ev === 'quicksand' && lt > 1.5 });
  if (mars) { addA(M.chain(M.T(hp[0], 2.35 - sink, hp[2]), M.S(0.55, 0.55, 0.55)), C('#bfe6ff'), 0.35, 0.3); drawList[drawList.length - 1].mesh = sphereMesh; add(M.chain(M.T(hp[0], 1.1 - sink, hp[2] + 0.35), M.S(0.7, 0.8, 0.3)), C('#c9cfd6')); }
  if (ev === 'heat' && !mars) for (let j = 0; j < 30; j++) { const q = ((lt * 0.4 + j / 30) % 1); addA(M.chain(M.T(hp[0] + Math.sin(j * 2.3) * 12, q * 6, hp[2] - 8 + Math.cos(j * 1.7) * 10), M.S(1.5, 0.06, 0.06)), C('#fff2c4'), 0.25 * (1 - q), 0.5); }
  if (ev === 'storm' || ev === 'tornado') for (let j = 0; j < 160; j++) { const x = hp[0] + ((j * 37.1 + t * 40) % 60) - 30, z = hp[2] + ((j * 53.7) % 40) - 30, y = (j * 0.37) % 6; addA(M.chain(M.T(x, y, z), M.S(0.5, 0.08, 0.08)), C(mars ? '#d8784a' : '#e8cf9a'), 0.5); }
}
function cameraDunes(kind, t, s, lt, k, e) {
  const hp = dunesHero(t), sink = heroSink(t, s), hy = 2.2 - sink;
  switch (kind) {
    case 'closeup_hero': return { eye: [hp[0] - 2.2, hy + 0.3, hp[2] - 4.2], at: [hp[0], hy - 0.2, hp[2]], fov: 42 };
    case 'street_follow': return { eye: [hp[0] - 2.6, 3.4, hp[2] + 9], at: [hp[0], 1.8, hp[2] - 8], fov: 48 };
    case 'frog_up': return { eye: [hp[0] - 2, 0.6, hp[2] + 6], at: [hp[0], 3.5, hp[2] - 6], fov: 56 };
    case 'drone_descend': return { eye: lerp3([60, 70, hp[2] + 80], [hp[0] - 4, 4, hp[2] - 7], e), at: lerp3([0, 0, hp[2] - 20], [hp[0], hy - 0.3, hp[2]], e), fov: 48 };
    case 'drone_orbit': { const a = -0.8 + k * 1.2; return { eye: [hp[0] + Math.sin(a) * 18, 9, hp[2] + Math.cos(a) * 18], at: [hp[0], 1, hp[2]], fov: 48 }; }
    case 'flyover': return { eye: [hp[0] - 25 + k * 50, 22, hp[2] + 20], at: [hp[0], 0, hp[2] - 20], fov: 52 };
    case 'pullback_wide': return { eye: lerp3([hp[0] - 2, hy + 0.5, hp[2] - 4.5], [hp[0] + 35, 30, hp[2] + 55], e), at: lerp3([hp[0], hy - 0.2, hp[2]], [hp[0], 0, hp[2] - 10], e), fov: 48 };
    default: return { eye: [hp[0] + 18, 10, hp[2] + 24], at: [hp[0], 1, hp[2] - 6], fov: 48 };
  }
}
NEW_MOODS.dunes = { top: '#5aa0e0', bot: '#f5dcae', sunCol: [1.2, 1.05, 0.85], amb: [0.62, 0.56, 0.5], fog: '#f0d9b0', fogD: 0.0028 };
NEW_MOODS.dunes_heat = { top: '#e08a3a', bot: '#ffd9a0', sunCol: [1.3, 0.95, 0.65], amb: [0.66, 0.52, 0.42], fog: '#f2c58a', fogD: 0.0045 };
NEW_MOODS.mars = { top: '#2a1a1a', bot: '#d38a5c', sunCol: [1.1, 0.85, 0.7], amb: [0.55, 0.4, 0.35], fog: '#c27a52', fogD: 0.0035 };
