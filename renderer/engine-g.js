// =====================================================================
//  LEBEN IN DEN WELTEN (engine-g): passende Tiere und Gegenstände
//  - jede Welt hat ihre Tiere (Steinzeit: Mammuts, Wollnashorn, Hirsche, Wölfe, ...)
//  - was der Erzähler in einer Szene sagt (fire, meat, fur, wolf, horse ...)
//    erscheint als Gegenstand/Tier direkt neben dem Helden
// =====================================================================
const gBox = (m, col, emi) => drawList.push({ m, col, emi: emi || 0 });
const gBall = (m, col, emi) => drawList.push({ m, col, emi: emi || 0, mesh: sphereMesh });

// ---------- Tiere (Blickrichtung +z, Boden y = 0, Maße in Metern) ----------
const G_ANIMALS = {
  mammoth: { H: 1.5, L: 3.4, W: 2.0, BH: 2.1, col: '#6b4a2e', hs: 1.3, hy: 0.75, sp: 0.9 },
  rhino:   { H: 0.75, L: 2.8, W: 1.3, BH: 1.2, col: '#7a6146', hs: 0.8, hy: 0.4, sp: 0.8 },
  deer:    { H: 0.95, L: 1.4, W: 0.5, BH: 0.6, col: '#a8743f', hs: 0.38, hy: 1.4, neck: 0.55, sp: 1.2 },
  reindeer:{ H: 0.95, L: 1.5, W: 0.6, BH: 0.65, col: '#8c7a66', hs: 0.4, hy: 1.35, neck: 0.5, sp: 1.1 },
  wolf:    { H: 0.55, L: 1.2, W: 0.38, BH: 0.42, col: '#7d7d82', hs: 0.34, hy: 0.7, sp: 1.6 },
  dog:     { H: 0.45, L: 0.9, W: 0.32, BH: 0.36, col: '#b07a3e', hs: 0.3, hy: 0.7, sp: 1.6 },
  horse:   { H: 1.15, L: 2.0, W: 0.6, BH: 0.8, col: '#7a4b2a', hs: 0.42, hy: 1.5, neck: 0.75, sp: 1.3 },
  cow:     { H: 0.8, L: 2.0, W: 0.9, BH: 0.9, col: '#f2efe8', hs: 0.5, hy: 0.6, sp: 0.6, spots: '#2a2a2a' },
  sheep:   { H: 0.42, L: 1.0, W: 0.7, BH: 0.6, col: '#f4f1e8', hs: 0.3, hy: 0.7, sp: 0.6, head: '#2b2622', wool: 1 },
  goat:    { H: 0.5, L: 0.95, W: 0.45, BH: 0.5, col: '#9a7b58', hs: 0.3, hy: 0.9, sp: 0.8, horns: 1 },
  boar:    { H: 0.4, L: 1.2, W: 0.55, BH: 0.55, col: '#4a3a2e', hs: 0.4, hy: 0.35, sp: 1.0 },
  camel:   { H: 1.3, L: 2.0, W: 0.7, BH: 0.8, col: '#c49a62', hs: 0.4, hy: 1.6, neck: 0.8, sp: 0.9, hump: 1 }
};
function gQuad(kind, x, z, rot, ph, move) {
  const a = G_ANIMALS[kind], b = M.chain(M.T(x, 0, z), M.RY(rot)), col = C(a.col), H = a.H, L = a.L, W = a.W, BH = a.BH;
  const bob = move ? Math.abs(Math.sin(ph)) * 0.04 * H : 0, body = M.chain(b, M.T(0, bob, 0));
  for (const fz of [L * 0.36, -L * 0.36]) for (const sx of [-W * 0.3, W * 0.3]) {
    const sw = move ? Math.sin(ph + (fz > 0 ? 0 : Math.PI) + (sx > 0 ? Math.PI : 0)) * 0.42 : 0;
    gBox(M.chain(body, M.T(sx, H, fz), M.RX(sw), M.T(0, -H, 0), M.S(W * 0.24, H + 0.05, W * 0.24)), kind === 'sheep' ? C('#2b2622') : col);
  }
  if (a.wool) gBall(M.chain(body, M.T(0, H + BH * 0.5, 0), M.S(W * 0.62, BH * 0.62, L * 0.58)), col);
  else gBox(M.chain(body, M.T(0, H * 0.92, 0), M.S(W, BH, L)), col);
  if (a.spots) for (const [sx, sz] of [[0.51, 0.3], [-0.51, -0.2], [0.51, -0.35]]) gBox(M.chain(body, M.T(sx * W, H * 0.92 + BH * 0.3, sz * L), M.S(0.04, BH * 0.45, L * 0.25)), C(a.spots));
  if (a.hump) gBall(M.chain(body, M.T(0, H + BH, -L * 0.05), M.S(W * 0.4, BH * 0.55, L * 0.22)), col);
  // Kopf (mit Hals bei Hirsch/Pferd), beim Grasen nach unten
  const graze = !move && Math.sin(ph * 0.3) > 0.2;
  const hz = L * 0.5 + a.hs * 0.35, hy = H * 0.92 + BH * (graze ? 0.1 : a.hy) * (a.neck ? 1 : 0.85);
  if (a.neck && !graze) gBox(M.chain(body, M.T(0, H * 0.92 + BH * 0.6, L * 0.42), M.RX(0.5), M.S(W * 0.4, a.neck + 0.3, W * 0.45)), col);
  const head = M.chain(body, M.T(0, hy, hz + (a.neck && !graze ? 0.25 : 0)));
  gBox(M.chain(head, M.T(0, -a.hs * 0.5, 0), M.S(a.hs * 0.8, a.hs, a.hs * (kind === 'horse' || kind === 'deer' || kind === 'reindeer' ? 1.7 : 1.15))), a.head ? C(a.head) : col);
  for (const sx of [-1, 1]) gBall(M.chain(head, M.T(sx * a.hs * 0.22, a.hs * 0.12, a.hs * 0.5), M.S(0.045, 0.045, 0.045)), C('#141414'));
  if (kind === 'mammoth') {
    for (let i = 0; i < 4; i++) gBox(M.chain(head, M.T(0, -0.4 - i * 0.42, a.hs * 0.55 + i * 0.06), M.RX(0.15 + Math.sin(ph * 0.5 + i) * 0.08), M.S(0.34 - i * 0.04, 0.46, 0.34 - i * 0.04)), col);
    for (const sx of [-0.32, 0.32]) { const t0 = M.chain(head, M.T(sx, -0.75, 0.45), M.RX(2.2)); gBox(M.chain(t0, M.S(0.13, 0.95, 0.13)), C('#f2ead8')); gBox(M.chain(t0, M.T(0, 0.9, 0), M.RX(-1.3), M.S(0.12, 0.6, 0.12)), C('#f2ead8')); gBox(M.chain(t0, M.T(0, 0.9, 0), M.RX(-1.3), M.T(0, 0.55, 0), M.RX(-0.6), M.S(0.1, 0.4, 0.1)), C('#f2ead8')); }
    for (const sx of [-0.62, 0.62]) gBox(M.chain(head, M.T(sx, -0.6, -0.1), M.S(0.12, 0.9, 0.7)), col);
    gBall(M.chain(body, M.T(0, H * 0.92 + BH, L * 0.25), M.S(W * 0.45, 0.45, L * 0.25)), col);
  }
  if (kind === 'rhino') { gBox(M.chain(head, M.T(0, -0.15, a.hs * 0.62), M.RX(-0.35), M.S(0.16, 0.6, 0.16)), C('#e9e0cc')); gBox(M.chain(head, M.T(0, -0.05, a.hs * 0.25), M.RX(-0.3), M.S(0.12, 0.35, 0.12)), C('#e9e0cc')); }
  if (kind === 'deer' || kind === 'reindeer') { const big = kind === 'reindeer' ? 1.3 : 1; for (const sx of [-1, 1]) { gBox(M.chain(head, M.T(sx * 0.12, 0.35, -0.05), M.RZ(sx * 0.4), M.S(0.05, 0.6 * big, 0.05)), C('#e8dcc4')); gBox(M.chain(head, M.T(sx * 0.28, 0.75 * big, -0.05), M.RZ(sx * 0.9), M.S(0.04, 0.35 * big, 0.04)), C('#e8dcc4')); gBox(M.chain(head, M.T(sx * 0.18, 0.6 * big, 0.05), M.RX(0.6), M.S(0.04, 0.3 * big, 0.04)), C('#e8dcc4')); } }
  if (a.horns) for (const sx of [-1, 1]) gBox(M.chain(head, M.T(sx * 0.08, 0.1, -0.05), M.RX(-0.7), M.S(0.05, 0.3, 0.05)), C('#d9cdb4'));
  if (kind === 'boar') for (const sx of [-1, 1]) gBox(M.chain(head, M.T(sx * 0.14, -0.35, a.hs * 0.55), M.RX(-0.3), M.S(0.04, 0.18, 0.04)), C('#f0e8d6'));
  if (kind === 'horse') gBox(M.chain(head, M.T(0, 0.05, -0.55), M.S(0.06, 0.55, 0.35)), C('#2a1a10'));
  if (kind === 'wolf' || kind === 'dog') for (const sx of [-1, 1]) gBox(M.chain(head, M.T(sx * 0.1, a.hs * 0.05, -0.05), M.S(0.07, 0.16, 0.05)), col);
  // Schwanz
  gBox(M.chain(body, M.T(0, H * 0.92 + BH * 0.8, -L * 0.5), M.RX(-2.4 + (move ? Math.sin(ph * 2) * 0.2 : 0)), M.S(0.08 + W * 0.05, 0.35 + L * 0.08, 0.08 + W * 0.05)), col);
}
function gChicken(x, z, rot, ph) { const b = M.chain(M.T(x, Math.abs(Math.sin(ph * 2)) * 0.03, z), M.RY(rot));
  gBall(M.chain(b, M.T(0, 0.32, 0), M.S(0.16, 0.15, 0.2)), C('#f7f3ea')); gBall(M.chain(b, M.T(0, 0.5, 0.14), M.S(0.08, 0.09, 0.08)), C('#f7f3ea'));
  gBox(M.chain(b, M.T(0, 0.56, 0.14), M.S(0.03, 0.06, 0.08)), C('#d6322a')); gBox(M.chain(b, M.T(0, 0.48, 0.23), M.S(0.04, 0.03, 0.06)), C('#f0a020'));
  for (const sx of [-0.05, 0.05]) gBox(M.chain(b, M.T(sx, 0, 0), M.S(0.025, 0.2, 0.025)), C('#f0a020')); }
function gCrab(x, z, rot, ph) { const b = M.chain(M.T(x, 0, z), M.RY(rot));
  gBall(M.chain(b, M.T(0, 0.12, 0), M.S(0.22, 0.09, 0.16)), C('#e0452c'));
  for (const sx of [-1, 1]) { gBall(M.chain(b, M.T(sx * 0.28, 0.14, 0.14), M.S(0.08, 0.06, 0.1)), C('#e0452c')); for (let i = 0; i < 3; i++) gBox(M.chain(b, M.T(sx * 0.2, 0.12, -0.08 + i * 0.08), M.RZ(sx * (1.1 + Math.sin(ph * 6 + i) * 0.25)), M.S(0.025, 0.18, 0.025)), C('#c23a24')); } }
function gFlyer(kind, x, y, z, rot, ph) { const b = M.chain(M.T(x, y, z), M.RY(rot)), flap = Math.sin(ph * (kind === 'bat' ? 14 : 8)) * 0.7;
  const col = C(kind === 'bat' ? '#2a2420' : kind === 'parrot' ? '#e8402a' : kind === 'gull' ? '#f2f2f2' : kind === 'pigeon' ? '#8a8f99' : '#3a3a40'), wing = C(kind === 'parrot' ? '#2f7fd6' : kind === 'bat' ? '#3a302a' : kind === 'gull' ? '#cfd4d8' : kind === 'pigeon' ? '#9aa1ab' : '#2a2a30');
  const s = kind === 'gull' ? 1.3 : kind === 'pigeon' ? 0.55 : 1;
  gBall(M.chain(b, M.S(0.12 * s, 0.1 * s, 0.25 * s)), col);
  for (const sx of [-1, 1]) gBox(M.chain(b, M.RZ(sx * flap), M.T(sx * 0.35 * s, 0, 0), M.S(0.6 * s, 0.03, 0.22 * s)), wing); }

// ---------- Tiere je Welt: Kreisbahnen um den Startpunkt der Szene ----------
//  [Art, Anzahl, Mitte x, Mitte z (relativ), Radius x, Radius z, Tempo, Herde?]
const G_FAUNA = {
  stoneage: [['mammoth', 3, 19, -24, 5, 10, 0.025, 1], ['rhino', 1, -26, -45, 6, 10, 0.03], ['deer', 4, 15, 6, 4, 9, 0.05, 1], ['wolf', 2, -12, -18, 3, 7, 0.08, 1], ['bird', 6, 0, -20, 14, 14, 0.12, 1]],
  snow: [['reindeer', 4, 12, -14, 3, 8, 0.04, 1], ['wolf', 3, -11, -28, 3, 8, 0.07, 1], ['bird', 5, 0, -25, 16, 12, 0.1, 1]],
  medieval: [['sheep', 6, 4.6, -6, 0.8, 5, 0.03, 1], ['chicken', 6, -4.4, -4, 0.7, 3, 0.06, 1], ['horse', 2, 2.6, -30, 0.5, 18, 0.03], ['cow', 2, -4.8, -22, 0.4, 4, 0.02], ['dog', 1, 3.2, 4, 0.6, 3, 0.09], ['bird', 5, 0, -30, 14, 12, 0.1, 1]],
  rome: [['horse', 2, 2.8, -24, 0.5, 18, 0.03], ['goat', 2, -3.6, -6, 0.5, 3, 0.04, 1], ['dog', 1, 3.4, 2, 0.5, 3, 0.09], ['chicken', 3, -3.4, -14, 0.5, 2, 0.06, 1], ['bird', 6, 0, -30, 14, 12, 0.1, 1]],
  jungle: [['boar', 2, 4.2, -10, 0.5, 6, 0.05, 1], ['parrot', 6, 0, -15, 10, 10, 0.12, 1], ['deer', 1, -4.4, -26, 0.5, 5, 0.04]],
  river: [['deer', 2, 9, 4, 2, 5, 0.04, 1], ['cow', 2, -9, 8, 1.5, 3, 0.02, 1], ['bird', 6, 0, -40, 16, 10, 0.1, 1]],
  island: [['crab', 6, 4, -4, 2, 6, 0.08], ['gull', 5, 8, -20, 14, 12, 0.1, 1]],
  beach: [['crab', 5, 1.5, -6, 0.8, 6, 0.08], ['gull', 6, 8, -20, 14, 12, 0.1, 1], ['dog', 1, -2.5, -12, 0.4, 5, 0.09]],
  cave: [['bat', 10, 0, -10, 3, 9, 0.25, 1]],
  stoneage_w: [['mammoth', 3, 19, -24, 5, 10, 0.025, 1], ['rhino', 1, -26, -45, 6, 10, 0.03], ['reindeer', 5, 14, 6, 4, 9, 0.05, 1], ['wolf', 3, -12, -18, 3, 7, 0.08, 1]],
  medieval_w: [['horse', 2, 2.6, -30, 0.5, 18, 0.03], ['dog', 1, 3.2, 4, 0.6, 3, 0.09], ['chicken', 3, -4.4, -4, 0.5, 2, 0.06, 1], ['bird', 4, 0, -30, 14, 12, 0.1, 1]],
  rome_w: [['horse', 2, 2.8, -24, 0.5, 18, 0.03], ['dog', 1, 3.4, 2, 0.5, 3, 0.09], ['goat', 2, -3.6, -6, 0.5, 3, 0.04, 1]],
  river_w: [['reindeer', 2, 9, 4, 2, 5, 0.04, 1], ['wolf', 2, -9, 8, 1.5, 3, 0.05, 1]],
  desert: [['camel', 3, 14, -20, 4, 9, 0.03, 1], ['bird', 4, 0, -25, 14, 10, 0.08, 1]]
};
const G_FLYERS = ['bird', 'parrot', 'gull', 'bat'];
function gDrawFauna(name, t, s, anchor) {
  const list = G_FAUNA[name]; if (!list) return;
  list.forEach(([kind, n, cx, cz, rx, rz, w, herd], li) => {
    for (let i = 0; i < n; i++) {
      const off = herd ? i * 0.35 : i * (6.283 / n), ang = t * w * 6.283 / Math.max(rx, rz) * 3 + off + li;
      const hx = herd ? Math.sin(i * 2.7) * (1.2 + (G_ANIMALS[kind] ? G_ANIMALS[kind].W : 0.4) * 1.6) : 0, hz = herd ? Math.cos(i * 1.9) * 1.6 : 0;
      const x = cx + Math.cos(ang) * rx + hx, z = anchor + cz + Math.sin(ang) * rz + hz;
      const rot = Math.atan2(-Math.sin(ang) * rx, Math.cos(ang) * rz), ph = t * 6 * (G_ANIMALS[kind] ? G_ANIMALS[kind].sp : 1) + i * 1.3;
      if (G_FLYERS.includes(kind)) { const y = kind === 'bat' ? 6 + Math.sin(t * 3 + i) * 1.5 : 13 + (i % 3) * 1.5 + Math.sin(t + i) * 0.6; gFlyer(kind, x, y, z, rot, ph + i); continue; }
      const move = !(kind === 'cow' || kind === 'sheep' || kind === 'goat') || Math.sin(t * 0.4 + i) > 0.3;
      if (kind === 'chicken') gChicken(x, z, rot, ph); else if (kind === 'crab') gCrab(x, z, rot + Math.PI / 2, ph); else gQuad(kind, x, z, rot, ph, move);
    }
  });
}

// ---------- Gegenstände passend zur Erzählung ----------
function gFire(x, z, t, sc) { sc = sc || 1; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; gBall(M.chain(M.T(x + Math.cos(a) * 0.7 * sc, 0.08, z + Math.sin(a) * 0.7 * sc), M.S(0.2 * sc, 0.14 * sc, 0.2 * sc)), C('#77706a')); }
  for (const r of [0.6, -0.6]) gBox(M.chain(M.T(x, 0.1, z), M.RY(r), M.RZ(1.4), M.S(0.12 * sc, 0.9 * sc, 0.12 * sc)), C('#5a3d26'));
  tFlame(x, 0.15, z, t, 0.55 * sc); }
const G_PROPS = {
  fire: (x, z, t) => gFire(x, z, t, 1),
  meat: (x, z) => { for (const sx of [-0.8, 0.8]) gBox(M.chain(M.T(x + sx, 0, z), M.S(0.1, 1.7, 0.1)), C('#6b4a2c')); gBox(M.chain(M.T(x, 1.6, z), M.RZ(Math.PI / 2), M.T(0, -0.9, 0), M.S(0.08, 1.8, 0.08)), C('#6b4a2c'));
    for (let i = 0; i < 3; i++) { gBox(M.chain(M.T(x - 0.5 + i * 0.5, 1.6, z), M.T(0, -0.55, 0), M.S(0.28, 0.5, 0.1)), C(i % 2 ? '#a8432e' : '#b85a3a')); gBox(M.chain(M.T(x - 0.5 + i * 0.5, 1.12, z), M.S(0.22, 0.06, 0.11)), C('#f1e6d0')); } },
  fur: (x, z) => { gBox(M.chain(M.T(x, 0, z), M.S(0.08, 1.5, 0.08)), C('#6b4a2c')); gBox(M.chain(M.T(x + 1.2, 0, z), M.S(0.08, 1.5, 0.08)), C('#6b4a2c')); gBox(M.chain(M.T(x + 0.6, 0.45, z), M.S(1.1, 0.95, 0.04)), C('#8a6b47')); gBox(M.chain(M.T(x + 0.6, 0.75, z + 0.03), M.S(0.6, 0.3, 0.02)), C('#a8875f')); },
  tent: (x, z) => { gTent(M.chain(M.T(x, 0, z), M.RY(x > 0 ? -1.2 : 1.2)), 1.7, 2.8, '#9a7650'); },
  tools: (x, z) => { gBox(M.chain(M.T(x, 0, z), M.S(0.9, 0.5, 0.9)), C('#7a5a3a')); gBall(M.chain(M.T(x, 0.62, z), M.RY(0.6), M.S(0.22, 0.1, 0.14)), C('#8c8a86')); gBall(M.chain(M.T(x + 0.25, 0.58, z + 0.2), M.S(0.12, 0.08, 0.1)), C('#6e6a64')); gBox(M.chain(M.T(x - 0.3, 0.5, z + 0.1), M.RZ(1.2), M.S(0.05, 0.5, 0.05)), C('#c9b48a')); },
  bones: (x, z) => { for (let i = 0; i < 4; i++) gBox(M.chain(M.T(x + Math.sin(i * 2) * 0.5, 0.06, z + Math.cos(i * 3) * 0.4), M.RY(i * 1.3), M.RZ(Math.PI / 2), M.S(0.08, 0.7, 0.08)), C('#ece4d2')); gBall(M.chain(M.T(x + 0.5, 0.2, z), M.S(0.28, 0.22, 0.32)), C('#ece4d2')); },
  wood: (x, z) => { for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) gBox(M.chain(M.T(x - 0.6 + i * 0.4 + r * 0.2, 0.18 + r * 0.32, z), M.RX(Math.PI / 2), M.T(0, -0.6, 0), M.S(0.32, 1.2, 0.32)), C(i % 2 ? '#7a5532' : '#8d6640')); },
  berries: (x, z) => { gBall(M.chain(M.T(x, 0.5, z), M.S(0.8, 0.6, 0.8)), C('#2f6b33')); for (let i = 0; i < 9; i++) gBall(M.chain(M.T(x + Math.sin(i * 2.4) * 0.6, 0.5 + Math.cos(i * 1.7) * 0.35, z + Math.cos(i * 2.4) * 0.6), M.S(0.09, 0.09, 0.09)), C(i % 2 ? '#c2263a' : '#5a2a8a')); },
  wheat: (x, z) => { gBall(M.chain(M.T(x, 0.5, z), M.S(0.9, 0.8, 0.9)), C('#d8b45a')); gBall(M.chain(M.T(x + 1.4, 0.4, z + 0.4), M.S(0.7, 0.6, 0.7)), C('#cfa84e')); },
  gold: (x, z) => { gBox(M.chain(M.T(x, 0, z), M.S(1.0, 0.55, 0.65)), C('#7a4a22')); gBox(M.chain(M.T(x, 0.55, z), M.S(1.02, 0.08, 0.67)), C('#c9a227')); for (let i = 0; i < 6; i++) gBall(M.chain(M.T(x - 0.3 + (i % 3) * 0.3, 0.68, z - 0.1 + Math.floor(i / 3) * 0.2), M.S(0.12, 0.06, 0.12)), C('#f5c518'), 0.4); },
  water: (x, z) => { gBox(M.chain(M.T(x, 0, z), M.S(0.6, 0.6, 0.6)), C('#7a5a3a')); gBox(M.chain(M.T(x, 0.5, z), M.S(0.5, 0.08, 0.5)), C('#3a8fd0'), 0.2); },
  fish: (x, z) => { for (const sx of [-0.7, 0.7]) gBox(M.chain(M.T(x + sx, 0, z), M.S(0.08, 1.3, 0.08)), C('#6b4a2c')); gBox(M.chain(M.T(x, 1.25, z), M.RZ(Math.PI / 2), M.T(0, -0.75, 0), M.S(0.06, 1.5, 0.06)), C('#6b4a2c')); for (let i = 0; i < 3; i++) gBall(M.chain(M.T(x - 0.4 + i * 0.4, 0.95, z), M.S(0.08, 0.26, 0.04)), C('#9fb3c2')); },
  bed: (x, z) => { gBox(M.chain(M.T(x, 0, z), M.S(1.0, 0.18, 2.0)), C('#d6b867')); gBox(M.chain(M.T(x, 0.18, z - 0.3), M.S(0.95, 0.06, 1.2)), C('#8a6b47')); },
  ice: (x, z) => { for (let i = 0; i < 4; i++) gBox(M.chain(M.T(x + Math.sin(i * 2) * 0.6, 0, z + Math.cos(i * 2) * 0.5), M.RY(i), M.S(0.5, 0.4 + i * 0.15, 0.5)), C('#bfe6f5'), 0.25); }
};
const gConeMesh = (() => { const a = [], n = 10, c = [1, 1, 1]; for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2; pushTri(a, M.ident(), [Math.cos(a0), 0, Math.sin(a0)], [0, 1, 0], [Math.cos(a1), 0, Math.sin(a1)], c); } return vao(a); })();
function gTent(m, r, h, col) { drawList.push({ m: M.chain(m, M.S(r, h, r)), col: C(col), emi: 0, mesh: gConeMesh }); for (let i = 0; i < 4; i++) gBox(M.chain(m, M.T(0, h * 0.85, 0), M.RY(i * 1.57), M.RX(0.35), M.S(0.06, h * 0.35, 0.06)), C('#5a3d26')); gBox(M.chain(m, M.T(0, 0, r * 0.93), M.RX(-0.55), M.S(r * 0.5, h * 0.5, 0.03)), C('#3a2818')); }
function gTentOld(m, r, h, col) { gBox(M.chain(m, M.S(0.06, h * 1.15, 0.06)), C('#5a3d26')); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; gBox(M.chain(m, M.RY(a), M.T(0, 0, r * 0.5), M.RX(-Math.atan2(r, h)), M.S(r * 1.05, Math.hypot(r, h), 0.05)), C(i % 2 ? col : '#86643f')); } }
// Wörter → Gegenstände / Tiere
const G_PROP_WORDS = [
  [/\b(fire|fires|flame|hearth|campfire|burn|warm|warmth|heat)\b/i, 'fire'], [/\b(meat|hunt|hunted|hunting|food|fat|eat|ate|meal|dried)\b/i, 'meat'],
  [/\b(fur|furs|skin|skins|hide|hides|clothes|clothing|coat|wool)\b/i, 'fur'], [/\b(tent|tents|shelter|hut|huts|home|house)\b/i, 'tent'],
  [/\b(tool|tools|stone|flint|axe|knife)\b/i, 'tools'], [/\b(bone|bones|skull|dead|die|died)\b/i, 'bones'], [/\b(wood|firewood|log|logs|tree|trees)\b/i, 'wood'],
  [/\b(berry|berries|fruit|plants?|nuts?)\b/i, 'berries'], [/\b(wheat|bread|farm|farmer|farming|harvest|grain|hay)\b/i, 'wheat'], [/\b(gold|coin|coins|money|rich|treasure|tax|taxes)\b/i, 'gold'],
  [/\b(water|drink|well|thirst|thirsty)\b/i, 'water'], [/\b(fish|fishing)\b/i, 'fish'], [/\b(sleep|slept|bed|night|rest)\b/i, 'bed'], [/\b(ice|frozen|freeze|frost)\b/i, 'ice']
];
const G_ANIMAL_WORDS = [[/\bmammoths?\b/i, 'mammoth'], [/\brhinos?\b/i, 'rhino'], [/\b(deer|elk|stag)\b/i, 'deer'], [/\breindeer\b/i, 'reindeer'], [/\b(wolf|wolves)\b/i, 'wolf'], [/\bdogs?\b/i, 'dog'], [/\bhorses?\b/i, 'horse'], [/\b(cow|cows|cattle)\b/i, 'cow'], [/\bsheep\b/i, 'sheep'], [/\bgoats?\b/i, 'goat'], [/\b(boar|boars|pigs?)\b/i, 'boar'], [/\bcamels?\b/i, 'camel']];
const G_SCENE = SC.map(s => {
  const txt = WORDS.filter(w => w.start >= s.start - 0.1 && w.start < s.start + s.dur).map(w => w.w).join(' ') + ' ' + (s.key || '');
  const props = [], animals = [];
  for (const [re, k] of G_PROP_WORDS) if (re.test(txt) && !props.includes(k)) props.push(k);
  for (const [re, k] of G_ANIMAL_WORDS) if (re.test(txt) && !animals.includes(k)) animals.push(k);
  return { props: props.slice(0, 3), animals: animals.slice(0, 2) };
});
// feste Lager-Deko der Steinzeit (Fellzelte, Trockengestell, Knochen) entlang des Weges
const G_CAMP = { stoneage: [['tent', 7, -4], ['meat', -4.5, -9], ['bones', 4, -20], ['tent', -8, -30], ['fur', 5, -38], ['wood', -4.5, -48], ['tent', 8, -60], ['bones', -5, -72], ['fur', 4.5, -86], ['tent', -7.5, -98]],
  medieval: [['wood', 4, -3], ['wheat', -5.5, -16], ['water', 4.2, -34], ['wheat', -5.2, -58], ['wood', 4.4, -80]],
  snow: [['wood', 4, -10], ['ice', -5, -30], ['wood', 5, -60]], jungle: [['berries', 4, -6], ['berries', -4.5, -30], ['water', 4, -55]],
  island: [['wood', -5, -8], ['fish', -4, -26], ['water', -6, -40]], rome: [['gold', 3.8, -10], ['water', -3.8, -36], ['wheat', 3.8, -60]] };

{ const _bd3 = buildDrawList; buildDrawList = function (t) {
  _bd3(t);
  const i = sceneAt(t), s = SC[i], name = s.world || 'city'; if (!isTerrain(name)) return;
  const anchor = tHero(s.start)[2], hz = tHero(t)[2];
  gDrawFauna(G_WIN[i] && G_FAUNA[name + '_w'] ? name + '_w' : name, t, s, anchor);
  for (const [k, x, z] of (G_CAMP[name] || [])) { const zz = z; if (Math.abs(zz - hz) < 70) G_PROPS[k](x, zz, t); }
  const st = G_SCENE[i];
  [[2.7, -3.5], [-2.8, 2.5], [3.2, 3.5]].forEach(([x, dz], j) => { const k = st.props[j]; if (k) G_PROPS[k](x, anchor + dz, t); });
  st.animals.forEach((k, j) => { const x = j ? -5 : 5.2, z = anchor - 6 - j * 3, ang = t * 0.25 + j; gQuad(k, x + Math.cos(ang) * 0.8, z + Math.sin(ang) * 1.5, Math.atan2(-Math.sin(ang), Math.cos(ang) * 1.9), t * 6, true); });
}; }
// ---------- Stadt: Tauben, Hunde, Bänke, Mülleimer, Haltestelle (gegen Leblosigkeit) ----------
function gPigeon(x, z, rot, ph) { const b = M.chain(M.T(x, 0, z), M.RY(rot)), peck = Math.max(0, Math.sin(ph)) * 0.5;
  gBall(M.chain(b, M.T(0, 0.14, 0), M.S(0.09, 0.08, 0.13)), C('#8a8f99')); gBall(M.chain(b, M.T(0, 0.24, 0.09), M.RX(peck), M.T(0, 0, 0.02), M.S(0.05, 0.05, 0.05)), C('#5d6a7a'));
  gBox(M.chain(b, M.T(0, 0.12, -0.13), M.RX(-1.9), M.S(0.07, 0.1, 0.02)), C('#6b707a')); }
const CITY_PROPS = {
  bench: (x, z) => { gBox(M.chain(M.T(x, 0.42, z), M.S(0.5, 0.06, 1.8)), C('#8a5a32')); gBox(M.chain(M.T(x + 0.22, 0.48, z), M.S(0.06, 0.45, 1.8)), C('#8a5a32')); for (const dz of [-0.75, 0.75]) gBox(M.chain(M.T(x, 0, z + dz), M.S(0.45, 0.42, 0.08)), C('#33373d')); },
  bin: (x, z) => { gBox(M.chain(M.T(x, 0, z), M.S(0.5, 0.85, 0.5)), C('#2e8b3e')); gBox(M.chain(M.T(x, 0.85, z), M.S(0.56, 0.07, 0.56)), C('#1f1f22')); },
  busstop: (x, z) => { gBox(M.chain(M.T(x, 0, z), M.S(0.08, 2.6, 0.08)), C('#9aa0a6')); gBall(M.chain(M.T(x, 2.7, z), M.S(0.06, 0.38, 0.38)), C('#f5c518')); gBall(M.chain(M.T(x - 0.02, 2.7, z), M.S(0.06, 0.28, 0.28)), C('#1f9a4a')); gBox(M.chain(M.T(x, 1.3, z), M.S(0.04, 0.6, 0.4)), C('#f4f4f4')); },
  bags: (x, z) => { for (const dz of [-0.25, 0.25]) { gBox(M.chain(M.T(x, 0, z + dz), M.S(0.35, 0.45, 0.25)), C('#d8b98a')); gBox(M.chain(M.T(x, 0.2, z + dz), M.S(0.36, 0.06, 0.26)), C('#2e9a4a')); gBall(M.chain(M.T(x, 0.5, z + dz), M.S(0.08, 0.08, 0.08)), C(dz > 0 ? '#e8452c' : '#f0a020')); } },
  cash: (x, z) => { gBox(M.chain(M.T(x, 0, z), M.S(0.6, 0.75, 0.6)), C('#5a4a3a')); for (let i = 0; i < 4; i++) gBox(M.chain(M.T(x, 0.75 + i * 0.06, z), M.RY(i * 0.3), M.S(0.36, 0.05, 0.18)), C('#6fbf5a'), 0.2); }
};
function gTreePot(x, z) { gBox(M.chain(M.T(x, 0, z), M.S(0.7, 0.5, 0.7)), C('#9a9690')); gBox(M.chain(M.T(x, 0.5, z), M.S(0.14, 1.4, 0.14)), C('#6b4a2c')); gBall(M.chain(M.T(x, 2.3, z), M.S(0.9, 0.9, 0.9)), C('#4f9a45')); }
const G_CITY_WORDS = [[/\b(bus|work|job|office|commute|late)\b/i, 'busstop'], [/\b(shop|shopping|food|eat|grocer|groceries|market|buy)\b/i, 'bags'], [/\b(money|cash|dollars?|salary|pay|rich|bank)\b/i, 'cash'], [/\b(trash|waste|garbage|plastic)\b/i, 'bin'], [/\b(sit|sat|rest|tired|park|wait)\b/i, 'bench']];
const G_CITY_SCENE = SC.map(s => { const txt = WORDS.filter(w => w.start >= s.start - 0.1 && w.start < s.start + s.dur).map(w => w.w).join(' ') + ' ' + (s.key || ''); const out = []; for (const [re, k] of G_CITY_WORDS) if (re.test(txt)) out.push(k); return out.slice(0, 2); });
const gFree = (x, z, r) => !BUILDINGS.some(b => Math.abs(x - b[0]) < b[2] / 2 + r && Math.abs(z - b[1]) < b[3] / 2 + r);
{ const _bdC = buildDrawList; buildDrawList = function (t) {
  _bdC(t);
  const i = sceneAt(t), s = SC[i]; if ((s.world || 'city') !== 'city') return;
  const hp = heroAt(t), a = heroAt(s.start)[2], X = HERO_X;
  // feste Straßenmöbel alle 14 m am Gehweg
  for (let z = Math.round(hp[2] / 9) * 9 - 54; z < hp[2] + 54; z += 9) { const k = ((z / 9) % 4 + 4) % 4, x = gFree(X + 1.8, z, 0.7) ? X + 1.8 : X - 6.9, f = x > X ? 1 : -1; if (k === 0) CITY_PROPS.bench(x + 0.15 * f, z); else if (k === 1) CITY_PROPS.bin(x, z); else if (k === 2) gTreePot(x, z); }
  // Tauben picken vor dem Helden, fliegen auf, wenn er nah kommt
  for (let j = 0; j < 7; j++) { const px = X - 0.2 + (j % 3) * 0.4, pz = a - 5 - j * 0.6, d = Math.abs(hp[2] - pz);
    if (!gFree(px, pz, 0.2)) continue; if (d < 2.2) { const up = (2.2 - d) * 1.6; gFlyer('pigeon', px + up * 0.4, 0.3 + up, pz - up * 0.5, 2.6, t * 6 + j); } else gPigeon(px, pz, j * 1.7, t * 7 + j * 2); }
  // Hund läuft den Gehweg auf und ab
  { const ang = t * 0.35, dx = X - 7.2, dz = a - 2 + Math.sin(ang) * 7; gQuad('dog', dx + Math.cos(ang) * 0.3, dz, Math.cos(ang) > 0 ? 0 : Math.PI, t * 9, true); }
  // Vögel am Himmel
  for (let j = 0; j < 5; j++) { const an = t * 0.25 + j * 0.5; gFlyer('bird', X + Math.cos(an) * 12, 16 + (j % 2) * 2, a - 10 + Math.sin(an) * 12, -an, t * 6 + j); }
  // Gegenstände passend zur Erzählung
  G_CITY_SCENE[i].forEach((k, j) => { const z = a - 4 - j * 3, x = gFree(X + 1.8, z, 0.7) ? X + 1.8 : X - 6.8; CITY_PROPS[k](x, z); });
}; }

// Meer und Wüste: Möwen bzw. Vögel rund um den Blickpunkt
{ const _bdS = buildDrawList; buildDrawList = function (t) { _bdS(t); const s = SC[sceneAt(t)], w = s.world || 'city'; if (w !== 'sea' && w !== 'desert') return; const c = camState.at;
  for (let j = 0; j < 5; j++) { const an = t * 0.3 + j * 1.25; gFlyer(w === 'sea' ? 'gull' : 'bird', c[0] + Math.cos(an) * 14, c[1] + 12 + (j % 2) * 2, c[2] + Math.sin(an) * 14, -an, t * 5 + j); }
}; }

// Zähler-Absicherung: Wert muss eine Zahl sein (nie MUCH, DAWN ...). Sonst Zahl aus dem Szenentext, sonst letzter gültiger Wert.
{ let lastV = ''; SC.forEach(s => { const h = s.hud; if (!h || !h.value) return; h.value = String(h.value).replace(/^(-?\d[\d,.]*)\s*([CF])$/i, (a, n, u) => n + ' °' + u.toUpperCase()); const v = String(h.value);
  const UNIT = /^[~$€£-]?\d[\d,.]*\s*(k|m|bn)?\s*((%|°c|°f|c|f|degrees?|years?|yrs?|months?|weeks?|days?|hours?|hrs?|minutes?|mins?|seconds?|secs?|s|km|km\/h|kph|mph|miles?|m|meters?|metres?|cm|feet|ft|inches|kg|g|lbs?|pounds?|tons?|tonnes?|liters?|litres?|l|calories|kcal|people|persons|men|women|soldiers|workers|slaves|gladiators|fighters|deaths?|dead|lives|homes|houses|buildings|ships|coins|dollars|times|x|ad|bc|bce|ce|k|million|billion|trillion|bpm|volts|watts|psi|atm|bar|db|decibels)(\s*\/\s*[a-z]+)?)?\s*(ad|bc)?$/i;
  if (UNIT.test(v.trim())) { lastV = v; return; }
  const m = String(s.text || '').match(/(\d[\d,.]*)\s*(%|°C|°F|degrees|years?|days?|hours?|minutes?|seconds?|km|miles?|meters?|feet|kg|pounds?|people|million|billion)?/i);
  h.value = m && (m[2] || !/^1$/.test(m[1])) ? (m[1] + (m[2] ? ' ' + m[2] : '')).slice(0, 18) : lastV; if (h.value) lastV = h.value; }); }

// ---------- Winter-Modus: geht es um Winter/Schnee/Eis, wird die Welt richtig verschneit ----------
const G_WINTER_RE = /\b(winter|winters|wintertime|snow|snowy|snowfall|blizzards?|frozen|freez\w*|ice age|icy|frost\w*|invierno|nieve|helad\w*)\b/i;
const G_WIN_ALL = G_WINTER_RE.test(String(PLAN.title || ''));
const G_WIN = SC.map(s => ['stoneage', 'medieval', 'rome', 'river'].includes(s.world || '') && (G_WIN_ALL || ['cold', 'snow', 'freeze'].includes(s.event) || G_WINTER_RE.test(String(s.text || ''))));
{ const _bdW = buildDrawList; buildDrawList = function (t) { _bdW(t); const i = sceneAt(t); if (!G_WIN[i]) return; const hz = tHero(t)[2], an = tHero(SC[i].start)[2];
  gBox(M.chain(M.T(0, 0, an - 60), M.S(420, 0.045, 440)), C(STICK ? '#eef3f8' : '#cfd9e4'));
  gBox(M.chain(M.T(0, 0.046, an - 60), M.S(3.0, 0.01, 440)), C('#d3dbe4'));
  for (let k = 0; k < 40; k++) { const x = (fxRand(k * 3.7) - 0.5) * 70, z = an + 25 - fxRand(k * 5.3) * 110; if (Math.abs(x) < 3.5) continue; gBall(M.chain(M.T(x, 0, z), M.S(1.2 + fxRand(k) * 2.4, 0.35 + fxRand(k * 2) * 0.5, 1.2 + fxRand(k * 9) * 2.2)), C(STICK ? (k % 3 ? '#f4f7fb' : '#e3eaf2') : (k % 3 ? '#dbe3ec' : '#c9d3df'))); }
  for (let j = 0; j < 170; j++) { const x = ((j * 37.1 + t * 2.2) % 46) - 23, z = hz + ((j * 53.7) % 46) - 32, y = 14 - ((t * 2.6 + j * 7.3) % 15); addA(M.chain(M.T(x + Math.sin(t + j) * 0.4, y, z), M.S(0.11, 0.11, 0.11)), C('#ffffff'), 0.85, 0.5); } }; }
if (!STICK) { const _mW = mood; mood = function (t) { const m = _mW(t), i = sceneAt(t); if (!G_WIN[i]) return m; const k = 0.75, W = { top: hex('#6f93bd'), bot: hex('#c9d6e3'), sunCol: [0.86, 0.87, 0.92], amb: [0.5, 0.54, 0.6], fog: hex('#c3d0dd') };
  return { ...m, top: lerp3(m.top, W.top, k), bot: lerp3(m.bot, W.bot, k), sunCol: lerp3(m.sunCol, W.sunCol, k), amb: lerp3(m.amb, W.amb, k), fog: lerp3(m.fog, W.fog, k), fogD: Math.max(m.fogD, 0.0045) }; }; }
// Winter: weiche dunkle Fläche hinter Titel, Zähler und Untertiteln, damit weiße Schrift auf Schnee lesbar bleibt
if (!STICK) { const _ovW = overlay; overlay = function (t) { if (!G_WIN[sceneAt(t)]) return _ovW(t); const di = ctx.drawImage;
  ctx.drawImage = function (...a) { di.apply(ctx, a); ctx.drawImage = di; const W = out.width, H = out.height, g = ctx.createLinearGradient(0, H * 0.28, 0, H * 0.9);
    g.addColorStop(0, 'rgba(12,22,38,0)'); g.addColorStop(0.2, 'rgba(12,22,38,0.30)'); g.addColorStop(0.8, 'rgba(12,22,38,0.30)'); g.addColorStop(1, 'rgba(12,22,38,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
  try { _ovW(t); } finally { ctx.drawImage = di; } }; }
