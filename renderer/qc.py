#!/usr/bin/env python3
"""Qualitaets-Pruefung fuer jedes gerenderte Video (kostenlos, laeuft auf GitHub).
Aufruf: python renderer/qc.py out/video.mp4 plan.json qc.json
Prueft: Laenge, Bild + Ton vorhanden, Lautstaerke (-14 LUFS), Spitzen, schwarze Bilder,
eingefrorenes Bild, lange Stille (Stimme fehlt). Exit 1 = Video nicht posten."""
import json, re, subprocess, sys

video, plan_path, out_path = sys.argv[1], sys.argv[2], sys.argv[3]
plan = json.load(open(plan_path))
draft = '--draft' in sys.argv
problems, info = [], {}

def probe():
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration:stream=codec_type,width,height,avg_frame_rate', '-of', 'json', video], capture_output=True, text=True)
    return json.loads(r.stdout or '{}')

p = probe()
streams = p.get('streams', [])
dur = float(p.get('format', {}).get('duration', 0) or 0)
info['duration'] = round(dur, 2)
v = [s for s in streams if s.get('codec_type') == 'video']
a = [s for s in streams if s.get('codec_type') == 'audio']
if not v: problems.append('kein Bild')
if not a: problems.append('kein Ton')
if v:
    info['size'] = f"{v[0].get('width')}x{v[0].get('height')}"
    if not draft and (v[0].get('width'), v[0].get('height')) != (1080, 1920): problems.append('falsche Aufloesung ' + info['size'])
if not draft and dur < 61.0: problems.append(f'zu kurz ({dur:.1f} s, mindestens 61 s)')
if dur > 90: problems.append(f'zu lang ({dur:.1f} s)')

if a:
    # Lautstaerke nach EBU R128
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', video, '-map', '0:a', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = re.search(r'Integrated loudness:\s+I:\s+(-?[\d.]+) LUFS', r); I = float(m.group(1)) if m else None
    m = re.search(r'True peak:\s+Peak:\s+(-?[\d.]+) dBFS', r); TP = float(m.group(1)) if m else None
    info['lufs'], info['true_peak'] = I, TP
    if I is None or I < -17 or I > -11: problems.append(f'Lautstaerke {I} LUFS (Ziel -14)')
    if TP is not None and TP > -0.5: problems.append(f'Spitzen zu laut ({TP} dBFS)')
    # Stille: keine Stimme fuer mehr als 2.5 s (ausser ganz am Ende)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', video, '-map', '0:a', '-af', 'silencedetect=noise=-38dB:d=2.5', '-f', 'null', '-'], capture_output=True, text=True).stderr
    sil = [(float(s), float(e)) for s, e in re.findall(r'silence_start: (-?[\d.]+)[\s\S]*?silence_end: ([\d.]+)', r)]
    sil = [x for x in sil if x[0] < dur - 3]
    info['silences'] = sil
    if sil: problems.append('lange Stille bei ' + ', '.join(f'{s:.1f}s' for s, _ in sil[:3]))

if v:
    # schwarze Bilder (laenger als 0.6 s) und eingefrorenes Bild (laenger als 4 s)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', video, '-map', '0:v', '-vf', 'blackdetect=d=0.6:pic_th=0.97,freezedetect=n=0.0005:d=4', '-f', 'null', '-'], capture_output=True, text=True).stderr
    blacks = re.findall(r'black_start:([\d.]+)', r)
    freezes = re.findall(r'freeze_start: ([\d.]+)', r)
    info['black'], info['freeze'] = blacks, freezes
    if blacks: problems.append('schwarzes Bild bei ' + ', '.join(f'{float(b):.1f}s' for b in blacks[:3]))
    if freezes: problems.append('Bild eingefroren bei ' + ', '.join(f'{float(f):.1f}s' for f in freezes[:3]))

# Plan-Pruefungen: alle Szenen haben Text, Untertitel-Woerter vorhanden
sc = plan.get('scenes', [])
if len(sc) < 6: problems.append(f'nur {len(sc)} Szenen')
if not plan.get('words'): problems.append('keine Untertitel-Woerter (Stimme fehlt?)')

res = {'ok': not problems, 'problems': problems, **info}
json.dump(res, open(out_path, 'w'), indent=1, ensure_ascii=False)
print('QUALITAET:', 'OK' if not problems else 'FEHLER', json.dumps(res, ensure_ascii=False))
sys.exit(0 if not problems else 1)
