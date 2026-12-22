// Original chunky beveled 3D characters for "Cuma Numpang Ngecas 5 Menit"
// NANDO (seated student, teal tag) & YOGA (standing innocent kos neighbor, amber tag)
import * as THREE from 'three';
import { lerp, seg, ss, eo } from '/core/lib.js';
import { bevelBox, toonMat, addToonMesh } from './toon.js';
import { FaceRig } from './face.js';

function makeArm(skinMat, sleeveMat, outline, side) {
  const shoulder = new THREE.Group();
  shoulder.rotation.order = 'ZYX'; // Abduction first, then flexion (prevents crossed-arm X seams)
  shoulder.position.set(side * 0.33, 0.22, 0.0);

  // Chunky short sleeve
  addToonMesh(shoulder, bevelBox(0.18, 0.27, 0.18, 0.05), sleeveMat, {
    outline, pos: [side * 0.02, -0.10, 0],
  });

  const elbow = new THREE.Group();
  elbow.position.set(side * 0.02, -0.22, 0.0);
  shoulder.add(elbow);

  addToonMesh(elbow, bevelBox(0.15, 0.24, 0.15, 0.045), skinMat, {
    outline, pos: [0, -0.11, 0],
  });

  const hand = new THREE.Group();
  hand.position.set(0, -0.24, 0.02);
  elbow.add(hand);

  addToonMesh(hand, bevelBox(0.15, 0.14, 0.15, 0.055), skinMat, { outline });
  addToonMesh(hand, bevelBox(0.06, 0.07, 0.07, 0.025), skinMat, {
    outline: outline * 0.75, pos: [-side * 0.07, 0.01, 0.04],
  });

  const socket = new THREE.Group();
  socket.position.set(0, -0.02, 0.09);
  hand.add(socket);

  return { shoulder, elbow, hand, socket };
}

export function buildCharacter({
  name,
  role = 'yoga', // 'nando' | 'yoga'
  standing = false,
  skinHex,
  skinCss,
  shirtHex,
  collarHex = 0xf4ede2,
  hairHex,
  pantsHex = 0x3b444d,
  outline = 0.012,
}) {
  const root = new THREE.Group();
  root.name = name;

  const skinMat = toonMat(skinHex);
  const shirtMat = toonMat(shirtHex);
  const collarMat = toonMat(collarHex);
  const hairMat = toonMat(hairHex);
  const pantsMat = toonMat(pantsHex);

  const hips = new THREE.Group();
  let leftLeg = null, rightLeg = null;

  if (standing) {
    hips.position.set(0, 0.56, 0);
    root.add(hips);
    addToonMesh(hips, bevelBox(0.50, 0.20, 0.35, 0.05), pantsMat, { outline });

    const makeLeg = (sx) => {
      const leg = new THREE.Group();
      leg.position.set(sx, -0.06, 0);
      hips.add(leg);
      // Casual shorts thigh
      addToonMesh(leg, bevelBox(0.20, 0.22, 0.21, 0.045), pantsMat, {
        outline, pos: [0, -0.10, 0],
      });
      // Bare calf
      addToonMesh(leg, bevelBox(0.16, 0.24, 0.16, 0.04), skinMat, {
        outline, pos: [0, -0.30, 0],
      });
      // Indonesian sandal jepit (flip-flop sole + teal/brown strap)
      addToonMesh(leg, bevelBox(0.21, 0.055, 0.27, 0.025), toonMat(0x2f5f73), {
        outline: outline * 0.8, pos: [0, -0.45, 0.04],
      });
      addToonMesh(leg, bevelBox(0.15, 0.05, 0.09, 0.02), toonMat(0xe5d9c3), {
        outline: outline * 0.6, pos: [0, -0.41, 0.05],
      });
      return leg;
    };
    leftLeg = makeLeg(0.135);
    rightLeg = makeLeg(-0.135);
  } else {
    // Seated on kos chair (seat top y = 0.44)
    hips.position.set(0, 0.50, 0);
    root.add(hips);
    addToonMesh(hips, bevelBox(0.50, 0.19, 0.35, 0.05), pantsMat, { outline });
    for (const sx of [-0.14, 0.14]) {
      addToonMesh(hips, bevelBox(0.20, 0.17, 0.38, 0.05), pantsMat, {
        outline, pos: [sx, -0.01, 0.19],
      });
      addToonMesh(hips, bevelBox(0.17, 0.34, 0.17, 0.045), skinMat, {
        outline, pos: [sx, -0.22, 0.33],
      });
      addToonMesh(hips, bevelBox(0.19, 0.08, 0.24, 0.03), toonMat(0xe7dfd1), {
        outline: outline * 0.75, pos: [sx, -0.42, 0.36],
      });
    }
  }

  const torso = new THREE.Group();
  torso.position.set(0, standing ? 0.65 : 0.59, 0);
  root.add(torso);

  const torsoVisual = new THREE.Group();
  torsoVisual.position.set(0, 0.28, 0);
  torso.add(torsoVisual);

  addToonMesh(torsoVisual, bevelBox(0.54, 0.56, 0.36, 0.075), shirtMat, { outline });
  // Crew-neck collar trim
  addToonMesh(torsoVisual, bevelBox(0.28, 0.08, 0.26, 0.03), collarMat, {
    outline: outline * 0.7, pos: [0, 0.27, 0.01],
  });
  if (role === 'nando') {
    // Subtle chest band stripe on Nando's slate-blue tee
    addToonMesh(torsoVisual, bevelBox(0.55, 0.06, 0.37, 0.02), collarMat, {
      outline: outline * 0.5, pos: [0, 0.06, 0],
    });
  } else {
    // Subtle casual pocket on Yoga's mustard tee
    addToonMesh(torsoVisual, bevelBox(0.12, 0.13, 0.03, 0.012), collarMat, {
      outline: outline * 0.6, pos: [0.14, 0.08, 0.175],
    });
  }

  // Neck
  addToonMesh(torsoVisual, bevelBox(0.16, 0.14, 0.16, 0.04), skinMat, {
    outline: outline * 0.7, pos: [0, 0.32, 0],
  });

  // Oversized expressive blocky head
  const head = new THREE.Group();
  head.position.set(0, 0.62, 0.02);
  torsoVisual.add(head);

  addToonMesh(head, bevelBox(0.50, 0.48, 0.46, 0.095), skinMat, { outline });
  for (const sx of [-0.26, 0.26]) {
    addToonMesh(head, bevelBox(0.07, 0.13, 0.09, 0.03), skinMat, {
      outline: outline * 0.85, pos: [sx, -0.02, -0.02],
    });
  }

  if (role === 'nando') {
    // Messy thesis-student dark-brown hair tufts
    addToonMesh(head, bevelBox(0.56, 0.19, 0.52, 0.07), hairMat, {
      outline, pos: [0, 0.23, -0.02],
    });
    addToonMesh(head, bevelBox(0.28, 0.17, 0.22, 0.06), hairMat, {
      outline, pos: [-0.10, 0.27, 0.18], rot: [0.12, 0.20, 0.18],
    });
    addToonMesh(head, bevelBox(0.23, 0.15, 0.20, 0.055), hairMat, {
      outline, pos: [0.14, 0.25, 0.16], rot: [0.08, -0.18, -0.22],
    });
    addToonMesh(head, bevelBox(0.17, 0.15, 0.16, 0.05), hairMat, {
      outline, pos: [-0.02, 0.33, 0.03], rot: [0.05, 0.10, 0.14],
    });
    addToonMesh(head, bevelBox(0.54, 0.38, 0.16, 0.055), hairMat, {
      outline, pos: [0, 0.05, -0.21],
    });
    for (const sx of [-0.25, 0.25]) {
      addToonMesh(head, bevelBox(0.10, 0.25, 0.29, 0.035), hairMat, {
        outline: outline * 0.85, pos: [sx, 0.11, -0.06],
      });
    }
  } else {
    // Neat short black hair with innocent rounded fringe for Yoga
    addToonMesh(head, bevelBox(0.54, 0.17, 0.50, 0.068), hairMat, {
      outline, pos: [0, 0.22, -0.02],
    });
    addToonMesh(head, bevelBox(0.46, 0.12, 0.18, 0.05), hairMat, {
      outline, pos: [0.0, 0.23, 0.17], rot: [-0.08, 0, -0.04],
    });
    addToonMesh(head, bevelBox(0.52, 0.36, 0.15, 0.055), hairMat, {
      outline, pos: [0, 0.05, -0.21],
    });
    for (const sx of [-0.245, 0.245]) {
      addToonMesh(head, bevelBox(0.09, 0.21, 0.27, 0.032), hairMat, {
        outline: outline * 0.85, pos: [sx, 0.12, -0.07],
      });
    }
  }

  // 2D Expressive Face Decal glued 0.022 units ahead of head (+Z = 0.252)
  const faceRig = new FaceRig({ skin: skinCss, role });
  const faceMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.45), faceRig.mat);
  faceMesh.position.set(0, -0.02, 0.252);
  faceMesh.castShadow = false;
  faceMesh.receiveShadow = false;
  head.add(faceMesh);

  const leftArm = makeArm(skinMat, shirtMat, outline, +1);
  const rightArm = makeArm(skinMat, shirtMat, outline, -1);
  torsoVisual.add(leftArm.shoulder);
  torsoVisual.add(rightArm.shoulder);

  const sweatAnchor = new THREE.Object3D();
  sweatAnchor.position.set(0.28, 0.16, 0.18);
  head.add(sweatAnchor);

  const topAnchor = new THREE.Object3D();
  topAnchor.position.set(0, 0.42, 0.05);
  head.add(topAnchor);

  return {
    root, hips, leftLeg, rightLeg, torso, torsoVisual, head,
    leftArm, rightArm, faceRig, sweatAnchor, topAnchor,
  };
}

function autoBlink(t, phase = 0) {
  const period = 3.2;
  const u = (t + phase) % period;
  if (u > period - 0.14) return Math.sin(((u - (period - 0.14)) / 0.14) * Math.PI);
  return 0;
}

function hitPulse(t, times, amp = 0.075, dur = 0.22) {
  let p = 0;
  for (const h of times) {
    if (t >= h && t <= h + dur) {
      const u = (t - h) / dur;
      p = Math.max(p, Math.sin(u * Math.PI) * (1 - u * 0.35) * amp);
    }
  }
  return p;
}

// —— NANDO'S PERFORMANCE (seated thesis student) ——
export function poseNando(rig, t, mouthOpen) {
  const isSilentFreeze = (t >= 22.92 && t < 23.56) || (t >= 41.48 && t < 42.55);
  const breathe = isSilentFreeze ? 0 : Math.sin(t * 2.4) * 0.011;
  const pulse = hitPulse(t, [4.10, 8.45, 9.88, 16.05, 19.35, 23.58, 24.54, 31.82, 34.82, 39.48, 41.46, 45.80], 0.075);

  rig.root.position.set(-0.58, 0, -0.10);
  rig.root.rotation.y = 0.34;
  rig.torso.position.y = 0.59 + breathe;
  rig.torso.scale.set(1 - pulse * 0.45, 1 + pulse, 1 - pulse * 0.45);

  let expr = 'neutral';
  let lookX = 0.15, lookY = 0.0;
  let gloom = 0, gleam = 0;
  let blink = autoBlink(t, 0.9);
  let headX = 0, headY = 0, headZ = 0;
  let torsoX = 0.04, torsoZ = 0;
  let lShX = -0.35, lShZ = 0.18, lElX = -0.75;
  let rShX = -0.35, rShZ = -0.18, rElX = -0.75;

  if (t < 7.55) {
    // S01–S02: Friendly typing on thesis laptop, casually waving right hand to outlet
    expr = t >= 4.10 && t <= 6.20 ? 'innocent' : 'neutral';
    lookX = t >= 4.10 && t <= 7.00 ? 0.35 : 0.05;
    lookY = t >= 4.10 && t <= 7.00 ? 0.0 : 0.25;
    headX = t >= 4.10 && t <= 7.00 ? 0.0 : 0.12;
    headY = lerp(0.0, -0.32, ss(seg(t, 4.05, 4.45)));
    const type = Math.sin(t * 20) * 0.08;
    const waveOut = ss(seg(t, 5.85, 6.20)) * (1 - ss(seg(t, 7.05, 7.40)));
    lShX = lerp(-0.98 + type, -1.05, waveOut);
    lShZ = lerp(0.10, 0.38, waveOut);
    lElX = lerp(-0.55, -0.35, waveOut);
    rShX = -0.98 - type; rShZ = -0.10; rElX = -0.55;
  } else if (t < 11.80) {
    // S03: Hears mini-fan J-cut -> suspicious eyebrow -> head turns sharply right!
    expr = t < 9.75 ? 'suspicious' : 'wide';
    const turn = eo(seg(t, 7.60, 8.28));
    headY = lerp(0.0, -0.42, turn);
    lookX = 0.42;
    lShX = -0.48; lShZ = 0.25; lElX = -0.65;
    rShX = -0.48; rShZ = -0.25; rElX = -0.65;
  } else if (t < 15.30) {
    // S04: Watching Yoga's absurd fan excuse
    expr = 'deadpan';
    headY = -0.34;
    lookX = 0.40;
  } else if (t < 19.15) {
    // S05: Sighs trying to stay patient ("Hah... yaudah, bentar doang ya.")
    expr = t < 16.70 ? 'exhausted' : 'deadpan';
    gloom = 0.35;
    const sighDrop = Math.sin(seg(t, 16.00, 16.85) * Math.PI);
    torsoX = 0.04 + sighDrop * 0.08;
    headX = sighDrop * 0.14;
    headY = lerp(-0.20, 0.0, ss(seg(t, 17.50, 18.20)));
    lookX = 0.22;
    lShX = -0.65; lShZ = 0.22; lElX = -0.80;
    rShX = -0.65; rShZ = -0.22; rElX = -0.80;
    // Startled head-snap at rice cooker KLIK J-cut!
    if (t >= 18.85) {
      expr = 'shock';
      headY = -0.42;
      lookX = 0.45;
      torsoX = -0.05;
    }
  } else if (t < 22.92) {
    // S06a: Wide-eyed watching steaming rice cooker
    expr = 'shock';
    headY = -0.40;
    lookX = 0.45;
    lShX = -0.88; lShZ = 0.32; lElX = -0.65;
    rShX = -0.88; rShZ = -0.32; rElX = -0.65;
  } else if (t < 23.56) {
    // S06b: SILENT BEAT #1 — frozen stare + single slow deadpan blink!
    expr = 'shock';
    gloom = 0.55;
    headY = -0.10;
    lookX = 0.35;
    blink = (t >= 23.08 && t <= 23.34) ? Math.sin(((t - 23.08) / 0.26) * Math.PI) : 0;
  } else if (t < 26.65) {
    // S07: PANIC ZOOM-IN #1 ("WOY!! Itu RICE COOKER dari mana asalnya?!")
    expr = 'panic';
    gloom = 0.90;
    lookX = 0.10;
    torsoX = 0.16;
    headY = -0.18;
    headZ = Math.sin(t * 34) * 0.045;
    const wave = Math.sin(t * 22) * 0.18;
    lShX = -1.52 + wave; lShZ = 0.32; lElX = -0.68;
    rShX = -1.52 - wave; rShZ = -0.32; rElX = -0.68;
  } else if (t < 29.85) {
    // S08: Stunned staring at Yoga's rice paddle
    expr = 'annoyed';
    gloom = 0.45;
    headY = -0.34;
    lookX = 0.40;
  } else if (t < 33.65) {
    // S09a: Pointing frantically at the 3-stacked glowing T-plug tower
    expr = 'panic';
    gloom = 0.72;
    headY = -0.44;
    lookX = 0.46;
    lShX = -1.30; lShZ = 0.48; lElX = -0.25;
    rShX = -1.10; rShZ = -0.25; rElX = -0.60;
  } else if (t < 36.35) {
    // S09b: PANIC ZOOM-IN #2 ("Itu... LO MAU NYETRIKA?!")
    expr = 'horror';
    gloom = 1.0;
    torsoX = 0.18;
    headY = -0.14;
    headZ = Math.sin(t * 38) * 0.055;
    const wave = Math.sin(t * 25) * 0.20;
    lShX = -1.62 + wave; lShZ = 0.36; lElX = -0.60;
    rShX = -1.62 - wave; rShZ = -0.36; rElX = -0.60;
  } else if (t < 39.35) {
    // S10: Watching flickering ceiling bulb & iron plug
    expr = 'panic';
    gloom = 0.85;
    lookX = 0.38;
    lookY = -0.20;
  } else if (t < 41.46) {
    // S11: Lunging forward frantically toward plug tower ("JANGAN DICOLOK— METERANNYA BUNYI!!")
    expr = 'horror';
    gloom = 1.0;
    const lunge = eo(seg(t, 39.45, 40.30));
    torsoX = lerp(0.10, 0.34, lunge);
    headY = -0.36;
    lShX = lerp(-1.20, -1.78, lunge); lShZ = 0.34; lElX = -0.18;
    rShX = lerp(-1.10, -1.48, lunge); rShZ = -0.12; rElX = -0.30;
  } else if (t < 45.45) {
    // S11b–S12: Frozen in cool blue blackout staring sideways at Yoga's flashlight
    expr = 'exhausted';
    gloom = 0.85;
    torsoX = 0.18;
    headY = -0.36;
    lookX = 0.42;
    lShX = -0.45; lShZ = 0.18; lElX = -0.65;
    rShX = -0.45; rShZ = -0.18; rElX = -0.65;
  } else if (t < 47.55) {
    // S13: Deadpan exhausted close-up ("Menurut lo aja, Ga...")
    expr = 'exhausted';
    gloom = 1.0;
    headY = -0.12;
    headX = 0.08;
    lookX = 0.05;
    lookY = 0.08;
    torsoX = 0.12;
  } else {
    // S14: Slumped alone in dark kos room + slow resigned blink at 52.08s
    expr = 'exhausted';
    gloom = 1.0;
    torsoX = 0.16;
    headX = 0.12;
    headY = lerp(-0.34, -0.18, ss(seg(t, 50.8, 51.6)));
    lookX = 0.0;
    lookY = 0.06;
    blink = (t >= 52.00 && t <= 52.26) ? Math.sin(((t - 52.00) / 0.26) * Math.PI) : autoBlink(t, 2.2);
  }

  rig.torsoVisual.rotation.set(torsoX, 0, torsoZ);
  rig.head.rotation.set(headX, headY, headZ);
  rig.leftArm.shoulder.rotation.set(lShX, 0, lShZ);
  rig.leftArm.elbow.rotation.x = lElX;
  rig.rightArm.shoulder.rotation.set(rShX, 0, rShZ);
  rig.rightArm.elbow.rotation.x = rElX;

  rig.faceRig.draw({ expr, mouthOpen: isSilentFreeze ? 0 : mouthOpen, blink, lookX, lookY, gloom, gleam });
}

// —— YOGA'S PERFORMANCE (standing cheerful shameless kos neighbor) ——
export function poseYoga(rig, t, mouthOpen) {
  const breathe = Math.sin(t * 2.5 + 0.8) * 0.012;
  const pulse = hitPulse(t, [0.12, 12.22, 19.35, 26.92, 36.65, 43.00, 47.70, 50.30], 0.07);

  let px = 0.32, py = 0, pz = -0.16, yaw = -0.26;
  let legSwing = 0;

  if (t < 3.70) {
    // S01: Peeking happily in doorway
    px = 1.26; pz = -1.48; yaw = -0.18;
  } else if (t >= 48.00) {
    // S14: Walks cheerfully back out the exact Shot 1 doorway carrying rice cooker & iron!
    const u = ss(seg(t, 48.00, 51.35));
    px = lerp(0.32, 1.32, u);
    pz = lerp(-0.16, -2.28, u);
    yaw = lerp(-0.26, 2.75, ss(seg(t, 48.00, 48.55)));
    if (t <= 51.35) {
      py = Math.abs(Math.sin((t - 48.00) * Math.PI * 3.8)) * 0.032;
      legSwing = Math.sin((t - 48.00) * Math.PI * 3.8) * 0.36;
    }
  }

  rig.root.position.set(px, py, pz);
  rig.root.rotation.y = yaw;
  if (rig.leftLeg && rig.rightLeg) {
    rig.leftLeg.rotation.x = legSwing;
    rig.rightLeg.rotation.x = -legSwing;
  }

  rig.torso.position.y = 0.65 + breathe;
  rig.torso.scale.set(1 - pulse * 0.45, 1 + pulse, 1 - pulse * 0.45);

  let expr = 'innocent';
  let lookX = -0.18, lookY = 0.0;
  let blink = autoBlink(t, 1.5);
  let headX = 0, headY = 0, headZ = 0;
  let torsoX = 0, torsoZ = 0;
  let lShX = -0.20, lShZ = 0.16, lElX = -0.35;
  let rShX = -0.20, rShZ = -0.16, rElX = -0.35;

  if (t < 3.70) {
    // S01: Holding phone forward showing low red battery + innocent grin!
    expr = 'innocent';
    lookX = 0.0;
    headZ = 0.08;
    rShX = -1.18; rShZ = -0.10; rElX = -0.62;
    lShX = -0.45; lShZ = 0.28; lElX = -0.48;
  } else if (t < 11.80) {
    // Standing innocently beside stool watching fan
    expr = 'zen';
    lookX = -0.24;
    headZ = Math.sin(t * 2.5) * 0.05;
  } else if (t < 15.30) {
    // S04: Fanning his collar cheerfully ("Panas, Do. Biar HP-nya nggak kepanasan sekalian.")
    expr = t < 13.60 ? 'innocent' : 'zen';
    const fanWave = Math.sin(t * 15) * 0.18;
    headZ = 0.06;
    lShX = -1.12 + fanWave; lShZ = 0.20; lElX = -0.88;
    rShX = -0.45; rShZ = -0.25; rElX = -0.55;
  } else if (t < 19.15) {
    expr = 'innocent';
    lookX = -0.26;
  } else if (t < 22.92) {
    // S06a: Cheerful thumbs-up / presenting the rice cooker!
    expr = 'zen';
    headZ = -0.05;
    lShX = -0.95; lShZ = 0.42; lElX = -0.45;
    rShX = -1.05; rShZ = -0.20; rElX = -0.68;
  } else if (t < 26.65) {
    expr = 'innocent';
    lookX = -0.32;
  } else if (t < 29.85) {
    // S08: Holding white rice paddle calmly ("Dari kamar sebelah lah. Masa makan beras mentah?")
    expr = t > 28.4 ? 'smug' : 'innocent';
    headZ = 0.05;
    lookX = -0.18;
    const stir = Math.sin(t * 8) * 0.10;
    rShX = -1.15 + stir; rShZ = -0.14; rElX = -0.68;
    lShX = -0.32; lShZ = 0.36; lElX = -0.95;
  } else if (t < 36.35) {
    // Getting electric iron & wrinkled shirt ready
    expr = 'innocent';
    lShX = -1.02; lShZ = 0.28; lElX = -0.62;
    rShX = -1.08; rShZ = -0.22; rElX = -0.62;
  } else if (t < 39.35) {
    // S10: Proudly holding Electric Iron (left arm, screen right) & Shirt on Hanger (right arm, screen left)
    expr = 'innocent';
    headZ = 0.06;
    lShX = -1.22; lShZ = 0.36; lElX = -0.52;
    rShX = -1.16; rShZ = 0.12; rElX = -0.62;
  } else if (t < 41.46) {
    // S11: Reaching iron right toward sparking tower; shirt tucked safely close to chest (clear of Nando!)
    expr = 'innocent';
    const reach = eo(seg(t, 39.45, 41.20));
    torsoX = lerp(0, 0.10, reach);
    lShX = lerp(-1.22, -1.42, reach); lShZ = lerp(0.36, 0.62, reach); lElX = lerp(-0.52, -0.22, reach);
    rShX = -0.95; rShZ = 0.18; rElX = -0.78;
  } else if (t < 45.45) {
    // S12: Holding flashlight phone centered beneath own chin — innocent baffled eyes!
    expr = 'wide';
    headZ = 0.07;
    headX = 0.05;
    lookX = -0.22;
    rShX = -0.82; rShZ = 0.24; rElX = -1.28;
    lShX = -0.25; lShZ = 0.16; lElX = -0.40;
  } else if (t < 47.55) {
    expr = 'innocent';
    lookX = -0.28;
    rShX = -0.85; rShZ = -0.10; rElX = -1.18;
  } else {
    // S14: Carrying rice cooker & iron out cheerfully, waving goodbye ("Makasih, Do!")
    expr = 'zen';
    const carry = ss(seg(t, 47.90, 48.35));
    lShX = lerp(-0.35, -1.05, carry); lShZ = 0.24; lElX = -0.78;
    rShX = lerp(-0.85, -1.15, carry); rShZ = -0.24; rElX = -0.72;
    if (t >= 50.15 && t <= 50.95) {
      rShX = -2.05; rShZ = -0.38 + Math.sin(t * 22) * 0.24; rElX = -0.25;
    }
  }

  rig.torsoVisual.rotation.set(torsoX, 0, torsoZ);
  rig.head.rotation.set(headX, headY, headZ);
  rig.leftArm.shoulder.rotation.set(lShX, 0, lShZ);
  rig.leftArm.elbow.rotation.x = lElX;
  rig.rightArm.shoulder.rotation.set(rShX, 0, rShZ);
  rig.rightArm.elbow.rotation.x = rElX;

  rig.faceRig.draw({ expr, mouthOpen, blink, lookX, lookY, gloom: 0, gleam: 0 });
}
