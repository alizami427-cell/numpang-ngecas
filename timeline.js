// Single source of truth for "Cuma Numpang Ngecas 5 Menit" (numpang-ngecas)
// Locked to user's real voice recording (audio/voice.wav, 50.75s) + 2.05s comedic deadpan hold.
export const DUR = 52.80;
export const FPS = 24;

export const SPEAKERS = {
  NANDO: { name: 'NANDO', color: '#14b8a6', hi: '#72f7e8', text: '#ffffff' },
  YOGA:  { name: 'YOGA',  color: '#f59e0b', hi: '#ffe169', text: '#231b14' },
};

// 1-3 word pop-in captions locked to measured speech islands in audio/voice.wav
export const CAPTIONS = [
  // L01 YOGA (0.10 - 3.20)
  { t0: 0.08, t1: 0.62, sp: 'YOGA', text: 'Do,' },
  { t0: 0.66, t1: 1.35, sp: 'YOGA', text: 'numpang ngecas HP', hi: 'ngecas HP' },
  { t0: 1.36, t1: 1.98, sp: 'YOGA', text: 'LIMA MENIT ya?', hi: 'LIMA MENIT' },
  { t0: 2.10, t1: 3.35, sp: 'YOGA', text: 'Kamar gue mati lampu.', hi: 'mati lampu.' },

  // L02 NANDO (4.10 - 7.15)
  { t0: 4.08, t1: 4.85, sp: 'NANDO', text: 'Oh,' },
  { t0: 4.95, t1: 5.75, sp: 'NANDO', text: 'aman, Ga.', hi: 'aman,' },
  { t0: 6.10, t1: 7.35, sp: 'NANDO', text: 'Colok aja di samping meja.', hi: 'samping meja.' },

  // L03 NANDO (8.45 - 11.35)
  { t0: 8.42, t1: 9.20, sp: 'NANDO', text: 'Eh…' },
  { t0: 9.25, t1: 9.84, sp: 'NANDO', text: 'kok ada' },
  { t0: 9.85, t1: 11.50, sp: 'NANDO', text: 'KIPAS ANGIN juga?', hi: 'KIPAS ANGIN', big: true },

  // L04 YOGA (12.20 - 15.00)
  { t0: 12.15, t1: 13.20, sp: 'YOGA', text: 'Panas, Do.', hi: 'Panas,' },
  { t0: 13.45, t1: 14.25, sp: 'YOGA', text: 'Biar HP-nya' },
  { t0: 14.26, t1: 15.12, sp: 'YOGA', text: 'nggak kepanasan sekalian.', hi: 'kepanasan' },

  // L05 NANDO (16.05 - 18.45)
  { t0: 16.00, t1: 16.62, sp: 'NANDO', text: 'Hah…' },
  { t0: 16.68, t1: 17.42, sp: 'NANDO', text: 'yaudah,' },
  { t0: 17.50, t1: 18.60, sp: 'NANDO', text: 'bentar doang ya.', hi: 'bentar doang' },

  // L06 YOGA (19.35 - 22.85) — Speaker-tag flip!
  { t0: 19.30, t1: 19.95, sp: 'YOGA', text: 'Siap!', hi: 'Siap!', big: true },
  { t0: 20.15, t1: 20.62, sp: 'YOGA', text: 'Eh,' },
  { t0: 20.64, t1: 21.88, sp: 'YOGA', text: 'sekalian ngangetin nasi', hi: 'ngangetin nasi' },
  { t0: 22.00, t1: 22.92, sp: 'YOGA', text: '10 menit mateng kok!', hi: '10 menit' },

  // SILENT BEAT #1 (22.92 - 23.58): NO CAPTIONS! Pure steam + Nando stunned slow blink!

  // L07 NANDO (23.60 - 26.35) — Panic zoom-in #1!
  { t0: 23.58, t1: 24.30, sp: 'NANDO', text: 'WOY!!', hi: 'WOY!!', big: true, shake: true },
  { t0: 24.50, t1: 25.45, sp: 'NANDO', text: 'Itu RICE COOKER', hi: 'RICE COOKER', big: true, shake: true },
  { t0: 25.46, t1: 26.45, sp: 'NANDO', text: 'dari mana asalnya?!', shake: true },

  // L08 YOGA (26.90 - 29.45) — Speaker-tag flip!
  { t0: 26.85, t1: 28.32, sp: 'YOGA', text: 'Dari kamar sebelah lah.', hi: 'kamar sebelah' },
  { t0: 28.42, t1: 29.55, sp: 'YOGA', text: 'Masa makan beras mentah?', hi: 'beras mentah?' },

  // L09 NANDO (30.05 - 35.95) — Plug tower reveal + Panic zoom-in #2!
  { t0: 30.00, t1: 30.52, sp: 'NANDO', text: 'Ga,' },
  { t0: 30.55, t1: 31.78, sp: 'NANDO', text: 'stopkontak gue udah' },
  { t0: 31.80, t1: 33.18, sp: 'NANDO', text: 'CABANG TIGA bertumpuk!', hi: 'CABANG TIGA', big: true, shake: true },
  { t0: 33.75, t1: 34.48, sp: 'NANDO', text: 'Itu…' },
  { t0: 34.80, t1: 36.10, sp: 'NANDO', text: 'LO MAU NYETRIKA?!', hi: 'NYETRIKA?!', big: true, shake: true },

  // L10 YOGA (36.65 - 39.00)
  { t0: 36.60, t1: 37.85, sp: 'YOGA', text: 'Satu baju doang, Do.', hi: 'Satu baju' },
  { t0: 38.00, t1: 39.12, sp: 'YOGA', text: 'Besok presentasi pagi!', hi: 'presentasi pagi!' },

  // L11 NANDO (39.50 - 41.35) — Token alarm climax!
  { t0: 39.45, t1: 40.42, sp: 'NANDO', text: 'JANGAN DICOLOK—', hi: 'JANGAN DICOLOK—', big: true, shake: true },
  { t0: 40.65, t1: 41.44, sp: 'NANDO', text: 'METERANNYA BUNYI!!', hi: 'METERANNYA BUNYI!!', big: true, shake: true },

  // BLACKOUT & SILENT BEAT #2 (41.46 - 42.94): NO CAPTIONS! Moonlit dark + flashlight click at 42.55!

  // L12 YOGA (43.00 - 44.75)
  { t0: 42.95, t1: 43.58, sp: 'YOGA', text: 'Lho…' },
  { t0: 43.65, t1: 44.90, sp: 'YOGA', text: 'kamar lo juga mati lampu, Do?', hi: 'mati lampu,' },

  // L13 NANDO (45.80 - 47.15)
  { t0: 45.75, t1: 47.25, sp: 'NANDO', text: 'Menurut lo aja, Ga…', hi: 'Menurut lo' },

  // L14 YOGA (47.70 - 50.75)
  { t0: 47.65, t1: 48.58, sp: 'YOGA', text: 'Wah, yaudah deh.' },
  { t0: 48.62, t1: 50.08, sp: 'YOGA', text: 'Pindah ke kamar sebelah ya.', hi: 'kamar sebelah' },
  { t0: 50.28, t1: 51.05, sp: 'YOGA', text: 'Makasih, Do!', hi: 'Makasih, Do!', big: true },
];

// Active speaker spans for lip-sync routing
export const SPANS = [
  { t0: 0.08,  t1: 3.25,  sp: 'YOGA' },
  { t0: 4.08,  t1: 7.20,  sp: 'NANDO' },
  { t0: 8.42,  t1: 11.40, sp: 'NANDO' },
  { t0: 12.16, t1: 15.05, sp: 'YOGA' },
  { t0: 16.00, t1: 18.50, sp: 'NANDO' },
  { t0: 19.30, t1: 22.88, sp: 'YOGA' },
  { t0: 23.58, t1: 26.38, sp: 'NANDO' },
  { t0: 26.86, t1: 29.48, sp: 'YOGA' },
  { t0: 30.02, t1: 35.98, sp: 'NANDO' },
  { t0: 36.62, t1: 39.04, sp: 'YOGA' },
  { t0: 39.46, t1: 41.38, sp: 'NANDO' },
  { t0: 42.96, t1: 44.80, sp: 'YOGA' },
  { t0: 45.76, t1: 47.18, sp: 'NANDO' },
  { t0: 47.66, t1: 50.76, sp: 'YOGA' },
];

export function activeSpeaker(t) {
  for (const s of SPANS) if (t >= s.t0 && t <= s.t1) return s.sp;
  return null;
}

// 14 purposeful vertical 9:16 shots covering 6 camera movement types:
// static lock-off, slow push-in, snap whip-pan, panic zoom-in (+ micro-shake), tilt-up reveal, dolly pull-out reveal (+ dutch tilt in S10).
// World anchors:
//   Doorway Yoga (S01):   [1.26, 1.54, -1.48]
//   Nando head (seated):  [-0.58, 1.49, -0.08]
//   Yoga head (standing): [0.32, 1.54, -0.16]
//   Side stool top:       [0.78, 0.48, 0.22] (fan / rice cooker)
//   Wall outlet & tower:  [1.12, 0.68..1.18, 0.24]
//   Token meter (wall):   [0.62, 1.62, -1.82]
export const SHOTS = [
  // S01 (0.00 - 3.70): Hook — Yoga peeks into doorway holding phone charger (clear of outletCol!)
  {
    id: 'yoga_door_hook', t0: 0.00, t1: 3.70,
    pos: [0.64, 1.44, -0.18], target: [1.24, 1.38, -1.52], fov: 42, aper: 6.2,
    whip: { fromPos: [0.58, 1.46, 0.10], fromTarget: [1.24, 1.36, -1.52], fromFov: 44, dur: 0.22 },
  },
  // S02 (3.70 - 8.20): Nando seated at study desk typing thesis — slow push-in
  {
    id: 'nando_desk_ok', t0: 3.70, t1: 8.20,
    pos: [-0.30, 1.45, 2.38], target: [-0.56, 1.24, 0.04], fov: 41, aper: 7.0,
    driftPos: [-0.04, 0.02, -0.34], driftTarget: [0.02, 0.02, 0.0], driftFov: -1.5,
  },
  // S03 (8.20 - 11.80): Snap whip-pan reveal of mini-fan & charging phone on side stool
  {
    id: 'fan_whip_reveal', t0: 8.20, t1: 11.80,
    pos: [0.16, 1.38, 3.85], target: [0.18, 1.06, 0.12], fov: 46, aper: 5.4,
    whip: { fromPos: [-0.26, 1.44, 2.35], fromTarget: [-0.52, 1.24, 0.04], fromFov: 41, dur: 0.24 },
  },
  // S04 (11.80 - 15.30): Yoga fanning his collar innocently ("Panas, Do...")
  {
    id: 'yoga_panas', t0: 11.80, t1: 15.30,
    pos: [0.14, 1.46, 2.18], target: [0.34, 1.32, -0.14], fov: 39, aper: 7.6,
    whip: { fromPos: [0.28, 1.40, 2.85], fromTarget: [0.30, 1.18, 0.00], fromFov: 42, dur: 0.18 },
  },
  // S05 (15.30 - 19.15): Nando sighs heavily & tries to be patient
  {
    id: 'nando_sigh', t0: 15.30, t1: 19.15,
    pos: [-0.26, 1.46, 2.14], target: [-0.56, 1.26, -0.06], fov: 39, aper: 7.6,
    driftPos: [-0.02, -0.02, -0.12],
  },
  // S06a (19.15 - 22.92): Speaker-tag flip! Yoga + steaming rice cooker on stool + T-plug #1
  {
    id: 'rice_cooker_flip', t0: 19.15, t1: 22.92,
    pos: [0.50, 1.34, 3.04], target: [0.56, 1.00, 0.14], fov: 44, aper: 6.0,
    whip: { fromPos: [-0.10, 1.42, 2.40], fromTarget: [-0.30, 1.20, 0.02], fromFov: 41, dur: 0.20 },
  },
  // S06b (22.92 - 23.55): SILENT BEAT #1 — static frozen close-up of Nando blinking at the steam
  {
    id: 'silent_beat_1', t0: 22.92, t1: 23.55,
    pos: [-0.30, 1.48, 2.02], target: [-0.56, 1.34, -0.06], fov: 38, aper: 8.4,
  },
  // S07 (23.55 - 26.65): NATIVE MOVE — PANIC ZOOM-IN #1 ("WOY!! Itu RICE COOKER?!")
  {
    id: 'nando_panic_1', t0: 23.55, t1: 26.65,
    pos: [-0.34, 1.46, 1.72], target: [-0.56, 1.32, -0.06], fov: 36, aper: 8.8,
    whip: { fromPos: [-0.26, 1.48, 2.46], fromTarget: [-0.54, 1.30, -0.06], fromFov: 41, dur: 0.18 },
  },
  // S08 (26.65 - 29.85): SPEAKER-TAG FLIP — Yoga holding rice paddle super calmly
  {
    id: 'yoga_beras_mentah', t0: 26.65, t1: 29.85,
    pos: [0.16, 1.46, 2.26], target: [0.34, 1.28, -0.14], fov: 40, aper: 7.4,
  },
  // S09a (29.85 - 33.65): Low-angle tilt-up reveal of 3-stacked glowing T-Plug Tower + Yoga & cooker
  {
    id: 'plug_tower_reveal', t0: 29.85, t1: 33.65,
    pos: [0.56, 1.12, 3.25], target: [0.64, 0.96, 0.16], fov: 44, aper: 5.6,
    driftPos: [-0.06, 0.14, -0.18], driftTarget: [0.06, 0.08, 0.02],
  },
  // S09b (33.65 - 36.35): PANIC ZOOM-IN #2 ("Itu… LO MAU NYETRIKA?!")
  {
    id: 'nando_panic_2', t0: 33.65, t1: 36.35,
    pos: [-0.36, 1.47, 1.68], target: [-0.56, 1.34, -0.06], fov: 36, aper: 9.0,
    whip: { fromPos: [-0.22, 1.46, 2.52], fromTarget: [-0.52, 1.28, -0.06], fromFov: 42, dur: 0.18 },
  },
  // S10 (36.35 - 39.35): Dutch tilt creeping push-in on Yoga with iron & shirt while bulb flickers
  {
    id: 'yoga_iron_flicker', t0: 36.35, t1: 39.35,
    pos: [0.22, 1.38, 2.48], target: [0.36, 1.24, -0.12], fov: 41, aper: 6.8,
    roll: 0.065,
    driftPos: [-0.04, 0.02, -0.30], driftTarget: [0.02, 0.02, 0.0],
  },
  // S11 (39.35 - 42.90): Wide-medium climax — Nando lunges, Yoga holds iron, sparking tower & Token Meter
  {
    id: 'token_blackout', t0: 39.35, t1: 42.90,
    pos: [0.08, 1.44, 4.18], target: [0.16, 1.24, -0.35], fov: 47, aper: 4.5,
    whip: { fromPos: [0.12, 1.46, 4.50], fromTarget: [0.16, 1.26, -0.30], fromFov: 49, dur: 0.18 },
  },
  // S12 (42.90 - 45.45): Low-angle horror-comedy close-up on Yoga's flashlight-lit face in cool dark room
  {
    id: 'yoga_flashlight', t0: 42.90, t1: 45.45,
    pos: [0.16, 1.26, 1.88], target: [0.32, 1.42, -0.16], fov: 39, aper: 8.2,
  },
  // S13 (45.45 - 47.55): Nando deadpan exhausted stare in moonlight + red laptop glow
  {
    id: 'nando_deadpan_dark', t0: 45.45, t1: 47.55,
    pos: [-0.34, 1.46, 1.84], target: [-0.56, 1.32, -0.06], fov: 37, aper: 8.4,
  },
  // S14 (47.55 - 52.80): Dolly pull-out bookend — Yoga exits out Shot 1 doorway carrying rice cooker & iron; Nando blinks alone
  {
    id: 'bookend_exit_hold', t0: 47.55, t1: 52.85,
    pos: [-0.02, 1.46, 3.35], target: [0.14, 1.22, -0.58], fov: 46, aper: 5.0,
    driftPos: [-0.14, 0.02, 0.42], driftTarget: [-0.14, 0.02, -0.05],
  },
];

// Micro camera shake impulses
export const SHAKES = [
  { t0: 23.58, t1: 24.28, amp: 6.2 }, // "WOY!!"
  { t0: 24.52, t1: 25.40, amp: 4.2 }, // "RICE COOKER"
  { t0: 31.80, t1: 32.95, amp: 4.5 }, // "CABANG TIGA"
  { t0: 34.80, t1: 36.00, amp: 6.6 }, // "LO MAU NYETRIKA?!"
  { t0: 39.45, t1: 41.44, amp: 7.0 }, // Token alarm panic!
  { t0: 41.45, t1: 41.70, amp: 5.8 }, // Breaker trip blackout jolt!
];

// Frame-accurate foley & SFX cue events exported via window.EV -> events.json -> mix.py
export const EV = [
  { t: 0.03,  type: 'door_creak',       v: 0.50 },
  { t: 0.06,  type: 'whoosh',           v: 0.34 },
  { t: 3.70,  type: 'whoosh',           v: 0.28 },
  { t: 4.30,  type: 'keyboard',         v: 0.45 },
  { t: 4.70,  type: 'plug_click',       v: 0.60 },
  { t: 5.60,  type: 'keyboard',         v: 0.40 },
  { t: 7.55,  type: 'fan_start',        v: 0.62 }, // J-cut: mini-fan motor enters before S03 whip-pan!
  { t: 8.20,  type: 'whoosh',           v: 0.62 }, // Whip-pan to mini-fan
  { t: 8.65,  type: 'pop',              v: 0.42 }, // "?" curiosity pop
  { t: 11.80, type: 'whoosh',           v: 0.30 },
  { t: 12.22, type: 'sparkle',          v: 0.42 }, // Yoga innocent excuse
  { t: 15.30, type: 'whoosh',           v: 0.28 },
  { t: 16.05, type: 'pop',              v: 0.38 }, // Nando sigh sweat drop
  { t: 18.85, type: 'rice_click',       v: 0.78 }, // J-cut: rice cooker mechanical KLIK leads S06!
  { t: 19.15, type: 'whoosh',           v: 0.58 }, // Speaker-tag flip whip-pan
  { t: 23.16, type: 'blink',            v: 0.46 }, // Silent beat #1 slow blink!
  { t: 23.55, type: 'whoosh',           v: 0.75 }, // Panic zoom-in #1!
  { t: 23.58, type: 'thud',             v: 0.75 }, // Bass thud on "WOY!!"
  { t: 23.66, type: 'pop',              v: 0.60 }, // Sweat drop 1
  { t: 24.58, type: 'pop',              v: 0.52 }, // Sweat drop 2
  { t: 26.65, type: 'whoosh',           v: 0.32 }, // Speaker-tag flip to Yoga
  { t: 27.10, type: 'sparkle',          v: 0.46 },
  { t: 29.85, type: 'whoosh',           v: 0.40 },
  { t: 30.25, type: 'plug_creak',       v: 0.62 }, // Overloaded T-plug tower plastic creak
  { t: 31.82, type: 'spark_zap',        v: 0.55 },
  { t: 33.65, type: 'whoosh',           v: 0.78 }, // Panic zoom-in #2!
  { t: 34.82, type: 'thud',             v: 0.65 }, // "NYETRIKA?!"
  { t: 34.90, type: 'pop',              v: 0.62 },
  { t: 36.35, type: 'whoosh',           v: 0.32 },
  { t: 36.85, type: 'lamp_flicker',     v: 0.50 },
  { t: 37.45, type: 'lamp_flicker',     v: 0.55 },
  { t: 38.10, type: 'lamp_flicker',     v: 0.62 },
  { t: 38.65, type: 'lamp_flicker',     v: 0.70 },
  { t: 39.10, type: 'token_beep',       v: 0.85 }, // Prepaid token meter alarm 1
  { t: 39.48, type: 'token_beep',       v: 0.90 }, // Prepaid token meter alarm 2
  { t: 39.88, type: 'token_beep',       v: 0.95 }, // Prepaid token meter alarm 3
  { t: 40.30, type: 'token_beep',       v: 1.00 }, // Prepaid token meter alarm 4
  { t: 40.72, type: 'token_beep',       v: 1.00 }, // Prepaid token meter alarm 5
  { t: 41.12, type: 'token_beep',       v: 1.00 }, // Prepaid token meter alarm 6
  { t: 41.45, type: 'breaker_trip',     v: 1.00 }, // ELECTRIC SPARK + HEAVY CEKLEK! BLACKOUT!
  { t: 42.55, type: 'flashlight_click', v: 0.92 }, // FIRST SOUND BREAKING SILENCE #2!
  { t: 42.90, type: 'whoosh',           v: 0.25 },
  { t: 43.05, type: 'pop',              v: 0.40 }, // "?" in dark
  { t: 45.45, type: 'whoosh',           v: 0.24 },
  { t: 47.24, type: 'sting_deadpan',    v: 0.78 }, // Dry deadpan pizzicato sting after "Menurut lo aja, Ga..."
  { t: 47.90, type: 'cord_rustle',      v: 0.55 },
  { t: 49.00, type: 'marimba_outro',    v: 0.65 }, // 3 descending awkward marimba notes
  { t: 50.45, type: 'footsteps_door',   v: 0.70 }, // L-cut flip-flop footsteps + closing kos door!
  { t: 52.08, type: 'blink',            v: 0.44 }, // Final deadpan slow blink in dark
];
