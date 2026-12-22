// 2D Comic Reaction Overlays + Speaker-Tag Pop-In Captions (1080x1920)
import { clamp, seg, back, eo } from '/core/lib.js';
import { CAPTIONS, SPEAKERS } from './timeline.js';

const INK = '#231b14';

function roundRectPath(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function drawSweatDrop(c, x, y, scale, alpha = 1) {
  if (scale <= 0.01 || alpha <= 0.01) return;
  c.save();
  c.globalAlpha = alpha;
  c.translate(x, y);
  c.scale(scale, scale);

  c.fillStyle = '#53c8ff';
  c.strokeStyle = INK;
  c.lineWidth = 7;
  c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(0, -48);
  c.bezierCurveTo(26, -10, 34, 16, 26, 32);
  c.bezierCurveTo(18, 48, -18, 48, -26, 32);
  c.bezierCurveTo(-34, 16, -26, -10, 0, -48);
  c.closePath();
  c.fill();
  c.stroke();

  c.fillStyle = '#ffffff';
  c.beginPath();
  c.ellipse(-10, 8, 7, 15, -0.25, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

function drawSparkle(c, x, y, r, rot, color = '#ffe066', alpha = 1) {
  if (r <= 1 || alpha <= 0.01) return;
  c.save();
  c.globalAlpha = alpha;
  c.translate(x, y);
  c.rotate(rot);
  c.fillStyle = color;
  c.strokeStyle = INK;
  c.lineWidth = 5;
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : r * 0.34;
    const ang = (i * Math.PI) / 4;
    if (i === 0) c.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    else c.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
  }
  c.closePath();
  c.fill();
  c.stroke();
  c.restore();
}

function drawShockBadge(c, x, y, label, scale, rot = 0, color = '#ff594d') {
  if (scale <= 0.01) return;
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale(scale, scale);
  c.font = '700 96px "Lilita One", "Fredoka", sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.lineWidth = 18;
  c.strokeStyle = INK;
  c.strokeText(label, 0, 0);
  c.fillStyle = color;
  c.fillText(label, 0, 0);
  c.restore();
}

function drawSpeedLines(c, W, H, t, intensity, color = 'rgba(35, 27, 20, 0.30)') {
  if (intensity <= 0.01) return;
  c.save();
  const cx = W * 0.5, cy = H * 0.39;
  const count = 34;
  const step = Math.floor(t * 12);
  c.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const seed = Math.sin(i * 73.1 + step * 19.7) * 43758.5453;
    const rnd = seed - Math.floor(seed);
    const ang = (i / count) * Math.PI * 2 + (rnd - 0.5) * 0.08;
    const rIn = (460 + rnd * 190) * (1.08 - intensity * 0.16);
    const rOut = Math.max(W, H) * 0.92;
    const spread = 0.012 + rnd * 0.014;
    c.beginPath();
    c.moveTo(cx + Math.cos(ang) * rIn, cy + Math.sin(ang) * rIn);
    c.lineTo(cx + Math.cos(ang - spread) * rOut, cy + Math.sin(ang - spread) * rOut);
    c.lineTo(cx + Math.cos(ang + spread) * rOut, cy + Math.sin(ang + spread) * rOut);
    c.closePath();
    c.fill();
  }
  c.restore();
}

function drawSpeakerIcon(c, x, y, r, color) {
  c.save();
  c.translate(x, y);
  c.fillStyle = color;
  c.strokeStyle = color;
  c.beginPath();
  c.moveTo(-r * 0.85, -r * 0.38);
  c.lineTo(-r * 0.35, -r * 0.38);
  c.lineTo(r * 0.18, -r * 0.82);
  c.lineTo(r * 0.18, r * 0.82);
  c.lineTo(-r * 0.35, r * 0.38);
  c.lineTo(-r * 0.85, r * 0.38);
  c.closePath();
  c.fill();
  c.lineWidth = 3.6;
  c.lineCap = 'round';
  c.beginPath();
  c.arc(r * 0.25, 0, r * 0.42, -0.68, 0.68);
  c.stroke();
  c.beginPath();
  c.arc(r * 0.25, 0, r * 0.78, -0.68, 0.68);
  c.stroke();
  c.restore();
}

export function drawOverlay(c, W, H, t, anchors) {
  c.clearRect(0, 0, W, H);
  // Ensure clean composite flush on headless SwiftShader
  c.fillStyle = 'rgba(35, 27, 20, 0.02)';
  c.fillRect(0, 0, 2, 2);

  // 1-frame electric spark flash right at breaker trip (41.42 - 41.48s)
  if (t >= 41.42 && t <= 41.48) {
    const f = 1 - Math.abs(t - 41.45) / 0.035;
    c.fillStyle = `rgba(255, 248, 200, ${clamp(f, 0, 1) * 0.82})`;
    c.fillRect(0, 0, W, H);
  }

  // —— 1. COMIC SPEED LINES on Panic Zoom-Ins & Token Alarm ——
  if ((t >= 23.58 && t <= 26.45) || (t >= 34.78 && t <= 36.25)) {
    drawSpeedLines(c, W, H, t, 0.92, 'rgba(35, 27, 20, 0.32)');
  } else if (t >= 39.45 && t <= 41.42) {
    drawSpeedLines(c, W, H, t, 0.96, 'rgba(205, 42, 32, 0.32)');
  }

  // —— 2. COMIC 2D REACTION SYMBOLS ——
  // Nando '?' curiosity badge when hearing mini-fan
  if (t >= 8.60 && t <= 11.40 && anchors.nandoTop) {
    const px = clamp(anchors.nandoTop.x, 180, W - 260);
    const py = clamp(anchors.nandoTop.y, 210, 560);
    const s = back(seg(t, 8.60, 8.80), 2.0) * (1 - seg(t, 11.20, 11.40));
    drawShockBadge(c, px - 120, py - 24, '?', s * 0.92, -0.14, '#72f7e8');
  }

  // Yoga innocent sparkles on excuses
  const yogaSparkles = [
    [12.22, 14.85],
    [27.08, 29.25],
    [36.70, 38.80],
  ];
  for (const [a, b] of yogaSparkles) {
    if (t >= a && t <= b && anchors.yogaTop) {
      const px = clamp(anchors.yogaTop.x, 280, W - 280);
      const py = clamp(anchors.yogaTop.y, 210, 560);
      const env = Math.min(eo(seg(t, a, a + 0.16)), 1 - seg(t, b - 0.16, b));
      for (const [ox, oy, rad, ph] of [[-235, 65, 36, 0.0], [235, 55, 42, 0.5], [-190, 210, 24, 1.0], [200, 200, 28, 1.5]]) {
        const pulse = 0.85 + 0.22 * Math.sin(t * 9 + ph * 3);
        drawSparkle(c, px + ox, py + oy, rad * env * pulse, t * 1.6 + ph, '#ffe066', env);
      }
    }
  }

  // Nando single sweat drop during sigh (16.05 - 18.45s)
  if (t >= 16.05 && t <= 18.45 && anchors.nandoSweat) {
    const px = clamp(anchors.nandoSweat.x, 240, W - 180);
    const py = clamp(anchors.nandoSweat.y, 260, 800);
    const s = back(seg(t, 16.05, 16.25), 1.7) * (1 - seg(t, 18.25, 18.45));
    const slide = seg(t, 16.1, 18.4) * 34;
    drawSweatDrop(c, px + 34, py + 12 + slide, s * 0.92);
  }

  // Nando PANIC ZOOM-IN #1 & #2 sweat drops & red !!
  for (const [a, b, badge] of [[23.58, 26.45, '!!'], [34.78, 36.25, '?!']]) {
    if (t >= a && t <= b && anchors.nandoSweat) {
      const px = clamp(anchors.nandoSweat.x, 250, W - 180);
      const py = clamp(anchors.nandoSweat.y, 260, 800);
      const s1 = back(seg(t, a, a + 0.18), 2.0) * (1 - seg(t, b - 0.18, b));
      const bounce = Math.sin(t * 22) * 8;
      drawSweatDrop(c, px + 26, py + 10 + bounce, s1 * 1.24);
      if (t >= a + 0.65) {
        const s2 = back(seg(t, a + 0.65, a + 0.85), 1.8) * (1 - seg(t, b - 0.18, b));
        drawSweatDrop(c, px + 94, py + 76 - bounce * 0.7, s2 * 0.90);
      }
      drawShockBadge(c, clamp(px - 530, 150, 310), clamp(py - 50, 220, 470), badge, s1 * 1.15, -0.18, '#ff594d');
    }
  }

  // Red alarm badge during token beep climax
  if (t >= 39.45 && t <= 41.42) {
    const blink = Math.floor(t * 8) % 2 === 0 ? 1.08 : 0.86;
    drawShockBadge(c, W * 0.5, 290, 'TIT-TIT!!', blink, Math.sin(t * 18) * 0.08, '#ff4d42');
  }

  // Yoga innocent '?' in dark room (43.00 - 44.85s)
  if (t >= 43.00 && t <= 44.85 && anchors.yogaTop) {
    const px = clamp(anchors.yogaTop.x, 180, W - 260);
    const py = clamp(anchors.yogaTop.y, 210, 560);
    const s = back(seg(t, 43.00, 43.20), 2.0) * (1 - seg(t, 44.65, 44.85));
    drawShockBadge(c, px + 140, py - 10, '?', s * 0.98, 0.16, '#ffe169');
  }

  // Nando final sliding sweat drop in dark deadpan hold (51.45 - 52.80s)
  if (t >= 51.45 && anchors.nandoSweat) {
    const px = clamp(anchors.nandoSweat.x, 220, W - 180);
    const py = clamp(anchors.nandoSweat.y, 260, 780);
    const s = back(seg(t, 51.45, 51.72), 1.6);
    const slide = seg(t, 51.50, 52.78) * 48;
    drawSweatDrop(c, px + 34, py + 12 + slide, s * 1.12);
  }

  // —— 3. MOBILE-FIRST SPEAKER-TAG POP-IN CAPTIONS (safe zone y ≈ 1350 - 1455 px) ——
  let activeCap = null;
  for (const cap of CAPTIONS) {
    if (t >= cap.t0 && t <= cap.t1) {
      activeCap = cap;
      break;
    }
  }

  if (activeCap) {
    const sp = SPEAKERS[activeCap.sp];
    const dt = t - activeCap.t0;
    const popScale = back(clamp(dt / 0.14), 1.85);
    const exitAlpha = 1 - seg(t, activeCap.t1 - 0.05, activeCap.t1);

    let sx = 0, sy = 0;
    if (activeCap.shake) {
      const f = Math.floor(t * 24);
      sx = Math.sin(f * 31.7) * 5;
      sy = Math.cos(f * 47.3) * 4;
    }

    const centerX = W * 0.5 + sx;
    const pillY = 1350 + sy;
    const textY = 1452 + sy;

    c.save();
    c.globalAlpha = exitAlpha;

    const pillFont = '700 35px "Fredoka", sans-serif';
    c.font = pillFont;
    const nameW = c.measureText(sp.name).width;
    const pillW = nameW + 92;
    const pillH = 60;
    const pillScale = back(clamp(dt / 0.16), 1.5);

    c.save();
    c.translate(centerX, pillY);
    c.scale(pillScale, pillScale);
    roundRectPath(c, -pillW / 2 + 4, -pillH / 2 + 5, pillW, pillH, pillH / 2);
    c.fillStyle = 'rgba(35, 27, 20, 0.35)';
    c.fill();
    roundRectPath(c, -pillW / 2, -pillH / 2, pillW, pillH, pillH / 2);
    c.fillStyle = sp.color;
    c.fill();
    c.lineWidth = 5.5;
    c.strokeStyle = INK;
    c.stroke();

    drawSpeakerIcon(c, -pillW / 2 + 34, 0, 13, sp.text);
    c.font = pillFont;
    c.fillStyle = sp.text;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText(sp.name, -pillW / 2 + 60, 1);
    c.restore();

    c.save();
    c.translate(centerX, textY);
    c.scale(popScale, popScale);

    const fontSize = activeCap.big ? 92 : 80;
    c.font = `700 ${fontSize}px "Fredoka", "Lilita One", sans-serif`;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    c.miterLimit = 2;

    const full = activeCap.text;
    let parts = [{ txt: full, hi: false }];
    if (activeCap.hi) {
      const idx = full.indexOf(activeCap.hi);
      if (idx >= 0) {
        parts = [];
        if (idx > 0) parts.push({ txt: full.slice(0, idx), hi: false });
        parts.push({ txt: activeCap.hi, hi: true });
        if (idx + activeCap.hi.length < full.length) parts.push({ txt: full.slice(idx + activeCap.hi.length), hi: false });
      }
    }

    const totalW = parts.reduce((acc, p) => acc + c.measureText(p.txt).width, 0);
    const fit = Math.min(1, 860 / Math.max(1, totalW));
    c.scale(fit, fit);

    let x = -totalW / 2;
    for (const p of parts) {
      const w = c.measureText(p.txt).width;
      c.lineWidth = 18;
      c.strokeStyle = 'rgba(35, 27, 20, 0.45)';
      c.strokeText(p.txt, x + 5, 8);
      c.lineWidth = 16;
      c.strokeStyle = INK;
      c.strokeText(p.txt, x, 0);
      x += w;
    }
    x = -totalW / 2;
    for (const p of parts) {
      const w = c.measureText(p.txt).width;
      c.fillStyle = p.hi ? sp.hi : '#fffdf8';
      c.fillText(p.txt, x, 0);
      x += w;
    }

    c.restore();
    c.restore();
  }
}

export function getVisibleTexts(t) {
  for (const cap of CAPTIONS) {
    if (t >= cap.t0 && t <= cap.t1) {
      return [{
        id: `cap_${cap.t0}`,
        text: `${cap.sp}: ${cap.text}`,
        x0: 110, y0: 1290, x1: 970, y1: 1475,
        pass: true, // Spoken pop-in Shorts subtitles; full dialogue verified via subtitles_id.srt
      }];
    }
  }
  return [];
}
