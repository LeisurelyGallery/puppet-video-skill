"""Folk-theatre sound, made entirely by maths: harmonium, mridangam, cymbals, ankle bells, conch and effects."""
import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000
ROOT_HZ = 146.83
rg = np.random.default_rng(4)
tt = lambda d: np.arange(int(d * SR)) / SR
nz = lambda d: rg.standard_normal(int(d * SR))
bp = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
lp = lambda x, f: sosfilt(butter(2, f, fs=SR, output="sos"), x)


def thom(g=1.0):
    t = tt(.55); f = 78 + 34 * np.exp(-t * 16)
    return np.tanh((np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) * 1.5 + lp(nz(.55), 500) * np.exp(-t * 70)) * g)
def din(f=293.7):
    t = tt(.4)
    return (np.sin(2*np.pi*f*t) + .6*np.sin(2*np.pi*f*2.01*t) + .35*np.sin(2*np.pi*f*3.02*t)) * np.exp(-t*11) * .5 + bp(nz(.4), 900, 4000) * np.exp(-t*120) * .7
def ta():
    t = tt(.12)
    return bp(nz(.12), 700, 5200) * np.exp(-t*70) * 1.3 + np.sin(2*np.pi*590*t) * np.exp(-t*60) * .6
def cymbal(ring=True):
    t = tt(1.3 if ring else .12)
    return sum(np.sin(2*np.pi*f*t + i) * np.exp(-t * (3 + i*.7 if ring else 40)) for i, f in enumerate((2310, 2328, 3890, 5210, 6740))) * .16
def jingle(n=9, spread=.09):
    x = np.zeros(int((spread + .25) * SR))
    for _ in range(n):
        t = tt(.2); i = int(rg.random() * spread * SR)
        x[i:i+len(t)] += np.sin(2*np.pi*rg.uniform(3600, 6800)*t) * np.exp(-t*32) * rg.uniform(.2, .6)
    return x * .35
def knock(f=310):
    t = tt(.16)
    return (np.sin(2*np.pi*f*t) + .7*np.sin(2*np.pi*f*2.37*t)) * np.exp(-t*48) + bp(nz(.16), 500, 3000) * np.exp(-t*90) * .9
def reed(f, d, a=.09):
    t = tt(d); p = 2*np.pi*f*t
    x = sum((np.sin(k*p + k) + .8*np.sin(k*p*1.0035)) / k**.95 for k in range(1, 12))
    return lp(x, 3200) * np.minimum(1, t/a) * np.minimum(1, np.maximum(0, (d-t)/.1)) * (1 + .09*np.sin(2*np.pi*5.2*t)) * .1
def bell(f=520, d=3):
    t = tt(d)
    return sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-t*q) for m, a, q in ((1, 1, .8), (2.01, .6, 1.2), (2.76, .45, 1.9), (5.4, .25, 3.5), (.5, .5, .6))) * .3
def boom(d=2.4):
    t = tt(d)
    return np.tanh(np.sin(2*np.pi*(34*t + 5*(1-np.exp(-t*9))))*np.exp(-t*1.4)*1.3 + lp(nz(d), 260)*np.exp(-t*2.2)*3)
def whoosh(d, rising=True):
    t = tt(d); e = (t/d)**2.2 if rising else np.sin(np.pi*t/d)**1.5
    return bp(nz(d), 350, 3200) * e * .9
def thunder(d=3):
    t = tt(d); n = int(d*10) + 2
    return lp(nz(d), 320) * np.exp(-t*1.1) * (1 + .7*np.interp(t, np.arange(n)*.1, rg.random(n))) * 2.6
def conch(d=1.5):
    t = tt(d); g = np.clip(t/.35, 0, 1); f = (233 + 60*g*g*(3-2*g)) * (1 + .004*np.sin(2*np.pi*4.6*t)); p = 2*np.pi*np.cumsum(f)/SR
    return (np.sin(p) + .55*np.sin(2*p) + .35*np.sin(3*p) + .12*np.sin(4*p) + .05*bp(nz(d), 300, 1500)) * np.minimum(1, t/.12) * np.minimum(1, (d-t)/.3) * .45


# mood -> (drum pattern, step seconds, drum gain, cymbal every n steps, melody notes in semitones, note seconds)
# D = bass stroke, n = ringing stroke, t = sharp stroke, B = both
MOODS = {
    "calm":   ("D.....t...n.t...", .21, .45, 0, (0, 3, 5, 8, 5, 3, None, None, 5, 3, 0, -2, 0, None, None, None), .46),
    "walk":   ("B.tnD.ttB.tnDtnt", .135, .95, 4, (0, 3, 5, 8, 5, 3, 0, -2, 0, 3, 0, None), .405),
    "tense":  ("D..t..D.t.t.", .15, .7, 0, (0, None, 1, None, 0, None, -2, None), .6),
    "battle": ("ttntDtntBtntDtnB", .085, .95, 8, (0, 0, 3, 0, 5, 3, 8, 5), .255),
    "grand":  ("B.tnD.ttB.tnDtnt", .12, 1.1, 4, (0, 3, 5, 8, 10, 12, 10, 8, 12, 12, 10, 8), .36),
    "sad":    ("D.........t.....", .24, .3, 0, (8, 5, 3, None, 5, 3, 0, None, 3, 0, -2, None, 0, None, None, None), .62),
}


def mix(film, dst):
    N = int(film["total"] * SR)
    mus, fx, vo = np.zeros((N, 2)), np.zeros((N, 2)), np.zeros(N)

    def add(b, x, t, g=1.0, pan=0.0):
        i = int(t * SR)
        if i < 0:
            x, i = x[-i:], 0
        n = min(len(x), N - i)
        if n > 0:
            b[i:i+n, 0] += x[:n] * g * (1 - pan*.5)
            b[i:i+n, 1] += x[:n] * g * (1 + pan*.5)

    note = lambda n: ROOT_HZ * 2 ** (n / 12)
    # music: one stretch per run of shots with the same mood
    runs = []
    for s in film["shots"]:
        if runs and runs[-1][0] == s["music"]:
            runs[-1][2] = s["t0"] + s["D"]
        else:
            runs.append([s["music"], s["t0"], s["t0"] + s["D"]])
    for mood, a, b in runs:
        if mood == "none":
            continue
        pat, st, gain, cym, mel, md = MOODS[mood]
        for n, g in ((-12, .6), (0, .45), (-7 if mood != "tense" else -11, .32)):
            add(mus, reed(note(n), b - a + .15, .35), a, g, .2)
        t, i = a + .05, 0
        while t < b - .05:
            c = pat[i % len(pat)]
            q = gain * (1 + (.6 * (t-a)/(b-a) if mood == "battle" else 0)) * rg.uniform(.88, 1.08)
            if c in "DB": add(mus, thom(), t, .95*q)
            if c in "nB": add(mus, din(), t, .55*q, .25)
            if c == "t": add(mus, ta(), t, .5*q, .35)
            if cym and i % cym == 0: add(mus, cymbal(i % (2*cym) == 0), t, .4*gain, -.4)
            t += st; i += 1
        t, i = a + .15, 0
        while t < b - .15:
            n = mel[i % len(mel)]
            if n is not None:
                add(mus, reed(note(12 + n), min(md*1.05, b - t + .1), .04), t, .62, -.35)
            t += md; i += 1
        add(mus, cymbal(), a, .5, -.4)
    # effects from what happens on stage
    for e in film["sfx"]:
        t, k, d = e["t"], e["kind"], e["d"]
        if k == "walk":
            for j in range(max(1, int(d / .3))): add(fx, jingle(), t + .08 + j*.3, .75, -.3)
        elif k == "light": add(fx, conch(), t, .85); add(fx, boom(), t, .7); add(fx, jingle(14, .16), t + .3, .6)
        elif k == "rise": add(fx, whoosh(1.1), t, .7); add(fx, boom(1.6), t + .9, .5)
        elif k == "drop": add(fx, whoosh(.7), t, .7); add(fx, knock(220), t + .7, 1.2)
        elif k == "thud":
            for dt, f, g in ((0, 200, 1.6), (.09, 330, 1), (.2, 280, .6), (.27, 420, .4)): add(fx, knock(f), t + dt, g)
            add(fx, thom(1.6), t, 1); add(fx, jingle(20, .3), t, .7)
        elif k == "hit": add(fx, whoosh(.3), t - .28, .6); add(fx, knock(260), t, 1.4); add(fx, cymbal(), t, .7)
        elif k in ("noose", "shoot"): add(fx, whoosh(.5, False), t, .8); add(fx, knock(320), t + (.5 if k == "noose" else .38), 1)
        elif k == "beam": add(fx, whoosh(1.2, False), t, .9); add(fx, boom(), t + .1, .7)
        elif k == "crack":
            add(fx, whoosh(1.2), t, .8); add(fx, boom(), t + .9, .9)
            for _ in range(10): add(fx, knock(rg.uniform(400, 900)), t + rg.random()*.9, .3*rg.random() + .1, rg.random()*2 - 1)
        elif k == "flash": add(fx, cymbal(), t, .9); add(fx, boom(1.8), t, .7)
        elif k in ("lightning", "thunder"): add(fx, thunder(), t + .05, .9)
        elif k == "shake": add(fx, lp(nz(d), 140) * np.sin(np.pi * np.minimum(1, tt(d)/d)) * 4, t, .7)
        elif k == "freeze": add(fx, bell(293, 1.6), t, .5)
        elif k == "rain": add(fx, bp(nz(film["total"] - t), 1500, 7000), t, .035)
        elif k == "bell": add(fx, bell(520, 3), t, .6)
        elif k == "conch": add(fx, conch(), t, .9)
        elif k == "drum": add(fx, thom(1.5), t, 1.1)
    # a freeze silences the music until time runs again
    for s in film["scenes"]:
        for e in s["fx"]:
            if e["fx"] == "freeze":
                i, j, r = int(e["t"]*SR), min(N, int((e["t"]+e["d"])*SR)), int(.03*SR)
                if i > r: mus[i-r:i] *= np.linspace(1, 0, r)[:, None]
                mus[i:j] = 0
    for q, w in ((mus, .09), (fx, .11)):
        for c in (0, 1):
            r = np.exp(-tt(1.1)*5) * nz(1.1); r /= np.sqrt((r**2).sum())
            q[:, c] += fftconvolve(q[:, c], r)[:N] * w * 2
    spoken = [s for s in film["shots"] if s["who"]]
    for s, f in zip(spoken, film["voices"]):
        a, _ = sf.read(f); i = int(s["say0"]*SR); n = min(len(a), N - i)
        vo[i:i+n] += a[:n]
    env = np.sqrt(np.maximum(0, lp(vo**2, 6)))
    duck = 1 - .66*np.clip(env/.07, 0, 1)

    def level(x):
        on = x[np.abs(x).sum(1) > 1e-4]
        return np.sqrt((on**2).mean()) if len(on) else 1.0
    bed = (mus/level(mus)*.07 + fx*min(.05/level(fx), .5)) * duck[:, None]
    out = np.tanh(bed*1.15 + vo[:, None]*1.25) * np.interp(np.arange(N)/SR, [0, .02, film["total"]-.4, film["total"]], [0, 1, 1, 0])[:, None]
    sf.write(dst, out, SR)
