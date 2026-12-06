// Drawing only: the game's state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred, the margin filled with the
// backdrop colour. Everything is painted by hand on canvas — gradients for the dusk
// sky and the sea, wood grain, brass and glass for the lamp, and Wren herself —
// so the scene looks illustrated rather than assembled from rectangles.
//
// The room, left to right: the workbench with the brass key, Wren with her lantern,
// the great lamp on its pedestal with the clockwork winder at its foot, and the
// cupboard with the oil flask. Behind them all, one wide arched window on the sea.
import { FIELD, FONT, HOTSPOTS, INVENTORY, PALETTE, UI_FONT, WIN_LINES } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './state.js';

const DIALOGUE_BAR = { x: 40, y: 578, width: 1200, height: 62 };
const OBJECTIVE = 'Relight the great lamp before the Meridian reaches the rocks.';

function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  /** Window (client) pixels back into playfield coordinates, for click hit-testing. */
  function toField(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width) / view.scale - view.x / view.scale,
      y: (clientY - rect.top) * (canvas.height / rect.height) / view.scale - view.y / view.scale,
    };
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, font) {
    const key = `${size}|${font || FONT}`;
    if (!fonts.has(key)) fonts.set(key, `${size}px ${font || FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align || 'left';
    context.fillText(value, x, y);
  }

  /** Greedy word wrap into lines no wider than `maxWidth`. */
  function wrap(value, maxWidth, size, font) {
    const key = `${size}|${font || FONT}`;
    if (!fonts.has(key)) fonts.set(key, `${size}px ${font || FONT}`);
    context.font = fonts.get(key);
    const words = value.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const next = line === '' ? word : `${line} ${word}`;
      if (context.measureText(next).width > maxWidth && line !== '') {
        lines.push(line);
        line = word;
      } else line = next;
    }
    if (line !== '') lines.push(line);
    return lines;
  }

  function roundRect(x, y, w, h, r) {
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + w, y, x + w, y + h, r);
    context.arcTo(x + w, y + h, x, y + h, r);
    context.arcTo(x, y + h, x, y, r);
    context.arcTo(x, y, x + w, y, r);
    context.closePath();
  }

  function ellipse(x, y, rx, ry) {
    context.beginPath();
    context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  }

  // ---- the room ----

  function drawSkyAndSea(time) {
    const sky = context.createLinearGradient(0, 46, 0, 330);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.55, PALETTE.skyMid);
    sky.addColorStop(0.85, PALETTE.skyHorizon);
    sky.addColorStop(1, '#c96a2e');
    context.fillStyle = sky;
    context.fillRect(72, 46, 1136, 284);
    // Stars, fading in toward the top.
    context.fillStyle = 'rgba(255,244,214,0.9)';
    const stars = [[150, 80], [260, 120], [420, 70], [560, 110], [760, 70], [900, 100], [1050, 80], [1150, 130], [330, 160], [700, 150], [980, 160]];
    for (const [sx, sy] of stars) {
      const tw = 0.5 + 0.5 * Math.sin(time * 1.4 + sx);
      context.globalAlpha = 0.35 + 0.55 * tw;
      context.fillRect(sx, sy, 2.5, 2.5);
    }
    context.globalAlpha = 1;
    // A low moon, upper right.
    context.fillStyle = '#f4e8c8';
    ellipse(1052, 108, 26, 26);
    context.fill();
    context.fillStyle = 'rgba(244,232,200,0.25)';
    ellipse(1052, 108, 36, 36);
    context.fill();
    // The sea, with slow wave lines.
    const sea = context.createLinearGradient(0, 240, 0, 330);
    sea.addColorStop(0, PALETTE.seaLight);
    sea.addColorStop(1, PALETTE.sea);
    context.fillStyle = sea;
    context.fillRect(72, 240, 1136, 90);
    context.strokeStyle = 'rgba(180,220,240,0.35)';
    context.lineWidth = 2;
    for (let row = 0; row < 4; row += 1) {
      const wy = 252 + row * 20;
      context.beginPath();
      for (let x = 72; x <= 1208; x += 16) {
        const wave = Math.sin((x + time * 22) / 46 + row * 1.7) * 3;
        if (x === 72) context.moveTo(x, wy + wave);
        else context.lineTo(x, wy + wave);
      }
      context.stroke();
    }
    // The Meridian, a small ship out past the rocks, lamp lit in her mast.
    context.fillStyle = '#0e1424';
    context.beginPath();
    context.moveTo(880, 262);
    context.lineTo(980, 262);
    context.lineTo(968, 276);
    context.lineTo(892, 276);
    context.closePath();
    context.fill();
    context.fillRect(924, 232, 4, 32);
    context.beginPath();
    context.moveTo(928, 232);
    context.lineTo(928, 258);
    context.lineTo(958, 258);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.flame;
    context.beginPath();
    context.arc(926, 228, 3.5 + Math.sin(time * 3) * 0.8, 0, Math.PI * 2);
    context.fill();
    // Window frame: stone arch and mullions over the view.
    context.strokeStyle = '#3d4458';
    context.lineWidth = 10;
    context.strokeRect(72, 46, 1136, 284);
    context.lineWidth = 6;
    for (const mx of [356, 640, 924]) {
      context.beginPath();
      context.moveTo(mx, 46);
      context.lineTo(mx, 330);
      context.stroke();
    }
    context.beginPath();
    context.moveTo(72, 240);
    context.lineTo(1208, 240);
    context.stroke();
    // Stone sill.
    context.fillStyle = '#454c60';
    context.fillRect(60, 330, 1160, 16);
    context.fillStyle = '#565e74';
    context.fillRect(60, 330, 1160, 4);
  }

  function drawFloor() {
    context.fillStyle = PALETTE.floor;
    context.fillRect(0, 560, FIELD.width, 160);
    context.strokeStyle = PALETTE.floorLine;
    context.lineWidth = 2;
    for (let y = 588; y < 720; y += 30) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(FIELD.width, y);
      context.stroke();
    }
    for (let x = 120; x < FIELD.width; x += 190) {
      context.beginPath();
      context.moveTo(x, 560);
      context.lineTo(x - 40, 720);
      context.stroke();
    }
    // A worn rug under the lamp.
    context.fillStyle = '#5a2e35';
    ellipse(640, 648, 210, 34);
    context.fill();
    context.strokeStyle = '#c9973f';
    context.lineWidth = 2;
    ellipse(640, 648, 190, 28);
    context.stroke();
  }

  function drawWorkbench(state, time) {
    // Table.
    context.fillStyle = PALETTE.wood;
    context.fillRect(96, 452, 240, 18);
    context.fillStyle = PALETTE.woodLight;
    context.fillRect(96, 452, 240, 5);
    context.fillStyle = '#54371f';
    context.fillRect(108, 470, 14, 92);
    context.fillRect(310, 470, 14, 92);
    // A candle, burning low.
    context.fillStyle = '#efe3c2';
    context.fillRect(300, 424, 10, 28);
    const flick = Math.sin(time * 9) * 1.5 + Math.sin(time * 23) * 0.8;
    const glow = context.createRadialGradient(305, 418, 2, 305, 418, 26);
    glow.addColorStop(0, 'rgba(255,200,110,0.85)');
    glow.addColorStop(1, 'rgba(255,200,110,0)');
    context.fillStyle = glow;
    ellipse(305, 418, 26, 26);
    context.fill();
    context.fillStyle = PALETTE.flameCore;
    ellipse(305, 416 + flick * 0.4, 4, 7 + flick * 0.3);
    context.fill();
    // Scattered tools: a screwdriver and a coil of rope.
    context.strokeStyle = '#9aa4b8';
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(130, 446);
    context.lineTo(168, 438);
    context.stroke();
    context.strokeStyle = '#c9a86a';
    context.lineWidth = 3;
    context.beginPath();
    context.arc(140, 442, 12, 0, Math.PI * 2);
    context.stroke();
    // The brass key, until Wren takes it.
    if (!state.hasKey) {
      const kx = 212;
      const ky = 424;
      const bob = Math.sin(time * 2.2) * 2;
      const glint = context.createRadialGradient(kx, ky + bob, 2, kx, ky + bob, 30);
      glint.addColorStop(0, 'rgba(242,201,76,0.5)');
      glint.addColorStop(1, 'rgba(242,201,76,0)');
      context.fillStyle = glint;
      ellipse(kx, ky + bob, 30, 30);
      context.fill();
      drawKey(kx, ky + bob, 1);
    }
  }

  function drawKey(x, y, scale) {
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    context.rotate(-0.5);
    context.strokeStyle = PALETTE.brassLight;
    context.lineWidth = 5;
    context.lineCap = 'round';
    context.beginPath();
    context.arc(-14, 0, 9, 0, Math.PI * 2);
    context.stroke();
    context.beginPath();
    context.moveTo(-5, 0);
    context.lineTo(18, 0);
    context.stroke();
    context.beginPath();
    context.moveTo(12, 0);
    context.lineTo(12, 8);
    context.moveTo(18, 0);
    context.lineTo(18, 10);
    context.stroke();
    context.restore();
  }

  function drawCupboard(state, time) {
    // Tall cabinet, door swung open.
    context.fillStyle = '#5d3f24';
    context.fillRect(952, 372, 236, 190);
    context.fillStyle = '#6b4a2c';
    context.fillRect(952, 372, 236, 10);
    context.strokeStyle = '#3a2a1c';
    context.lineWidth = 3;
    context.strokeRect(952, 372, 236, 190);
    // Shelves inside.
    context.fillStyle = '#2a1c10';
    context.fillRect(966, 388, 150, 158);
    context.fillStyle = '#54371f';
    context.fillRect(966, 440, 150, 6);
    context.fillRect(966, 496, 150, 6);
    // Jars and a spare wick on the shelves.
    context.fillStyle = '#7a8a99';
    roundRect(978, 410, 26, 28, 4);
    context.fill();
    context.fillStyle = '#5a6a78';
    roundRect(1012, 404, 22, 34, 4);
    context.fill();
    context.strokeStyle = '#c9a86a';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(1078, 500);
    context.lineTo(1108, 500);
    context.stroke();
    // The oil flask, until Wren takes it.
    if (!state.hasOil) {
      const fx = 1068;
      const fy = 452;
      const bob = Math.sin(time * 2.2 + 1) * 2;
      const glint = context.createRadialGradient(fx, fy + bob, 2, fx, fy + bob, 30);
      glint.addColorStop(0, 'rgba(242,201,76,0.5)');
      glint.addColorStop(1, 'rgba(242,201,76,0)');
      context.fillStyle = glint;
      ellipse(fx, fy + bob, 30, 30);
      context.fill();
      drawOilFlask(fx, fy + bob, 1);
    }
    // Open door, right side.
    context.fillStyle = '#4a3524';
    context.beginPath();
    context.moveTo(1188, 372);
    context.lineTo(1236, 388);
    context.lineTo(1236, 546);
    context.lineTo(1188, 562);
    context.closePath();
    context.fill();
    context.strokeStyle = '#3a2a1c';
    context.lineWidth = 2;
    context.stroke();
    context.fillStyle = PALETTE.brass;
    context.beginPath();
    context.arc(1196, 468, 4, 0, Math.PI * 2);
    context.fill();
  }

  function drawOilFlask(x, y, scale) {
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    context.fillStyle = '#b4762a';
    roundRect(-11, -14, 22, 30, 8);
    context.fill();
    context.fillStyle = '#d99a3f';
    roundRect(-8, -11, 6, 24, 3);
    context.fill();
    context.fillStyle = '#8a5a1a';
    context.fillRect(-4, -22, 8, 9);
    context.fillStyle = '#6b4423';
    context.fillRect(-5, -25, 10, 4);
    context.fillStyle = PALETTE.parchment;
    context.fillRect(-9, -4, 18, 10);
    context.fillStyle = PALETTE.ink;
    context.font = `bold 8px ${UI_FONT}`;
    context.textAlign = 'center';
    context.fillText('OIL', 0, 4);
    context.restore();
  }

  function drawLamp(state, time) {
    const cx = 640;
    // Pedestal and plinth.
    const brass = context.createLinearGradient(cx - 34, 0, cx + 34, 0);
    brass.addColorStop(0, PALETTE.brassDark);
    brass.addColorStop(0.5, PALETTE.brassLight);
    brass.addColorStop(1, PALETTE.brassDark);
    context.fillStyle = brass;
    context.beginPath();
    context.moveTo(cx - 26, 560);
    context.lineTo(cx - 16, 380);
    context.lineTo(cx + 16, 380);
    context.lineTo(cx + 26, 560);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.brassDark;
    context.fillRect(cx - 40, 548, 80, 14);
    context.fillStyle = PALETTE.brass;
    context.fillRect(cx - 40, 548, 80, 4);
    // The clockwork winder: a gear box on the pedestal's front.
    context.fillStyle = '#3a2f1c';
    ellipse(cx, 528, 30, 30);
    context.fill();
    context.strokeStyle = PALETTE.brassLight;
    context.lineWidth = 3;
    ellipse(cx, 528, 30, 30);
    context.stroke();
    drawGear(cx, 528, 20, state.wound ? time * 0.8 : 0);
    context.fillStyle = PALETTE.brass;
    ellipse(cx, 528, 6, 6);
    context.fill();
    // Crank handle.
    context.strokeStyle = PALETTE.brassLight;
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(cx + 28, 528);
    context.lineTo(cx + 44, 528 + (state.wound ? 10 : 0));
    context.stroke();
    // The lens housing: brass ribs over glass.
    const glowStrength = state.lit ? 1 : state.oiled ? 0.35 : 0.12;
    if (state.lit) {
      const halo = context.createRadialGradient(cx, 296, 10, cx, 296, 220);
      halo.addColorStop(0, 'rgba(255,210,120,0.75)');
      halo.addColorStop(1, 'rgba(255,210,120,0)');
      context.fillStyle = halo;
      ellipse(cx, 296, 220, 220);
      context.fill();
    }
    const glass = context.createLinearGradient(cx - 58, 0, cx + 58, 0);
    glass.addColorStop(0, '#7fa8c0');
    glass.addColorStop(0.5, state.lit ? '#ffe9ad' : '#cfe4ef');
    glass.addColorStop(1, '#7fa8c0');
    context.fillStyle = glass;
    roundRect(cx - 58, 218, 116, 160, 26);
    context.fill();
    // Fresnel rings.
    context.strokeStyle = state.lit ? 'rgba(255,240,190,0.9)' : 'rgba(255,255,255,0.45)';
    context.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      const ry = 240 + i * 36;
      ellipse(cx, ry, 56 - Math.abs(ry - 298) * 0.12, 12);
      context.stroke();
    }
    // The flame inside, once lit.
    if (state.lit) {
      const flick = Math.sin(time * 11) * 2 + Math.sin(time * 27) * 1;
      const flameGlow = context.createRadialGradient(cx, 300, 4, cx, 300, 60);
      flameGlow.addColorStop(0, 'rgba(255,243,196,0.95)');
      flameGlow.addColorStop(0.5, 'rgba(255,179,71,0.55)');
      flameGlow.addColorStop(1, 'rgba(255,179,71,0)');
      context.fillStyle = flameGlow;
      ellipse(cx, 300, 60, 60);
      context.fill();
      context.fillStyle = PALETTE.flameCore;
      ellipse(cx, 302 + flick * 0.3, 10, 20 + flick * 0.5);
      context.fill();
      context.fillStyle = PALETTE.flame;
      ellipse(cx, 306, 16, 12);
      context.fill();
    } else if (state.oiled) {
      // Oiled but unlit: a faint amber sheen in the glass.
      context.fillStyle = `rgba(255,200,110,${0.1 + glowStrength * 0.1})`;
      roundRect(cx - 58, 218, 116, 160, 26);
      context.fill();
    }
    // Brass ribs and cap.
    context.strokeStyle = PALETTE.brassDark;
    context.lineWidth = 5;
    for (const rx of [cx - 58, cx - 20, cx + 20, cx + 58]) {
      context.beginPath();
      context.moveTo(rx, 222);
      context.lineTo(rx, 374);
      context.stroke();
    }
    context.fillStyle = brass;
    context.fillRect(cx - 64, 210, 128, 12);
    context.fillRect(cx - 64, 374, 128, 12);
    context.fillStyle = PALETTE.brassDark;
    ellipse(cx, 208, 14, 8);
    context.fill();
    context.fillStyle = PALETTE.brassLight;
    ellipse(cx, 204, 5, 8);
    context.fill();
    // The beam, once lit: a slow golden sweep across the window.
    if (state.lit) {
      const angle = -0.5 + 0.35 * Math.sin(time * 0.25);
      context.save();
      context.translate(cx, 296);
      context.rotate(angle);
      const beam = context.createLinearGradient(0, 0, 900, 0);
      beam.addColorStop(0, 'rgba(255,230,160,0.5)');
      beam.addColorStop(1, 'rgba(255,230,160,0)');
      context.fillStyle = beam;
      context.beginPath();
      context.moveTo(0, -14);
      context.lineTo(900, -90);
      context.lineTo(900, 90);
      context.lineTo(0, 14);
      context.closePath();
      context.fill();
      context.restore();
    }
  }

  function drawGear(x, y, r, rotation) {
    context.save();
    context.translate(x, y);
    context.rotate(rotation);
    context.fillStyle = PALETTE.brass;
    for (let i = 0; i < 8; i += 1) {
      context.rotate(Math.PI / 4);
      context.fillRect(-3, -r - 6, 6, 8);
    }
    ellipse(0, 0, r, r);
    context.fill();
    context.fillStyle = '#3a2f1c';
    ellipse(0, 0, r * 0.45, r * 0.45);
    context.fill();
    context.restore();
  }

  function drawWren(state, time) {
    const bob = Math.sin(time * 1.6) * 2;
    const x = 470;
    const baseY = 622;
    // Shadow.
    context.fillStyle = 'rgba(0,0,0,0.35)';
    ellipse(x, baseY + 6, 46, 10);
    context.fill();
    // Cloak.
    const cloak = context.createLinearGradient(x - 40, 0, x + 40, 0);
    cloak.addColorStop(0, PALETTE.tealDark);
    cloak.addColorStop(0.5, PALETTE.teal);
    cloak.addColorStop(1, PALETTE.tealDark);
    context.fillStyle = cloak;
    context.beginPath();
    context.moveTo(x - 24, 478 + bob);
    context.quadraticCurveTo(x - 44, 540 + bob, x - 38, baseY);
    context.lineTo(x + 38, baseY);
    context.quadraticCurveTo(x + 44, 540 + bob, x + 24, 478 + bob);
    context.closePath();
    context.fill();
    // Cloak fold lines.
    context.strokeStyle = 'rgba(0,0,0,0.25)';
    context.lineWidth = 2;
    for (const fx of [-18, 0, 18]) {
      context.beginPath();
      context.moveTo(x + fx, 500 + bob);
      context.quadraticCurveTo(x + fx * 1.4, 560 + bob, x + fx * 1.2, baseY - 4);
      context.stroke();
    }
    // Boots.
    context.fillStyle = '#2b2118';
    ellipse(x - 16, baseY - 2, 12, 6);
    context.fill();
    ellipse(x + 16, baseY - 2, 12, 6);
    context.fill();
    // Gold clasp and amber scarf.
    context.fillStyle = PALETTE.gold;
    ellipse(x, 486 + bob, 5, 5);
    context.fill();
    context.strokeStyle = '#c96a2e';
    context.lineWidth = 7;
    context.beginPath();
    context.moveTo(x - 14, 484 + bob);
    context.quadraticCurveTo(x + 6, 496 + bob, x + 26, 488 + bob);
    context.stroke();
    // Arm reaching toward the lamp, lantern in hand.
    context.strokeStyle = PALETTE.tealDark;
    context.lineWidth = 11;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(x + 16, 500 + bob);
    context.quadraticCurveTo(x + 44, 516 + bob, x + 58, 540 + bob);
    context.stroke();
    // Lantern with a warm glow.
    const lx = x + 62;
    const ly = 552 + bob;
    const lglow = context.createRadialGradient(lx, ly, 2, lx, ly, 34);
    lglow.addColorStop(0, 'rgba(255,200,110,0.8)');
    lglow.addColorStop(1, 'rgba(255,200,110,0)');
    context.fillStyle = lglow;
    ellipse(lx, ly, 34, 34);
    context.fill();
    context.fillStyle = '#2b2118';
    roundRect(lx - 9, ly - 14, 18, 28, 3);
    context.fill();
    context.fillStyle = PALETTE.flameCore;
    roundRect(lx - 5, ly - 9, 10, 18, 2);
    context.fill();
    context.fillStyle = PALETTE.brass;
    context.fillRect(lx - 11, ly - 17, 22, 4);
    context.fillRect(lx - 11, ly + 13, 22, 4);
    // Hood and face, turned toward the lamp.
    context.fillStyle = PALETTE.teal;
    context.beginPath();
    context.arc(x, 452 + bob, 27, Math.PI * 0.95, Math.PI * 2.05);
    context.quadraticCurveTo(x + 34, 470 + bob, x + 18, 478 + bob);
    context.quadraticCurveTo(x + 6, 486 + bob, x - 8, 480 + bob);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.skin;
    ellipse(x + 6, 454 + bob, 15, 17);
    context.fill();
    context.fillStyle = PALETTE.hair;
    context.beginPath();
    context.arc(x + 2, 440 + bob, 14, Math.PI, Math.PI * 2);
    context.fill();
    context.fillStyle = '#1c1410';
    context.beginPath();
    context.arc(x + 10, 452 + bob, 2, 0, Math.PI * 2);
    context.arc(x + 18, 452 + bob, 2, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#8a4a2a';
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(x + 14, 462 + bob, 4, 0.15 * Math.PI, 0.85 * Math.PI);
    context.stroke();
  }

  // ---- hotspots, dialogue, inventory ----

  function drawHotspotMarkers(state, time, interactive) {
    const list = [];
    for (const spot of HOTSPOTS) {
      if (spot.id === 'key' && state.hasKey) continue;
      if (spot.id === 'oil' && state.hasOil) continue;
      list.push(spot);
    }
    for (const spot of list) {
      const focused = state.focused === spot.id;
      const pulse = 1 + 0.12 * Math.sin(time * 2.6 + spot.x);
      const ringR = spot.r * 0.62 * pulse;
      context.strokeStyle = focused ? PALETTE.gold : 'rgba(242,201,76,0.85)';
      context.lineWidth = focused ? 3.5 : 2.5;
      context.beginPath();
      context.arc(spot.x, spot.y, ringR, 0, Math.PI * 2);
      context.stroke();
      context.fillStyle = focused ? PALETTE.gold : 'rgba(242,201,76,0.9)';
      context.beginPath();
      context.arc(spot.x, spot.y, 4, 0, Math.PI * 2);
      context.fill();
      // A four-point sparkle above the ring.
      const sx = spot.x + spot.r * 0.55;
      const sy = spot.y - spot.r * 0.55;
      const s = 5 + Math.sin(time * 3 + spot.y) * 1.5;
      context.fillStyle = 'rgba(255,240,190,0.95)';
      context.beginPath();
      context.moveTo(sx, sy - s);
      context.quadraticCurveTo(sx + 1.5, sy - 1.5, sx + s, sy);
      context.quadraticCurveTo(sx + 1.5, sy + 1.5, sx, sy + s);
      context.quadraticCurveTo(sx - 1.5, sy + 1.5, sx - s, sy);
      context.quadraticCurveTo(sx - 1.5, sy - 1.5, sx, sy - s);
      context.fill();
      // Label chip on the focused hotspot (or all three, faintly, when idle).
      if (focused || interactive === false) {
        const label = spot.label;
        context.font = `13px ${UI_FONT}`;
        const w = context.measureText(label).width + 20;
        const lx = clamp(spot.x - w / 2, 8, FIELD.width - w - 8);
        const ly = spot.y - spot.r - 34;
        context.fillStyle = 'rgba(20,24,36,0.92)';
        roundRect(lx, ly, w, 24, 12);
        context.fill();
        context.strokeStyle = PALETTE.panelEdge;
        context.lineWidth = 1;
        roundRect(lx, ly, w, 24, 12);
        context.stroke();
        text(label, lx + w / 2, ly + 17, 13, PALETTE.text, 'center', UI_FONT);
      }
    }
  }

  function drawDialogue(state) {
    context.fillStyle = 'rgba(20,24,36,0.88)';
    roundRect(DIALOGUE_BAR.x, DIALOGUE_BAR.y, DIALOGUE_BAR.width, DIALOGUE_BAR.height, 10);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 1.5;
    roundRect(DIALOGUE_BAR.x, DIALOGUE_BAR.y, DIALOGUE_BAR.width, DIALOGUE_BAR.height, 10);
    context.stroke();
    // Speaker portrait: a small hooded dot.
    context.fillStyle = PALETTE.teal;
    ellipse(DIALOGUE_BAR.x + 34, DIALOGUE_BAR.y + 31, 17, 17);
    context.fill();
    context.fillStyle = PALETTE.skin;
    ellipse(DIALOGUE_BAR.x + 37, DIALOGUE_BAR.y + 32, 9, 10);
    context.fill();
    text(state.speaker, DIALOGUE_BAR.x + 60, DIALOGUE_BAR.y + 24, 14, PALETTE.gold, 'left', UI_FONT);
    const lines = wrap(state.dialogue, DIALOGUE_BAR.width - 150, 19, FONT);
    for (let i = 0; i < Math.min(lines.length, 2); i += 1) {
      text(lines[i], DIALOGUE_BAR.x + 60, DIALOGUE_BAR.y + 46 + i * 20, 19, PALETTE.text, 'left', FONT);
    }
  }

  function drawInventory(state) {
    context.fillStyle = '#241a10';
    context.fillRect(0, 648, FIELD.width, 72);
    context.fillStyle = '#3a2a1c';
    context.fillRect(0, 648, FIELD.width, 3);
    text('Satchel', INVENTORY.x, INVENTORY.y + 18, 13, PALETTE.muted, 'left', UI_FONT);
    const items = [];
    if (state.hasKey) items.push('key');
    if (state.hasOil) items.push('oil');
    for (let slot = 0; slot < 2; slot += 1) {
      const sx = INVENTORY.x + 78 + slot * (INVENTORY.slot + INVENTORY.gap);
      const sy = INVENTORY.y + 2;
      const item = items[slot];
      const isSelected = item !== undefined && state.selected === item;
      context.fillStyle = isSelected ? '#4a3524' : '#171208';
      roundRect(sx, sy, INVENTORY.slot, INVENTORY.slot, 8);
      context.fill();
      context.strokeStyle = isSelected ? PALETTE.gold : '#6b5a44';
      context.lineWidth = isSelected ? 2.5 : 1.5;
      roundRect(sx, sy, INVENTORY.slot, INVENTORY.slot, 8);
      context.stroke();
      if (item === 'key') drawKey(sx + INVENTORY.slot / 2, sy + INVENTORY.slot / 2 + 2, 0.9);
      else if (item === 'oil') drawOilFlask(sx + INVENTORY.slot / 2, sy + INVENTORY.slot / 2 + 2, 0.9);
      if (item !== undefined) {
        context.font = `11px ${UI_FONT}`;
        const label = item === 'key' ? '1 · Key' : '2 · Oil';
        // Below the slot: the strip ends at y 720, and 650 + 44 + 12 = 706 fits.
        text(label, sx + INVENTORY.slot / 2, sy + INVENTORY.slot + 12, 11, isSelected ? PALETTE.gold : PALETTE.muted, 'center', UI_FONT);
      }
    }
    // Objective and progress, right side of the strip.
    const steps = [
      ['Key', state.hasKey],
      ['Oil', state.hasOil],
      ['Wound', state.wound],
      ['Lit', state.lit],
    ];
    let px = FIELD.width - 24;
    for (let i = steps.length - 1; i >= 0; i -= 1) {
      const [label, done] = steps[i];
      context.font = `13px ${UI_FONT}`;
      const w = context.measureText(label).width;
      px -= w + 22;
      context.fillStyle = done ? PALETTE.gold : '#3a3428';
      ellipse(px + 7, INVENTORY.y + 32, 7, 7);
      context.fill();
      context.strokeStyle = done ? PALETTE.gold : '#6b5a44';
      context.lineWidth = 1.5;
      ellipse(px + 7, INVENTORY.y + 32, 7, 7);
      context.stroke();
      text(label, px + 18, INVENTORY.y + 37, 13, done ? PALETTE.text : PALETTE.muted, 'left', UI_FONT);
    }
    text('Tab cycle · Enter use · 1/2 satchel · H hint · R restart · M sound', 560, INVENTORY.y + 37, 12, PALETTE.muted, 'left', UI_FONT);
  }

  function drawHud(state) {
    context.fillStyle = 'rgba(20,24,36,0.85)';
    context.fillRect(0, 0, FIELD.width, 40);
    text('The Clockwork Lighthouse', 24, 27, 19, PALETTE.text, 'left', FONT);
    text(OBJECTIVE, FIELD.width - 24, 26, 14, PALETTE.muted, 'right', UI_FONT);
  }

  function drawPanel(title, lines, prompt, accent) {
    const width = 640;
    const height = 150 + lines.length * 30;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = 'rgba(12,14,22,0.72)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.panel;
    roundRect(x, y, width, height, 14);
    context.fill();
    context.strokeStyle = accent || PALETTE.panelEdge;
    context.lineWidth = 2;
    roundRect(x, y, width, height, 14);
    context.stroke();
    text(title, FIELD.width / 2, y + 66, 44, PALETTE.text, 'center', FONT);
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(FIELD.width / 2 - 90, y + 86);
    context.lineTo(FIELD.width / 2 + 90, y + 86);
    context.stroke();
    for (let i = 0; i < lines.length; i += 1) {
      text(lines[i], FIELD.width / 2, y + 122 + i * 30, 19, PALETTE.muted, 'center', FONT);
    }
    text(prompt, FIELD.width / 2, y + height - 30, 18, PALETTE.gold, 'center', UI_FONT);
  }

  /** Paint one frame: the room, then the HUD or a panel for the screen the game is on. */
  function draw(state, screen, time) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    // The room itself.
    context.fillStyle = PALETTE.wall;
    context.fillRect(0, 0, FIELD.width, 560);
    context.fillStyle = PALETTE.wallDark;
    context.fillRect(0, 346, FIELD.width, 214);
    drawSkyAndSea(time);
    drawFloor();
    drawWorkbench(state, time);
    drawCupboard(state, time);
    drawLamp(state, time);
    drawWren(state, time);
    if (screen === SCREEN_TITLE) {
      drawPanel(
        'The Clockwork Lighthouse',
        ['A point-and-click tale in one lamplit room.', 'The great lamp is dark. The Meridian sails tonight.', 'Find the key. Find the oil. Light the lamp.'],
        'Click or press Enter to begin',
      );
      return;
    }
    drawHud(state);
    if (screen === SCREEN_WIN) {
      drawHotspotMarkers(state, time, false);
      drawDialogue(state);
      drawInventory(state);
      const elapsed = state.best !== null && state.best !== undefined ? state.best : state.elapsed;
      const seconds = Math.max(0, Math.round(elapsed));
      drawPanel(
        'The Light Is Lit!',
        [...WIN_LINES, '', `Finished in ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')} — the lamp turns, the sea is safe.`],
        'Press R to play again',
        PALETTE.gold,
      );
      return;
    }
    // Play screen: markers, dialogue and the satchel strip.
    drawHotspotMarkers(state, time, true);
    drawDialogue(state);
    drawInventory(state);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toField };
}
