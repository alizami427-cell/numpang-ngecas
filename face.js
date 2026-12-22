// Procedural 2D expressive cartoon face renderer (CanvasTexture glued to 3D blocky heads)
// Roles: 'nando' (youthful student with thin modern rectangular glasses) & 'yoga' (clean innocent face)
import * as THREE from 'three';

const INK = '#231b14';

export class FaceRig {
  constructor({ skin = '#d9a276', blush = 'rgba(235, 118, 96, 0.36)', browColor = '#231b14', role = 'yoga' } = {}) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 512;
    this.canvas.height = 512;
    this.ctx = this.canvas.getContext('2d');
    this.skin = skin;
    this.blush = blush;
    this.browColor = browColor;
    this.role = role;

    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.minFilter = THREE.LinearFilter;
    this.tex.magFilter = THREE.LinearFilter;

    this.mat = new THREE.MeshBasicMaterial({
      map: this.tex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    this.lastKey = '';
  }

  draw(state) {
    const {
      expr = 'neutral',
      mouthOpen = 0,
      blink = 0,
      lookX = 0,
      lookY = 0,
      gloom = 0,
      gleam = 0,
    } = state;

    const qOpen = Math.round(mouthOpen * 20) / 20;
    const qBlink = Math.round(blink * 10) / 10;
    const qLX = Math.round(lookX * 10) / 10;
    const qLY = Math.round(lookY * 10) / 10;
    const qGloom = Math.round(gloom * 10) / 10;
    const qGleam = Math.round(gleam * 10) / 10;
    const key = `${expr}|${qOpen}|${qBlink}|${qLX}|${qLY}|${qGloom}|${qGleam}`;
    if (key === this.lastKey) return;
    this.lastKey = key;

    const c = this.ctx;
    c.clearRect(0, 0, 512, 512);

    const isNando = this.role === 'nando';

    // Forehead dread/gloom lines for panic or deadpan exhaustion
    if (qGloom > 0.01) {
      const grad = c.createLinearGradient(0, 20, 0, 215);
      grad.addColorStop(0, `rgba(42, 56, 92, ${0.40 * qGloom})`);
      grad.addColorStop(0.65, `rgba(42, 56, 92, ${0.14 * qGloom})`);
      grad.addColorStop(1, 'rgba(42, 56, 92, 0)');
      c.fillStyle = grad;
      c.fillRect(24, 20, 464, 195);
      c.strokeStyle = `rgba(35, 27, 20, ${0.28 * qGloom})`;
      c.lineWidth = 3.2;
      c.lineCap = 'round';
      for (let x = 74; x <= 438; x += 30) {
        c.beginPath();
        c.moveTo(x, 36);
        c.lineTo(x, 86 + ((x * 13) % 34));
        c.stroke();
      }
    }

    // Cheek blush
    if (['innocent', 'smug', 'zen', 'panic', 'horror'].includes(expr)) {
      c.fillStyle = (expr === 'panic' || expr === 'horror') ? 'rgba(232, 92, 78, 0.28)' : this.blush;
      for (const cx of [108, 404]) {
        c.beginPath();
        c.ellipse(cx, 312, 40, 21, 0, 0, Math.PI * 2);
        c.fill();
      }
    }

    // —— EYES ——
    const eyeY = 236;
    const leftX = 166;
    const rightX = 346;

    const drawSingleEye = (cx, side) => {
      c.save();
      c.translate(cx, eyeY);

      if (qBlink > 0.65) {
        c.strokeStyle = INK;
        c.lineWidth = 13;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-42, 6);
        c.quadraticCurveTo(0, 16, 42, 6);
        c.stroke();
        c.restore();
        return;
      }

      if (expr === 'zen') {
        c.strokeStyle = INK;
        c.lineWidth = 14;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-42, 12);
        c.quadraticCurveTo(0, -30, 42, 12);
        c.stroke();
        c.restore();
        return;
      }

      // Tired under-eye bags for exhausted Nando
      if (expr === 'exhausted') {
        c.strokeStyle = 'rgba(72, 54, 48, 0.48)';
        c.lineWidth = 6.5;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-36, 54);
        c.quadraticCurveTo(0, 68, 36, 54);
        c.stroke();
      }

      let rx = isNando ? 43 : 46;
      let ry = isNando ? 50 : 54;
      if (expr === 'wide' || expr === 'panic' || expr === 'horror') { rx = 52; ry = 63; }
      else if (expr === 'shock') { rx = 49; ry = 58; }
      else if (expr === 'deadpan' || expr === 'suspicious' || expr === 'exhausted') { rx = 44; ry = 44; }
      else if (expr === 'innocent') { rx = 47; ry = 56; }
      else if (expr === 'smug') { rx = 43; ry = 46; }

      c.fillStyle = '#fffdf8';
      c.strokeStyle = INK;
      c.lineWidth = 10;
      c.beginPath();
      c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      c.fill();

      c.save();
      c.beginPath();
      c.ellipse(0, 0, rx - 3, ry - 3, 0, 0, Math.PI * 2);
      c.clip();

      let prx = isNando ? 20 : 23;
      let pry = isNando ? 25 : 28;
      let px = qLX * 16;
      let py = qLY * 12;
      if (expr === 'panic' || expr === 'horror') {
        prx = 11; pry = 12;
      } else if (expr === 'shock') {
        prx = 13; pry = 15;
      } else if (expr === 'deadpan' || expr === 'exhausted' || expr === 'suspicious') {
        prx = 19; pry = 21; py += 6;
      } else if (expr === 'innocent') {
        prx = 26; pry = 30;
      }

      c.fillStyle = INK;
      c.beginPath();
      c.ellipse(px, py, prx, pry, 0, 0, Math.PI * 2);
      c.fill();

      if (expr !== 'horror') {
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(px - prx * 0.34, py - pry * 0.34, Math.max(4.5, prx * 0.36), 0, Math.PI * 2);
        c.fill();
        if (expr !== 'panic') {
          c.beginPath();
          c.arc(px + prx * 0.30, py + pry * 0.34, Math.max(2.5, prx * 0.18), 0, Math.PI * 2);
          c.fill();
        }
      }

      let topLid = -ry - 12;
      if (expr === 'deadpan') topLid = -6;
      else if (expr === 'exhausted') topLid = 4;
      else if (expr === 'suspicious') topLid = side === -1 ? -16 : 4;
      else if (expr === 'smug') topLid = -15;
      else if (expr === 'annoyed') topLid = -10;
      if (qBlink > 0.15) topLid = Math.max(topLid, -ry + qBlink * (ry * 1.9));

      if (topLid > -ry) {
        c.fillStyle = this.skin;
        c.fillRect(-rx - 10, -ry - 12, (rx + 10) * 2, topLid + ry + 12);
        c.strokeStyle = INK;
        c.lineWidth = 10;
        c.beginPath();
        c.moveTo(-rx - 6, topLid);
        c.lineTo(rx + 6, topLid);
        c.stroke();
      }

      if (expr === 'smug' || expr === 'annoyed') {
        const botLid = ry - 12;
        c.fillStyle = this.skin;
        c.fillRect(-rx - 10, botLid, (rx + 10) * 2, 30);
        c.strokeStyle = INK;
        c.lineWidth = 8;
        c.beginPath();
        c.moveTo(-rx - 6, botLid);
        c.lineTo(rx + 6, botLid);
        c.stroke();
      }
      c.restore();

      c.strokeStyle = INK;
      c.lineWidth = 10;
      c.beginPath();
      c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      c.stroke();

      c.restore();
    };

    drawSingleEye(leftX, -1);
    drawSingleEye(rightX, 1);

    // —— NANDO'S THIN MODERN RECTANGULAR STUDENT GLASSES ——
    if (isNando) {
      c.save();
      const fw = 126, fh = 104, fr = 24;
      const rrPath = (cx, cy, w, h, r) => {
        const x = cx - w / 2, y = cy - h / 2;
        c.beginPath();
        c.moveTo(x + r, y);
        c.arcTo(x + w, y, x + w, y + h, r);
        c.arcTo(x + w, y + h, x, y + h, r);
        c.arcTo(x, y + h, x, y, r);
        c.arcTo(x, y, x + w, y, r);
        c.closePath();
      };
      for (const gx of [leftX, rightX]) {
        c.save();
        rrPath(gx, eyeY + 2, fw - 4, fh - 4, fr - 2);
        c.clip();
        const alpha = qGleam > 0.05 ? 0.42 * qGleam : 0.12;
        c.fillStyle = `rgba(235, 248, 255, ${alpha})`;
        c.beginPath();
        c.moveTo(gx - 52, eyeY - 60);
        c.lineTo(gx - 28, eyeY - 60);
        c.lineTo(gx + 22, eyeY + 60);
        c.lineTo(gx - 2, eyeY + 60);
        c.closePath();
        c.fill();
        c.restore();
      }
      c.strokeStyle = '#2d2420';
      c.lineWidth = 7.5;
      for (const gx of [leftX, rightX]) {
        rrPath(gx, eyeY + 2, fw, fh, fr);
        c.stroke();
      }
      // Subtle nose bridge & thin temple arms
      c.beginPath();
      c.moveTo(leftX + fw / 2, eyeY - 4);
      c.quadraticCurveTo(256, eyeY - 12, rightX - fw / 2, eyeY - 4);
      c.moveTo(46, eyeY - 10);
      c.lineTo(leftX - fw / 2, eyeY - 4);
      c.moveTo(rightX + fw / 2, eyeY - 4);
      c.lineTo(466, eyeY - 10);
      c.stroke();
      c.restore();
    }

    // —— EYEBROWS (explicitly outer vs inner per side so worried & angry never flip) ——
    c.strokeStyle = this.browColor;
    c.lineWidth = isNando ? 15 : 14;
    c.lineCap = 'round';
    const browBaseY = isNando ? eyeY - 96 : eyeY - 84;
    const drawBrow = (cx, side) => {
      c.save();
      c.translate(cx, browBaseY);
      // side === -1 (left eye): -46 is outer, +46 is inner
      // side === +1 (right eye): -46 is inner, +46 is outer
      let yOut = -4, yIn = -4, cy = -18;
      if (expr === 'annoyed') {
        yOut = -16; yIn = 18; cy = 4;      // V-shape determined/annoyed
      } else if (expr === 'suspicious') {
        if (side === -1) { yOut = 8; yIn = 6; cy = 0; }
        else { yOut = -18; yIn = -22; cy = -36; }
      } else if (expr === 'deadpan') {
        yOut = 14; yIn = 14; cy = 12;
      } else if (expr === 'exhausted') {
        yOut = 18; yIn = -4; cy = 4;       // drooping outer, tired
      } else if (expr === 'wide' || expr === 'shock') {
        yOut = -24; yIn = -24; cy = -44;
      } else if (expr === 'panic' || expr === 'horror') {
        yOut = 10; yIn = -26; cy = -22;    // inverted-V terrified!
      } else if (expr === 'innocent' || expr === 'zen') {
        yOut = -12; yIn = -16; cy = -32;   // warm open raised brows
      } else if (expr === 'smug') {
        yOut = -10; yIn = -14; cy = -26;
      }
      const y0 = side === -1 ? yOut : yIn;
      const y1 = side === -1 ? yIn : yOut;
      c.beginPath();
      c.moveTo(-46, y0);
      c.quadraticCurveTo(0, cy, 46, y1);
      c.stroke();
      c.restore();
    };
    drawBrow(leftX, -1);
    drawBrow(rightX, 1);

    // Subtle nose tick
    c.strokeStyle = 'rgba(35, 27, 20, 0.36)';
    c.lineWidth = 6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(252, 290);
    c.quadraticCurveTo(264, 300, 250, 307);
    c.stroke();

    // —— MOUTH ——
    c.save();
    c.translate(256, 370);

    const open = qOpen;
    const isBigYell = expr === 'panic' || expr === 'horror';
    const isHappy = ['innocent', 'smug', 'zen'].includes(expr);
    const isShock = expr === 'shock' || expr === 'wide';

    if (isBigYell) {
      const yellOpen = Math.max(open, expr === 'horror' ? 0.68 : 0.46);
      const mw = 70 + yellOpen * 30;
      const mh = 36 + yellOpen * 46;
      // Terrified scream frown-arch (corners droop sharply down, NOT a smiling D-shape!)
      const traceScream = () => {
        c.beginPath();
        c.moveTo(-mw, mh * 0.35);
        c.quadraticCurveTo(0, -mh * 0.95, mw, mh * 0.35);
        c.quadraticCurveTo(mw * 0.55, mh * 0.72, 0, mh * 0.42);
        c.quadraticCurveTo(-mw * 0.55, mh * 0.72, -mw, mh * 0.35);
        c.closePath();
      };
      c.fillStyle = '#5a1a1d';
      traceScream();
      c.fill();

      c.save();
      traceScream();
      c.clip();
      // Upper clenched-panic teeth strip along top arch
      c.fillStyle = '#fffdf8';
      c.beginPath();
      c.moveTo(-mw, mh * 0.25);
      c.quadraticCurveTo(0, -mh * 0.98, mw, mh * 0.25);
      c.lineTo(mw, -mh * 0.02);
      c.quadraticCurveTo(0, -mh * 0.54, -mw, -mh * 0.02);
      c.closePath();
      c.fill();
      if (expr === 'horror') {
        // Lower clenched teeth bar on max horror
        c.beginPath();
        c.moveTo(-mw, mh * 0.62);
        c.quadraticCurveTo(0, mh * 0.14, mw, mh * 0.62);
        c.lineTo(mw, mh * 0.85);
        c.lineTo(-mw, mh * 0.85);
        c.closePath();
        c.fill();
      } else {
        // Trembling tongue arch at bottom center on panic yell
        c.fillStyle = '#e56f73';
        c.beginPath();
        c.ellipse(0, mh * 0.42, mw * 0.46, mh * 0.32, 0, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();

      c.strokeStyle = INK;
      c.lineWidth = 10;
      c.lineJoin = 'round';
      traceScream();
      c.stroke();
    } else if (open > 0.10) {
      const mw = 38 + open * 34;
      const mh = 16 + open * 36;
      c.fillStyle = '#5e2022';
      c.strokeStyle = INK;
      c.lineWidth = 10;
      c.beginPath();
      if (isHappy) {
        c.moveTo(-mw, -mh * 0.30);
        c.quadraticCurveTo(0, -mh * 0.10, mw, -mh * 0.30);
        c.quadraticCurveTo(mw * 0.86, mh * 0.92, 0, mh * 0.92);
        c.quadraticCurveTo(-mw * 0.86, mh * 0.92, -mw, -mh * 0.30);
      } else {
        c.ellipse(0, 4, mw * 0.82, mh * 0.72, 0, 0, Math.PI * 2);
      }
      c.closePath();
      c.fill();

      c.save();
      c.clip();
      if (open > 0.34) {
        c.fillStyle = '#fffdf8';
        c.fillRect(-mw, -mh, mw * 2, mh * 0.50);
      }
      c.fillStyle = '#e56f73';
      c.beginPath();
      c.ellipse(0, mh * 0.60, mw * 0.48, mh * 0.40, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();

      c.strokeStyle = INK;
      c.lineWidth = 10;
      c.stroke();
    } else {
      c.strokeStyle = INK;
      c.lineWidth = 11;
      c.lineCap = 'round';
      if (isHappy) {
        c.beginPath();
        c.moveTo(-46, -4);
        c.quadraticCurveTo(0, 34, 48, -6);
        c.stroke();
      } else if (isShock) {
        c.fillStyle = '#5e2022';
        c.beginPath();
        c.ellipse(0, 6, 20, 24, 0, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      } else if (expr === 'exhausted') {
        c.beginPath();
        c.moveTo(-36, 16);
        c.quadraticCurveTo(0, -2, 36, 16);
        c.stroke();
      } else if (expr === 'annoyed' || expr === 'deadpan') {
        c.beginPath();
        c.moveTo(-40, 8);
        c.quadraticCurveTo(0, 2, 40, 10);
        c.stroke();
      } else if (expr === 'suspicious') {
        c.beginPath();
        c.moveTo(-36, 12);
        c.quadraticCurveTo(10, 4, 42, -6);
        c.stroke();
      } else {
        c.beginPath();
        c.moveTo(-36, 4);
        c.quadraticCurveTo(0, 16, 38, 2);
        c.stroke();
      }
    }
    c.restore();

    this.tex.needsUpdate = true;
  }
}
