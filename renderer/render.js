// WhatIf Studio – rendert einen Bauplan (plan.json) zu einem fertigen MP4 mit Ton.
// Aufruf: node renderer/render.js plan.json out.mp4 [--preview]
//   --preview  rendert nur jedes 10. Bild (schneller Look-Check)
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/npm-tools/node_modules/playwright')); }

const planPath = process.argv[2] || 'plan.json';
const outPath = process.argv[3] || 'out/video.mp4';
const preview = process.argv.includes('--preview');
const plan = JSON.parse(fs.readFileSync(planPath, 'utf8'));
// Entwurfs-Modus (Tests/Vorschau): 720p und 15 FPS, deutlich schneller. Finale Videos: 1080p, 30 FPS.
const DRAFT = process.env.QUALITY === 'draft' || (process.env.QUALITY !== 'final' && plan.draft === true);
if (DRAFT) { plan.width = 720; plan.height = 1280; plan.fps = 15; }
else { plan.width = 1080; plan.height = 1920; plan.fps = plan.fps || 30; }
console.log('Qualität:', DRAFT ? 'Entwurf (720p, 15 FPS)' : 'Final (1080p, 30 FPS)');
const work = path.join(path.dirname(outPath), 'work');
const framesDir = path.join(work, 'frames');
fs.rmSync(work, { recursive: true, force: true });
fs.mkdirSync(framesDir, { recursive: true });

const CHROME = process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium-browser'].find(p => fs.existsSync(p));
const ff = (args) => execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...args], { stdio: 'inherit' });

async function download(src, name) {
  if (!src) return null;
  if (!/^https?:/.test(src)) return src;
  const dest = path.join(work, name);
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(src);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      fs.writeFileSync(dest, Buffer.from(await r.arrayBuffer()));
      return dest;
    } catch (e) { console.log('Download-Versuch', i + 1, 'fehlgeschlagen:', src, e.message); await new Promise(r => setTimeout(r, 2000)); }
  }
  throw new Error('Download fehlgeschlagen: ' + src);
}

(async () => {
  const t0 = Date.now();
  const browser = await chromium.launch({
    executablePath: CHROME,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']
  });
  const page = await browser.newPage({ viewport: { width: plan.width || 1080, height: plan.height || 1920 } });
  page.on('pageerror', e => { console.error('[Seitenfehler]', e.message); process.exitCode = 1; });
  await page.addInitScript(p => { window.PLAN = p; }, plan);
  await page.goto('file://' + path.join(__dirname, 'engine.html'));
  await page.waitForFunction('window.ready === true', null, { timeout: 120000 });
  await page.evaluate(() => document.fonts.ready);

  // Qualitätsprüfung vor dem Rendern: Kamera darf nie in einem Gebäude stecken
  const bad = await page.evaluate(() => window.cameraCheck());
  const coll = await page.evaluate(() => window.collisionCheck());
  console.log('Kollisions-Prüfung:', coll.length ? coll.slice(0, 5).join(' | ') : 'OK');
  console.log('Kamera-Prüfung:', bad.length ? bad.length + ' Bilder im Gebäude (werden automatisch angehoben)' : 'OK');

  const total = await page.evaluate(() => window.totalFrames);
  const step = preview ? 10 : 1;
  let n = 0;
  for (let f = 0; f < total; f += step) {
    const data = await page.evaluate(i => window.renderFrame(i), f);
    fs.writeFileSync(path.join(framesDir, `f${String(n++).padStart(5, '0')}.jpg`), Buffer.from(data.split(',')[1], 'base64'));
    if (f % 150 === 0) console.log(`Bild ${f}/${total}  (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  }
  await browser.close();
  const fps = (plan.fps || 30) / step;
  const silent = path.join(work, 'video.mp4');
  ff(['-framerate', String(fps), '-i', path.join(framesDir, 'f%05d.jpg'), '-c:v', 'libx264', ...(DRAFT ? ['-preset', 'veryfast', '-crf', '22'] : ['-preset', 'medium', '-crf', '16', '-tune', 'animation']), '-pix_fmt', 'yuv420p', silent]);

  // Ton mischen: Stimme(n), Soundeffekte, Musik – mit Ein-/Ausblenden, ohne Übersteuern
  const tracks = [];
  for (const [i, a] of (plan.audio || []).entries()) { const f = await download(a.src, `a${i}${path.extname(String(a.src).split('?')[0]) || '.mp3'}`); if (f) tracks.push({ ...a, file: f }); }
  if (plan.music && plan.music.src) { const f = await download(plan.music.src, 'music' + (path.extname(String(plan.music.src).split('?')[0]) || '.mp3')); if (f) tracks.push({ file: f, start: 0, volume: plan.music.volume ?? 0.10, fade_in: 1, fade_out: 2, music: true }); }
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const dur = total / (plan.fps || 30);
  if (!tracks.length) { fs.copyFileSync(silent, outPath); }
  else {
    const inputs = ['-i', silent], filters = [];
    tracks.forEach((tr, i) => {
      inputs.push(...(tr.music ? ['-stream_loop', '-1'] : []), '-i', tr.file);
      const ms = Math.round((tr.start || 0) * 1000);
      let f = `[${i + 1}:a]aresample=44100,aformat=channel_layouts=stereo`;
      if (tr.music) f += `,atrim=0:${dur.toFixed(2)}`;
      if (tr.fade_in) f += `,afade=t=in:st=0:d=${tr.fade_in}`;
      if (tr.music && tr.fade_out) f += `,afade=t=out:st=${Math.max(0, dur - tr.fade_out).toFixed(2)}:d=${tr.fade_out}`;
      if (tr.sfx) { const L = tr.dur || 4, fo = tr.fade_out || 1; f += `,atrim=0:${L.toFixed(2)},afade=t=out:st=${Math.max(0, L - fo).toFixed(2)}:d=${fo}`; }
      if (!tr.music && !tr.sfx) f += ',highpass=f=75,acompressor=threshold=0.12:ratio=2.5:attack=8:release=150';
      f += `,volume=${tr.volume ?? 1},adelay=${ms}|${ms}[t${i}]`;
      filters.push(f);
    });
    // Musik duckt unter Stimme und Effekten (Sidechain), damit sie nie zu laut wirkt
    const mi = tracks.findIndex(tr => tr.music), others = tracks.map((_, i) => i).filter(i => i !== mi);
    if (mi >= 0 && others.length) {
      filters.push(others.map(i => `[t${i}]`).join('') + `amix=inputs=${others.length}:normalize=0:dropout_transition=0,asplit=2[vx][vk]`);
      filters.push(`[t${mi}][vk]sidechaincompress=threshold=0.02:ratio=6:attack=30:release=500:makeup=1[md]`);
      filters.push(`[vx][md]amix=inputs=2:normalize=0:dropout_transition=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,atrim=0:${dur.toFixed(2)}[mix]`);
    } else filters.push(tracks.map((_, i) => `[t${i}]`).join('') + `amix=inputs=${tracks.length}:normalize=0:dropout_transition=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,atrim=0:${dur.toFixed(2)}[mix]`);
    ff([...inputs, '-filter_complex', filters.join(';'), '-map', '0:v', '-map', '[mix]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-shortest', '-movflags', '+faststart', outPath]);
  }
  console.log('Fertig:', outPath, `(${((Date.now() - t0) / 1000).toFixed(0)} s)`);
})().catch(e => { console.error(e); process.exit(1); });
