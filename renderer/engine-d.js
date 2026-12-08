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
  muscles: [0.6, 1.5, 0], bones: [0, 1.6, 0], blood: [0, 1.6, 0], eyes: [0, 2.4, 0.3], teeth: [0, 2.24, 0.3], skin: [0, 1.6, 0.25], body: [0, 1.4, 0]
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
  add(M.chain(M.T(0, 0.15, 0), M.S(8.4, 0.05, 8.4)), C('#3fd0ff'), 0.8); drawList[drawList.length - 1].mesh = sphereMesh;
  // Skelett
  const bone = C('#f2efe6'), ba = focus === 'bones' ? 1 : 0.55;
  addA(B(M.chain(M.T(0, 1.05, -0.12), M.S(0.09, 1.05, 0.09))), bone, ba, focus === 'bones' ? 0.4 : 0);
  for (let r = 0; r < 6; r++) addA(B(M.chain(M.T(0, 1.5 + r * 0.09, -0.02), M.S(0.66 - Math.abs(r - 2.5) * 0.04, 0.035, 0.32))), bone, ba * 0.8, 0);
