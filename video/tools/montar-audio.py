"""Monta a narração a partir de 12 arquivos, um por fala: public/voz/01.mp3 ... 12.mp3.
Mede cada fala, grava src/timings.json e junta tudo em public/voz.mp3 (com 0,25 s de respiro entre falas).
Uso: python3 tools/montar-audio.py"""
import json, subprocess, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
GAP = 0.25
files = [root / 'public' / 'voz' / f'{i:02d}.mp3' for i in range(1, 13)]
missing = [f.name for f in files if not f.exists()]
if missing: raise SystemExit('Faltam: ' + ', '.join(missing))
dur = lambda f: float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)]).decode())
t, timings = 0.0, []
for f in files:
    d = dur(f); timings.append({'s': round(t, 3), 'd': round(d, 3)}); t += d + GAP
(root / 'src' / 'timings.json').write_text(json.dumps(timings))
inputs, filt = [], ''
for i, f in enumerate(files):
    inputs += ['-i', str(f)]
    filt += f'[{i}:a]aresample=44100,apad=pad_dur={GAP}[a{i}];'
filt += ''.join(f'[a{i}]' for i in range(len(files))) + f'concat=n={len(files)}:v=0:a=1[out]'
subprocess.check_call(['ffmpeg', '-loglevel', 'error', '-y', *inputs, '-filter_complex', filt, '-map', '[out]', '-b:a', '192k', str(root / 'public' / 'voz.mp3')])
print('ok', round(t, 1), 's')
