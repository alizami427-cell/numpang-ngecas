#!/usr/bin/env python3
"""Audio mixer & SRT exporter for 'Cuma Numpang Ngecas 5 Menit' (Blocky Toon 3D Shorts).
Mixes user's real voice recording (audio/voice.wav) + kos room/fan/steam/night ambience +
accelerating C-major/A-minor pizzicato+marimba score (116 -> 122 -> Silence #1 -> 132 -> Silence #2)
+ frame-locked procedural foley from events.json -> out/mix.wav + subtitles_id.srt.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
from scipy.ndimage import uniform_filter1d

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
import sfx

SR = sfx.SR  # 48000 Hz

SRT_CUES = [
    (0.08, 3.35, "YOGA: Do, numpang ngecas HP lima menit ya? Kamar gue mati lampu."),
    (4.08, 7.35, "NANDO: Oh, aman, Ga. Colok aja di samping meja."),
    (8.42, 11.50, "NANDO: Eh… kok ada kipas angin juga?"),
    (12.15, 15.12, "YOGA: Panas, Do. Biar HP-nya nggak kepanasan sekalian."),
    (16.00, 18.60, "NANDO: Hah… yaudah, bentar doang ya."),
    (19.30, 22.92, "YOGA: Siap! Eh, sekalian ngangetin nasi bentar ya, sepuluh menit mateng kok!"),
    (23.58, 26.45, "NANDO: WOY! Itu rice cooker dari mana asalnya?!"),
    (26.85, 29.55, "YOGA: Dari kamar sebelah lah. Masa gue makan beras mentah?"),
    (30.00, 36.10, "NANDO: Ga, stopkontak gue udah cabang tiga bertumpuk! Itu… LO MAU NYETRIKA?!"),
    (36.60, 39.12, "YOGA: Satu baju doang, Do. Besok presentasi pagi!"),
    (39.45, 41.44, "NANDO: JANGAN DICOLOK— METERANNYA BUNYI!!"),
    (42.95, 44.90, "YOGA: Lho… kamar lo juga mati lampu, Do?"),
    (45.75, 47.25, "NANDO: Menurut lo aja, Ga…"),
    (47.65, 51.05, "YOGA: Wah, yaudah deh. Gue pindah ngecas ke kamar sebelah ya. Makasih, Do!"),
]


def fmt_srt_time(sec):
    ms = int(round(sec * 1000))
    h, rem = divmod(ms, 3600000)
    m, rem = divmod(rem, 60000)
    s, ms = divmod(rem, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def write_srt():
    srt_path = os.path.join(HERE, "subtitles_id.srt")
    lines = []
    for i, (t0, t1, txt) in enumerate(SRT_CUES, 1):
        lines.append(f"{i}\n{fmt_srt_time(t0)} --> {fmt_srt_time(t1)}\n{txt}\n")
    with open(srt_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print(f"wrote {srt_path} ({len(SRT_CUES)} cues)")


def marimba_note(midi, dur=0.26, v=0.5):
    f = 440.0 * (2.0 ** ((midi - 69) / 12.0))
    tt = sfx.t_(dur)
    body = (
        np.sin(2 * np.pi * f * tt) * np.exp(-tt / (dur * 0.42))
        + 0.24 * np.sin(2 * np.pi * (f * 3.98) * tt) * np.exp(-tt / 0.045)
        + 0.08 * np.sin(2 * np.pi * (f * 2.0) * tt) * np.exp(-tt / 0.09)
    )
    attack = np.minimum(1.0, tt / 0.004)
    mallet = sfx.bp(sfx.noise(dur), 1400, 3600) * np.exp(-tt / 0.004) * 0.12
    return (body * attack + mallet) * v


def pizz_bass(midi, dur=0.36, v=0.5):
    f = 440.0 * (2.0 ** ((midi - 69) / 12.0))
    tt = sfx.t_(dur)
    x = (
        0.75 * np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.22)
        + 0.35 * np.sin(2 * np.pi * f * 2 * tt) * np.exp(-tt / 0.14)
        + 0.16 * np.sin(2 * np.pi * f * 3 * tt) * np.exp(-tt / 0.09)
    )
    attack = np.minimum(1.0, tt / 0.006)
    return sfx.hp(x * attack, 55) * v


def woodblock(pitch=1.0, v=0.35):
    d = 0.075
    tt = sfx.t_(d)
    f = 840 * pitch
    x = (
        np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.018)
        + 0.45 * np.sin(2 * np.pi * f * 1.48 * tt) * np.exp(-tt / 0.011)
        + sfx.bp(sfx.noise(d), 1800, 4200) * np.exp(-tt / 0.003) * 0.2
    )
    return sfx.norm(x) * v


def shaker(v=0.12):
    d = 0.055
    tt = sfx.t_(d)
    n = sfx.hp(sfx.noise(d), 5500)
    return sfx.norm(n * (np.sin(np.pi * tt / d) ** 1.6)) * v


def sfx_door_creak(v=0.5):
    return sfx.creak(v * 0.42)


def sfx_keyboard(v=0.45):
    d = 0.55
    out = np.zeros(int(d * SR))
    for off, p in [(0.0, 1.15), (0.09, 1.38), (0.17, 1.05), (0.28, 1.42), (0.39, 1.22)]:
        c = sfx.click(pitch=p, v=0.55)
        s = int(off * SR)
        out[s:s + len(c)] += c[:len(out) - s]
    return sfx.norm(out) * v * 0.34


def sfx_plug_click(v=0.6):
    c1 = sfx.click(pitch=0.9, v=0.8)
    c2 = sfx.clack(pitch=1.35, v=0.6)
    out = np.zeros(int(0.12 * SR))
    out[:len(c1)] += c1
    off = int(0.022 * SR)
    out[off:off + len(c2)] += c2[:len(out) - off]
    return sfx.norm(out) * v * 0.50


def sfx_fan_start(v=0.62):
    # Subtle switch snap + rising mini-fan blade whoosh (hum bed continues in ambience)
    d = 0.22
    tt = sfx.t_(d)
    sw = sfx.click(pitch=1.35, v=0.8)
    whir = sfx.bp(sfx.noise(d), 260, 1200) * np.minimum(1.0, tt / 0.14) * np.exp(-tt / 0.18)
    out = whir * 0.45
    out[:len(sw)] += sw * 0.65
    return sfx.norm(out) * v * 0.42


def sfx_rice_click(v=0.78):
    # Classic Magic Com mechanical toggle KLIK + spring ping!
    d = 0.16
    tt = sfx.t_(d)
    cl = sfx.clack(pitch=1.25, v=0.9)
    ping = np.sin(2 * np.pi * 1680 * tt) * np.exp(-tt / 0.03) * 0.35
    out = np.zeros(len(tt))
    out[:len(cl)] += cl
    out += ping
    return sfx.norm(out) * v * 0.62


def sfx_plug_creak(v=0.6):
    d = 0.30
    tt = sfx.t_(d)
    f = 420 + 280 * np.sin(2 * np.pi * 11 * tt)
    x = sfx.bp(np.sin(2 * np.pi * np.cumsum(f) / SR), 300, 1600) * np.exp(-tt / 0.14)
    c = sfx.click(pitch=1.5, v=0.65)
    out = x
    out[:len(c)] += c * 0.5
    return sfx.norm(out) * v * 0.42


def sfx_spark_zap(v=0.55):
    d = 0.18
    tt = sfx.t_(d)
    buzz = sfx.bp(sfx.noise(d), 1400, 5800) * (0.5 + 0.5 * np.sin(2 * np.pi * 62 * tt)) * np.exp(-tt / 0.06)
    return sfx.norm(buzz) * v * 0.48


def sfx_lamp_flicker(v=0.55):
    d = 0.14
    tt = sfx.t_(d)
    hum = (np.sin(2 * np.pi * 120 * tt) + 0.6 * np.sin(2 * np.pi * 240 * tt)) * np.exp(-tt / 0.05)
    crk = sfx.bp(sfx.noise(d), 2200, 6200) * np.exp(-tt / 0.025) * 0.7
    return sfx.norm(hum * 0.4 + crk) * v * 0.38


def sfx_token_beep(v=0.9):
    # Piercing Indonesian prepaid token electricity meter alarm beep (2.6 kHz)
    d = 0.14
    tt = sfx.t_(d)
    env = np.minimum(1.0, tt / 0.004) * np.minimum(1.0, (d - tt) / 0.012)
    x = (np.sin(2 * np.pi * 2580 * tt) + 0.25 * np.sin(2 * np.pi * 5160 * tt)) * env
    return sfx.norm(x) * v * 0.38


def sfx_breaker_trip(v=1.0):
    # Electric spark arc + heavy mechanical MCB CEKLEK + deep low thud!
    d = 0.55
    tt = sfx.t_(d)
    zap = sfx.bp(sfx.noise(d), 1200, 6400) * np.exp(-tt / 0.05) * 0.85
    cl = sfx.clack(pitch=0.68, v=1.0)
    th = sfx.thump(1.0, f=58)
    out = zap.copy()
    off = int(0.03 * SR)
    out[off:off + len(cl)] += cl[:len(out) - off] * 0.95
    out[off:off + len(th)] += th[:len(out) - off] * 0.85
    return sfx.norm(out) * v * 0.78


def sfx_flashlight_click(v=0.92):
    # Crisp tactile phone/torch switch click breaking dead silence!
    c1 = sfx.click(pitch=1.55, v=0.9)
    c2 = sfx.clack(pitch=1.85, v=0.55)
    out = np.zeros(int(0.11 * SR))
    out[:len(c1)] += c1
    off = int(0.014 * SR)
    out[off:off + len(c2)] += c2[:len(out) - off]
    return sfx.norm(out) * v * 0.58


def sfx_sparkle(v=0.45):
    d = 0.50
    out = np.zeros(int(d * SR))
    for i, midi in enumerate([84, 88, 91, 96]):
        note = marimba_note(midi, 0.28, 0.55)
        s = int(i * 0.048 * SR)
        out[s:s + len(note)] += note[:len(out) - s]
    return sfx.norm(out) * v * 0.30


def sfx_blink(v=0.45):
    d = 0.085
    tt = sfx.t_(d)
    f = 920 - 380 * (tt / d)
    return sfx.norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.024)) * v * 0.30


def sfx_cord_rustle(v=0.55):
    d = 0.45
    tt = sfx.t_(d)
    x = sfx.bp(sfx.noise(d), 420, 2200) * (0.4 + 0.6 * np.sin(np.pi * tt / d))
    return sfx.norm(x) * v * 0.26


def sfx_sting_deadpan(v=0.78):
    # Single dry flat pizzicato plunk
    out = pizz_bass(45, 0.55, 1.0).copy()
    m = marimba_note(57, 0.25, 0.45)
    L = min(len(out), len(m))
    out[:L] += m[:L]
    return sfx.norm(out) * v * 0.48


def sfx_marimba_outro(v=0.65):
    # 3 descending awkward marimba notes as Yoga strolls out happily
    d = 1.15
    out = np.zeros(int(d * SR))
    for off, m in [(0.0, 67), (0.28, 64), (0.56, 60)]:
        n = marimba_note(m, 0.42 if m == 60 else 0.24, 0.80)
        s = int(off * SR)
        out[s:s + len(n)] += n[:len(out) - s]
    return sfx.norm(out) * v * 0.44


def sfx_footsteps_door(v=0.70):
    # L-cut flip-flop sandal slaps + soft wooden kos door latch click
    d = 2.0
    out = np.zeros(int(d * SR))
    for i, off in enumerate([0.0, 0.34, 0.68, 1.02]):
        st = sfx.step(0.65 * (0.85 ** i))
        s = int(off * SR)
        out[s:s + len(st)] += st[:len(out) - s]
    latch = sfx.clack(pitch=0.92, v=0.85)
    ls = int(1.18 * SR)
    out[ls:ls + len(latch)] += latch[:len(out) - ls]
    return sfx.norm(out) * v * 0.45


def build_ambience(dur):
    n_samp = int(round(dur * SR))
    buf = np.zeros((n_samp, 2), dtype=np.float64)

    # Warm indoor kos room tone (cuts sharply at blackout 41.46s)
    end_warm = min(n_samp, int(41.46 * SR))
    room = sfx.lp(sfx.brown(end_warm / SR), 240) * 0.008
    buf[:end_warm, 0] += room
    buf[:end_warm, 1] += room

    # J-cut #1: mini-fan motor hum (7.55s -> 41.46s, spins down 41.46..42.0s)
    f0 = int(7.55 * SR)
    f1 = min(n_samp, int(42.05 * SR))
    if f1 > f0:
        d = (f1 - f0) / SR
        tt = sfx.t_(d)
        hum = (0.65 * np.sin(2 * np.pi * 138 * tt) + 0.35 * np.sin(2 * np.pi * 276 * tt)) * 0.012
        air = sfx.bp(sfx.noise(d), 220, 900) * 0.010
        fan = hum + air
        fade_in = np.minimum(1.0, tt / 0.25)
        spin_down = np.where(tt > (41.46 - 7.55), np.exp(-(tt - (41.46 - 7.55)) * 7.5), 1.0)
        fan *= fade_in * spin_down
        buf[f0:f1, 0] += fan * 0.55
        buf[f0:f1, 1] += fan * 1.15

    # Rice cooker steam hiss (18.90s -> 41.46s)
    r0 = int(18.90 * SR)
    if end_warm > r0:
        d = (end_warm - r0) / SR
        tt = sfx.t_(d)
        steam = sfx.hp(sfx.bp(sfx.noise(d), 2200, 6800), 1800) * (0.6 + 0.4 * np.sin(2 * np.pi * 2.1 * tt)) * 0.013
        buf[r0:end_warm, 0] += steam * 0.6
        buf[r0:end_warm, 1] += steam * 1.1

    # Quiet night crickets after flashlight click (42.55s -> end; dead silent during 41.48..42.55s!)
    n0 = int(42.55 * SR)
    if n_samp > n0:
        d = (n_samp - n0) / SR
        tt = sfx.t_(d)
        chirp = np.sin(2 * np.pi * 4100 * tt) * np.maximum(0, np.sin(2 * np.pi * 1.8 * tt)) ** 8 * 0.004
        night_air = sfx.lp(sfx.brown(d), 190) * 0.005
        fade = np.minimum(1.0, tt / 0.5)
        buf[n0:, 0] += (night_air + chirp * 0.8) * fade
        buf[n0:, 1] += (night_air + chirp * 1.1) * fade

    return buf


def build_music(dur):
    """Accelerating playful kos comedy groove in C major / A minor:
       116 BPM (0..12s) -> 122 BPM (12..22.92s) -> DEAD SILENCE #1 (22.92..23.58s)
       -> 132 BPM staccato chaos (23.58..39.10s) -> HARD CUT & DEAD SILENCE #2 (39.10..end).
    """
    n_samp = int(round(dur * SR))
    buf = np.zeros((n_samp, 2), dtype=np.float64)

    # C - Am - Dm - G7 progression
    bass_prog = [48, 55, 45, 52, 50, 57, 43, 50]
    mel_s1 = [(0.0, 72), (0.5, 76), (1.0, 79), (1.5, 76), (2.0, 69), (2.5, 72), (3.0, 76), (3.5, 72)]
    mel_s2 = [(0.0, 74), (0.5, 77), (1.0, 81), (1.5, 77), (2.0, 71), (2.75, 74), (3.0, 79), (3.5, 74)]

    def add_section(t_start, t_end, bpm, chaos=False):
        beat = 60.0 / bpm
        b = 0
        while True:
            t = t_start + b * beat
            if t >= t_end:
                break
            sfx.add(buf, pizz_bass(bass_prog[b % 8], 0.30 if chaos else 0.36, 0.36), t, gain=1.0, pan=-0.10)
            if chaos or b % 2 == 1:
                sfx.add(buf, woodblock(1.0 if (b % 2 == 1) else 1.28, 0.24 if chaos else 0.14), t, gain=1.0, pan=0.22)
            sfx.add(buf, shaker(0.13 if chaos else 0.09), t + beat * 0.5, gain=1.0, pan=-0.22)
            mel = mel_s1 if ((b // 4) % 2 == 0) else mel_s2
            for off, midi in mel:
                if int(off) == (b % 4):
                    mt = t + (off - int(off)) * beat
                    if mt < t_end:
                        m = midi + (12 if chaos and (b % 2 == 1) else 0)
                        sfx.add(buf, marimba_note(m, 0.18 if chaos else 0.24, 0.26), mt, gain=1.0, pan=0.16)
            b += 1

    add_section(0.0, 12.0, 116.0, chaos=False)
    add_section(12.0, 22.92, 122.0, chaos=False)
    add_section(23.58, 39.10, 132.0, chaos=True)

    # Anti-click silence gates
    times = np.arange(n_samp) / SR
    gate = np.ones(n_samp, dtype=np.float64)
    for a, b in [(22.92, 23.58), (39.10, dur + 1.0)]:
        fade = 0.025
        m = np.ones(n_samp)
        m[(times >= a) & (times <= b)] = 0.0
        out_m = (times >= a - fade) & (times < a)
        m[out_m] = (a - times[out_m]) / fade
        in_m = (times > b) & (times <= b + fade)
        m[in_m] = (times[in_m] - b) / fade
        gate *= m
    buf[:, 0] *= gate
    buf[:, 1] *= gate
    return buf


def main():
    write_srt()

    ev_path = os.path.join(HERE, 'events.json')
    if os.path.exists(ev_path):
        ev_data = json.load(open(ev_path))
        dur = float(ev_data.get('dur', 52.80))
        evs = ev_data.get('ev', [])
    else:
        dur = 52.80
        evs = []

    n_samp = int(round(dur * SR))

    voice_path = os.path.join(HERE, 'audio', 'voice.wav')
    v_raw, v_sr = sf.read(voice_path, dtype='float32')
    if v_raw.ndim > 1:
        v_raw = v_raw.mean(axis=1)
    if v_sr != SR:
        v_raw = resample_poly(v_raw, SR, v_sr)

    v_clean = sfx.hp(v_raw, 80)
    v_clean = sfx.compress(v_clean, thr=0.22, ratio=2.6, att=0.005, rel=0.09)
    active = v_clean[np.abs(v_clean) > 0.015]
    v_rms = np.sqrt(np.mean(active ** 2)) if len(active) > 0 else 0.1
    if v_rms > 1e-6:
        v_clean = v_clean * (0.165 / v_rms)

    voice_buf = np.zeros((n_samp, 2), dtype=np.float64)
    L = min(n_samp, len(v_clean))
    voice_buf[:L, 0] = v_clean[:L]
    voice_buf[:L, 1] = v_clean[:L]

    # Automatic -12 dB voice ducking
    v_abs = np.zeros(n_samp, dtype=np.float64)
    v_abs[:L] = np.abs(v_clean[:L])
    v_env = uniform_filter1d(v_abs, size=int(0.18 * SR))
    speaking = np.clip((v_env - 0.012) / 0.04, 0.0, 1.0)
    duck = 1.0 - 0.74 * speaking

    amb_buf = build_ambience(dur)
    music_buf = build_music(dur)
    music_buf[:, 0] *= 0.24 * duck
    music_buf[:, 1] *= 0.24 * duck

    sfx_buf = np.zeros((n_samp, 2), dtype=np.float64)
    for e in evs:
        t = float(e['t'])
        kind = e['type']
        v = float(e.get('v', 0.5))
        if kind == 'door_creak':
            sfx.add(sfx_buf, sfx_door_creak(v), t, gain=1.0, pan=0.25)
        elif kind == 'whoosh':
            sfx.add(sfx_buf, sfx.whoosh(0.22, v * 0.25), t, gain=1.0, pan=0.0)
        elif kind == 'keyboard':
            sfx.add(sfx_buf, sfx_keyboard(v), t, gain=1.0, pan=-0.20)
        elif kind == 'plug_click':
            sfx.add(sfx_buf, sfx_plug_click(v), t, gain=1.0, pan=0.22)
        elif kind == 'fan_start':
            sfx.add(sfx_buf, sfx_fan_start(v), t, gain=1.0, pan=0.30)
        elif kind == 'pop':
            sfx.add(sfx_buf, sfx.pop(v * 0.36), t, gain=1.0, pan=0.08)
        elif kind == 'sparkle':
            sfx.add(sfx_buf, sfx_sparkle(v), t, gain=1.0, pan=0.12)
        elif kind == 'rice_click':
            sfx.add(sfx_buf, sfx_rice_click(v), t, gain=1.0, pan=0.24)
        elif kind == 'blink':
            sfx.add(sfx_buf, sfx_blink(v), t, gain=1.0, pan=-0.08)
        elif kind == 'thud':
            sfx.add(sfx_buf, sfx.thump(v * 0.72, f=68), t, gain=1.0, pan=0.0)
        elif kind == 'plug_creak':
            sfx.add(sfx_buf, sfx_plug_creak(v), t, gain=1.0, pan=0.28)
        elif kind == 'spark_zap':
            sfx.add(sfx_buf, sfx_spark_zap(v), t, gain=1.0, pan=0.28)
        elif kind == 'lamp_flicker':
            sfx.add(sfx_buf, sfx_lamp_flicker(v), t, gain=1.0, pan=0.0)
        elif kind == 'token_beep':
            sfx.add(sfx_buf, sfx_token_beep(v), t, gain=1.0, pan=0.20)
        elif kind == 'breaker_trip':
            sfx.add(sfx_buf, sfx_breaker_trip(v), t, gain=1.0, pan=0.15)
        elif kind == 'flashlight_click':
            sfx.add(sfx_buf, sfx_flashlight_click(v), t, gain=1.0, pan=0.08)
        elif kind == 'cord_rustle':
            sfx.add(sfx_buf, sfx_cord_rustle(v), t, gain=1.0, pan=0.18)
        elif kind == 'sting_deadpan':
            sfx.add(sfx_buf, sfx_sting_deadpan(v), t, gain=1.0, pan=0.0)
        elif kind == 'marimba_outro':
            sfx.add(sfx_buf, sfx_marimba_outro(v), t, gain=1.0, pan=0.12)
        elif kind == 'footsteps_door':
            sfx.add(sfx_buf, sfx_footsteps_door(v), t, gain=1.0, pan=0.25)

    mix = voice_buf + amb_buf + music_buf + sfx_buf
    mix[:, 0] = sfx.limit(mix[:, 0], ceil=0.88)
    mix[:, 1] = sfx.limit(mix[:, 1], ceil=0.88)

    out_dir = os.path.join(HERE, 'out')
    os.makedirs(out_dir, exist_ok=True)
    out_wav = os.path.join(out_dir, 'mix.wav')
    sf.write(out_wav, mix.astype(np.float32), SR, subtype='PCM_24')
    print(f"wrote {out_wav} ({dur:.2f}s, {SR}Hz stereo, peak={np.abs(mix).max():.3f})")


if __name__ == '__main__':
    main()
