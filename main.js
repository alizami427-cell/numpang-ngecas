// Main deterministic renderer for "Cuma Numpang Ngecas 5 Menit" — Blocky Toon 3D Shorts (1080x1920, 24fps)
import * as THREE from 'three';
import { clamp, lerp, seg, ss, eo } from '/core/lib.js';
import { makeFastDof } from './dof.js';
import { DUR, FPS, EV, SHOTS, SHAKES, activeSpeaker } from './timeline.js';
import { buildCharacter, poseNando, poseYoga } from './characters.js';
import { buildKamarKos } from './kamarkos.js';
import { drawOverlay, getVisibleTexts } from './overlay.js';

const W = window.innerWidth || 1080;
const H = window.innerHeight || 1920;
const FAST_TEXT_ONLY = new URLSearchParams(location.search).get('fast') === '1';

const stage = document.getElementById('stage');
const ov = document.getElementById('ov');
ov.width = W;
ov.height = H;
ov.style.width = W + 'px';
ov.style.height = H + 'px';
const octx = ov.getContext('2d');

const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setSize(W, H);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const BG_WARM = new THREE.Color(0xe8d9bf);
const BG_DARK = new THREE.Color(0x1d2b45);
scene.background = BG_WARM.clone();
scene.fog = new THREE.Fog(0xe8d9bf, 5.2, 11.5);

const camera = new THREE.PerspectiveCamera(41, W / H, 0.1, 25);

// Warm evening kos room lights
const keyLight = new THREE.DirectionalLight(0xfff0d4, 2.0);
keyLight.position.set(-2.2, 4.2, 3.2);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 12;
keyLight.shadow.camera.left = -3;
keyLight.shadow.camera.right = 3;
keyLight.shadow.camera.top = 3;
keyLight.shadow.camera.bottom = -1;
keyLight.shadow.bias = -0.0015;
scene.add(keyLight);

const hemiLight = new THREE.HemisphereLight(0xfff4e0, 0x9b7e5c, 1.15);
scene.add(hemiLight);

const rimLight = new THREE.DirectionalLight(0xffe0ac, 0.68);
rimLight.position.set(2.4, 2.8, -2.2);
scene.add(rimLight);

const roomLamp = new THREE.PointLight(0xffe0a6, 1.25, 6.2, 1.4);
roomLamp.position.set(0.0, 2.48, -0.25);
scene.add(roomLamp);

// Cool moonlit night directional light from left window (activated on blackout so zero pure-black frames!)
const moonLight = new THREE.DirectionalLight(0x8ab4f8, 0.0);
moonLight.position.set(-3.2, 2.4, 1.6);
scene.add(moonLight);

// Yoga's focused under-chin phone flashlight (activated ONLY during 42.55..47.65s so rest of room stays cool blue!)
const flashSpot = new THREE.SpotLight(0xfff1bf, 0.0, 2.3, Math.PI / 5.2, 0.62, 1.7);
const flashTarget = new THREE.Object3D();
scene.add(flashTarget);
flashSpot.target = flashTarget;
scene.add(flashSpot);
const flashFill = new THREE.PointLight(0xfff2c4, 0.0, 0.90, 2.2);
scene.add(flashFill);

// —— BUILD KAMAR KOS & HERO CAST ——
const kos = buildKamarKos(scene);

const nando = buildCharacter({
  name: 'NANDO',
  role: 'nando',
  standing: false,
  skinHex: 0xdca57a,
  skinCss: '#dca57a',
  shirtHex: 0x4c7c9b,   // slate-blue tee
  collarHex: 0xf3ece0,
  hairHex: 0x2b1f18,
  pantsHex: 0x36404a,
  outline: 0.012,
});
scene.add(nando.root);

const yoga = buildCharacter({
  name: 'YOGA',
  role: 'yoga',
  standing: true,
  skinHex: 0xd69d72,
  skinCss: '#d69d72',
  shirtHex: 0xd99b38,   // warm mustard-ochre tee
  collarHex: 0xf5ede0,
  hairHex: 0x1f1916,
  pantsHex: 0x3d3834,
  outline: 0.012,
});
scene.add(yoga.root);

const post = makeFastDof(renderer, scene, camera, W, H);
post.dof.maxCoc = 11.5;

// —— VOICE ENVELOPE LIP SYNC ——
let voiceEnv = [];
async function loadVoiceEnv() {
  try {
    const r = await fetch('audio/voice_env.json');
    if (r.ok) {
      const j = await r.json();
      voiceEnv = j.env || [];
    }
  } catch { /* fallback syllable pulse */ }
}

function getMouthOpen(t, speaker) {
  const act = activeSpeaker(t);
  if (act !== speaker) return 0;
  if (voiceEnv.length > 0) {
    const fi = clamp(Math.floor(t * FPS), 0, voiceEnv.length - 1);
    const f1 = clamp(fi + 1, 0, voiceEnv.length - 1);
    const frac = (t * FPS) - fi;
    return lerp(voiceEnv[fi], voiceEnv[f1], frac);
  }
  return 0.45 + 0.35 * Math.abs(Math.sin(t * 14));
}

const _v3 = new THREE.Vector3();
function worldToScreen(obj) {
  obj.getWorldPosition(_v3);
  _v3.project(camera);
  return {
    x: (_v3.x * 0.5 + 0.5) * W,
    y: (-_v3.y * 0.5 + 0.5) * H,
    visible: _v3.z < 1,
  };
}

// Deterministic camera solver (supports whip, drift, micro-shake & dutch-tilt roll)
function updateCamera(t) {
  let shot = SHOTS[SHOTS.length - 1];
  for (const s of SHOTS) {
    if (t >= s.t0 && t < s.t1) { shot = s; break; }
  }
  const dt = t - shot.t0;
  const dur = Math.max(0.01, shot.t1 - shot.t0);
  const u = clamp(dt / dur);

  let px = shot.pos[0], py = shot.pos[1], pz = shot.pos[2];
  let tx = shot.target[0], ty = shot.target[1], tz = shot.target[2];
  let fov = shot.fov;

  if (shot.driftPos) {
    const d = ss(u);
    px += shot.driftPos[0] * d; py += shot.driftPos[1] * d; pz += shot.driftPos[2] * d;
    if (shot.driftTarget) {
      tx += shot.driftTarget[0] * d; ty += shot.driftTarget[1] * d; tz += shot.driftTarget[2] * d;
    }
    if (shot.driftFov) fov += shot.driftFov * d;
  }

  if (shot.whip && dt < shot.whip.dur) {
    const w = eo(dt / shot.whip.dur);
    px = lerp(shot.whip.fromPos[0], px, w);
    py = lerp(shot.whip.fromPos[1], py, w);
    pz = lerp(shot.whip.fromPos[2], pz, w);
    tx = lerp(shot.whip.fromTarget[0], tx, w);
    ty = lerp(shot.whip.fromTarget[1], ty, w);
    tz = lerp(shot.whip.fromTarget[2], tz, w);
    fov = lerp(shot.whip.fromFov, fov, w);
  }

  const isStillBeat = (t >= 22.92 && t <= 23.56) || (t >= 41.48 && t <= 42.55) || (t >= 51.35);
  if (!isStillBeat) {
    px += Math.sin(t * 1.15) * 0.007;
    py += Math.cos(t * 0.95) * 0.005;
  }

  let shakeAmp = 0;
  for (const sh of SHAKES) {
    if (t >= sh.t0 && t <= sh.t1) {
      const decay = 1 - seg(t, sh.t0, sh.t1) * 0.45;
      shakeAmp = Math.max(shakeAmp, sh.amp * decay);
    }
  }
  if (shakeAmp > 0) {
    const f = Math.floor(t * 24);
    const sx = Math.sin(f * 41.3) * shakeAmp * 0.0028;
    const sy = Math.cos(f * 59.7) * shakeAmp * 0.0028;
    px += sx; py += sy;
    tx += sx * 0.7; ty += sy * 0.7;
  }

  camera.fov = fov;
  camera.position.set(px, py, pz);
  camera.lookAt(tx, ty, tz);
  if (shot.roll) camera.rotation.z += shot.roll;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();

  post.dof.focus = Math.hypot(px - tx, py - ty, pz - tz);
  post.dof.aper = shot.aper ?? 7.0;
}

// Dynamic warm <-> flicker <-> moonlit-blackout lighting
function updateLighting(t, isBlackout, lightLevel) {
  if (isBlackout) {
    scene.background.copy(BG_DARK);
    scene.fog.color.copy(BG_DARK);
    keyLight.intensity = 0.0;
    roomLamp.intensity = 0.0;
    rimLight.color.setHex(0x6e98d4);
    rimLight.intensity = 0.55;
    hemiLight.color.setHex(0x5a7ab0);
    hemiLight.groundColor.setHex(0x263248);
    hemiLight.intensity = 0.88;
    moonLight.intensity = 1.05;
    post.grade.warm = -0.25;
    post.grade.vigAmt = 0.30;
    post.grade.contrast = 0.08;
    post.grade.sat = 0.96;
  } else {
    scene.background.copy(BG_WARM);
    scene.fog.color.copy(BG_WARM);
    keyLight.intensity = 2.0 * (0.35 + 0.65 * lightLevel);
    roomLamp.intensity = 1.25 * lightLevel;
    rimLight.color.setHex(0xffe0ac);
    rimLight.intensity = 0.68 * (0.4 + 0.6 * lightLevel);
    hemiLight.color.setHex(0xfff4e0);
    hemiLight.groundColor.setHex(0x9b7e5c);
    hemiLight.intensity = 1.15 * (0.45 + 0.55 * lightLevel);
    moonLight.intensity = 0.0;
    post.grade.warm = 0.24;
    post.grade.vigAmt = 0.20;
    post.grade.contrast = 0.06;
    post.grade.sat = 1.05;
  }
}

// Prop choreography attached smoothly to hands, stool & exit path
const _pA = new THREE.Vector3();
const _pB = new THREE.Vector3();
const _qA = new THREE.Quaternion();
function updateProps(t) {
  nando.root.updateMatrixWorld(true);
  yoga.root.updateMatrixWorld(true);

  // 1. Phone: Yoga's hand in S01 -> charging on stool (4.5..42.1s) -> upright flashlight under chin (42.1..47.65s)
  const stoolPhonePos = new THREE.Vector3(0.64, 0.495, 0.20);
  if (t < 4.50) {
    kos.phoneProp.visible = true;
    yoga.rightArm.socket.getWorldPosition(_pA);
    yoga.rightArm.socket.getWorldQuaternion(_qA);
    kos.phoneProp.position.copy(_pA);
    kos.phoneProp.quaternion.copy(_qA);
  } else if (t < 42.10) {
    kos.phoneProp.visible = true;
    kos.phoneProp.position.copy(stoolPhonePos);
    kos.phoneProp.rotation.set(-Math.PI / 2, 0, 0.22);
  } else if (t < 47.65) {
    kos.phoneProp.visible = true;
    yoga.rightArm.socket.getWorldPosition(_pA);
    kos.phoneProp.position.copy(_pA);
    kos.phoneProp.rotation.set(0.15, -0.20, 0);
  } else {
    kos.phoneProp.visible = false;
  }

  // Focused SpotLight + tight chin fill aimed strictly at Yoga's face (room stays deep moonlit night-blue!)
  if (t >= 42.55 && t < 47.65) {
    kos.phoneProp.getWorldPosition(_pB);
    flashSpot.position.set(_pB.x, _pB.y + 0.05, _pB.z + 0.14);
    flashTarget.position.set(yoga.root.position.x, 1.56, yoga.root.position.z + 0.06);
    flashSpot.intensity = 5.0;
    flashFill.position.set(yoga.root.position.x, 1.40, yoga.root.position.z + 0.34);
    flashFill.intensity = 0.95;
  } else {
    flashSpot.intensity = 0.0;
    flashFill.intensity = 0.0;
  }

  // 2. Rice cooker: stool (18.85..47.9s) -> Yoga carries out doorway (47.9..52.8s)!
  const stoolCookerPos = new THREE.Vector3(0.69, 0.48, 0.18);
  if (t < 18.85) {
    kos.riceCooker.visible = false;
  } else if (t < 47.95) {
    kos.riceCooker.visible = true;
    kos.riceCooker.position.copy(stoolCookerPos);
    kos.riceCooker.rotation.set(0, -0.28, 0);
  } else {
    kos.riceCooker.visible = true;
    const carry = ss(seg(t, 47.95, 48.35));
    yoga.leftArm.socket.getWorldPosition(_pA);
    kos.riceCooker.position.lerpVectors(stoolCookerPos, _pA, carry);
    kos.riceCooker.rotation.set(0, yoga.root.rotation.y, 0);
  }

  // 3. Rice paddle (Yoga right hand in S08: 26.60..29.90s)
  if (t >= 26.60 && t <= 29.90) {
    kos.ricePaddle.visible = true;
    yoga.rightArm.socket.getWorldPosition(_pA);
    yoga.rightArm.socket.getWorldQuaternion(_qA);
    kos.ricePaddle.position.copy(_pA);
    kos.ricePaddle.quaternion.copy(_qA);
    kos.ricePaddle.rotateX(0.20);
  } else {
    kos.ricePaddle.visible = false;
  }

  // 4. Electric iron (Yoga LEFT hand 33.4..41.8s nose aimed right toward tower; RIGHT hand carry in S14)
  if (t >= 33.40 && t <= 41.80) {
    kos.electricIron.visible = true;
    yoga.leftArm.socket.getWorldPosition(_pA);
    kos.electricIron.position.copy(_pA);
    kos.electricIron.rotation.set(0, -0.30, 0);
  } else if (t >= 47.95) {
    kos.electricIron.visible = true;
    yoga.rightArm.socket.getWorldPosition(_pA);
    yoga.rightArm.socket.getWorldQuaternion(_qA);
    kos.electricIron.position.copy(_pA);
    kos.electricIron.quaternion.copy(_qA);
    kos.electricIron.rotateX(0.35);
  } else {
    kos.electricIron.visible = false;
  }

  // 5. Wrinkled pale-blue collared shirt on hanger (Yoga RIGHT hand 33.4..41.7s, neat in front-left of chest)
  if (t >= 33.40 && t <= 41.70) {
    kos.wrinkledShirt.visible = true;
    yoga.rightArm.socket.getWorldPosition(_pA);
    kos.wrinkledShirt.position.copy(_pA);
    kos.wrinkledShirt.rotation.set(0, yoga.root.rotation.y + 0.10, 0);
  } else {
    kos.wrinkledShirt.visible = false;
  }
}

window.DUR = DUR;
window.EV = EV;
window.TEXTS = getVisibleTexts;

window.render = function render(t) {
  if (FAST_TEXT_ONLY) return;
  const tc = clamp(t, 0, DUR);
  poseNando(nando, tc, getMouthOpen(tc, 'NANDO'));
  poseYoga(yoga, tc, getMouthOpen(tc, 'YOGA'));
  const { isBlackout, lightLevel } = kos.updateKos(tc);
  updateLighting(tc, isBlackout, lightLevel);
  updateProps(tc);
  updateCamera(tc);

  post.render();

  const anchors = {
    nandoSweat: worldToScreen(nando.sweatAnchor),
    nandoTop: worldToScreen(nando.topAnchor),
    yogaSweat: worldToScreen(yoga.sweatAnchor),
    yogaTop: worldToScreen(yoga.topAnchor),
  };
  drawOverlay(octx, W, H, tc, anchors);
};

Promise.all([
  loadVoiceEnv(),
  document.fonts.ready,
  document.fonts.load('700 80px Fredoka'),
  document.fonts.load('400 96px "Lilita One"'),
]).then(() => {
  window.render(0);
  window.READY = true;
});
