// =====================================================================
//  KAMERA-REGIE
// =====================================================================
let camState = { eye: [0,50,50], at: [0,0,0], fov: 50 };
function cameraFor(t) {
  const { s, lt, k } = sceneProgress(t);
  const world = s.world || 'city', hp = heroAt(t), hx = hp[0], hz = hp[2];
  const kind = s.camera || 'street_follow', e = ease(k);
  if (NEW_WORLDS.includes(world)) return cameraNew(world, kind, t, s, lt, k, e);
  if (world === 'space') {
    const a = -0.6 + t * 0.06 + (kind === 'pullback_wide' ? -0.4 * e : 0), r = lerp(kind === 'pullback_wide' ? 90 : 110, kind === 'pullback_wide' ? 170 : 95, e);
    return { eye: [Math.sin(a) * r, 22 + e * 10, Math.cos(a) * r], at: [ev2(s) === 'black_hole' ? 25 : 0, 0, ev2(s) === 'black_hole' ? -20 : 0], fov: 52 };
  }
  if (world === 'ocean') { const a = 0.4 + t * 0.05; const r = lerp(46, 70, e); return { eye: [Math.sin(a) * r, lerp(14, 26, e), Math.cos(a) * r], at: [0, 2, 0], fov: 52 }; }
  switch (kind) {
    case 'drone_orbit': { const a = -0.9 + k * 0.9; return { eye: [hx + Math.sin(a) * 120, 95, hz + Math.cos(a) * 120], at: [hx, 0, hz - 10], fov: 50 }; }
    case 'drone_descend': { const a = -0.9 + e * 0.9; return { eye: [hx + Math.sin(a) * lerp(150, 34, e), lerp(120, 14, e), hz + Math.cos(a) * lerp(150, 34, e)], at: [hx, lerp(0, 2, e), hz], fov: 50 }; }
    case 'flyover': return { eye: [hx - 30 + k * 60, 60, hz + 40 - k * 30], at: [hx - 10 + k * 40, 0, hz - 30], fov: 55 };
    case 'frog_up': return { eye: [hx - lerp(2.6, 1.6, e), lerp(3.3, 1.3, e), hz + lerp(10, 7.5, e)], at: [hx - 4 * e, lerp(1.9, 26, e), hz - lerp(6, 45, e)], fov: lerp(48, 66, e) };
    case 'closeup_hero': return { eye: [hx - 2.4 + Math.sin(lt * 0.3) * 0.6, 2.3, hz - 4.2], at: [hx, 2.0, hz], fov: 42 };
    case 'pullback_wide': { const ky = ease(lt / 1.2), kx = ease((lt - 0.7) / Math.max(1, s.dur - 0.7)); return { eye: [hx + lerp(-1.6, 45, kx), lerp(2.0, 105, ky), hz + lerp(7.5, 75, kx)], at: [hx - 6, lerp(10, 0, kx), hz - 45], fov: lerp(60, 55, kx) }; }
    case 'street_follow':
    default: return { eye: [hx - 2.6, 3.3, hz + 10], at: [hx, 2.0, hz - 8], fov: 48 };
  }
}
function ev2(s) { return s.event || 'none'; }
function camera(t) {
  // weiche Übergänge zwischen Szenen (0,5 s Überblendung der Kamera)
  const i = sceneAt(t), s = SC[i];
  let c = cameraFor(t);
  if (i > 0 && t - s.start < 0.5 && (SC[i-1].world || 'city') === (s.world || 'city') && s.cut !== true) {
    const p = cameraFor(s.start - 1 / FPS), q = ease((t - s.start) / 0.5);
    c = { eye: lerp3(p.eye, c.eye, q), at: lerp3(p.at, c.at, q), fov: lerp(p.fov, c.fov, q) };
  }
  // Wackeln bei Einschlägen und Erdbeben
  let shake = 0; for (const m of impacts) { const a = t - (m.t0 + m.dur); if (a > 0 && a < 0.5) shake = Math.max(shake, (0.5 - a) * m.size * 0.05); }
  if (s.event === 'quake') shake = Math.max(shake, 0.25 * (s.intensity || 1));
  if (s.event === 'fire' && t - s.start > 0.6) shake = Math.max(shake, 0.06);
  for (const bu of bursts) { const a = t - bu.t0; if (a > 0 && a < 0.9) shake = Math.max(shake, (0.9 - a) * bu.size * 0.05); }
  if (shake > 0) c.eye = [c.eye[0] + Math.sin(t*90)*shake, c.eye[1] + Math.cos(t*77)*shake, c.eye[2]];
  // nie unter Wasser/Lava
  const lvl = isCityWorld(s.world || 'city') ? Math.max(floodLevel(t), lavaLevel(t)) : 0;
  if (lvl > 0 && c.eye[1] < lvl + 1.6) c.eye = [c.eye[0], lvl + 1.6, c.eye[2]];
  // Sicherheitsnetz: nie in einem Gebäude
  if (isCityWorld(s.world || 'city')) for (const b of SOLIDS) { const e = c.eye; if (e[0] > b[0]-0.6 && e[0] < b[3]+0.6 && e[2] > b[2]-0.6 && e[2] < b[5]+0.6 && e[1] < b[4]+0.6) c.eye = [e[0], b[4] + 1.5, e[2]]; }
  return c;
}

// =====================================================================
//  STIMMUNG / LICHT
// =====================================================================
const MOODS = {
  day:    { top: '#5aa0e0', bot: '#cfe6f5', sunCol: [1.0,0.97,0.9], amb: [0.55,0.6,0.68], fog: '#cfe6f5', fogD: 0.0042 },
  dusk:   { top: '#3a2340', bot: '#f08a4b', sunCol: [1.05,0.62,0.4], amb: [0.5,0.36,0.38], fog: '#d97a4a', fogD: 0.006 },
  night:  { top: '#05070f', bot: '#1b2440', sunCol: [0.25,0.3,0.45], amb: [0.16,0.18,0.28], fog: '#141a2e', fogD: 0.007 },
  storm:  { top: '#6b737c', bot: '#a7afb8', sunCol: [0.65,0.68,0.72], amb: [0.5,0.53,0.58], fog: '#a2aab3', fogD: 0.006 },
  ice:    { top: '#8fb6d6', bot: '#dfeaf2', sunCol: [0.9,0.95,1.05], amb: [0.5,0.56,0.66], fog: '#d6e4ee', fogD: 0.0048 },
  heat:   { top: '#e08a3a', bot: '#ffd9a0', sunCol: [1.2,0.9,0.6], amb: [0.62,0.5,0.4], fog: '#f2c58a', fogD: 0.0065 },
  space:  { top: '#000000', bot: '#05060c', sunCol: [1.15,1.1,1.0], amb: [0.38,0.4,0.48], fog: '#000000', fogD: 0.0 },
  inferno:{ top: '#160806', bot: '#ff5a1f', sunCol: [1.2,0.52,0.3], amb: [0.58,0.32,0.26], fog: '#8a3418', fogD: 0.0072 },
  red:    { top: '#2a0d10', bot: '#c2402a', sunCol: [1.1,0.45,0.3], amb: [0.45,0.25,0.25], fog: '#a83a28', fogD: 0.0065 }
};
const EVENT_MOOD = { meteors: 'dusk', asteroid: 'red', fire: 'inferno', flood: 'storm', tornado: 'storm', quake: 'day', darkness: 'night', sun_gone: 'night', freeze: 'ice', cold: 'ice', snow: 'ice', sun_grow: 'heat', heat: 'heat', lava: 'red' };
Object.assign(MOODS, NEW_MOODS);
function moodOf(s) { const nm = newMoodOf(s); if (nm) return nm; if ((s.world || 'city') === 'space') return 'space'; return s.mood || EVENT_MOOD[s.event] || (s.world === 'ice' ? 'ice' : s.world === 'desert' ? 'heat' : 'day'); }
function mood(t) {
  const i = sceneAt(t), s = SC[i], cur = MOODS[moodOf(s)];
  const same = i > 0 && (SC[i-1].world || 'city') === (s.world || 'city');
  const prev = same ? MOODS[moodOf(SC[i-1])] : cur, q = ease((t - s.start) / 2.2);
  const mix = (a, b) => typeof a === 'string' ? lerp3(hex(a), hex(b), q) : Array.isArray(a) ? lerp3(a, b, q) : lerp(a, b, q);
  return { top: mix(prev.top, cur.top), bot: mix(prev.bot, cur.bot), sunCol: mix(prev.sunCol, cur.sunCol), amb: mix(prev.amb, cur.amb), fog: mix(prev.fog, cur.fog), fogD: mix(prev.fogD, cur.fogD), sun: norm([0.55, 0.8, 0.35]) };
}

// =====================================================================
//  RENDERN
// =====================================================================
function drawObjs(uM, uCol, uEmi, list, world, uAlpha) {
  if (uAlpha) gl.uniform1f(uAlpha, 1);
  if (world) { gl.bindVertexArray(world.va); gl.uniformMatrix4fv(uM, false, M.ident()); if (uCol) gl.uniform3f(uCol,1,1,1); if (uEmi) gl.uniform1f(uEmi,0); gl.drawArrays(gl.TRIANGLES, 0, world.n); }
  let bound = null;
  const one = o => { const mesh = o.mesh || cube; if (mesh !== bound) { gl.bindVertexArray(mesh.va); bound = mesh; } gl.uniformMatrix4fv(uM, false, o.m); if (uCol) gl.uniform3fv(uCol, o.col); if (uEmi) gl.uniform1f(uEmi, o.emi); gl.drawArrays(gl.TRIANGLES, 0, mesh.n); };
  for (const o of list) if (!(o.alpha < 1)) one(o);
  // Durchsichtiges zuletzt, von hinten nach vorne
  const tr = list.filter(o => o.alpha < 1);
  if (tr.length && uAlpha) {
    const e = camState.eye, d = o => (o.m[12]-e[0])**2 + (o.m[13]-e[1])**2 + (o.m[14]-e[2])**2;
    tr.sort((a, b) => d(b) - d(a));
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    for (const o of tr) { gl.uniform1f(uAlpha, o.alpha); one(o); }
    gl.depthMask(true); gl.disable(gl.BLEND); gl.uniform1f(uAlpha, 1);
  }
}
function render3D(t) {
  const s = SC[sceneAt(t)], wname = s.world || 'city', world = worldMesh(wname);
  camState = camera(t);
  buildDrawList(t);
  const cam = camState, md = mood(t);
  const space = wname === 'space';
  const focus = [cam.at[0], 0, cam.at[2]];
  const lEye = [focus[0] + md.sun[0]*150, md.sun[1]*150, focus[2] + md.sun[2]*150];
  const LP = M.mul(M.ortho(-110,110,-110,110,1,420), M.lookAt(lEye, focus, [0,1,0]));
  if (!space) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, shFB); gl.viewport(0,0,SHS,SHS);
    gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.colorMask(false,false,false,false);
    gl.useProgram(depthP); gl.uniformMatrix4fv(gl.getUniformLocation(depthP,'uL'), false, LP);
    drawObjs(gl.getUniformLocation(depthP,'uM'), null, null, drawList.filter(o => !o.emi && !(o.alpha < 1)), world);
    gl.colorMask(true,true,true,true);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0,0,W,H);
  gl.clearColor(0,0,0,1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.DEPTH_TEST); gl.useProgram(skyP);
  gl.uniform3fv(gl.getUniformLocation(skyP,'uTop'), md.top); gl.uniform3fv(gl.getUniformLocation(skyP,'uBot'), md.bot);
  gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.enable(gl.DEPTH_TEST);
  gl.useProgram(mainP);
  const VP = M.mul(M.persp(cam.fov * Math.PI / 180, W / H, 0.3, 1200), M.lookAt(cam.eye, cam.at, [0,1,0]));
  const U = n => gl.getUniformLocation(mainP, n);
  gl.uniformMatrix4fv(U('uVP'), false, VP); gl.uniformMatrix4fv(U('uL'), false, LP);
  gl.uniform3fv(U('uSun'), space ? norm([-0.8, 0.2, -0.6]) : md.sun); gl.uniform3fv(U('uSunCol'), md.sunCol); gl.uniform3fv(U('uAmb'), md.amb);
  gl.uniform3fv(U('uFog'), md.fog); gl.uniform1f(U('uFogD'), md.fogD); gl.uniform3fv(U('uEye'), cam.eye); gl.uniform1f(U('uShadowOn'), space ? 0 : 1);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, shTex); gl.uniform1i(U('uSh'), 0);
  drawObjs(U('uM'), U('uCol'), U('uEmi'), drawList, world, U('uAlpha'));
  gl.finish();
}

// ---------- 2D: Titel, Live-Zähler, Untertitel ----------
const WORDS = PLAN.words || [];
// Untertitel in Zeilen zu max. 5 Wörtern, Satzende bricht um
const LINES = []; { let cur = []; WORDS.forEach((w, i) => { cur.push(w); const len = cur.reduce((a, x) => a + x.w.length + 1, 0), nx = WORDS[i + 1]; const end = /[.?!]$/.test(w.w) || cur.length >= 5 || (nx && len + nx.w.length > 24) || i === WORDS.length - 1; if (end) { LINES.push(cur); cur = []; } }); }
function overlay(t) {
  const { s, lt } = sceneProgress(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(glc, 0, 0);
  // 2D-Ebene immer im 1080x1920-Raster zeichnen und auf die echte Groesse skalieren (gleiches Layout im Entwurf)
  const SC2 = out.width / 1080; ctx.setTransform(SC2, 0, 0, SC2, 0, 0);
  const W = 1080, H = 1920;
  ctx.textBaseline = 'alphabetic'; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.fillStyle = '#fff';
  // Feuerball: kurzer heller Blitz
  for (const bu of bursts) { const a = t - bu.t0; if (a > 0 && a < 0.3 && isCityWorld(s.world || 'city')) { ctx.fillStyle = `rgba(255,214,150,${(0.38 * (1 - a / 0.3)).toFixed(3)})`; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#fff'; } }
  // Feuer: pulsierender Glut-Rand
  if (s.event === 'fire') { const a = Math.min(1, lt / 0.8) * (0.30 + 0.08 * Math.sin(t * 6.3) + 0.04 * Math.sin(t * 17)); const gr = ctx.createRadialGradient(W/2, H/2, H * 0.28, W/2, H/2, H * 0.62); gr.addColorStop(0, 'rgba(255,80,10,0)'); gr.addColorStop(1, `rgba(255,70,0,${a.toFixed(3)})`); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#fff'; }
  // Titel in den ersten Sekunden
  const titleEnd = Math.min(3.0, SC[0].dur);
  if (t < titleEnd && PLAN.title) {
    const a = t < titleEnd - 0.5 ? 1 : (titleEnd - t) / 0.5;
    ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4;
    ctx.font = '500 104px "Crimson Text", serif';
    const words = PLAN.title.split(' '), lines = []; let line = '';
    for (const w of words) { const test = line ? line + ' ' + w : w; if (ctx.measureText(test).width > 840 && line) { lines.push(line); line = w; } else line = test; }
    if (line) lines.push(line);
    lines.forEach((l, i) => ctx.fillText(l, W/2, 700 - (lines.length - 1) * 58 + i * 116));
    ctx.globalAlpha = 1;
  }
  // Live-Zähler
  const h = s.hud || {};
  if (h.value && t >= 0.8) {
    const left = 100; ctx.textAlign = 'left'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 3;
    ctx.font = '700 34px Montserrat'; ctx.letterSpacing = '4px'; ctx.fillText(String(h.label || '').toUpperCase(), left, 1090);
    ctx.letterSpacing = '0px'; { let fs = 104; ctx.font = '500 ' + fs + 'px "Crimson Text", serif'; const vw = ctx.measureText(String(h.value)).width; if (vw > 820) { fs = Math.floor(fs * 820 / vw); ctx.font = '500 ' + fs + 'px "Crimson Text", serif'; } ctx.fillText(String(h.value), left - 4, 1200); }
    if (h.sub) { ctx.font = '600 28px Montserrat'; ctx.letterSpacing = '4px'; ctx.fillText(String(h.sub).toUpperCase(), left, 1250); }
    ctx.letterSpacing = '0px';
  }
  // Untertitel (aktuelles Wort gelb)
  if (t >= titleEnd - 0.2) {
    const line = LINES.find(l => t >= l[0].start - 0.05 && t <= l[l.length - 1].end + 0.25);
    if (line) {
      ctx.textAlign = 'left'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4; ctx.font = '600 76px "Crimson Text", serif';
      { const tw = ctx.measureText(line.map(w => w.w).join(' ')).width; if (tw > 880) ctx.font = '600 ' + Math.floor(76 * 880 / tw) + 'px "Crimson Text", serif'; }
      const fN = ctx.font, fK = 'italic ' + fN, fsz = parseInt(fN.match(/(\d+)px/)[1], 10);
      const widths = line.map(w => { ctx.font = w.key ? fK : fN; return ctx.measureText(w.w + ' ').width; }), total = widths.reduce((a, b) => a + b, 0);
      let x = (W - total) / 2; const y = 1500;
      line.forEach((w, i) => {
        const now = t >= w.start && t <= w.end + 0.08;
        ctx.font = w.key ? fK : fN;
        if (w.key) { // Schlüsselwort: kursiv mit Markierung (wie virale Reels)
          const ww = ctx.measureText(w.w).width, pad = fsz * 0.12;
          ctx.save(); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
          ctx.fillStyle = 'rgba(110,140,255,0.30)'; ctx.fillRect(x - pad, y - fsz * 0.82, ww + pad * 2, fsz * 1.02);
          ctx.strokeStyle = 'rgba(190,205,255,0.95)'; ctx.lineWidth = 3; ctx.strokeRect(x - pad, y - fsz * 0.82, ww + pad * 2, fsz * 1.02);
          ctx.restore();
        }
        ctx.fillStyle = now ? '#ffe066' : (w.key ? '#eef2ff' : '#ffffff'); ctx.fillText(w.w, x, y); x += widths[i];
      });
      ctx.font = fN;
      ctx.fillStyle = '#fff';
    }
  }
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
}

window.renderFrame = f => { const t = f / FPS; render3D(t); overlay(t); return out.toDataURL('image/jpeg', 0.96); };
window.totalFrames = Math.round(TOTAL * FPS);
window.cameraCheck = () => { const bad = []; for (let f = 0; f < window.totalFrames; f++) { const t = f / FPS, s = SC[sceneAt(t)]; if (!isCityWorld(s.world || 'city')) continue; const e = cameraFor(t).eye; for (const b of SOLIDS) if (e[0] > b[0]-0.6 && e[0] < b[3]+0.6 && e[2] > b[2]-0.6 && e[2] < b[5]+0.6 && e[1] < b[4]+0.6) { bad.push(f); break; } } return bad; };
// Kollisions-Selbsttest: Held, Fussgaenger und Autos gegen Gebaeude und gegeneinander
window.collisionCheck = () => {
  const issues = []; const inB = (x, z, rad) => BUILDINGS.some(b => { const hw = (b[2] > b[3] ? b[2] : b[3]) / 2, hd = hw; return Math.abs(x - b[0]) < hw + rad && Math.abs(z - b[1]) < hd + rad; });
  for (let f = 0; f < window.totalFrames; f += 3) { const t = f / FPS, s = SC[sceneAt(t)]; if (!isCityWorld(s.world || 'city')) continue;
    const hp = heroAt(t); if (inB(hp[0], hp[2], 0.8)) issues.push('Held im Gebaeude bei ' + t.toFixed(1) + ' s');
    const PP = pedPh[fIdx(t)];
    for (const p of people) { const [x, z] = pedPos(p, PP); if (inB(x, z, 0.72)) { issues.push('Fussgaenger im Gebaeude bei ' + t.toFixed(1) + ' s'); break; } if (Math.hypot(x - hp[0], z - hp[2]) < 1.2) { issues.push('Fussgaenger beruehrt Held bei ' + t.toFixed(1) + ' s'); break; } }
    for (const c of cars) { const sp = ((c.off + c.dir * c.speed * carPh[fIdx(t)]) % (2*HALF) + 2*HALF) % (2*HALF) - HALF; const x = c.alongX ? sp : c.lane, z = c.alongX ? c.lane : sp; if (Math.abs(x - hp[0]) < 1.9 && Math.abs(z - hp[2]) < 2.6) { issues.push('Auto beruehrt Held bei ' + t.toFixed(1) + ' s'); break; } }
    if (issues.length > 20) break; }
  return issues;
};
window.ready = true;
