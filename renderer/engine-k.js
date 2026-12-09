// =====================================================================
//  ICH-PERSPEKTIVE (engine-k): Kamera in den Augen des Helden,
//  eigene Hände/Ärmel im Bild (wie in den viralen Videos)
//  - automatisch 1-2 Szenen pro Video (Stadt, Gelände, unter Wasser)
//  - Hände zittern bei Gefahr, schwingen beim Gehen, zeigen nach oben bei "point"
// =====================================================================
const K_OK = w => isCityWorld(w) || isTerrain(w) || w === 'deep';
{ let n = 0; SC.forEach((s, i) => { const w = s.world || 'city'; if (STICK || i === 0 || i === SC.length - 1 || n >= 2 || !K_OK(w)) return;
  if (['street_follow', 'closeup_hero'].includes(s.camera) && i % 3 === 2 && !['swallow', 'xray', 'inside'].includes(s.event)) { s.camera = 'pov'; s.cut = true; n++; } }); }
function kHero(t, w) { if (w === 'deep') return hHero(t); if (isTerrain(w)) return tHero(t); return heroAt(t); }
let K_EYE = null;
{ const _camK = camera; camera = function (t) {
  const s = SC[sceneAt(t)], w = s.world || 'city';
  if (s.camera !== 'pov' || !K_OK(w)) { K_EYE = null; return _camK(t); }
  const lt = t - s.start, hp = kHero(t, w), bob = Math.sin(t * 7) * 0.035, scared = ['fire', 'avalanche', 'tsunami', 'volcano', 'quake', 'shark', 'flood', 'meteors', 'asteroid', 'lightning'].includes(s.event);
  const shake = scared ? 0.04 : 0, look = s.hero === 'look_up' || s.hero === 'point' ? 3.5 : 0;
  const eye = [hp[0] + Math.sin(t * 31) * shake, hp[1] + (w === 'deep' ? 0.5 : 2.42) + bob, hp[2] - 0.1];
  const at = [hp[0] - (isCityWorld(w) ? 1.6 : 0) + Math.sin(lt * 0.35) * 1.0, eye[1] - 0.6 + look, hp[2] - 10];
  K_EYE = eye; return { eye, at, fov: 62 };
}; }
// Held nicht doppelt zeichnen (die Kamera ist in seinem Kopf)
const kNear = (x, z) => K_EYE && (x - K_EYE[0]) ** 2 + (z - K_EYE[2]) ** 2 < 1.2;
{ const _fk = figure; figure = function (x, y, z, ...r) { if (kNear(x, z)) return; return _fk(x, y, z, ...r); }; }
{ const _pk = person; person = function (x, y, z, ...r) { if (kNear(x, z)) return; return _pk(x, y, z, ...r); }; }
// Hände vor der Kamera
function kHands(t, s) {
  const c = camState, f = norm(sub(c.at, c.eye)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f);
  const base = [r[0], r[1], r[2], 0, u[0], u[1], u[2], 0, -f[0], -f[1], -f[2], 0, c.eye[0], c.eye[1], c.eye[2], 1];
  const scared = ['fire', 'avalanche', 'tsunami', 'volcano', 'quake', 'shark', 'flood', 'meteors', 'asteroid', 'lightning', 'cold'].includes(s.event) || s.hero === 'shiver';
  const sk = HERO.skin, sh = HERO.shirt, point = s.hero === 'point', under = (s.world || 'city') === 'deep';
  for (const side of [-1, 1]) {
    const swing = under ? Math.sin(t * 2.4 + side) * 0.12 : Math.sin(t * 7 + (side > 0 ? Math.PI : 0)) * 0.05;
    const trem = scared ? Math.sin(t * 38 + side) * 0.012 : 0;
    const up = point && side > 0 ? 0.32 : 0;
    const hand = M.chain(base, M.T(side * 0.1 + trem, -0.3 + swing + up, -0.62), M.RX(0.35 + (up ? -0.9 : 0)), M.RZ(-side * 0.25));
    add(M.chain(hand, M.T(0, -0.34, 0.08), M.S(0.1, 0.36, 0.1)), sh);            // Ärmel
    add(M.chain(hand, M.T(0, 0.02, 0), M.S(0.09, 0.1, 0.035)), sk);              // Handfläche
    for (let k = 0; k < 4; k++) add(M.chain(hand, M.T((k - 1.5) * 0.022, 0.12, 0), M.RX(scared ? 0.25 : 0.08), M.S(0.017, point && side > 0 && k === 1 ? 0.1 : 0.06, 0.022)), sk);
    add(M.chain(hand, M.T(-side * 0.05, 0.05, 0.005), M.RZ(side * 0.7), M.S(0.018, 0.05, 0.022)), sk); // Daumen
  }
}
{ const _bdK = buildDrawList; buildDrawList = function (t) { _bdK(t); const s = SC[sceneAt(t)]; if (s.camera === 'pov' && K_EYE) kHands(t, s); }; }
