"""Sintetiza los efectos de sonido y la música del video (sin derechos de terceros).

Uso:  python presentacion/video/sonido.py   → public/sfx/*.wav y public/musica.wav
"""
import pathlib
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 44100
D = pathlib.Path(__file__).parent / "public"
(D / "sfx").mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(2026)


def t(seg):
    return np.arange(int(SR * seg)) / SR


def env(n, ataque=0.002, caida=0.1):
    x = np.arange(n) / SR
    return np.minimum(1, x / max(ataque, 1e-4)) * np.exp(-x / caida)


def banda(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], btype="band", fs=SR, output="sos"), x)


def alto(x, f):
    return sosfilt(butter(2, f, btype="high", fs=SR, output="sos"), x)


def bajo(x, f):
    return sosfilt(butter(2, f, btype="low", fs=SR, output="sos"), x)


def guardar(nombre, x, pico=0.9):
    x = np.asarray(x, dtype=np.float64)
    x = x / (np.max(np.abs(x)) + 1e-9) * pico
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    wavfile.write(D / nombre, SR, (x * 32767).astype(np.int16))


# --- efectos ---------------------------------------------------------------
def toque():
    s = t(0.09)
    tono = np.sin(2 * np.pi * (1500 - 5000 * s) * s) * env(len(s), 0.001, 0.025)
    clic = alto(rng.standard_normal(len(s)), 3000) * env(len(s), 0.0005, 0.004) * 0.5
    return tono + clic


def pop():
    s = t(0.16)
    f = 380 + 900 * (1 - np.exp(-s * 40))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(s), 0.002, 0.05)


def whoosh(dur=0.55, lo=250, hi=5000):
    s = t(dur)
    ruido = rng.standard_normal(len(s))
    trozos = np.array_split(np.arange(len(s)), 24)
    salida = np.zeros(len(s))
    for i, idx in enumerate(trozos):
        k = i / (len(trozos) - 1)
        c = lo * (hi / lo) ** k
        salida[idx] = banda(ruido, c * 0.6, min(c * 1.6, SR / 2 - 100))[idx]
    forma = np.sin(np.pi * s / dur) ** 1.5
    return salida * forma


def tecla():
    s = t(0.03)
    return alto(rng.standard_normal(len(s)), 2500) * env(len(s), 0.0003, 0.006) + np.sin(2 * np.pi * 2200 * s) * env(len(s), 0.0003, 0.004) * 0.3


def ding():
    s = t(1.2)
    x = sum(a * np.sin(2 * np.pi * f * s) for f, a in [(1318.5, 1), (1975.5, 0.6), (2637, 0.25)])
    x2 = sum(a * np.sin(2 * np.pi * f * s) for f, a in [(1760, 0.8), (2637, 0.4)])
    retraso = int(0.09 * SR)
    y = x * env(len(s), 0.002, 0.35)
    y[retraso:] += (x2 * env(len(s), 0.002, 0.4))[: len(s) - retraso]
    return y


def impacto():
    s = t(1.6)
    f = 40 + 90 * np.exp(-s * 12)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(s), 0.002, 0.5)
    golpe = bajo(rng.standard_normal(len(s)), 900) * env(len(s), 0.001, 0.06)
    cola = banda(rng.standard_normal(len(s)), 2000, 9000) * env(len(s), 0.01, 0.5) * 0.12
    return sub + golpe * 0.6 + cola


def subida(dur=1.4):
    s = t(dur)
    f = 180 * (8 ** (s / dur))
    tono = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.35
    ruido = alto(rng.standard_normal(len(s)), 1500) * 0.5
    return (tono + ruido * (s / dur)) * (s / dur) ** 2


for nombre, x in {
    "toque.wav": toque(), "pop.wav": pop(), "whoosh.wav": whoosh(), "whoosh-corto.wav": whoosh(0.32, 500, 7000),
    "tecla.wav": tecla(), "ding.wav": ding(), "impacto.wav": impacto(), "subida.wav": subida(),
}.items():
    guardar(f"sfx/{nombre}", x, 0.85)


# --- música: 112 BPM, La menor → Fa → Do → Sol -----------------------------
BPM = 112
BEAT = 60 / BPM
DUR = 84.0
N = int(SR * DUR)
musica = np.zeros((N, 2))


def nota(m):
    return 440 * 2 ** ((m - 69) / 12)


ACORDES = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]  # Am F C G
COMPAS = BEAT * 4


def poner(x, inicio, pan=0.0, vol=1.0):
    i = int(inicio * SR)
    if i >= N:
        return
    x = x[: N - i] * vol
    musica[i : i + len(x), 0] += x * (1 - max(0, pan))
    musica[i : i + len(x), 1] += x * (1 + min(0, pan))


# Colchón (pad) suave, un acorde cada 2 compases.
k = 0
inicio = 0.0
while inicio < DUR:
    ac = ACORDES[k % 4]
    dur = COMPAS * 2
    s = t(dur + 0.6)
    pad = sum(
        np.sin(2 * np.pi * nota(m + 12) * s * (1 + d)) * 0.5 + np.sin(2 * np.pi * nota(m) * s) * 0.3
        for m in ac for d in (-0.002, 0.002)
    )
    forma = np.minimum(1, s / 0.8) * np.minimum(1, np.maximum(0, (dur + 0.6 - s)) / 0.6)
    poner(bajo(pad * forma, 2200), inicio, vol=0.10)
    # Bajo
    sb = t(dur)
    poner(np.sin(2 * np.pi * nota(ac[0] - 12) * sb) * np.minimum(1, sb / 0.05) * np.exp(-sb / 3), inicio, vol=0.22 if inicio >= 15 else 0.0)
    inicio += dur
    k += 1

# Arpegio pulsado (corcheas) desde el segundo 6.
pulso = BEAT / 2
i = 0
while i * pulso < DUR - 4:
    tt = i * pulso
    if tt >= 6:
        ac = ACORDES[int(tt // (COMPAS * 2)) % 4]
        m = (ac + [ac[0] + 12])[i % 4] + 12
        s = t(0.35)
        pl = (np.sin(2 * np.pi * nota(m) * s) + 0.3 * np.sin(4 * np.pi * nota(m) * s)) * env(len(s), 0.003, 0.12)
        poner(pl, tt, pan=0.35 if i % 2 else -0.35, vol=0.09 if tt < 15 else 0.13)
    i += 1

# Batería desde el impacto del logo (15 s) hasta el cierre (76 s).
s_kick = t(0.4)
kick = np.sin(2 * np.pi * np.cumsum(45 + 110 * np.exp(-s_kick * 30)) / SR) * env(len(s_kick), 0.001, 0.18)
s_hat = t(0.08)
hat = alto(rng.standard_normal(len(s_hat)), 7000) * env(len(s_hat), 0.001, 0.02)
s_clap = t(0.25)
clap = banda(rng.standard_normal(len(s_clap)), 900, 5000) * env(len(s_clap), 0.001, 0.07)
b = 0
while b * BEAT < DUR:
    tt = b * BEAT
    if 15 <= tt < 76:
        poner(kick, tt, vol=0.55)
        poner(hat, tt + BEAT / 2, pan=0.2, vol=0.12)
        if b % 2 == 1 and tt >= 21:
            poner(clap, tt, vol=0.16)
    b += 1

# Salida: fundido final de 3 segundos.
fin = int(SR * 3)
musica[-fin:] *= np.linspace(1, 0, fin)[:, None]
guardar("musica.wav", musica, 0.8)
print("sonidos listos:", sorted(p.name for p in (D / "sfx").iterdir()), "+ musica.wav")


# --- música de fondo para la exposición (bucle tranquilo, sin batería) ------
# Se sintetizan tres vueltas y se guarda la del medio: así las colas de las
# notas de la vuelta anterior quedan dentro y el bucle no "salta".
BPM_F = 84
BEAT_F = 60 / BPM_F
VUELTA = BEAT_F * 4 * 8  # 8 compases
NF = int(SR * VUELTA * 3)
fondo = np.zeros((NF, 2))


def poner_f(x, inicio, pan=0.0, vol=1.0):
    i = int(inicio * SR)
    if i >= NF:
        return
    x = x[: NF - i] * vol
    fondo[i : i + len(x), 0] += x * (1 - max(0, pan))
    fondo[i : i + len(x), 1] += x * (1 + min(0, pan))


for v in range(3):
    for k, ac in enumerate(ACORDES * 1):
        ini = v * VUELTA + k * BEAT_F * 8
        s = t(BEAT_F * 8 + 1.5)
        pad = sum(np.sin(2 * np.pi * nota(m + 12) * s * (1 + d)) for m in ac for d in (-0.0015, 0.0015))
        forma = np.minimum(1, s / 1.5) * np.minimum(1, np.maximum(0, (BEAT_F * 8 + 1.5 - s)) / 1.5)
        poner_f(bajo(pad * forma, 1600), ini, vol=0.07)
        for j in range(16):
            m = (ac + [ac[0] + 12])[(j * 3) % 4] + 12
            sp = t(0.9)
            pl = np.sin(2 * np.pi * nota(m) * sp) * env(len(sp), 0.004, 0.35)
            poner_f(pl, ini + j * BEAT_F / 2, pan=0.3 if j % 2 else -0.3, vol=0.035)
medio = fondo[int(SR * VUELTA) : int(SR * VUELTA * 2)]
guardar("fondo.wav", medio, 0.6)
print("fondo.wav listo:", round(VUELTA, 2), "s")
