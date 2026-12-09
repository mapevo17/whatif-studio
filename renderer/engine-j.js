// =====================================================================
//  KINO-LOOK (engine-j): näher an die viralen 3D-Videos
//  - Gesichter mit Ausdruck: Augenweiß, Pupille mit Glanzpunkt, Augenbrauen
//  - Nachbearbeitung: weiches Leuchten (Bloom), unscharfer Vorder-/Hintergrund
//    (Tiefenschärfe), Farbabstimmung, Vignette
// =====================================================================
const J_WHITE = C('#f8f8f6'), J_INK = C('#1b1b1e');
function jFace(head, scared, sleep, ph) {
  if (sleep) return;
  const blink = (Math.sin(ph * 0.37) > 0.985); // gelegentliches Blinzeln
  for (const e2 of [-0.14, 0.14]) {
    add(M.chain(head, M.T(e2, 0.36, 0.322), M.S(0.15, blink ? 0.02 : (scared ? 0.17 : 0.14), 0.01)), J_WHITE);
    if (!blink) { add(M.chain(head, M.T(e2 + 0.01, 0.35, 0.33), M.S(0.075, scared ? 0.08 : 0.095, 0.01)), J_INK);
      add(M.chain(head, M.T(e2 + 0.03, 0.385, 0.336), M.S(0.025, 0.025, 0.005)), J_WHITE, 0.6); }
    const br = scared ? (e2 < 0 ? -0.3 : 0.3) : (e2 < 0 ? 0.08 : -0.08);
    add(M.chain(head, M.T(e2, scared ? 0.5 : 0.47, 0.322), M.RZ(br), M.S(0.16, 0.035, 0.012)), J_INK);
  }
}
if (!STICK) {
  const _fig = figure; figure = function (x, y, z, rotY, ph, p, sc, ex) {
    _fig(x, y, z, rotY, ph, p, sc, ex); ex = ex || {}; sc = sc || 1; if (ex.alpha != null) return;
    let base = M.chain(M.T(x, y, z), M.RY(rotY), M.S(sc, sc, sc));
    if (ex.lie) base = M.chain(base, M.T(0, 0.27, 0), M.RX(-Math.PI / 2));
    if (ex.tilt) base = M.chain(base, M.RX(ex.tilt));
    const tilt = ex.lookUp ? -0.55 : ex.lookDown ? 0.4 : 0;
    jFace(M.chain(base, M.T(ex.shiver ? Math.sin(ph * 45) * 0.02 : 0, 2.05, 0), M.RX(tilt)), ex.scared, ex.sleep, ph);
  };
  const _per = person; person = function (x, y, z, rotY, t, p, scale, ex) {
    _per(x, y, z, rotY, t, p, scale, ex); ex = ex || {}; scale = scale || 1;
    const base = M.chain(M.T(x, 0.22 + y, z), M.RY(rotY), ex.tumble ? M.RX(ex.tumble) : M.ident(), M.S(scale, scale, scale));
    const d = camState.eye; if ((x - d[0]) ** 2 + (z - d[2]) ** 2 > 900) return; // nur nahe Leute bekommen Gesichtsdetails
    jFace(M.chain(base, M.T(ex.shiver ? Math.sin(t * 45) * 0.03 : 0, 2.05, 0), M.RX(ex.lookUp ? -0.55 : 0)), ex.armsOut || ex.lookUp, false, t + (p.phase || 0) * 7);
  };
}

// ---------- Nachbearbeitung (nur das 3D-Bild, nicht die Schrift) ----------
const J_SM = document.createElement('canvas'); J_SM.width = 270; J_SM.height = 480; const jsx = J_SM.getContext('2d');
const J_BL = document.createElement('canvas'); const jbx = J_BL.getContext('2d');
function jPost() {
  const W = out.width, H = out.height; if (J_BL.width !== W) { J_BL.width = W; J_BL.height = H; }
  const { s } = sceneProgress(currentT), w = s.world || 'city', under = w === 'deep', space = w === 'space';
  jsx.imageSmoothingEnabled = true; jsx.drawImage(glc, 0, 0, J_SM.width, J_SM.height);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true;
  // Tiefenschärfe: oben und ganz unten weich unscharf, Mitte (Held) scharf
  jbx.globalCompositeOperation = 'source-over'; jbx.clearRect(0, 0, W, H); jbx.imageSmoothingEnabled = true; jbx.drawImage(J_SM, 0, 0, W, H);
  jbx.globalCompositeOperation = 'destination-in'; const g = jbx.createLinearGradient(0, 0, 0, H);
  const top = space ? 0 : 0.55; g.addColorStop(0, 'rgba(0,0,0,' + top + ')'); g.addColorStop(0.28, 'rgba(0,0,0,0)'); g.addColorStop(0.78, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)');
  jbx.fillStyle = g; jbx.fillRect(0, 0, W, H); ctx.drawImage(J_BL, 0, 0);
  // Bloom: helle Stellen leuchten weich
  ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = under ? 0.18 : 0.14; ctx.filter = 'brightness(0.85) contrast(1.7)'; ctx.drawImage(J_SM, 0, 0, W, H); ctx.filter = 'none';
  // Farbabstimmung: leicht warm/kräftig, Schatten kühl
  ctx.globalAlpha = 0.10; ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = under ? '#2a7fb0' : '#ffb070'; ctx.fillRect(0, 0, W, H);
  // Vignette
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const v = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.32, W / 2, H * 0.5, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.38)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
let currentT = 0;
if (!STICK) { const _ovJ = overlay; overlay = function (t) {
  currentT = t; const di = ctx.drawImage;
  ctx.drawImage = function (...a) { ctx.drawImage = di; di.apply(ctx, a); if (a[0] === glc) jPost(); };
  try { _ovJ(t); } finally { ctx.drawImage = di; }
}; }
