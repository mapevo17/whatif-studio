// =====================================================================
//  ABWECHSLUNG (engine-n): jedes Video sieht anders aus
//  - Tageslicht-Stimmung je Video (normal, goldene Stunde, bewölkt, Morgenrot)
//  - jedes zweite Video seitenverkehrt (Bild gespiegelt, Schrift bleibt normal)
//  Stadt-Aufbau/Hausfarben (engine-a) und Landschaften (engine-e) wechseln ebenfalls mit dem Seed.
// =====================================================================
const N_SEED = (PLAN.seed | 0) || 7;
const N_GRADE = ((N_SEED >> 1) % 4 + 4) % 4;
const N_MIRROR = !STICK && ((N_SEED >> 5) % 2 === 1);
const N_DARK = /night|dark|space|lab|core|inferno|red|deep|whale|hospital|room|storm|volcano|tsunami|stadium_night/;
const N_GRADES = [null,
  { top: '#4a6fa8', ta: 0.35, bot: '#ffc48a', ba: 0.45, fog: '#f0c090', fa: 0.4, sun: [1.08, 0.88, 0.7] },
  { top: '#8a9bb0', ta: 0.5, bot: '#dde3ea', ba: 0.4, fog: '#d5dce4', fa: 0.4, sun: [0.86, 0.88, 0.92] },
  { top: '#6f8fc8', ta: 0.3, bot: '#f6c6c8', ba: 0.4, fog: '#e8c8d0', fa: 0.35, sun: [1.0, 0.9, 0.92] }];
{ const _mN = mood; mood = function (t) {
  const m = _mN(t), g = N_GRADES[N_GRADE]; if (!g) return m;
  const s = SC[sceneAt(t)]; let name = ''; try { name = String(moodOf(s) || ''); } catch (e) {}
  if (N_DARK.test(name) || (s.world || 'city') === 'body') return m;
  const mixc = (a, hx, k) => { const b = hex(hx), aa = typeof a === 'string' ? hex(a) : a; return [aa[0] + (b[0] - aa[0]) * k, aa[1] + (b[1] - aa[1]) * k, aa[2] + (b[2] - aa[2]) * k]; };
  return { ...m, top: mixc(m.top, g.top, g.ta), bot: mixc(m.bot, g.bot, g.ba), fog: mixc(m.fog, g.fog, g.fa), sunCol: [m.sunCol[0] * g.sun[0], m.sunCol[1] * g.sun[1], m.sunCol[2] * g.sun[2]] };
}; }
if (N_MIRROR) { const _pN = M.persp; M.persp = function (fov, asp, n, f) { const m = _pN.call(M, fov, asp, n, f); m[0] = -m[0]; return m; }; }
