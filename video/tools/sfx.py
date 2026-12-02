"""Efeitos sonoros sintetizados (sem arquivos externos), posicionados nas ações da animação.
Gera public/sfx.wav e mixa com a voz por baixo, em volume baixo.
Uso: python3 tools/sfx.py  ->  public/sfx.wav  e  out/mix.m4a"""
import json, subprocess, pathlib, wave
import numpy as np

root = pathlib.Path(__file__).resolve().parent.parent
SR = 44100
T = json.loads((root / 'src' / 'timings.json').read_text())
FPS = 30
TOTAL = (T[-1]['s'] + T[-1]['d'] + 3)
rng = np.random.default_rng(7)

def env(n, a=0.004, r=0.2):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)
    return e

def whoosh(d=0.55, up=True):
    n = int(d * SR); x = rng.standard_normal(n)
    # filtro passa-banda que varre (aproximação por média móvel variável)
    out = np.zeros(n); acc = 0.0
    for i in range(n):
        p = i / n
        k = 0.02 + 0.35 * (p if up else 1 - p)
        acc += k * (x[i] - acc); out[i] = acc
    shape = np.sin(np.pi * np.arange(n) / n) ** 2
    return out * shape * 1.6

def pop(f0=900, d=0.09):
    n = int(d * SR); t = np.arange(n) / SR
    f = f0 * np.exp(-t * 18)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, d / 3)

def tick(f=2600, d=0.03):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + 0.4 * rng.standard_normal(n)) * env(n, 0.0005, 0.006)

def ding(f=1318.5, d=0.9):
    n = int(d * SR); t = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * h * t) for h, a in [(1, 1), (2.01, 0.35), (3.02, 0.15)])
    return s * env(n, 0.003, 0.28)

def chime(fs=(1046.5, 1568), gap=0.09):
    a = ding(fs[0], 0.7); b = ding(fs[1], 0.9)
    out = np.zeros(int(gap * SR) + len(b)); out[:len(a)] += a; out[int(gap * SR):] += b
    return out * 0.6

def impact(d=0.7):
    n = int(d * SR); t = np.arange(n) / SR
    f = 120 * np.exp(-t * 6) + 40
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.18)
    click = rng.standard_normal(n) * env(n, 0.0005, 0.01) * 0.4
    return (body + click) * 1.2

def riser(d=0.9):
    n = int(d * SR); t = np.arange(n) / SR
    f = 200 + 900 * (t / d) ** 2
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3
    noise = np.convolve(rng.standard_normal(n), np.ones(8) / 8, 'same') * 0.5
    return (tone + noise) * (t / d) ** 2

def drip(f=700):
    n = int(0.12 * SR); t = np.arange(n) / SR
    fr = f * (1 + 2.5 * np.exp(-t * 40))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(n, 0.001, 0.035)

def blip_down(f=520):
    n = int(0.16 * SR); t = np.arange(n) / SR
    fr = f * np.exp(-t * 6)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(n, 0.002, 0.06) * 0.7

def swish():
    return whoosh(0.28, up=True) * 0.7

track = np.zeros(int(TOTAL * SR) + SR)

def put(t, snd, vol=1.0):
    i = int(t * SR)
    if i < 0 or i >= len(track): return
    e = min(len(track), i + len(snd)); track[i:e] += snd[:e - i] * vol

S = [x['s'] for x in T]
D = [x['d'] for x in T]
fr = lambda sec: round(sec * FPS) / FPS  # mesmo arredondamento do vídeo
st = lambda i: round(S[i] * FPS) / FPS

# Transição de cada cena: whoosh suave
for i in range(1, 12):
    put(st(i) - 0.18, whoosh(0.5), 0.35)

# 0 · gancho: cartão aparece, tiques azuis, contador de dias
put(st(0) + 0.15, pop(700), 0.5)
put(st(0) + 1.0, pop(1400, 0.06), 0.45); put(st(0) + 1.08, pop(1700, 0.06), 0.45)
put(st(0) + 50 / FPS, tick(), 0.6); put(st(0) + 110 / FPS, tick(), 0.6)

# 1 · risco + "Vazamento" + anel 75% + prédios
put(st(1) + fr(1.0), swish(), 0.5)
put(st(1) + fr(1.5), impact(), 0.45)
put(st(1) + fr(4.2) + 10 / FPS, riser(1.6), 0.25)
for j in range(3): put(st(1) + fr(4.2) + (30 + j * 10) / FPS, pop(500 + j * 80), 0.45)

# 2 · funil e furos pingando
put(st(2) + 0.2, whoosh(0.6, up=False), 0.3)
for j in range(4): put(st(2) + (6 + 20 + j * 8) / FPS, drip(650 + j * 60), 0.5)

# 3 · demora: relógio acelerando, "amanhã", resposta do cliente
t0 = st(3) + 20 / FPS; t1 = st(3) + fr(4.5); t = t0; gap = 0.32
while t < t1:
    put(t, tick(2200), 0.4); t += gap; gap = max(0.07, gap * 0.9)
put(t1, impact(0.5), 0.35)
put(st(3) + fr(5.0), chime((880, 1174.7)), 0.4)

# 4 · follow-up: cartões entram, depois "apagam"
for j in range(4): put(st(4) + (10 + j * 6) / FPS, pop(900 + j * 60, 0.06), 0.35)
for j in range(4): put(st(4) + fr(2) + j * 14 / FPS, blip_down(480 - j * 30), 0.45)

# 5 · agenda do dono enchendo + 98%
for j in range(0, 20, 2): put(st(5) + (14 + j * 4) / FPS, tick(1800 + j * 30, 0.025), 0.35)
put(st(5) + fr(4.5), ding(1046.5), 0.35)

# 6 · "???" revela 54% e 62%
put(st(6) + fr(3.2), ding(1174.7), 0.35)
put(st(6) + fr(3.2) + fr(2.2), ding(1318.5), 0.35)

# 7 · balde furado: + anúncio / + lead / + pressão caindo, gotas, "É o sistema"
for j in range(3): put(st(7) + fr(1.2) + j * fr(1.1), swish(), 0.45)
for j in range(10): put(st(7) + 1.0 + j * 0.55, drip(560 + (j % 3) * 70), 0.25)
put(st(7) + fr(7.2) + 20 / FPS, impact(), 0.5)

# 8 · conta: barras e +30%
for k, at in enumerate([10 / FPS, fr(1.8), fr(4.2)]): put(st(8) + at, swish(), 0.35)
put(st(8) + fr(5.5) - 0.6, riser(0.6), 0.2)
put(st(8) + fr(5.5), chime((1046.5, 1568)), 0.5)

# 9 · sistema: cada furo fecha com um "check"
for j in range(4): put(st(9) + fr(2.2) + j * fr(2.2), chime((1318.5 - j * 0, 1760)), 0.35)

# 10 · +R$ 30 mi e trilha SDR → Head
put(st(10) + fr(2.2) - 0.9, riser(0.9), 0.25)
put(st(10) + fr(2.2), impact(), 0.45)
for j in range(4): put(st(10) + fr(5.2) + j * 7 / FPS, pop(700 + j * 120, 0.07), 0.4)

# 11 · CTA
for j in range(3): put(st(11) + fr(2) + j * 8 / FPS, pop(900 + j * 100, 0.06), 0.35)
put(st(11) + fr(4.5), chime((1046.5, 1318.5)), 0.5)

# normaliza para pico em -3 dB (o volume final é controlado na mixagem)
track = track / (np.max(np.abs(track)) + 1e-9) * 0.7
pcm = (track * 32767).astype(np.int16)
with wave.open(str(root / 'public' / 'sfx.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

# Mixa: voz em primeiro plano, efeitos bem por baixo (-14 dB), com leve compressão na voz
(root / 'out').mkdir(exist_ok=True)
subprocess.check_call(['ffmpeg', '-loglevel', 'error', '-y',
    '-i', str(root / 'public' / 'voz-pedro.mp3'), '-i', str(root / 'public' / 'sfx.wav'),
    '-filter_complex', '[0:a]aresample=44100,acompressor=threshold=-18dB:ratio=3:attack=5:release=120,volume=1.0[v];'
                       '[1:a]aresample=44100,volume=0.2[s];[v][s]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[out]',
    '-map', '[out]', '-c:a', 'aac', '-b:a', '192k', str(root / 'out' / 'mix.m4a')])
print('ok', round(TOTAL, 1), 's')
