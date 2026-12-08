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
