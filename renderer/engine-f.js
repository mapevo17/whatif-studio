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
