"""Trilha eletrônica suave e crescente, sintetizada do zero (sem samples, sem direitos).
Camadas entram junto com as cenas: pad -> baixo (Haiku) -> arpejo (Sonnet)
-> batida leve (Opus) -> brilho (Fable) -> clímax (Mythos) -> resolução (final).
Uso: python3 make_music.py <saida.wav>
"""
import sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import fftconvolve, butter, sosfilt

SR = 44100
FPS = 30
# Espelha DUR de src/theme.ts e CARD_T / PREVIEW_END de src/CardScene.tsx / Previews.tsx
DURS = {"hook": 60, "intro": 180, "haiku": 270, "sonnet": 295, "opus": 305, "fable": 340, "mythos": 350,
        "recap": 140, "outro": 150}
TR = 20
ORDER = ["intro", "haiku", "sonnet", "opus", "fable", "mythos", "recap", "outro"]
SEQ = {"hook": 0}
cur = DURS["hook"]
for k in ORDER:
    SEQ[k] = cur - TR
    cur = SEQ[k] + DURS[k]
TOTAL_FRAMES = cur
DUR = TOTAL_FRAMES / FPS + 0.3
N = int(DUR * SR)
t_all = np.arange(N) / SR
rng = np.random.default_rng(7)

SCENES = {k: (v + TR / 2) / FPS for k, v in SEQ.items()}
TRANSITIONS = [SEQ[k] for k in ORDER]
D = 16  # atraso do cabeçalho
MODELS = ["haiku", "sonnet", "opus", "fable", "mythos"]
CARD_FLIPS = [SEQ[k] + D + 14 for k in MODELS]
CARD_FLIPS2 = [SEQ[k] + D + 112 for k in MODELS]
VALUES = {"haiku": (5, 2, 1), "sonnet": (4, 3, 2), "opus": (3, 4, 3), "fable": (2, 5, 4), "mythos": (2, 5, 4)}
PENCIL, POPS = [], []
for k, vals in VALUES.items():
    for i, v in enumerate(vals):
        delay = SEQ[k] + D + 40 + i * 8
        for j in range(1, v + 1):
            PENCIL.append(delay + j * 5)
        POPS.append((delay + v * 5 + 10, i))
LOCK = SEQ["mythos"] + D + (138 + 130) + 2 + 14
print("total frames", TOTAL_FRAMES, SEQ)

BPM = 96
BEAT = 60 / BPM
BAR = BEAT * 4


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


# C maj9 – A m9 – F maj9 – G6 (tons quentes, acolhedores)
CHORDS = [
    [48, 55, 64, 67, 71, 74],
    [45, 52, 60, 64, 67, 71],
    [41, 48, 57, 64, 67, 72],
    [43, 50, 59, 62, 64, 69],
]


def smoothstep(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def ramp(t, a, b):
    return smoothstep((t - a) / max(b - a, 1e-6))


def add(buf, sig, start):
    i = int(start * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i]


# intensidade geral 0..1 ao longo do vídeo
def intensity(t):
    return (0.25 + 0.15 * ramp(t, SCENES["haiku"], SCENES["sonnet"])
            + 0.15 * ramp(t, SCENES["sonnet"], SCENES["opus"])
            + 0.15 * ramp(t, SCENES["opus"], SCENES["fable"])
            + 0.15 * ramp(t, SCENES["fable"], SCENES["mythos"])
            + 0.15 * ramp(t, SCENES["mythos"] - 1, SCENES["mythos"] + 2)
            - 0.35 * ramp(t, SCENES["outro"], SCENES["outro"] + 1.5))


pad = np.zeros(N)
bass = np.zeros(N)
arp = np.zeros(N)
drums = np.zeros(N)
bells = np.zeros(N)
sfx = np.zeros(N)

n_bars = int(np.ceil(DUR / BAR)) + 1

# ---------- PAD (aditivo, com "brilho" que abre conforme a intensidade)
for b in range(n_bars):
    start = b * BAR
    chord = CHORDS[b % 4]
    L = BAR + 1.2
    tt = np.arange(int(L * SR)) / SR
    env = np.minimum(1, tt / 0.6) * np.clip((L - tt) / 1.2, 0, 1)
    bright = 0.25 + 0.5 * intensity(start + BAR / 2)
    sig = np.zeros_like(tt)
    for n in chord[1:]:
        f = midi(n + 12) if n < 52 else midi(n)
        for det in (-0.12, 0.0, 0.12):
            ff = f * 2 ** (det / 12)
            ph = rng.uniform(0, 2 * np.pi)
            for k in range(1, 7):
                sig += (bright ** (k - 1)) / k * np.sin(2 * np.pi * ff * k * tt + ph * k)
    add(pad, sig * env, start)
lfo = 0.85 + 0.15 * np.sin(2 * np.pi * 0.11 * t_all)
pad *= lfo

# ---------- BAIXO (entra no Haiku)
for b in range(n_bars):
    start = b * BAR
    if start < SCENES["haiku"] - 0.5:
        continue
    root = CHORDS[b % 4][0] - 12
    L = BAR
    tt = np.arange(int(L * SR)) / SR
    env = np.minimum(1, tt / 0.08) * np.exp(-tt * 0.6) * np.clip((L - tt) / 0.2, 0, 1)
    f = midi(root)
    sig = np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(2 * np.pi * 2 * f * tt)
    add(bass, sig * env, start)

# ---------- ARPEJO (entra no Sonnet, dobra no Fable)
step = BEAT / 2
k = 0
t = SCENES["sonnet"] - (SCENES["sonnet"] % step)
while t < SCENES["outro"] + BAR * 2:
    bar = int(t // BAR)
    chord = CHORDS[bar % 4]
    pattern = [2, 3, 4, 5, 4, 3, 2, 4]
    n = chord[pattern[k % 8]] + 12
    if t > SCENES["fable"] and k % 2 == 1:
        n += 12
    L = 0.9
    tt = np.arange(int(L * SR)) / SR
    f = midi(n)
    env = np.minimum(1, tt / 0.004) * np.exp(-tt * 6)
    sig = (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2 * f * tt)) * env
    vel = 0.55 + 0.45 * ((k % 4) == 0)
    if t > SCENES["outro"]:
        vel *= max(0, 1 - (t - SCENES["outro"]) / (BAR * 1.5))
    add(arp, sig * vel, t)
    k += 1
    t += step
# eco (delay de colcheia pontuada)
d = int(BEAT * 0.75 * SR)
echo = np.zeros_like(arp)
echo[d:] = arp[:-d] * 0.35
echo[2 * d:] += arp[:-2 * d] * 0.15
arp += echo

# ---------- BATIDA LEVE (entra no Opus, mais cheia no Fable/Mythos, some no final)
def kick():
    L = 0.4
    tt = np.arange(int(L * SR)) / SR
    f = 45 + 75 * np.exp(-tt * 30)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-tt * 9)


def hat():
    L = 0.08
    tt = np.arange(int(L * SR)) / SR
    noise = rng.normal(size=len(tt))
    sos = butter(4, 7000, "highpass", fs=SR, output="sos")
    return sosfilt(sos, noise) * np.exp(-tt * 60)


KICK = kick()
beat_i = 0
t = SCENES["opus"] - (SCENES["opus"] % BEAT)
while t < SCENES["outro"]:
    in_big = t >= SCENES["fable"]
    if beat_i % 2 == 0 or in_big:
        add(drums, KICK * (0.9 if beat_i % 2 == 0 else 0.55), t)
    add(drums, hat() * (0.25 if in_big else 0.18), t + BEAT / 2)
    if t >= SCENES["mythos"]:
        add(drums, hat() * 0.12, t + BEAT / 4)
        add(drums, hat() * 0.12, t + 3 * BEAT / 4)
    beat_i += 1
    t += BEAT

# ---------- SINOS (Mythos e final)
def bell(f, L=2.5, amp=1.0):
    tt = np.arange(int(L * SR)) / SR
    s = (np.sin(2 * np.pi * f * tt) * np.exp(-tt * 1.6)
         + 0.4 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt * 3.5)
         + 0.2 * np.sin(2 * np.pi * f * 5.4 * tt) * np.exp(-tt * 6))
    return s * np.minimum(1, tt / 0.003) * amp


for i, n in enumerate([76, 79, 83, 86]):
    add(bells, bell(midi(n), amp=0.6), SCENES["mythos"] + 0.15 + i * BEAT / 2)
add(bells, bell(midi(88), 3.5, 0.8), LOCK / FPS)
for i, n in enumerate([72, 76, 79, 84]):
    add(bells, bell(midi(n), 3.5, 0.55), SCENES["outro"] + 0.3 + i * BEAT)

# ---------- SFX: whoosh nas transições, "flip" nas cartas, riser antes do Mythos
def whoosh(L=0.75, lo=300, hi=5000):
    tt = np.arange(int(L * SR)) / SR
    noise = rng.normal(size=len(tt))
    out = np.zeros_like(noise)
    seg = 1024
    for s in range(0, len(noise), seg):
        x = s / len(noise)
        fc = lo * (hi / lo) ** np.sin(np.pi * x * 0.5)
        sos = butter(2, [fc * 0.6, min(fc * 1.6, SR / 2 - 100)], "bandpass", fs=SR, output="sos")
        out[s:s + seg] = sosfilt(sos, noise[s:s + seg])
    env = np.sin(np.pi * np.clip(tt / L, 0, 1)) ** 2
    return out * env


def flip():
    L = 0.12
    tt = np.arange(int(L * SR)) / SR
    noise = rng.normal(size=len(tt))
    sos = butter(2, [1500, 6000], "bandpass", fs=SR, output="sos")
    s = sosfilt(sos, noise) * np.exp(-tt * 45)
    s += 0.6 * np.sin(2 * np.pi * 900 * tt) * np.exp(-tt * 70)
    return s


def page_swish(L=0.6):
    """Papel virando: ruído filtrado com 'flutter' e um estalo seco no fim."""
    tt = np.arange(int(L * SR)) / SR
    noise = rng.normal(size=len(tt))
    sos = butter(2, [700, 5200], "bandpass", fs=SR, output="sos")
    body = sosfilt(sos, noise)
    flutter = 0.65 + 0.35 * np.sin(2 * np.pi * (18 + 14 * tt / L) * tt)
    env = np.sin(np.pi * np.clip(tt / (L * 0.8), 0, 1)) ** 1.5
    snap = np.zeros_like(tt)
    i0 = int(L * 0.72 * SR)
    st = tt[: len(tt) - i0]
    snap[i0:] = sosfilt(butter(2, [1800, 7000], "bandpass", fs=SR, output="sos"), rng.normal(size=len(st))) * np.exp(-st * 70) * 1.4
    return body * flutter * env + snap


for k in ORDER:
    f = SEQ[k]
    if k in ("intro", "outro"):
        add(sfx, whoosh(0.6) * 0.3, f / FPS - 0.1)  # fades: sopro leve
    else:
        add(sfx, page_swish() * 0.55, f / FPS - 0.05)


# ---------- ASSINATURA SONORA de cada modelo (toca quando a carta termina de virar)
def tone(f, L, attack, decay, partials):
    tt = np.arange(int(L * SR)) / SR
    s = sum(a * np.sin(2 * np.pi * f * m * tt) * np.exp(-tt * decay * d) for m, a, d in partials)
    return s * np.minimum(1, tt / attack)


def sig_haiku():  # pluck leve e agudo
    return sum(tone(midi(n), 0.9, 0.002, 7, [(1, 1, 1), (2, 0.35, 1.8), (3, 0.12, 3)]) for n in (84, 88, 91))


def sig_sonnet():  # marimba quente
    out = np.zeros(int(1.4 * SR))
    for i, n in enumerate((72, 76, 79)):
        add_ = tone(midi(n), 1.2, 0.002, 5, [(1, 1, 1), (4, 0.25, 4), (10, 0.05, 8)])
        o = int(i * 0.06 * SR)
        out[o:o + len(add_)] += add_[: len(out) - o]
    return out


def sig_opus():  # metais suaves (pad com ataque lento e harmônicos ímpares)
    tt = np.arange(int(1.8 * SR)) / SR
    s = np.zeros_like(tt)
    for n in (55, 62, 67, 71):
        f = midi(n)
        for h, a in ((1, 1), (2, 0.5), (3, 0.35), (4, 0.2), (5, 0.12)):
            s += a * np.sin(2 * np.pi * f * h * tt)
    return s * np.minimum(1, tt / 0.18) * np.exp(-tt * 1.4) * 0.35


def sig_fable():  # glissando de harpa subindo
    out = np.zeros(int(2.0 * SR))
    for i, n in enumerate((60, 64, 67, 71, 74, 76, 79, 83, 86)):
        h = tone(midi(n), 1.4, 0.002, 3.2, [(1, 1, 1), (2, 0.3, 2), (3, 0.08, 3)])
        o = int(i * 0.045 * SR)
        out[o:o + len(h)] += h[: len(out) - o] * (0.6 + 0.04 * i)
    return out


def sig_mythos():  # drone grave + sino desafinado, misterioso
    tt = np.arange(int(2.6 * SR)) / SR
    drone = (np.sin(2 * np.pi * midi(38) * tt) + 0.5 * np.sin(2 * np.pi * midi(45) * 1.003 * tt)
             + 0.25 * np.sin(2 * np.pi * midi(50) * 0.997 * tt))
    drone *= np.minimum(1, tt / 0.35) * np.exp(-tt * 0.9) * 0.7
    b1 = bell(midi(73), 2.6, 0.5)
    b2 = bell(midi(73) * 1.012, 2.6, 0.35)
    return drone + b1 + b2


SIGS = {"haiku": sig_haiku, "sonnet": sig_sonnet, "opus": sig_opus, "fable": sig_fable, "mythos": sig_mythos}
signature = np.zeros(N)
for k in MODELS:
    x = SIGS[k]()
    add(signature, x / np.max(np.abs(x)), (SEQ[k] + D + 32) / FPS)

# gancho: batida grave + "pling" quando "certo?" aparece; escada do resumo: 5 notas subindo
hook_hit = kick() * 1.2
add(sfx, hook_hit, 17 / FPS)
add(sfx, tone(midi(79), 1.2, 0.002, 4, [(1, 1, 1), (2.76, 0.3, 3)]) * 0.5, 17 / FPS)
for i, n in enumerate((67, 71, 74, 79, 83)):
    add(signature, tone(midi(n), 1.0, 0.002, 5, [(1, 1, 1), (2, 0.3, 2)]) * (0.45 + 0.05 * i),
        (SEQ["recap"] + 12 + i * 14) / FPS)
add(signature, bell(midi(91), 2.5, 0.4), (SEQ["recap"] + 12 + 4 * 14 + 8) / FPS)
for f in CARD_FLIPS + CARD_FLIPS2:
    add(sfx, flip() * 0.5, f / FPS)


def pencil():
    L = 0.075
    tt = np.arange(int(L * SR)) / SR
    noise = rng.normal(size=len(tt))
    sos = butter(2, [2200, 7000], "bandpass", fs=SR, output="sos")
    grain = 0.6 + 0.4 * (rng.random(len(tt)) > 0.55)
    env = np.minimum(1, tt / 0.008) * np.exp(-tt * 38)
    return sosfilt(sos, noise) * grain * env


def pop(pitch=1.0):
    L = 0.09
    tt = np.arange(int(L * SR)) / SR
    f = (520 + 420 * (1 - np.exp(-tt * 60))) * pitch
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.minimum(1, tt / 0.003) * np.exp(-tt * 45)


for f in PENCIL:
    add(sfx, pencil() * 0.32 * rng.uniform(0.8, 1.1), f / FPS + rng.uniform(0, 0.01))
for f, i in POPS:
    add(sfx, pop(1 + i * 0.12) * 0.42, f / FPS)
riser = whoosh(2.2, 200, 7000) * np.linspace(0.1, 1, int(2.2 * SR)) * 0.5
add(sfx, riser, SCENES["mythos"] - 2.2)

# ---------- REVERB (convolução com cauda exponencial)
def reverb(x, L=2.2, wet=0.35):
    tt = np.arange(int(L * SR)) / SR
    ir = rng.normal(size=len(tt)) * np.exp(-tt * 3.2)
    sos = butter(1, 5000, "lowpass", fs=SR, output="sos")
    ir = sosfilt(sos, ir)
    ir /= np.sqrt(np.sum(ir ** 2))
    return x + wet * fftconvolve(x, ir)[: len(x)]


def norm(x):
    return x / (np.max(np.abs(x)) + 1e-9)


inten = intensity(t_all)
mix = (0.55 * norm(pad) * (0.7 + 0.3 * inten)
       + 0.35 * norm(bass)
       + 0.30 * norm(arp)
       + 0.45 * norm(drums)
       + 0.35 * norm(bells))
mix *= 0.35 + 0.75 * inten
mix = reverb(mix, wet=0.4)
BED = mix.copy()
_rs, _rg = reverb(sfx, wet=0.25), reverb(signature, L=2.8, wet=0.45)
K_SFX, K_SIG = 0.35 / np.max(np.abs(_rs)), 0.30 / np.max(np.abs(_rg))
FX = K_SFX * _rs + K_SIG * _rg
mix = BED + FX

# mixagem para celular: corta subgraves que alto-falante pequeno não reproduz
mix = sosfilt(butter(2, 70, "highpass", fs=SR, output="sos"), mix)
# fade-in e fade-out
mix *= ramp(t_all, 0, 0.15)
mix *= 1 - ramp(t_all, DUR - 2.0, DUR - 0.2)
# saturação suave
mix = np.tanh(1.2 * mix / np.max(np.abs(mix))) / np.tanh(1.2)
mix *= 0.85

stereo = np.stack([mix, np.roll(mix, int(0.012 * SR)) * 0.98], axis=1)
wavfile.write(sys.argv[1], SR, (stereo * 32767).astype(np.int16))
print("ok", DUR)

# ---------- TRILHAS DOS CORTES (~20s por modelo). Espelha CUT/EX_T de src/Cuts.tsx
CUT = {"hook": 60, "examples": 130, "ladder": 100, "teaser": 90}
EX_T = [14, 44]
out_dir = sys.argv[2] if len(sys.argv) > 2 else None
HP = butter(2, 70, "highpass", fs=SR, output="sos")


def seg(buf, a, n):
    """Trecho [a, a+n) em amostras, com zeros fora do buffer."""
    out = np.zeros(n)
    lo, hi = max(a, 0), min(a + n, len(buf))
    if hi > lo:
        out[lo - a:hi - a] = buf[lo:hi]
    return out


if out_dir:
    for idx, k in enumerate(MODELS):
        S = DURS[k]
        total = CUT["hook"] + S + CUT["examples"] + CUT["ladder"] + CUT["teaser"] - 4 * TR
        n = int((total / FPS + 0.2) * SR)
        f2s = lambda f: int(f / FPS * SR)
        bed = seg(BED, f2s(SEQ[k] - 40), n)
        fx = np.zeros(n)
        fx[f2s(15):] += seg(FX, f2s(SEQ[k] - 25), n - f2s(15))
        # corta o que vazaria da próxima cena do vídeo completo
        cut_end = f2s(15 + S - 2)
        fx[cut_end:] = 0
        csfx, csig = np.zeros(n), np.zeros(n)
        # gancho
        add(csfx, kick() * 1.2, 12 / FPS)
        add(csfx, tone(midi(79), 1.2, 0.002, 4, [(1, 1, 1), (2.76, 0.3, 3)]) * 0.5, 12 / FPS)
        ex0 = 40 + S - TR
        lad0 = ex0 + CUT["examples"] - TR
        tea0 = lad0 + CUT["ladder"] - TR
        for f in (ex0, lad0, tea0):
            add(csfx, page_swish() * 0.55, f / FPS - 0.05)
        for j, d in enumerate(EX_T):
            add(csfx, pop(1 + j * 0.15) * 0.5, (ex0 + d) / FPS)
            add(csfx, pencil() * 0.4, (ex0 + d + 24) / FPS)
            add(csfx, pencil() * 0.35, (ex0 + d + 28) / FPS)
        for j, note in enumerate((67, 71, 74, 79, 83)):
            amp = 0.5 if j == idx else 0.2
            add(csig, tone(midi(note), 1.0, 0.002, 5, [(1, 1, 1), (2, 0.3, 2)]) * amp, (lad0 + 6 + j * 8) / FPS)
        sg = SIGS[k]()
        add(csig, sg / np.max(np.abs(sg)) * 0.8, (lad0 + 50) / FPS)
        add(csfx, flip() * 0.6, (tea0 + 6) / FPS)
        add(csig, bell(midi(84 if idx < 4 else 79), 2.5, 0.5), (tea0 + 28) / FPS)
        cm = bed + fx + K_SFX * reverb(csfx, wet=0.25) + K_SIG * reverb(csig, L=2.8, wet=0.45)
        cm = sosfilt(HP, cm)
        tt = np.arange(n) / SR
        cm *= ramp(tt, 0, 0.12)
        cm *= 1 - ramp(tt, n / SR - 1.0, n / SR - 0.1)
        cm = np.tanh(1.2 * cm / np.max(np.abs(cm))) / np.tanh(1.2) * 0.85
        st = np.stack([cm, np.roll(cm, int(0.012 * SR)) * 0.98], axis=1)
        wavfile.write(f"{out_dir}/corte-{k}.raw.wav", SR, (st * 32767).astype(np.int16))
        print("corte", k, total, "frames")

# ---------- PARTE 6: o time completo. Espelha TEAM/BOARD_T de src/Team.tsx
TEAM = {"hook": 75, "board": 640, "hand": 130, "cta": 110}
BOARD_T = {"opus": 24, "arrows": 62, "haiku": 100, "sonnet": 180, "fable": 260, "mythos": 340, "merge": 425, "launch": 460}
if out_dir:
    total = sum(TEAM.values()) - 3 * TR
    n = int((total / FPS + 0.2) * SR)
    bed = seg(BED, int(1035 / FPS * SR), n)
    ts, tg = np.zeros(n), np.zeros(n)
    add(ts, kick() * 1.2, 12 / FPS)
    add(ts, tone(midi(79), 1.2, 0.002, 4, [(1, 1, 1), (2.76, 0.3, 3)]) * 0.5, 12 / FPS)
    b0 = TEAM["hook"] - TR
    h0 = b0 + TEAM["board"] - TR
    c0 = h0 + TEAM["hand"] - TR
    for f in (b0, h0, c0):
        add(ts, page_swish() * 0.55, f / FPS - 0.05)
    for k in ["opus", "haiku", "sonnet", "fable", "mythos"]:
        st = b0 + BOARD_T[k]
        add(ts, pop(1.0) * 0.4, st / FPS)
        sg = SIGS[k]()
        add(tg, sg / np.max(np.abs(sg)) * 0.6, (st + 10) / FPS)
        for j in range(6):
            add(ts, pencil() * 0.22, (st + 14 + j * 6) / FPS)
        add(ts, pop(1.3) * 0.45, (st + 52) / FPS)
    for j in range(8):
        add(ts, pencil() * 0.25, (b0 + BOARD_T["arrows"] + j * 5) / FPS)
        add(ts, pencil() * 0.25, (b0 + BOARD_T["merge"] + j * 4) / FPS)
    L0 = b0 + BOARD_T["launch"]
    add(ts, kick() * 1.3, L0 / FPS)
    for j, note in enumerate((72, 76, 79, 84, 88)):
        add(tg, bell(midi(note), 2.5, 0.5), (L0 + 2 + j * 3) / FPS)
    for j in range(5):
        add(ts, flip() * 0.45, (h0 + 4 + j * 4) / FPS)
    add(tg, bell(midi(84), 3.0, 0.6), (h0 + 48) / FPS)
    for j in range(9):
        add(ts, flip() * 0.15, (c0 + 32 + j * 3) / FPS)
    cm = bed + K_SFX * reverb(ts, wet=0.25) + K_SIG * reverb(tg, L=2.8, wet=0.45)
    cm = sosfilt(HP, cm)
    tt = np.arange(n) / SR
    cm *= ramp(tt, 0, 0.12) * (1 - ramp(tt, n / SR - 1.0, n / SR - 0.1))
    cm = np.tanh(1.2 * cm / np.max(np.abs(cm))) / np.tanh(1.2) * 0.85
    stx = np.stack([cm, np.roll(cm, int(0.012 * SR)) * 0.98], axis=1)
    wavfile.write(f"{out_dir}/parte6.raw.wav", SR, (stx * 32767).astype(np.int16))
    print("parte6", total, "frames")

# ---------- BASTIDORES: camadas reais da trilha + cliques de teclado. Espelha BTS de src/Bastidores.tsx
BTS = {"intro": 100, "p1": 130, "p2": 130, "p3": 130, "code": 170, "trilha": 200, "nums": 140, "cta": 100}
BTS_ORDER = list(BTS.keys())
if out_dir:
    starts, cur = {}, 0
    for i_, k in enumerate(BTS_ORDER):
        starts[k] = cur if i_ == 0 else cur - TR
        cur = starts[k] + BTS[k]
    total = cur
    n = int((total / FPS + 0.2) * SR)
    tt = np.arange(n) / SR
    bed = seg(BED, int(450 / FPS * SR), n)
    tr0 = starts["trilha"]
    duck = 1 - ramp(tt, (tr0 - 6) / FPS, (tr0 + 10) / FPS) + ramp(tt, (tr0 + BTS["trilha"] - 30) / FPS, (tr0 + BTS["trilha"]) / FPS)
    bed *= np.clip(duck, 0, 1)
    # camadas: as mesmas da trilha, no trecho do clímax (Mythos)
    W0 = int((SEQ["mythos"] + 40) / FPS * SR)
    WL = int(170 / FPS * SR)
    inten_w = intensity(t_all)
    stems = {
        "pad": 0.55 * norm(pad) * (0.7 + 0.3 * inten_w),
        "baixo": 0.35 * norm(bass),
        "arpejo": 0.30 * norm(arp),
        "batida": 0.45 * norm(drums),
        "sinos": 0.35 * norm(bells),
    }
    layer = np.zeros(n)
    env_json = {}
    for j, (name, st) in enumerate(stems.items()):
        x = reverb(st * (0.35 + 0.75 * inten_w), wet=0.4)
        w = x[W0:W0 + WL]
        L1 = tr0 + 20 + j * 28
        g = ramp(tt, L1 / FPS, (L1 + 6) / FPS)
        piece = np.zeros(n)
        a = int(L1 / FPS * SR) - int(L1 / FPS * SR)  # alinhado ao início do trecho
        s0 = int((tr0 + 20) / FPS * SR)
        piece[s0:s0 + WL] = w[: max(0, min(WL, n - s0))]
        layer += piece * g
        pk = np.abs(w).reshape(-1, len(w) // 160)[:, :].max(axis=1) if len(w) % 160 == 0 else np.array([np.abs(w[i * len(w) // 160:(i + 1) * len(w) // 160]).max() for i in range(160)])
        env_json[name] = pk
    mx = max(v.max() for v in env_json.values())
    with open(f"{out_dir}/stems.ts", "w") as fh:
        fh.write("// Gerado por music/make_music.py: picos reais de cada camada da trilha (160 pontos, 0..1)\n")
        fh.write("export const STEMS: Record<string, number[]> = {\n")
        for name, v in env_json.items():
            fh.write(f"  {name}: [{', '.join(f'{x / mx:.3f}' for x in v)}],\n")
        fh.write("};\n")
    layer *= 1 - ramp(tt, (tr0 + BTS["trilha"] - 24) / FPS, (tr0 + BTS["trilha"]) / FPS)

    def click():
        L = 0.03
        t_ = np.arange(int(L * SR)) / SR
        return sosfilt(butter(2, 2500, "highpass", fs=SR, output="sos"), rng.normal(size=len(t_))) * np.exp(-t_ * 220)

    bs = np.zeros(n)
    for f in range(8, 64, 2):
        add(bs, click() * rng.uniform(0.25, 0.4), f / FPS)
    for k in ("p1", "p2", "p3"):
        for f in range(starts[k] + 14, starts[k] + 56, 2):
            add(bs, click() * rng.uniform(0.2, 0.32), f / FPS)
        add(bs, pop(1.2) * 0.4, (starts[k] + 64) / FPS)
    for k in BTS_ORDER[1:]:
        add(bs, whoosh(0.45, 400, 6000) * 0.35, (starts[k] - 4) / FPS)
    for j in range(4):
        add(bs, pop(1 + j * 0.15) * 0.45, (starts["nums"] + 16 + j * 14) / FPS)
    add(bs, kick() * 1.1, 70 / FPS)
    cm = bed + layer * 1.0 + K_SFX * reverb(bs, wet=0.15)
    cm = sosfilt(HP, cm)
    cm *= ramp(tt, 0, 0.12) * (1 - ramp(tt, n / SR - 1.0, n / SR - 0.1))
    cm = np.tanh(1.2 * cm / np.max(np.abs(cm))) / np.tanh(1.2) * 0.85
    stx = np.stack([cm, np.roll(cm, int(0.012 * SR)) * 0.98], axis=1)
    wavfile.write(f"{out_dir}/bastidores.raw.wav", SR, (stx * 32767).astype(np.int16))
    print("bastidores", total, "frames", starts)
