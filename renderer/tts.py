"""WhatIf Studio – kostenlose Stimme beim Rendern.

Aufruf: python renderer/tts.py jobs/<id>.json jobs/<id>.plan.json

Der Auftrag enthält Szenen mit Text (ohne Ton). Dieses Skript spricht jede Szene
mit der gewählten Stimme (Kokoro lokal oder Microsoft Edge), misst die Wortzeiten
und baut daraus den fertigen Bauplan: Szenenzeiten, Untertitel-Wörter, Ton-Spuren
und die Startzeiten der Soundeffekte.
"""
import asyncio, json, math, os, re, subprocess, sys

TARGET, MIN = 61.3, 61.05
FALLBACK = {'en-US-AndrewNeural': 'am_adam', 'en-US-ChristopherNeural': 'am_fenrir', 'es-MX-JorgeNeural': 'em_alex', 'es-ES-AlvaroNeural': 'em_alex'}
OUT = 'tts'
_pipes = {}


def norm(s):
    return re.sub(r'[^a-z0-9]', '', s.lower())


def align(text, toks, total):
    """Original-Wörter (mit Satzzeichen) mit den gemessenen Zeiten verbinden."""
    words = text.split()
    toks = [t for t in toks if norm(t[0])]
    out, j, ok = [], 0, True
    for w in words:
        target = norm(w)
        if not target:
            if out:
                out[-1]['w'] += ' ' + w
            continue
        acc, st, en = '', None, None
        while j < len(toks) and len(acc) < len(target):
            t = toks[j]
            if st is None:
                st = t[1]
            acc += norm(t[0])
            en = t[2]
            j += 1
        if acc != target or st is None:
            ok = False
            break
        out.append({'w': w, 'start': st, 'end': en})
    if ok and len(out) == len([w for w in words if norm(w)]):
        return out
    # Rückfall: Zeiten nach Buchstaben verteilen
    clean = [w for w in words if norm(w)] or words
    n = sum(len(w) + 1 for w in clean)
    t, res = 0.05, []
    span = max(0.5, total - 0.1)
    for w in clean:
        d = span * (len(w) + 1) / n
        res.append({'w': w, 'start': round(t, 3), 'end': round(t + d * 0.9, 3)})
        t += d
    return res


def kokoro(text, voice, path):
    import numpy as np, soundfile as sf
    from kokoro import KPipeline
    lang = voice[0] if voice[:1] in ('a', 'b', 'e') else 'a'  # a=US, b=UK, e=Spanisch
    if lang not in _pipes:
        _pipes[lang] = KPipeline(lang_code=lang)
    parts, toks, off = [], [], 0.0
    for r in _pipes[lang](text, voice=voice, speed=1.0):
        a = r.audio.numpy() if hasattr(r.audio, 'numpy') else np.asarray(r.audio)
        for tk in (r.tokens or []):
            if tk.start_ts is None or tk.end_ts is None:
                if norm(tk.text):
                    toks.append((tk.text, None, None))
                continue
            toks.append((tk.text, off + tk.start_ts, off + tk.end_ts))
        parts.append(a)
        off += len(a) / 24000
    # fehlende Zeiten auffüllen
    for i, (tx, s, e) in enumerate(toks):
        if s is None:
            prev = toks[i - 1][2] if i else 0.0
            toks[i] = (tx, prev or 0.0, (prev or 0.0) + 0.2)
    audio = np.concatenate(parts)
    sf.write(path, audio, 24000)
    return toks, len(audio) / 24000


async def _edge(text, voice, path):
    import edge_tts
    c = edge_tts.Communicate(text, voice, rate='+0%', boundary='WordBoundary')
    toks = []
    with open(path, 'wb') as f:
        async for ch in c.stream():
            if ch['type'] == 'audio':
                f.write(ch['data'])
            elif ch['type'] == 'WordBoundary':
                s = ch['offset'] / 1e7
                toks.append((ch['text'], s, s + ch['duration'] / 1e7))
    return toks


def edge(text, voice, path):
    last = None
    for _ in range(3):
        try:
            toks = asyncio.run(_edge(text, voice, path))
            if os.path.getsize(path) > 1000 and toks:
                dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path]).decode().strip())
                return toks, dur
            last = 'leer'
        except Exception as e:  # Netzwerk / Sperre
            last = repr(e)
    raise RuntimeError('Edge-Stimme fehlgeschlagen: ' + str(last))


def speak(text, voice, path):
    kind, name = voice.split(':', 1)
    if kind == 'edge':
        try:
            return edge(text, name, path + '.mp3'), path + '.mp3', voice
        except Exception as e:
            print('Edge blockiert, nehme Kokoro:', e)
            name, voice = FALLBACK.get(name, 'am_adam'), 'kokoro:' + FALLBACK.get(name, 'am_adam')
    return kokoro(text, name, path + '.wav'), path + '.wav', voice


def main(job_path, plan_path):
    job = json.load(open(job_path))
    os.makedirs(OUT, exist_ok=True)
    voice = job.get('voice') or 'kokoro:am_adam'
    parts, used = [], voice
    for attempt in range(2):
        parts, used = [], voice if attempt == 0 else used
        for i, s in enumerate(job['scenes']):
            (toks, length), path, now = speak(s['text'], used, os.path.join(OUT, 'vo_%02d' % (i + 1)))
            if now != used and i > 0:
                used = now
                break  # Stimme mitten im Video gewechselt: alles mit der Ersatzstimme neu
            used = now
            words = align(s['text'], toks, length)
            speech_end = max(words[-1]['end'] if words else length, 0.5)
            parts.append({'s': s, 'src': path, 'words': words, 'len': min(length, speech_end + 0.25)})
            print('Szene', i + 1, round(length, 2), 's', len(words), 'Wörter')
        if len(parts) == len(job['scenes']):
            break
    n = len(parts)
    speech = sum(p['len'] for p in parts)
    lead, gap, tail = 0.15, 0.45, 0.8
    tot = lambda: lead + speech + gap * (n - 1) + tail
    if tot() < TARGET:
        gap = min(0.75, gap + (TARGET - tot()) / (n - 1))
    if tot() > TARGET + 1.2:
        gap = max(0.12, gap - (tot() - TARGET) / (n - 1))
    if tot() < MIN:
        tail += MIN + 0.25 - tot()
    t, vs = lead, []
    for i, p in enumerate(parts):
        if i:
            t += gap
        vs.append(t)
        t += p['len']
    end = t + tail
    cut = min(0.3, gap * 0.6)
    scenes = []
    for i, p in enumerate(parts):
        start = 0 if i == 0 else vs[i] - cut
        nxt = vs[i + 1] - cut if i < n - 1 else end
        o = {k: v for k, v in p['s'].items() if k != 'text'}
        o.update({'start': round(start, 3), 'dur': round(nxt - start, 3)})
        scenes.append(o)
    words = []
    for i, p in enumerate(parts):
        keys = {norm(k) for k in str(p['s'].get('key') or '').split() if len(norm(k)) > 2}
        for w in p['words']:
            o = {'w': w['w'], 'start': round(vs[i] + w['start'], 3), 'end': round(vs[i] + w['end'], 3)}
            if keys and norm(w['w']) in keys:
                o['key'] = True
                keys.discard(norm(w['w']))
            words.append(o)
    audio = [{'src': p['src'], 'start': round(vs[i], 3), 'volume': 0.85} for i, p in enumerate(parts)]
    for fx in job.get('sfx', []):
        k = min(max(int(fx.get('scene', 0)), 0), n - 1)
        a = {kk: v for kk, v in fx.items() if kk not in ('scene', 'offset')}
        a['start'] = round(scenes[k]['start'] + fx.get('offset', 0.1), 2)
        audio.append(a)
    plan = {kk: v for kk, v in job.items() if kk not in ('scenes', 'sfx', 'tts', 'voice')}
    plan.update({'duration': round(end, 3), 'scenes': scenes, 'words': words, 'audio': audio, 'voice_used': used})
    json.dump(plan, open(plan_path, 'w'))
    print('Bauplan fertig:', round(end, 2), 's, Stimme', used)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
