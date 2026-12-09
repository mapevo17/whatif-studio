// =====================================================================
//  NEUE ZÄHLER- UND TITEL-STILE (engine-i)
//  - Titel: Schlüsselwort farbig (Gefahr = rot, sonst türkis)
//  - kleines Schild "HYPOTHETICAL SIMULATION" oben links
//  - Herzschlag-Linie (EKG) mit BPM, wenn es um Herz/Puls geht
//  - Gefahren-Anzeige oben rechts (Survival-Kanal), ohne erfundene Prozentzahlen
// =====================================================================
const I_CH = String(PLAN.channel || '');
const I_ES = /span|^es$|quepas/i.test(I_CH) || /^¿/.test(String(PLAN.title || ''));
const I_SURV = /surviv/i.test(I_CH);
const I_DANGER_RE = /\b(die|died|dies|dying|death|dead|kill\w*|attack\w*|swallow\w*|burn\w*|drown\w*|explod\w*|crash\w*|struck|bitten|buried|frozen|freez\w*|choke\w*|morir|muer\w*|ataque|ahog\w*|explot\w*|quemad\w*)\b/i;

// Schlüsselwort im Titel finden (Indizes der Wörter, die farbig werden)
function iKeyWords(words) {
  const clean = w => w.toLowerCase().replace(/[^a-záéíóúñü]/g, '');
  let end = words.length - 1; while (end > 0 && /^(you|tú|te|ti)$/.test(clean(words[end]))) end--;
  const last = clean(words[end]);
  if (/ed$|ió$|ó$/.test(last) || end < words.length - 1) return [end];
  const mid = clean(words[end - 1] || '');
  if (['by', 'of', 'de', 'del', 'por'].includes(mid) && end >= 2) return [end - 2, end - 1, end];
  if (['a', 'an', 'the', 'un', 'una', 'el', 'la', 'your', 'tu', 'on', 'in', 'into', 'en'].includes(mid) || end < 3) return [end];
  return [end - 1, end];
}
if (!STICK) { const _ovI = overlay; overlay = function (t) {
  const titleEnd = Math.min(3.0, SC[0].dur), T = PLAN.title, showT = t < titleEnd && T;
  if (showT) PLAN.title = '';
  try { _ovI(t); } finally { if (showT) PLAN.title = T; }
  const S = out.width / 1080; ctx.save(); ctx.setTransform(S, 0, 0, S, 0, 0);
  const { s, lt } = sceneProgress(t), W = 1080;
  // Titel mit farbigem Schlüsselwort
  if (showT) {
    const a = t < titleEnd - 0.5 ? 1 : (titleEnd - t) / 0.5, words = T.split(' '), key = iKeyWords(words), col = I_DANGER_RE.test(T) ? '#ff5a4f' : ['#5fe3ff', '#ffd60a', '#7cff6b', '#ffa94d'][(PLAN.seed | 0) % 4];
    ctx.globalAlpha = a; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4; ctx.font = '500 104px "Crimson Text", serif';
    const lines = []; let line = [], li = [];
    words.forEach((w, i) => { const test = line.concat([w]).join(' '); if (ctx.measureText(test).width > 840 && line.length) { lines.push([line, li]); line = []; li = []; } line.push(w); li.push(i); });
    if (line.length) lines.push([line, li]);
    const sp = ctx.measureText(' ').width;
    lines.forEach(([lw, ix], r) => { const tw = ctx.measureText(lw.join(' ')).width; let x = (W - tw) / 2; const y = [700, 560, 640][((PLAN.seed | 0) >> 3) % 3] - (lines.length - 1) * 58 + r * 116;
      lw.forEach((w, k) => { const isKey = key.includes(ix[k]), m = w.match(/^(.*?)([?!.,]*)$/);
        ctx.fillStyle = isKey ? col : '#ffffff'; ctx.fillText(m[1], x, y); let ww = ctx.measureText(m[1]).width;
        if (m[2]) { ctx.fillStyle = '#ffffff'; ctx.fillText(m[2], x + ww, y); ww += ctx.measureText(m[2]).width; }
        x += ww + sp; }); });
    ctx.globalAlpha = 1;
  }
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  // Schild "HYPOTHETICAL SIMULATION"
  if (t > 0.3) { const txt = I_ES ? 'SIMULACIÓN HIPOTÉTICA' : 'HYPOTHETICAL SIMULATION'; ctx.font = '700 22px Montserrat'; ctx.letterSpacing = '3px'; const tw = ctx.measureText(txt).width + 30;
    ctx.globalAlpha = 0.85; hRound(100, 232, tw, 40, 20); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ff4d4d'; ctx.beginPath(); ctx.arc(118, 252, 6 + Math.sin(t * 5) * 1.2, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 132, 253); ctx.letterSpacing = '0px'; ctx.textBaseline = 'alphabetic'; ctx.globalAlpha = 1; }
  // Herzschlag-Linie (EKG) unter dem Zähler
  const h = s.hud || {}, heart = /heart|pulse|bpm|herz|pulso|coraz/i.test((h.label || '') + ' ' + (h.sub || '')) || (s.world === 'body' && ['heart', 'blood'].includes(s.organ));
  if (heart && t > 0.8) { const num = parseFloat(String(h.value || '').replace(/,/g, '')), bpm = /bpm|heart rate|pulse/i.test((h.label || '') + (h.value || '')) && num > 20 && num < 260 ? num : (['shark', 'swallow', 'fire', 'avalanche', 'tsunami', 'volcano'].includes(s.event) ? 150 : 110);
    const x0 = 100, y0 = 1330, w = 460, per = 60 / bpm, ph = t / per;
    ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = 2; ctx.strokeRect(x0, y0 - 50, w, 100);
    ctx.strokeStyle = '#4dff8a'; ctx.lineWidth = 4; ctx.shadowColor = '#4dff8a'; ctx.shadowBlur = 10; ctx.beginPath();
    for (let i = 0; i <= w; i += 3) { const q = ((ph - (w - i) / 160) % 1 + 1) % 1; let yy = 0;
      if (q > 0.30 && q < 0.34) yy = -8; else if (q > 0.40 && q < 0.43) yy = 10; else if (q >= 0.43 && q < 0.47) yy = -42; else if (q >= 0.47 && q < 0.50) yy = 22; else if (q > 0.62 && q < 0.72) yy = -10 * Math.sin((q - 0.62) / 0.1 * Math.PI);
      i ? ctx.lineTo(x0 + i, y0 + yy) : ctx.moveTo(x0 + i, y0 + yy); }
    ctx.stroke(); ctx.shadowBlur = 0; ctx.fillStyle = '#4dff8a'; ctx.font = '800 34px Montserrat'; ctx.textAlign = 'left'; if (!/bpm/i.test(String(h.value || ''))) ctx.fillText(Math.round(bpm) + ' BPM', x0 + w + 20, y0 + 12);
    const beat = (ph % 1) > 0.43 && (ph % 1) < 0.55; ctx.font = '40px sans-serif'; ctx.fillText('♥', x0 + w + 20, y0 - 22 + (beat ? -3 : 0)); }
  // Gefahren-Anzeige (Survival-Kanal, nicht unter Wasser: dort gibt es die AIR-Leiste)
  if (I_SURV && (s.world || 'city') !== 'deep' && t > 0.8) { const LV = { none: 1, walk: 1, cold: 2, heat: 2, rain: 2, storm: 3, darkness: 3, fall: 3, quake: 4, fire: 4, flood: 4, shark: 4, lightning: 4, avalanche: 5, tsunami: 5, volcano: 5, quicksand: 5, lava: 5, asteroid: 5 };
    const i = sceneAt(t), cur = LV[s.event] || 2, prev = i > 0 ? (LV[SC[i - 1].event] || 2) : cur, lvl = lerp(prev, cur, clamp(lt / 0.8, 0, 1)), x = 640, y = 300, w = 340, n = 5;
    const names = I_ES ? ['BAJO', 'MEDIO', 'ALTO', 'MUY ALTO', 'EXTREMO'] : ['LOW', 'MEDIUM', 'HIGH', 'SEVERE', 'EXTREME'], cols = ['#3ddc84', '#a8e05f', '#ffd60a', '#ff8a3d', '#ff3b30'], k = clamp(Math.round(lvl) - 1, 0, 4);
    ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3; ctx.font = '800 34px Montserrat'; ctx.letterSpacing = '4px'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.fillText(I_ES ? 'PELIGRO' : 'DANGER', x, y - 14); ctx.letterSpacing = '0px';
    ctx.textAlign = 'right'; ctx.fillStyle = cols[k]; ctx.fillText(names[k], x + w, y - 14); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    for (let j = 0; j < n; j++) { const sx = x + j * (w / n), on = j + 1 <= lvl + 0.01, part = clamp(lvl - j, 0, 1); hRound(sx + 3, y, w / n - 6, 28, 8); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; ctx.stroke();
      if (part > 0) { ctx.save(); hRound(sx + 6, y + 3, (w / n - 12) * (on ? 1 : part), 22, 6); ctx.clip(); ctx.fillStyle = cols[Math.min(j, 4)]; ctx.fillRect(sx, y, w / n, 28); ctx.restore(); } } }
  ctx.restore();
}; }
