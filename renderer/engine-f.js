// =====================================================================
//  EFFEKTE (engine-f): wie bei viralen Simulations-Shorts
//  Zoom-Punch beim Szenenwechsel, Kamera-Wackeln bei Gefahr, Blitz-Flash,
//  Gefahren-Vignette (rot/blau/dunkel), Speed-Lines, Einschlag-Flash, leichtes Filmkorn
// =====================================================================
const DRAMA = ['meteors', 'asteroid', 'quake', 'tornado', 'volcano', 'tsunami', 'avalanche', 'lightning', 'fire', 'flood', 'fall', 'shark', 'black_hole', 'sun_grow', 'gravity_off', 'storm'];
const DANGER_RED = ['fire', 'heat', 'volcano', 'lava', 'sun_grow', 'shark', 'quicksand', 'avalanche', 'tsunami', 'asteroid', 'meteors', 'pulse'];
const DANGER_BLUE = ['cold', 'freeze', 'snow'];
const fxRand = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

{ const _camera = camera; camera = function (t) {
  const c0 = _camera(t), i = sceneAt(t), s = SC[i], lt = t - s.start, ev = s.event || 'none';
  const c = { eye: c0.eye.slice(), at: c0.at.slice(), fov: c0.fov };
  // Zoom-Punch: jede neue Szene startet mit einem kurzen Ranzoomen (stärker bei Gefahr)
  if (i > 0 && lt < 0.6) c.fov *= 1 - (DRAMA.includes(ev) ? 0.16 : 0.08) * Math.exp(-lt * 6);
  // Wackeln bei großen Ereignissen (weich, nicht ruckartig)
  let sh = 0;
  if (['avalanche', 'tsunami', 'volcano'].includes(ev)) sh = 0.05 + 0.18 * ease(lt / Math.max(1, s.dur));
  if (ev === 'lightning') { const k = (lt * 0.7) % 1; if (k < 0.12) sh = 0.25 * (1 - k / 0.12); }
  if (ev === 'tornado' || ev === 'storm') sh = Math.max(sh, 0.05);
  if (ev === 'fall' && lt > 1.0 && lt < 1.8) sh = Math.max(sh, 0.3 * (1.8 - lt));
  if (sh > 0) { const d = [Math.sin(t * 53) * sh, Math.cos(t * 47) * sh * 0.8, Math.sin(t * 61 + 1) * sh * 0.5]; c.eye = [c.eye[0] + d[0], c.eye[1] + d[1], c.eye[2] + d[2]]; c.at = [c.at[0] + d[0] * 0.5, c.at[1] + d[1] * 0.5, c.at[2] + d[2] * 0.5]; }
  return c;
}; }

{ const _overlay = overlay; overlay = function (t) {
  _overlay(t);
  const i = sceneAt(t), s = SC[i], lt = t - s.start, ev = s.event || 'none';
  const SC2 = out.width / 1080; ctx.save(); ctx.setTransform(SC2, 0, 0, SC2, 0, 0);
  const W = 1080, H = 1920;
  const vign = (col, a) => { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.68); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${a.toFixed(3)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
  // Gefahren-Vignette (pulsiert wie ein Herzschlag)
  const ramp = Math.min(1, lt / 0.8);
  if (DANGER_RED.includes(ev) && ev !== 'fire') vign('200,20,20', ramp * (0.22 + 0.1 * Math.max(0, Math.sin(t * 7.5))));
  if (DANGER_BLUE.includes(ev) || (s.world === 'snow' && ev === 'storm')) vign('60,140,230', ramp * 0.22);
  if (ev === 'darkness' || ev === 'sun_gone' || ev === 'black_hole') vign('0,0,0', ramp * 0.45);
  // Dauer-Vignette für Kino-Look
  vign('0,0,0', 0.18);
  // Blitz: weißer Flash
  if (ev === 'lightning') { const k = (lt * 0.7) % 1; if (k < 0.08) { ctx.fillStyle = `rgba(255,255,255,${(0.75 * (1 - k / 0.08)).toFixed(3)})`; ctx.fillRect(0, 0, W, H); } }
  // Flash beim Schnitt in eine dramatische Szene
  if (i > 0 && lt < 0.14 && DRAMA.includes(ev)) { ctx.fillStyle = `rgba(255,255,255,${(0.55 * (1 - lt / 0.14)).toFixed(3)})`; ctx.fillRect(0, 0, W, H); }
  // Einschlag/Aufprall (Fall ins Wasser, Vulkan-Ausbruch): kurzer heller Blitz
  if ((ev === 'fall' && lt > 1.1 && lt < 1.35) || (ev === 'volcano' && lt > 0.9 && lt < 1.2)) { ctx.fillStyle = 'rgba(255,240,220,0.35)'; ctx.fillRect(0, 0, W, H); }
  // Speed-Lines bei Rennen und am Anfang dramatischer Szenen
  const run = s.hero === 'run' && lt > 0.3, burst = DRAMA.includes(ev) && lt < 0.9;
  if (run || burst) { const a = run ? 0.22 : 0.3 * (1 - lt / 0.9); ctx.strokeStyle = `rgba(255,255,255,${a.toFixed(3)})`; ctx.lineWidth = 3;
    for (let k = 0; k < 26; k++) { const ang = fxRand(k + Math.floor(t * 12) * 31) * Math.PI * 2, r0 = 520 + fxRand(k * 7) * 200, r1 = r0 + 160 + fxRand(k * 3) * 260; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(ang) * r0, H / 2 + Math.sin(ang) * r0 * 1.4); ctx.lineTo(W / 2 + Math.cos(ang) * r1, H / 2 + Math.sin(ang) * r1 * 1.4); ctx.stroke(); } }
  // Leichtes Filmkorn
  ctx.globalAlpha = 0.05; for (let k = 0; k < 220; k++) { const x = fxRand(k + t * 97) * W, y = fxRand(k * 3.1 + t * 53) * H; ctx.fillStyle = k % 2 ? '#ffffff' : '#000000'; ctx.fillRect(x, y, 3, 3); } ctx.globalAlpha = 1;
  ctx.restore();
}; }

// =====================================================================
//  STICK-LOOK (Kanal Stick Xplained): dunkle Bühne wie virale Strichmännchen-Kanäle
//  Scheinwerfer von oben, Welt verschwindet im Dunkeln, weiße weiche Figuren,
//  Zähler groß oben in der Mitte, Schlüsselwort als Schild über dem Helden
// =====================================================================
if (STICK) {
  const STICK_WORDS = WORDS.slice(); LINES.length = 0;
  const BODY = hex('#e8e8ec'), WHITE = hex('#fbfbfd'), DOT = hex('#16161a');
  stickFigure = function (base, legA, legB, L, R, tilt, put, ex) {
    ex = ex || {}; const th = 0.22;
    const sph = (m, col, emi) => drawList.push(ex.alpha != null ? { m, col, emi: emi || 0, alpha: ex.alpha, mesh: sphereMesh } : { m, col, emi: emi || 0, mesh: sphereMesh });
    const glow = (m, col, emi) => drawList.push(ex.alpha != null ? { m, col, emi, alpha: ex.alpha } : { m, col, emi });
    const limb = (m, len) => { glow(M.chain(m, M.T(0, -len, 0), M.S(th, len, th)), BODY, 0.55); sph(M.chain(m, M.T(0, -len, 0), M.S(th * 0.55, th * 0.55, th * 0.55)), BODY, 0.55); sph(M.chain(m, M.S(th * 0.55, th * 0.55, th * 0.55)), BODY, 0.55); };
    for (const [sx, a] of [[-0.14, legA], [0.14, legB]]) {
      if (ex.sit) { limb(M.chain(base, M.T(sx, 0.95, 0), M.RX(-1.5)), 0.55); limb(M.chain(base, M.T(sx, 0.95, 0.52)), 0.95); continue; }
      limb(M.chain(base, M.T(sx, 1.02, 0), M.RX(a), M.RZ(sx > 0 ? 0.06 : -0.06)), 1.0);
    }
    glow(M.chain(base, M.T(0, 0.95, 0), M.S(0.3, 0.95, 0.24)), BODY, 0.55); sph(M.chain(base, M.T(0, 1.88, 0), M.S(0.2, 0.12, 0.14)), BODY, 0.55); sph(M.chain(base, M.T(0, 0.98, 0), M.S(0.2, 0.1, 0.14)), BODY, 0.55);
    for (const [sx, a] of [[-0.24, L], [0.24, R]]) limb(M.chain(base, M.T(sx, 1.8, 0), M.RX(a[0]), M.RZ(a[1] + (sx > 0 ? 0.18 : -0.18) + (ex.shiver ? Math.sin((ex.ph || 0) * 40) * 0.06 : 0))), 0.85);
    const head = M.chain(base, M.T(0, 2.42, 0), M.RX(tilt || 0));
    sph(M.chain(head, M.S(0.44, 0.44, 0.44)), WHITE, 0.65);
    const scared = !!ex.scared;
    for (const e2 of [-0.13, 0.13]) {
      if (ex.sleep) { put(M.chain(head, M.T(e2, 0.05, 0.41), M.S(0.1, 0.02, 0.03)), DOT); continue; }
      sph(M.chain(head, M.T(e2, 0.05, 0.38), M.S(0.05, scared ? 0.075 : 0.06, 0.05)), DOT);
      put(M.chain(head, M.T(e2, scared ? 0.21 : 0.19, 0.41), M.RZ(scared ? (e2 < 0 ? -0.4 : 0.4) : (e2 < 0 ? 0.12 : -0.12)), M.S(0.11, 0.025, 0.02)), DOT);
    }
    if (scared) sph(M.chain(head, M.T(0, -0.15, 0.4), M.S(0.06, 0.07, 0.03)), DOT);
    else put(M.chain(head, M.T(0, -0.16, 0.42), M.S(0.1, 0.025, 0.02)), DOT);
    const w = CUR_WORLD;
    if (w === 'rome') { sph(M.chain(head, M.T(0, 0.12, -0.02), M.S(0.47, 0.36, 0.47)), hex('#b9a46a'), 0.15); put(M.chain(head, M.T(0, 0.4, -0.05), M.S(0.08, 0.26, 0.66)), hex('#d0312d')); }
    else if (w === 'medieval') { put(M.chain(head, M.T(0, 0.33, 0), M.S(0.62, 0.07, 0.62)), hex('#3e6b34')); put(M.chain(head, M.T(0, 0.36, -0.03), M.RX(-0.25), M.S(0.42, 0.24, 0.42)), hex('#3e6b34')); put(M.chain(head, M.T(0.18, 0.5, -0.08), M.RZ(-0.7), M.S(0.04, 0.36, 0.04)), hex('#c0392b')); }
    else if (w === 'stoneage') { for (let i = 0; i < 5; i++) put(M.chain(head, M.T((i - 2) * 0.12, 0.36, -0.05), M.RZ((i - 2) * 0.35), M.S(0.07, 0.24, 0.07)), hex('#3b2a1a')); }
  };
  // dunkle Bühne: Himmel schwarz, Welt im Nebel, Licht steil von oben
  { const _mood = mood; mood = function (t) { const m = _mood(t), k = 0.25;
    return { top: hex('#050608'), bot: hex('#0d0f14'), sunCol: [1.25, 1.18, 1.05], amb: [m.amb[0] * k + 0.04, m.amb[1] * k + 0.04, m.amb[2] * k + 0.05], fog: hex('#07080b'), fogD: Math.min(Math.max(0.022, m.fogD * 3), 0.55 / Math.max(12, Math.hypot(camState.eye[0] - camState.at[0], camState.eye[1] - camState.at[1], camState.eye[2] - camState.at[2]))), sun: norm([0.12, 1, 0.22]) }; }; }
  // Scheinwerfer-Kegel und Lichtkreis am Boden
  const coneMesh = (() => { const a = [], n = 18, c = [1, 1, 1]; for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2; pushTri(a, M.ident(), [Math.cos(a0), 0, Math.sin(a0)], [0, 1, 0], [Math.cos(a1), 0, Math.sin(a1)], c); pushTri(a, M.ident(), [Math.cos(a1), 0, Math.sin(a1)], [0, 1, 0], [Math.cos(a0), 0, Math.sin(a0)], c); } return vao(a); })();
  { const _bd2 = buildDrawList; buildDrawList = function (t) { _bd2(t); const s = SC[sceneAt(t)]; if (s.world === 'space' || s.world === 'body') return; const at = camState.at, x = at[0], z = at[2];
    drawList.push({ m: M.chain(M.T(x, 0, z), M.S(3.4, 11, 3.4)), col: hex('#fff3d6'), emi: 1, alpha: 0.045, mesh: coneMesh });
    drawList.push({ m: M.chain(M.T(x, 0.03, z), M.S(3.4, 0.02, 3.4)), col: hex('#fff1cf'), emi: 1, alpha: 0.14, mesh: sphereMesh });
    drawList.push({ m: M.chain(M.T(x, 11, z), M.S(0.5, 0.25, 0.5)), col: hex('#ffffff'), emi: 1, mesh: sphereMesh }); }; }
  // Zähler oben mittig (wie YEAR 1 / DAY 1) und Schlüsselwort-Schild über dem Helden
  { const _ov2 = overlay; overlay = function (t) {
    const i = sceneAt(t), s = SC[i], hud = s.hud, ttl = PLAN.title; s.hud = {}; PLAN.title = ''; _ov2(t); s.hud = hud; PLAN.title = ttl;
    const SC2 = out.width / 1080; ctx.save(); ctx.setTransform(SC2, 0, 0, SC2, 0, 0); const W = 1080;
    // Box mit Text (Baulogik-Stil): dunkel = normal, gelb = Schluesselwort
    const box = (txt, x, y, fs, yellow, a) => { ctx.font = '900 ' + fs + 'px Montserrat'; ctx.letterSpacing = '1px'; const tw = ctx.measureText(txt).width, ph = fs * 0.32, pw = fs * 0.38;
      ctx.save(); ctx.globalAlpha = a; ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6; ctx.fillStyle = yellow ? '#ffd21f' : 'rgba(18,18,22,0.92)';
      ctx.beginPath(); ctx.roundRect(x - tw / 2 - pw, y - fs * 0.86 - ph, tw + pw * 2, fs * 1.04 + ph * 2, fs * 0.28); ctx.fill(); ctx.shadowColor = 'transparent';
      ctx.fillStyle = yellow ? '#141414' : '#ffffff'; ctx.textAlign = 'center'; ctx.fillText(txt, x, y); ctx.restore(); ctx.letterSpacing = '0px'; };
    // Titel: kleine dunkle Zeile + grosses gelbes Schlusswort
    const tEnd = Math.min(3.0, SC[0].dur);
    if (t < tEnd && ttl) { const a = t < tEnd - 0.4 ? Math.min(1, t / 0.15) : (tEnd - t) / 0.4, ws = ttl.replace(/\?$/, '').split(' '), n = ws.length > 4 ? 2 : 1;
      const top = ws.slice(0, ws.length - n).join(' ').toUpperCase(), big = ws.slice(-n).join(' ').toUpperCase() + (/\?$/.test(ttl) ? '?' : '');
      let fb = 120; ctx.font = '900 ' + fb + 'px Montserrat'; const bw = ctx.measureText(big).width; if (bw > 800) fb = Math.floor(fb * 800 / bw);
      let ft = 54; ctx.font = '900 ' + ft + 'px Montserrat'; const tw2 = ctx.measureText(top).width; if (tw2 > 820) ft = Math.floor(ft * 820 / tw2);
      const pop = 1 + 0.12 * Math.exp(-t * 9); box(top, W / 2, 640, ft, false, a); box(big, W / 2, 640 + ft * 0.9 + fb * 1.1, Math.round(fb * pop), true, a); }
    // Untertitel: ein Wort, das gerade gesprochen wird, gross in einer Box
    if (t >= tEnd - 0.2) { const w = STICK_WORDS.find(x => t >= x.start - 0.03 && t <= x.end + 0.06);
      if (w) { const txt = w.w.replace(/[.,!?;:"]+$/g, '').replace(/^["]+/, '').toUpperCase(), age = t - w.start, pop = 1 + 0.18 * Math.exp(-Math.max(0, age) * 18);
        let fs = 92; ctx.font = '900 ' + fs + 'px Montserrat'; const tw = ctx.measureText(txt).width; if (tw > 780) fs = Math.floor(fs * 780 / tw);
        if (txt) box(txt, W / 2, 1520, Math.round(fs * pop), !!w.key, 1); } }
    ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 14; ctx.fillStyle = '#ffffff';
    if (hud && hud.value && t >= 0.8) {
      if (hud.label) { ctx.font = '700 32px Montserrat'; ctx.letterSpacing = '8px'; ctx.globalAlpha = 0.75; ctx.fillText(String(hud.label).toUpperCase(), W / 2, 250); ctx.globalAlpha = 1; }
      let fs = 112; ctx.font = '800 ' + fs + 'px Montserrat'; ctx.letterSpacing = '10px'; const vw = ctx.measureText(String(hud.value).toUpperCase()).width; if (vw > 860) { fs = Math.floor(fs * 860 / vw); ctx.font = '800 ' + fs + 'px Montserrat'; }
      ctx.fillText(String(hud.value).toUpperCase(), W / 2, 370);
      if (hud.sub) { ctx.font = '600 28px Montserrat'; ctx.letterSpacing = '6px'; ctx.globalAlpha = 0.7; ctx.fillText(String(hud.sub).toUpperCase(), W / 2, 420); ctx.globalAlpha = 1; }
      ctx.letterSpacing = '0px';
    }
    const lt = t - s.start;
    if (s.key && lt > 0.4 && ['closeup_hero', 'street_follow', 'drone_orbit'].includes(s.camera)) {
      const c = camState, VP = M.mul(M.persp(c.fov * Math.PI / 180, 1080 / 1920, 0.3, 1200), M.lookAt(c.eye, c.at, [0, 1, 0]));
      const P = [c.at[0], c.at[1] + 1.5, c.at[2], 1], q = [0, 1, 2, 3].map(r => VP[r] * P[0] + VP[4 + r] * P[1] + VP[8 + r] * P[2] + VP[12 + r] * P[3]);
      if (q[3] > 0) { const sx = (q[0] / q[3] * 0.5 + 0.5) * 1080, sy = (1 - (q[1] / q[3] * 0.5 + 0.5)) * 1920;
        if (sx > 120 && sx < 960 && sy > 480 && sy < 1350) { box(String(s.key).toUpperCase(), sx, sy, 40, true, Math.min(1, (lt - 0.4) / 0.3)); } }
    }
    ctx.restore();
  }; }
}
