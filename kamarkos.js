// Cozy Indonesian boarding room ("Kamar Kos") + escalating appliances:
// Hinged kos door, prepaid token meter LCD, window blinds, bed+guling, study desk+laptop,
// power corner wall outlet, phone+charger, spinning mini-fan, T-plug #1, steaming rice cooker,
// rice paddle, 3-stacked glowing T-plug tower w/ sparks, electric iron, wrinkled shirt, flashlight cone.
import * as THREE from 'three';
import { clamp, lerp, seg, ss } from '/core/lib.js';
import { bevelBox, toonMat, addToonMesh } from './toon.js';

export function buildKamarKos(scene) {
  const env = new THREE.Group();
  scene.add(env);

  // —— 1. ROOM SHELL (warm everyday palette, outline = 0 so bokeh stays creamy) ——
  const floorMat = toonMat(0xcbb699);
  addToonMesh(env, new THREE.BoxGeometry(8.5, 0.2, 8.5), floorMat, {
    outline: 0, pos: [0, -0.1, -0.5], cast: false, receive: true,
  });
  // Woven sage rug beneath desk & chair
  addToonMesh(env, bevelBox(2.5, 0.025, 1.9, 0.01), toonMat(0x7e947f), {
    outline: 0, pos: [-0.45, 0.01, 0.15], cast: false, receive: true,
  });
  addToonMesh(env, bevelBox(2.26, 0.028, 1.66, 0.01), toonMat(0xdcd2be), {
    outline: 0, pos: [-0.45, 0.012, 0.15], cast: false, receive: true,
  });

  // Back wall split cleanly around doorway opening (x: 0.88 .. 1.68, y: 0 .. 2.15) at z = -1.95
  const wallCream = toonMat(0xede0c9);
  const wallWainscot = toonMat(0xd4c1a5);
  const trimWood = toonMat(0x7f5536);

  // Left back-wall segment (-2.4 .. 0.88)
  addToonMesh(env, new THREE.BoxGeometry(3.28, 3.2, 0.18), wallCream, {
    outline: 0, pos: [-0.76, 1.60, -1.95], cast: false, receive: true,
  });
  addToonMesh(env, new THREE.BoxGeometry(3.28, 0.82, 0.20), wallWainscot, {
    outline: 0, pos: [-0.76, 0.41, -1.94], cast: false, receive: true,
  });
  addToonMesh(env, new THREE.BoxGeometry(3.28, 0.06, 0.22), trimWood, {
    outline: 0, pos: [-0.76, 0.84, -1.93], cast: false, receive: true,
  });
  // Right back-wall segment (1.68 .. 2.40) & header above doorway (0.88 .. 1.68, y: 2.15 .. 3.20)
  addToonMesh(env, new THREE.BoxGeometry(0.82, 3.2, 0.18), wallCream, {
    outline: 0, pos: [2.09, 1.60, -1.95], cast: false, receive: true,
  });
  addToonMesh(env, new THREE.BoxGeometry(0.82, 0.82, 0.20), wallWainscot, {
    outline: 0, pos: [2.09, 0.41, -1.94], cast: false, receive: true,
  });
  addToonMesh(env, new THREE.BoxGeometry(0.82, 1.05, 0.18), wallCream, {
    outline: 0, pos: [1.28, 2.675, -1.95], cast: false, receive: true,
  });

  // Hallway backdrop behind doorway (warm peach-grey corridor so open door never shows black void)
  const hallBackMat = toonMat(0xcdbda6);
  const hallFloorMat = toonMat(0xb09b82);
  addToonMesh(env, new THREE.BoxGeometry(2.6, 3.0, 0.16), hallBackMat, {
    outline: 0, pos: [1.35, 1.5, -2.95], cast: false, receive: true,
  });
  addToonMesh(env, new THREE.BoxGeometry(2.6, 0.16, 1.4), hallFloorMat, {
    outline: 0, pos: [1.35, -0.08, -2.45], cast: false, receive: true,
  });

  // Side walls & ceiling
  const sideWallMat = toonMat(0xe5d4b8);
  addToonMesh(env, new THREE.BoxGeometry(0.18, 3.2, 6.2), sideWallMat, {
    outline: 0, pos: [-2.18, 1.6, 0.2], cast: false, receive: true,
  });
  addToonMesh(env, new THREE.BoxGeometry(0.18, 3.2, 6.2), sideWallMat, {
    outline: 0, pos: [2.18, 1.6, 0.2], cast: false, receive: true,
  });
  addToonMesh(env, new THREE.BoxGeometry(5.0, 0.16, 6.2), toonMat(0xf0e7d6), {
    outline: 0, pos: [0, 3.02, 0.2], cast: false, receive: false,
  });

  // —— 2. LEFT WINDOW (casts warm evening or cool moonlight glow!) ——
  const winGroup = new THREE.Group();
  winGroup.position.set(-2.06, 1.62, -0.25);
  winGroup.rotation.y = Math.PI / 2;
  env.add(winGroup);
  const winGlassMat = new THREE.MeshBasicMaterial({ color: 0xffecd2 });
  addToonMesh(winGroup, new THREE.BoxGeometry(1.18, 1.05, 0.05), trimWood, { outline: 0, cast: false });
  const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 0.90), winGlassMat);
  winGlass.position.set(0, 0, 0.032);
  winGroup.add(winGlass);
  // Horizontal blinds
  for (let by = -0.32; by <= 0.36; by += 0.17) {
    addToonMesh(winGroup, new THREE.BoxGeometry(1.04, 0.035, 0.04), toonMat(0xd8cbb6), {
      outline: 0, pos: [0, by, 0.045], cast: false,
    });
  }

  // —— 3. BACK-LEFT SINGLE KOS BED (sage blanket, cream pillow & Indonesian bolster/guling) ——
  const bed = new THREE.Group();
  bed.position.set(-1.32, 0, -1.22);
  env.add(bed);
  addToonMesh(bed, bevelBox(1.16, 0.26, 1.48, 0.03), toonMat(0x7c5435), { outline: 0, pos: [0, 0.14, 0], cast: false });
  addToonMesh(bed, bevelBox(1.08, 0.20, 1.40, 0.05), toonMat(0xf4eee4), { outline: 0, pos: [0, 0.34, 0], cast: false });
  addToonMesh(bed, bevelBox(1.12, 0.14, 0.96, 0.04), toonMat(0x6e8d76), { outline: 0, pos: [0, 0.42, 0.24], cast: false });
  addToonMesh(bed, bevelBox(0.56, 0.14, 0.34, 0.05), toonMat(0xf7f2ea), { outline: 0, pos: [-0.08, 0.49, -0.42], cast: false });
  // Bolster (guling)
  addToonMesh(bed, new THREE.CylinderGeometry(0.10, 0.10, 0.62, 12), toonMat(0xc9745a), {
    outline: 0, pos: [0.28, 0.50, 0.08], rot: [Math.PI / 2, 0, 0.12], cast: false,
  });

  // Campus corkboard & sticky notes on back wall
  const board = new THREE.Group();
  board.position.set(-0.34, 1.88, -1.84);
  env.add(board);
  addToonMesh(board, bevelBox(0.95, 0.64, 0.05, 0.015), toonMat(0x8c5e3a), { outline: 0, cast: false });
  addToonMesh(board, new THREE.BoxGeometry(0.84, 0.53, 0.055), toonMat(0xb98d62), { outline: 0, pos: [0, 0, 0.008], cast: false });
  for (const [nx, ny, col, rz] of [[-0.22, 0.10, 0xf6d86b, -0.08], [0.06, 0.12, 0x9cd9cf, 0.06], [0.24, -0.08, 0xf2a78e, -0.05]]) {
    addToonMesh(board, new THREE.BoxGeometry(0.20, 0.20, 0.06), toonMat(col), {
      outline: 0, pos: [nx, ny, 0.014], rot: [0, 0, rz], cast: false,
    });
  }

  // —— 4. DOOR FRAME & HINGED KOS DOOR (x: 0.88..1.68, hinge at right jamb x = 1.68) ——
  addToonMesh(env, bevelBox(0.08, 2.20, 0.22, 0.015), trimWood, { outline: 0.006, pos: [0.88, 1.10, -1.94], cast: false });
  addToonMesh(env, bevelBox(0.08, 2.20, 0.22, 0.015), trimWood, { outline: 0.006, pos: [1.68, 1.10, -1.94], cast: false });
  addToonMesh(env, bevelBox(0.92, 0.09, 0.24, 0.015), trimWood, { outline: 0.006, pos: [1.28, 2.18, -1.94], cast: false });

  const doorHinge = new THREE.Group();
  doorHinge.position.set(1.66, 0, -1.92);
  env.add(doorHinge);
  addToonMesh(doorHinge, bevelBox(0.76, 2.12, 0.06, 0.012), toonMat(0x9b6b42), {
    outline: 0.008, pos: [-0.38, 1.06, 0], cast: true,
  });
  addToonMesh(doorHinge, bevelBox(0.54, 0.82, 0.072, 0.01), toonMat(0x885b35), {
    outline: 0, pos: [-0.38, 1.48, 0], cast: false,
  });
  addToonMesh(doorHinge, bevelBox(0.54, 0.72, 0.072, 0.01), toonMat(0x885b35), {
    outline: 0, pos: [-0.38, 0.56, 0], cast: false,
  });
  // Door handle knob (inner & outer)
  addToonMesh(doorHinge, new THREE.SphereGeometry(0.036, 10, 10), toonMat(0xe2bc62), {
    outline: 0.005, pos: [-0.67, 0.98, 0.055], cast: false,
  });

  // —— 5. PREPAID TOKEN ELECTRICITY METER ("METERAN TOKEN") elevated proudly above Yoga's head ——
  const meter = new THREE.Group();
  meter.position.set(0.58, 1.98, -1.82);
  meter.scale.setScalar(1.22);
  env.add(meter);
  addToonMesh(meter, bevelBox(0.28, 0.38, 0.11, 0.02), toonMat(0xe6dfd0), { outline: 0.008, cast: false });
  addToonMesh(meter, bevelBox(0.22, 0.12, 0.04, 0.008), toonMat(0x2d333a), { outline: 0.004, pos: [0, 0.09, 0.05], cast: false });
  // Mini keypad grid
  for (let r = 0; r < 2; r++) {
    for (let col = 0; col < 3; col++) {
      addToonMesh(meter, bevelBox(0.045, 0.032, 0.02, 0.004), toonMat(0x76828c), {
        outline: 0, pos: [-0.06 + col * 0.06, -0.04 - r * 0.048, 0.058], cast: false,
      });
    }
  }
  const meterCanvas = document.createElement('canvas');
  meterCanvas.width = 256;
  meterCanvas.height = 128;
  const meterCtx = meterCanvas.getContext('2d');
  const meterTex = new THREE.CanvasTexture(meterCanvas);
  meterTex.colorSpace = THREE.SRGBColorSpace;
  const meterLcd = new THREE.Mesh(
    new THREE.PlaneGeometry(0.19, 0.095),
    new THREE.MeshBasicMaterial({ map: meterTex })
  );
  meterLcd.position.set(0, 0.09, 0.072);
  meter.add(meterLcd);

  const meterLedMat = new THREE.MeshBasicMaterial({ color: 0x2fd66e });
  const meterLed = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), meterLedMat);
  meterLed.position.set(0.09, 0.00, 0.065);
  meter.add(meterLed);

  const meterAlarmLight = new THREE.PointLight(0xff3528, 0.0, 2.8, 1.5);
  meterAlarmLight.position.set(0.56, 1.62, -1.55);
  scene.add(meterAlarmLight);

  // —— 6. OVERHEAD CEILING BULB FIXTURE ——
  const bulbCord = new THREE.Group();
  bulbCord.position.set(0.0, 2.95, -0.30);
  env.add(bulbCord);
  addToonMesh(bulbCord, new THREE.CylinderGeometry(0.012, 0.012, 0.36, 8), toonMat(0x3a322c), {
    outline: 0, pos: [0, -0.18, 0], cast: false,
  });
  addToonMesh(bulbCord, new THREE.CylinderGeometry(0.08, 0.14, 0.10, 14), toonMat(0xdcd4c4), {
    outline: 0.006, pos: [0, -0.34, 0], cast: false,
  });
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff5c9 });
  const bulbMesh = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 14), bulbMat);
  bulbMesh.position.set(0, -0.43, 0);
  bulbCord.add(bulbMesh);

  // —— 7. STUDY DESK, KOS CHAIR & DYNAMIC LAPTOP (foreground-left) ——
  // Chair where Nando sits (seat top y = 0.44)
  const chair = new THREE.Group();
  chair.position.set(-0.58, 0, -0.10);
  chair.rotation.y = 0.34;
  env.add(chair);
  addToonMesh(chair, bevelBox(0.50, 0.06, 0.46, 0.015), toonMat(0x8a5c38), { outline: 0.008, pos: [0, 0.41, 0] });
  addToonMesh(chair, bevelBox(0.48, 0.48, 0.06, 0.02), toonMat(0x7c5030), { outline: 0.008, pos: [0, 0.68, -0.22], rot: [-0.08, 0, 0] });
  for (const [lx, lz] of [[-0.20, -0.18], [0.20, -0.18], [-0.20, 0.18], [0.20, 0.18]]) {
    addToonMesh(chair, bevelBox(0.055, 0.40, 0.055, 0.01), toonMat(0x6b4428), { outline: 0.006, pos: [lx, 0.20, lz] });
  }

  // Study desk positioned cleanly in front of Nando (y_top = 0.72)
  const desk = new THREE.Group();
  desk.position.set(-0.56, 0, 0.46);
  desk.rotation.y = 0.18;
  env.add(desk);
  addToonMesh(desk, bevelBox(1.10, 0.06, 0.48, 0.02), toonMat(0x9b683e), { outline: 0.010, pos: [0, 0.69, 0] });
  for (const [lx, lz] of [[-0.48, -0.18], [0.48, -0.18], [-0.48, 0.18], [0.48, 0.18]]) {
    addToonMesh(desk, bevelBox(0.06, 0.68, 0.06, 0.012), toonMat(0x784e2d), { outline: 0.008, pos: [lx, 0.34, lz] });
  }

  // Blocky Laptop on desk (open lid angled toward Nando, slight side angle visible to camera)
  const laptop = new THREE.Group();
  laptop.position.set(-0.02, 0.72, -0.02);
  laptop.rotation.y = 0.12;
  desk.add(laptop);
  addToonMesh(laptop, bevelBox(0.36, 0.025, 0.26, 0.008), toonMat(0x464e56), { outline: 0.006, pos: [0, 0.012, 0] });
  const lid = new THREE.Group();
  lid.position.set(0, 0.025, 0.12);
  lid.rotation.x = -0.30;
  laptop.add(lid);
  addToonMesh(lid, bevelBox(0.36, 0.24, 0.018, 0.008), toonMat(0x3a4249), { outline: 0.006, pos: [0, 0.12, 0] });

  const lapCanvas = document.createElement('canvas');
  lapCanvas.width = 256;
  lapCanvas.height = 160;
  const lapCtx = lapCanvas.getContext('2d');
  const lapTex = new THREE.CanvasTexture(lapCanvas);
  lapTex.colorSpace = THREE.SRGBColorSpace;
  const lapScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.31, 0.19),
    new THREE.MeshBasicMaterial({ map: lapTex })
  );
  lapScreen.position.set(0, 0.12, -0.011);
  lapScreen.rotation.y = Math.PI; // Facing Nando!
  lid.add(lapScreen);

  const laptopGlow = new THREE.PointLight(0xd9efff, 0.55, 1.8, 1.5);
  laptopGlow.position.set(-0.56, 1.05, 0.30);
  scene.add(laptopGlow);

  // Coffee mug + stacked notebooks
  addToonMesh(desk, new THREE.CylinderGeometry(0.048, 0.042, 0.10, 12), toonMat(0xd46b53), {
    outline: 0.006, pos: [-0.36, 0.77, -0.02],
  });
  addToonMesh(desk, bevelBox(0.18, 0.036, 0.24, 0.008), toonMat(0x52829c), {
    outline: 0.006, pos: [0.34, 0.738, -0.02], rot: [0, -0.18, 0],
  });
  addToonMesh(desk, bevelBox(0.16, 0.030, 0.21, 0.007), toonMat(0xe5b24d), {
    outline: 0.005, pos: [0.35, 0.772, -0.03], rot: [0, 0.12, 0],
  });

  // —— 8. POWER CORNER: SIDE STOOL & WALL OUTLET PILLAR (x = 0.78..1.18) ——
  const stool = new THREE.Group();
  stool.position.set(0.78, 0, 0.22);
  env.add(stool);
  addToonMesh(stool, bevelBox(0.56, 0.055, 0.42, 0.018), toonMat(0x9c6c43), { outline: 0.009, pos: [0, 0.455, 0] });
  for (const [lx, lz] of [[-0.22, -0.15], [0.22, -0.15], [-0.22, 0.15], [0.22, 0.15]]) {
    addToonMesh(stool, bevelBox(0.055, 0.44, 0.055, 0.012), toonMat(0x784e2e), { outline: 0.007, pos: [lx, 0.22, lz] });
  }

  // Cream outlet pillar angled cleanly toward camera so T-plug tower reads unmistakably!
  const outletCol = new THREE.Group();
  outletCol.position.set(1.16, 0, 0.12);
  outletCol.rotation.y = -0.45;
  env.add(outletCol);
  addToonMesh(outletCol, bevelBox(0.28, 2.95, 0.24, 0.018), toonMat(0xe6d6bc), {
    outline: 0.008, pos: [0, 1.475, 0], cast: true,
  });
  // White double wall outlet plate ("stopkontak") at world y ≈ 0.68
  addToonMesh(outletCol, bevelBox(0.18, 0.14, 0.035, 0.01), toonMat(0xf4efe6), {
    outline: 0.007, pos: [0, 0.68, 0.125], cast: false,
  });
  for (const sx of [-0.04, 0.04]) {
    addToonMesh(outletCol, new THREE.CylinderGeometry(0.024, 0.024, 0.02, 12), toonMat(0xdad3c6), {
      outline: 0, pos: [sx, 0.68, 0.142], rot: [Math.PI / 2, 0, 0], cast: false,
    });
    for (const hx of [-0.009, 0.009]) {
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.024, 6), toonMat(0x2a2420));
      hole.rotation.x = Math.PI / 2;
      hole.position.set(sx + hx, 0.68, 0.145);
      outletCol.add(hole);
    }
  }

  // —— 9. ESCALATING APPLIANCE PROPS ——
  // A. Phone + Charger Brick + Flashlight Volumetric Cone
  const phoneProp = new THREE.Group();
  scene.add(phoneProp);
  addToonMesh(phoneProp, bevelBox(0.095, 0.175, 0.018, 0.012), toonMat(0x2a3138), { outline: 0.006 });
  const phoneScreenMat = new THREE.MeshBasicMaterial({ color: 0xff5a4e });
  const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.078, 0.145), phoneScreenMat);
  phoneScreen.position.set(0, 0, 0.011);
  phoneProp.add(phoneScreen);
  // Bright flashlight lens LED on top/back edge
  const flashLedMat = new THREE.MeshBasicMaterial({ color: 0x33383e });
  const flashLed = new THREE.Mesh(new THREE.SphereGeometry(0.020, 10, 10), flashLedMat);
  flashLed.position.set(0, 0.072, 0.015);
  phoneProp.add(flashLed);
  // Compact upward warm flashlight cone aimed strictly at Yoga's chin (visible ONLY in S12!)
  const coneGeo = new THREE.ConeGeometry(0.22, 0.50, 18, 1, true);
  coneGeo.translate(0, 0.25, 0); // apex at (0,0,0), flares UP (+Y) toward chin
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0xfff3b8,
    transparent: true,
    opacity: 0.14,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const flashCone = new THREE.Mesh(coneGeo, coneMat);
  flashCone.position.set(0, 0.08, 0.02);
  flashCone.visible = false;
  phoneProp.add(flashCone);

  const chargerPlug = new THREE.Group();
  outletCol.add(chargerPlug);
  addToonMesh(chargerPlug, bevelBox(0.055, 0.055, 0.07, 0.01), toonMat(0xf7f5f0), {
    outline: 0.006, pos: [-0.04, 0.68, 0.17],
  });
  // Cable drooping to stool top
  const cCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.04, 0.68, 0.20),
    new THREE.Vector3(-0.10, 0.56, 0.25),
    new THREE.Vector3(-0.22, 0.49, 0.22),
  ]);
  addToonMesh(chargerPlug, new THREE.TubeGeometry(cCurve, 12, 0.008, 6, false), toonMat(0x2e2a26), {
    outline: 0.003, cast: false,
  });

  // B. Mint-Teal Mini Desk Fan (appears t >= 7.55s on stool!)
  const miniFan = new THREE.Group();
  miniFan.position.set(0.92, 0.48, 0.24);
  miniFan.rotation.y = -0.35;
  scene.add(miniFan);
  addToonMesh(miniFan, new THREE.CylinderGeometry(0.10, 0.12, 0.045, 14), toonMat(0x52a89c), {
    outline: 0.008, pos: [0, 0.022, 0],
  });
  addToonMesh(miniFan, bevelBox(0.05, 0.17, 0.05, 0.012), toonMat(0x52a89c), {
    outline: 0.007, pos: [0, 0.12, -0.02],
  });
  // Cage rim
  addToonMesh(miniFan, new THREE.TorusGeometry(0.15, 0.014, 8, 22), toonMat(0x7ac7bc), {
    outline: 0.006, pos: [0, 0.26, 0.02],
  });
  addToonMesh(miniFan, new THREE.CylinderGeometry(0.04, 0.04, 0.08, 12), toonMat(0x418f85), {
    outline: 0.006, pos: [0, 0.26, -0.02], rot: [Math.PI / 2, 0, 0],
  });
  const fanRotor = new THREE.Group();
  fanRotor.position.set(0, 0.26, 0.025);
  miniFan.add(fanRotor);
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Group();
    blade.rotation.z = (i * Math.PI) / 2;
    addToonMesh(blade, bevelBox(0.06, 0.13, 0.012, 0.005), toonMat(0xf4efe6), {
      outline: 0.004, pos: [0, 0.075, 0], rot: [0.18, 0.22, 0],
    });
    fanRotor.add(blade);
  }
  addToonMesh(fanRotor, new THREE.CylinderGeometry(0.028, 0.028, 0.024, 10), toonMat(0xe5a23e), {
    outline: 0.004, rot: [Math.PI / 2, 0, 0],
  });

  // C. T-Plug #1 (appears t >= 18.80s)
  const tPlug1 = new THREE.Group();
  outletCol.add(tPlug1);
  addToonMesh(tPlug1, bevelBox(0.13, 0.08, 0.08, 0.014), toonMat(0xf7f2e8), {
    outline: 0.007, pos: [0.04, 0.68, 0.18],
  });
  const t1LedMat = new THREE.MeshBasicMaterial({ color: 0xff5a36 });
  const t1Led = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), t1LedMat);
  t1Led.position.set(0.04, 0.70, 0.225);
  tPlug1.add(t1Led);

  // D. Chunky White & Coral Rice Cooker ("Magic Com") + 3 Rising Steam Puffs
  const riceCooker = new THREE.Group();
  scene.add(riceCooker);
  addToonMesh(riceCooker, new THREE.CylinderGeometry(0.165, 0.155, 0.25, 16), toonMat(0xf6f1e6), {
    outline: 0.010, pos: [0, 0.125, 0],
  });
  // Coral accent band & dome lid
  addToonMesh(riceCooker, new THREE.CylinderGeometry(0.168, 0.168, 0.055, 16), toonMat(0xd96b52), {
    outline: 0.007, pos: [0, 0.23, 0],
  });
  addToonMesh(riceCooker, new THREE.SphereGeometry(0.162, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), toonMat(0xf6f1e6), {
    outline: 0.009, pos: [0, 0.24, 0],
  });
  addToonMesh(riceCooker, bevelBox(0.11, 0.04, 0.05, 0.012), toonMat(0xc95a42), {
    outline: 0.006, pos: [0, 0.40, 0],
  });
  // Front switch & glowing COOK LED
  addToonMesh(riceCooker, bevelBox(0.09, 0.075, 0.03, 0.008), toonMat(0xded5c5), {
    outline: 0.005, pos: [0, 0.11, 0.158],
  });
  const cookLedMat = new THREE.MeshBasicMaterial({ color: 0xff5a2e });
  const cookLed = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), cookLedMat);
  cookLed.position.set(0, 0.135, 0.175);
  riceCooker.add(cookLed);

  const steamPuffs = [];
  const steamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.78 });
  for (let i = 0; i < 4; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), steamMat.clone());
    puff.position.set(0.06, 0.42, 0);
    riceCooker.add(puff);
    steamPuffs.push(puff);
  }

  // E. Rice Paddle ("centong nasi") held by Yoga in S08
  const ricePaddle = new THREE.Group();
  scene.add(ricePaddle);
  addToonMesh(ricePaddle, bevelBox(0.035, 0.17, 0.016, 0.007), toonMat(0xf8f5ef), {
    outline: 0.006, pos: [0, 0.06, 0],
  });
  addToonMesh(ricePaddle, bevelBox(0.088, 0.11, 0.016, 0.035), toonMat(0xf8f5ef), {
    outline: 0.006, pos: [0, 0.18, 0],
  });

  // F. Absurd 3-Stacked Leaning T-Plug Tower + Hot Glow + Jittering Sparks (appears t >= 29.85s!)
  const tPlugTower = new THREE.Group();
  outletCol.add(tPlugTower);
  tPlugTower.position.set(0.04, 0.72, 0.24);
  const hotGlowMat = new THREE.MeshBasicMaterial({ color: 0xff6229 });
  for (let i = 0; i < 3; i++) {
    const level = new THREE.Group();
    level.position.set((i % 2 === 0 ? 1 : -1) * 0.012, i * 0.105, i * 0.062);
    level.rotation.set(-0.08 * i, (i % 2 === 0 ? 0.12 : -0.14), (i % 2 === 0 ? -0.10 : 0.14));
    tPlugTower.add(level);
    addToonMesh(level, bevelBox(0.15, 0.09, 0.09, 0.016), toonMat(i === 2 ? 0xffe2d4 : 0xf7eee2), {
      outline: 0.008,
    });
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), hotGlowMat);
    led.position.set(0.04, 0.02, 0.052);
    level.add(led);
    // Dangling black plug cord stubs for absurd visual silhouette
    addToonMesh(level, bevelBox(0.045, 0.045, 0.055, 0.01), toonMat(0x2d3035), {
      outline: 0.005, pos: [-0.085, 0.0, 0.01],
    });
  }
  const sparkGroup = new THREE.Group();
  sparkGroup.position.set(0, 0.26, 0.19);
  tPlugTower.add(sparkGroup);
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffe857 });
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.028, 0), sparkMat);
    s.position.set(Math.cos(i * 1.25) * 0.08, Math.sin(i * 1.25) * 0.07, 0.02);
    sparkGroup.add(s);
  }
  const towerGlow = new THREE.PointLight(0xff6b2b, 0.0, 2.2, 1.5);
  towerGlow.position.set(1.06, 0.95, 0.42);
  scene.add(towerGlow);

  // G. Classic Side-Profile Electric Steam Iron ("Setrika", nose pointing +X toward T-plug tower!)
  const electricIron = new THREE.Group();
  scene.add(electricIron);
  // Metallic silver soleplate base + pointed front nose along +X
  addToonMesh(electricIron, bevelBox(0.24, 0.030, 0.13, 0.012), toonMat(0xcfd8e0), {
    outline: 0.008, pos: [0, 0.015, 0],
  });
  addToonMesh(electricIron, new THREE.ConeGeometry(0.064, 0.10, 4), toonMat(0xcfd8e0), {
    outline: 0.007, pos: [0.155, 0.016, 0], rot: [Math.PI / 4, 0, -Math.PI / 2],
  });
  // Angled mint-blue lower water-tank shell
  addToonMesh(electricIron, bevelBox(0.18, 0.065, 0.115, 0.022), toonMat(0x4ea3c9), {
    outline: 0.008, pos: [-0.02, 0.058, 0],
  });
  addToonMesh(electricIron, new THREE.ConeGeometry(0.054, 0.10, 4), toonMat(0x4ea3c9), {
    outline: 0.007, pos: [0.105, 0.052, 0], rot: [Math.PI / 4, 0, -Math.PI / 2],
  });
  // Raised curved white arched handle with clear air gap (rear post + top bar + front slope)
  addToonMesh(electricIron, bevelBox(0.042, 0.105, 0.055, 0.014), toonMat(0xedf4f8), {
    outline: 0.007, pos: [-0.088, 0.125, 0], rot: [0, 0, 0.18],
  });
  addToonMesh(electricIron, bevelBox(0.165, 0.036, 0.048, 0.014), toonMat(0xedf4f8), {
    outline: 0.007, pos: [-0.01, 0.168, 0], rot: [0, 0, -0.06],
  });
  addToonMesh(electricIron, bevelBox(0.040, 0.095, 0.050, 0.014), toonMat(0xedf4f8), {
    outline: 0.007, pos: [0.068, 0.122, 0], rot: [0, 0, -0.42],
  });
  // Small red temperature dial knob + rear dark cord stub (-X)
  addToonMesh(electricIron, new THREE.CylinderGeometry(0.022, 0.022, 0.026, 12), toonMat(0xe0483e), {
    outline: 0.005, pos: [-0.005, 0.10, 0],
  });
  addToonMesh(electricIron, bevelBox(0.09, 0.018, 0.018, 0.006), toonMat(0x2a2420), {
    outline: 0.004, pos: [-0.145, 0.055, 0], rot: [0, 0, -0.35],
  });

  // H. T-Shaped Pale-Blue Collared Dress Shirt on a Brown Coat Hanger ("kemeja lecek buat presentasi pagi")
  const wrinkledShirt = new THREE.Group();
  scene.add(wrinkledShirt);
  const hangerMat = toonMat(0x7c4f2e);
  // Coat hanger hook + sloped shoulders
  addToonMesh(wrinkledShirt, new THREE.TorusGeometry(0.028, 0.007, 6, 12, Math.PI * 1.35), toonMat(0xc5cdd4), {
    outline: 0, pos: [0, 0.125, 0], rot: [0, 0, -0.3], cast: false,
  });
  addToonMesh(wrinkledShirt, bevelBox(0.18, 0.018, 0.020, 0.006), hangerMat, {
    outline: 0.004, pos: [-0.075, 0.062, 0], rot: [0, 0, 0.34], cast: false,
  });
  addToonMesh(wrinkledShirt, bevelBox(0.18, 0.018, 0.020, 0.006), hangerMat, {
    outline: 0.004, pos: [0.075, 0.062, 0], rot: [0, 0, -0.34], cast: false,
  });
  // Shirt torso
  const shirtBlue = toonMat(0x98c2e8);
  addToonMesh(wrinkledShirt, bevelBox(0.26, 0.32, 0.045, 0.016), shirtBlue, {
    outline: 0.008, pos: [0, -0.12, 0],
  });
  // Two angled hanging short sleeves
  addToonMesh(wrinkledShirt, bevelBox(0.11, 0.13, 0.040, 0.014), shirtBlue, {
    outline: 0.007, pos: [-0.165, -0.02, 0], rot: [0, 0, -0.45],
  });
  addToonMesh(wrinkledShirt, bevelBox(0.11, 0.13, 0.040, 0.014), shirtBlue, {
    outline: 0.007, pos: [0.165, -0.02, 0], rot: [0, 0, 0.45],
  });
  // Crisp white V-collar flaps
  addToonMesh(wrinkledShirt, bevelBox(0.085, 0.055, 0.052, 0.010), toonMat(0xf4f8fc), {
    outline: 0.005, pos: [-0.045, 0.035, 0.004], rot: [0, 0, -0.40], cast: false,
  });
  addToonMesh(wrinkledShirt, bevelBox(0.085, 0.055, 0.052, 0.010), toonMat(0xf4f8fc), {
    outline: 0.005, pos: [0.045, 0.035, 0.004], rot: [0, 0, 0.40], cast: false,
  });
  // Button placket + 3 small dark buttons + wrinkle crease bars
  addToonMesh(wrinkledShirt, bevelBox(0.032, 0.27, 0.050, 0.006), toonMat(0xdceaf7), {
    outline: 0, pos: [0, -0.135, 0.004], cast: false,
  });
  for (const by of [-0.06, -0.14, -0.22]) {
    addToonMesh(wrinkledShirt, new THREE.CylinderGeometry(0.009, 0.009, 0.012, 8), toonMat(0x3a4d5f), {
      outline: 0, pos: [0, by, 0.030], rot: [Math.PI / 2, 0, 0], cast: false,
    });
  }
  addToonMesh(wrinkledShirt, bevelBox(0.11, 0.022, 0.050, 0.008), toonMat(0x759ec4), {
    outline: 0, pos: [-0.06, -0.11, 0.004], rot: [0, 0, -0.25], cast: false,
  });
  addToonMesh(wrinkledShirt, bevelBox(0.10, 0.022, 0.050, 0.008), toonMat(0x759ec4), {
    outline: 0, pos: [0.06, -0.21, 0.004], rot: [0, 0, 0.22], cast: false,
  });

  let lastMeterKey = '';
  let lastLapKey = '';

  function updateMeter(t) {
    const isAlarm = t >= 38.80 && t < 41.46;
    const isOff = t >= 41.46;
    const blinkOn = Math.floor(t * 7) % 2 === 0;
    const mode = isOff ? 'off' : (isAlarm ? (blinkOn ? 'alarm_on' : 'alarm_off') : (t > 30 ? 'low' : (t > 19 ? 'mid' : 'ok')));
    if (mode === lastMeterKey) return;
    lastMeterKey = mode;

    meterCtx.fillStyle = isOff ? '#1b1d24' : (isAlarm && blinkOn ? '#ff3a2d' : '#a8c67e');
    meterCtx.fillRect(0, 0, 256, 128);
    meterCtx.font = 'bold 52px monospace';
    meterCtx.textAlign = 'center';
    meterCtx.textBaseline = 'middle';
    if (isOff) {
      meterCtx.fillStyle = '#5e2e2e';
      meterCtx.fillText('OFF', 128, 64);
      meterLedMat.color.setHex(0x3a1c1c);
      meterAlarmLight.intensity = 0;
    } else if (isAlarm) {
      meterCtx.fillStyle = blinkOn ? '#fff8f0' : '#4a0c0a';
      meterCtx.fillText('00.00', 128, 48);
      meterCtx.font = 'bold 34px monospace';
      meterCtx.fillText('LOW kWh!', 128, 96);
      meterLedMat.color.setHex(blinkOn ? 0xff3b2f : 0x5c110d);
      meterAlarmLight.intensity = blinkOn ? 2.6 : 0.4;
    } else {
      meterCtx.fillStyle = '#1d2b16';
      const txt = mode === 'ok' ? '00.42' : (mode === 'mid' ? '00.18' : '00.04');
      meterCtx.fillText(txt, 128, 52);
      meterCtx.font = 'bold 28px monospace';
      meterCtx.fillText('kWh', 128, 96);
      meterLedMat.color.setHex(mode === 'low' ? 0xff8a2b : 0x2fd66e);
      meterAlarmLight.intensity = mode === 'low' ? 0.6 : 0;
    }
    meterTex.needsUpdate = true;
  }

  function updateLaptop(t) {
    const isOff = t >= 41.46;
    const key = isOff ? 'bat' : 'doc';
    if (key === lastLapKey) return;
    lastLapKey = key;
    if (isOff) {
      lapCtx.fillStyle = '#191d26';
      lapCtx.fillRect(0, 0, 256, 160);
      lapCtx.strokeStyle = '#ff5a4e';
      lapCtx.lineWidth = 6;
      lapCtx.strokeRect(72, 52, 102, 50);
      lapCtx.fillStyle = '#ff5a4e';
      lapCtx.fillRect(176, 66, 12, 22);
      lapCtx.fillRect(80, 60, 14, 34);
      lapCtx.font = 'bold 24px monospace';
      lapCtx.textAlign = 'center';
      lapCtx.fillText('4%', 128, 132);
      laptopGlow.color.setHex(0xff5a4e);
      laptopGlow.intensity = 0.45;
    } else {
      lapCtx.fillStyle = '#f7f9fc';
      lapCtx.fillRect(0, 0, 256, 160);
      lapCtx.fillStyle = '#3876a8';
      lapCtx.fillRect(0, 0, 256, 28);
      lapCtx.fillStyle = '#9aa8b8';
      for (let y = 46; y <= 130; y += 20) {
        lapCtx.fillRect(28, y, y === 106 ? 130 : 196, 10);
      }
      laptopGlow.color.setHex(0xd9efff);
      laptopGlow.intensity = 0.55;
    }
    lapTex.needsUpdate = true;
  }

  // Deterministic flicker profile synchronized with timeline lamp_flicker events
  const flickerSpans = [
    [36.82, 36.98, 0.25],
    [37.42, 37.58, 0.18],
    [38.08, 38.24, 0.12],
    [38.62, 38.80, 0.15],
    [39.06, 39.22, 0.22],
    [39.78, 39.96, 0.10],
    [40.48, 40.66, 0.14],
    [41.05, 41.22, 0.08],
  ];

  function getLightLevel(t) {
    if (t >= 41.46) return 0.0;
    let lvl = 1.0;
    for (const [a, b, minVal] of flickerSpans) {
      if (t >= a && t <= b) lvl = Math.min(lvl, minVal);
    }
    return lvl;
  }

  function updateKos(t) {
    const isBlackout = t >= 41.46;
    const lvl = getLightLevel(t);

    // Door opens in S01 (0..3.7s), slightly ajar in middle, swings open wide for Yoga exit (47.9..51.0s), then shuts (51.0..51.65s)
    let doorAng = -0.18;
    if (t < 3.70) doorAng = -1.12;
    else if (t < 47.70) doorAng = -0.16;
    else if (t < 48.35) doorAng = lerp(-0.16, -1.20, ss(seg(t, 47.70, 48.35)));
    else if (t < 51.05) doorAng = -1.20;
    else doorAng = lerp(-1.20, 0.0, ss(seg(t, 51.05, 51.65)));
    doorHinge.rotation.y = doorAng;

    // Window & bulb color transition
    winGlassMat.color.setHex(isBlackout ? 0x628bc4 : 0xffecd2);
    if (isBlackout) {
      bulbMat.color.setHex(0x3a475e);
    } else if (lvl < 0.5) {
      bulbMat.color.setHex(0x8e7c58);
    } else {
      bulbMat.color.setHex(0xfff5c9);
    }

    // Dynamic LCD displays
    updateMeter(t);
    updateLaptop(t);

    // Phone screen & flashlight
    const phoneOnFlash = t >= 42.55;
    phoneScreenMat.color.setHex(phoneOnFlash ? 0x8ef2b8 : (t < 4.5 ? 0xff5a4e : 0x45e082));
    flashLedMat.color.setHex(phoneOnFlash ? 0xfffce0 : 0x33383e);
    flashCone.visible = phoneOnFlash && t < 45.45;

    // Charger visible once plugged in
    chargerPlug.visible = t >= 4.50;

    // Mini fan appears at 7.55s, spins continuously, coasts down at blackout!
    miniFan.visible = t >= 7.55;
    if (t >= 7.55) {
      const spinT = t < 41.46 ? (t - 7.55) : (41.46 - 7.55) + 0.35 * (1 - Math.exp(-(t - 41.46) * 3.0));
      fanRotor.rotation.z = spinT * 26.0;
    }

    // T-Plug #1 appears with rice cooker at 18.80s
    tPlug1.visible = t >= 18.80;
    t1LedMat.color.setHex(isBlackout ? 0x3a201b : 0xff5a36);

    // Rice cooker steam animation
    const cooking = t >= 18.85 && t < 41.46;
    cookLedMat.color.setHex(cooking ? 0xff5a2e : 0x3a2824);
    for (let i = 0; i < steamPuffs.length; i++) {
      const p = steamPuffs[i];
      if (!cooking) {
        p.visible = false;
        continue;
      }
      p.visible = true;
      const phase = ((t * 1.15 + i * 0.25) % 1.0);
      p.position.set(
        0.04 + Math.sin(t * 3.2 + i * 1.7) * 0.055,
        0.41 + phase * 0.42,
        Math.cos(t * 2.5 + i * 1.3) * 0.035
      );
      const sc = 0.65 + phase * 0.95;
      p.scale.setScalar(sc);
      p.material.opacity = (1 - phase) * 0.72;
    }

    // 3-Stacked T-Plug Tower + Sparks
    tPlugTower.visible = t >= 29.85;
    if (tPlugTower.visible) {
      const sparkOn = t >= 31.80 && t < 41.48;
      sparkGroup.visible = sparkOn;
      if (sparkOn) {
        const pulse = 0.7 + 0.55 * Math.abs(Math.sin(t * 34));
        sparkGroup.scale.setScalar(pulse);
        sparkGroup.rotation.z = Math.floor(t * 24) * 0.65;
      }
      hotGlowMat.color.setHex(isBlackout ? 0x381e18 : 0xff6229);
      towerGlow.intensity = isBlackout ? 0 : (0.9 + 0.6 * Math.sin(t * 22));
    } else {
      towerGlow.intensity = 0;
    }

    return { isBlackout, lightLevel: lvl };
  }

  return {
    doorHinge,
    phoneProp,
    riceCooker,
    ricePaddle,
    electricIron,
    wrinkledShirt,
    updateKos,
    getLightLevel,
  };
}
