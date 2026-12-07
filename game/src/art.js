// art.js — every picture in "Bioskop Terakhir" is drawn in code.
// Painted scenes with one clear focal point each, and characters that
// read by silhouette: Nara's yellow scarf, Darma's grey hair and brown
// coat, Sinta's pink dress and bun, Dimas's small teal frame, Moli's
// orange curl. No image files, no network.

import { CONFIG } from './config.js';
import { jitter } from './random.js';

const P = CONFIG.palette;

// ---- small drawing helpers ------------------------------------------------

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wall(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, CONFIG.height);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
}

function floorBoards(ctx, y, colorA, colorB) {
  ctx.fillStyle = colorA;
  ctx.fillRect(0, y, CONFIG.width, CONFIG.height - y);
  ctx.fillStyle = colorB;
  for (let x = 0; x < CONFIG.width; x += 90) {
    ctx.fillRect(x, y, 2, CONFIG.height - y);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, y, CONFIG.width, 4);
}

function pictureFrame(ctx, x, y, w, h, title, accent) {
  ctx.fillStyle = P.brass;
  ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
  ctx.fillStyle = P.paper;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = accent;
  ctx.fillRect(x + 10, y + 10, w - 20, h - 50);
  ctx.fillStyle = P.ink;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, x + w / 2, y + h - 14);
}

function doorShape(ctx, x, y, w, h, color, label) {
  ctx.fillStyle = P.brass;
  ctx.fillRect(x - 5, y - 5, w + 10, h + 5);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(x + 12, y + 12, w - 24, h - 24);
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.arc(x + w - 22, y + h / 2, 6, 0, Math.PI * 2);
  ctx.fill();
  if (label) {
    ctx.fillStyle = P.cream;
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y - 12);
  }
}

// ---- characters -----------------------------------------------------------
// All figures stand on the floor line y, drawn from the feet up, about
// 150 px tall (Dimas 105, Moli lying down). `bob` is a small idle offset.

export function drawNara(ctx, x, y, bob = 0, walking = false, dir = 1) {
  const legSwing = walking ? Math.sin(Date.now() / 90) * 8 : 0;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(dir, 1);
  // legs
  ctx.strokeStyle = '#2c1f1a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -52);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(6, -52);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();
  // dress (teal, Nara's own colour)
  ctx.fillStyle = '#1f6f6b';
  ctx.beginPath();
  ctx.moveTo(-16, -52);
  ctx.lineTo(16, -52);
  ctx.lineTo(24, -6);
  ctx.lineTo(-24, -6);
  ctx.closePath();
  ctx.fill();
  // arms
  ctx.strokeStyle = '#1f6f6b';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-14, -92);
  ctx.lineTo(-24, -58);
  ctx.moveTo(14, -92);
  ctx.lineTo(24, -58);
  ctx.stroke();
  // head + hair
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath();
  ctx.arc(0, -108, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c1f1a';
  ctx.beginPath();
  ctx.arc(0, -112, 15, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-15, -112, 6, 34);
  ctx.fillRect(9, -112, 6, 34);
  // yellow scarf — the silhouette mark
  ctx.fillStyle = P.brassLight;
  ctx.fillRect(-13, -96, 26, 7);
  ctx.fillRect(6, -92, 8, 22);
  ctx.restore();
}

export function drawDarma(ctx, x, y, bob = 0) {
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-7, -54);
  ctx.lineTo(-7, 0);
  ctx.moveTo(7, -54);
  ctx.lineTo(7, 0);
  ctx.stroke();
  // brown coat
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.moveTo(-18, -54);
  ctx.lineTo(18, -54);
  ctx.lineTo(26, 0);
  ctx.lineTo(-26, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-15, -96);
  ctx.lineTo(-26, -60);
  ctx.moveTo(15, -96);
  ctx.lineTo(26, -60);
  ctx.stroke();
  // head, grey hair, moustache
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(0, -110, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8d8d8';
  ctx.beginPath();
  ctx.arc(0, -116, 15, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8d8d8';
  ctx.fillRect(-12, -102, 24, 5);
  // flat cap
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.arc(0, -120, 15, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-17, -122, 34, 4);
  ctx.restore();
}

export function drawSinta(ctx, x, y, bob = 0) {
  ctx.save();
  ctx.translate(x, y + bob);
  // pink dress
  ctx.fillStyle = '#a34a6b';
  ctx.beginPath();
  ctx.moveTo(-14, -96);
  ctx.lineTo(14, -96);
  ctx.lineTo(26, 0);
  ctx.lineTo(-26, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a34a6b';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-13, -92);
  ctx.lineTo(-24, -56);
  ctx.moveTo(13, -92);
  ctx.lineTo(24, -56);
  ctx.stroke();
  // head + bun
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath();
  ctx.arc(0, -110, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1210';
  ctx.beginPath();
  ctx.arc(0, -114, 14, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -126, 8, 0, Math.PI * 2);
  ctx.fill();
  // glasses — the thing she loses
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 2;
  ctx.strokeRect(-11, -114, 10, 8);
  ctx.strokeRect(1, -114, 10, 8);
  ctx.restore();
}

export function drawDimas(ctx, x, y, bob = 0) {
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.strokeStyle = '#2c1f1a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-5, -36);
  ctx.lineTo(-5, 0);
  ctx.moveTo(5, -36);
  ctx.lineTo(5, 0);
  ctx.stroke();
  // teal shirt, small frame
  ctx.fillStyle = '#2a9d8f';
  roundRect(ctx, -13, -66, 26, 32, 6);
  ctx.fill();
  ctx.strokeStyle = '#2a9d8f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-11, -62);
  ctx.lineTo(-20, -38);
  ctx.moveTo(11, -62);
  ctx.lineTo(20, -38);
  ctx.stroke();
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath();
  ctx.arc(0, -78, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1210';
  ctx.beginPath();
  ctx.arc(0, -82, 12, Math.PI, Math.PI * 2);
  ctx.fill();
  // red cap, backwards
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.arc(0, -84, 12, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(8, -86, 12, 4);
  ctx.restore();
}

export function drawMoli(ctx, x, y, sleeping = false) {
  ctx.save();
  ctx.translate(x, y);
  // curled orange cat
  ctx.fillStyle = '#d98a3d';
  ctx.beginPath();
  ctx.ellipse(0, -12, 34, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(28, -22, 12, 0, Math.PI * 2);
  ctx.fill();
  // ears
  ctx.beginPath();
  ctx.moveTo(20, -30);
  ctx.lineTo(24, -40);
  ctx.lineTo(30, -30);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(30, -32);
  ctx.lineTo(34, -42);
  ctx.lineTo(40, -31);
  ctx.closePath();
  ctx.fill();
  // stripes + tail
  ctx.strokeStyle = '#a35a1a';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-20 + i * 12, -26);
    ctx.lineTo(-16 + i * 12, -12);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-32, -10);
  ctx.quadraticCurveTo(-52, -14, -48, -30);
  ctx.stroke();
  if (!sleeping) {
    ctx.fillStyle = '#1c1210';
    ctx.beginPath();
    ctx.arc(30, -24, 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#1c1210';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(26, -24);
    ctx.lineTo(32, -24);
    ctx.stroke();
  }
  ctx.restore();
}

// ---- inventory icons ------------------------------------------------------

export function drawItemIcon(ctx, shape, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  const s = size;
  switch (shape) {
    case 'key':
      ctx.beginPath();
      ctx.arc(-s * 0.2, 0, s * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(s * 0.05, -s * 0.06, s * 0.6, s * 0.12);
      ctx.fillRect(s * 0.45, s * 0.06, s * 0.1, s * 0.22);
      ctx.fillRect(s * 0.62, s * 0.06, s * 0.1, s * 0.22);
      break;
    case 'glasses':
      ctx.strokeRect(-s * 0.5, -s * 0.2, s * 0.42, s * 0.4);
      ctx.strokeRect(s * 0.08, -s * 0.2, s * 0.42, s * 0.4);
      ctx.beginPath();
      ctx.moveTo(-s * 0.08, 0);
      ctx.lineTo(s * 0.08, 0);
      ctx.stroke();
      break;
    case 'reel':
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1c1210';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(Math.cos(i * 1.57) * s * 0.25, Math.sin(i * 1.57) * s * 0.25, s * 0.09, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'bulb':
      ctx.beginPath();
      ctx.arc(0, -s * 0.1, s * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-s * 0.14, s * 0.18, s * 0.28, s * 0.22);
      break;
    case 'can':
      ctx.fillRect(-s * 0.3, -s * 0.35, s * 0.6, s * 0.7);
      ctx.fillStyle = '#f2e6c9';
      ctx.fillRect(-s * 0.3, -s * 0.1, s * 0.6, s * 0.2);
      break;
    case 'cloth':
      ctx.beginPath();
      ctx.moveTo(-s * 0.45, -s * 0.2);
      ctx.quadraticCurveTo(0, -s * 0.5, s * 0.45, -s * 0.2);
      ctx.lineTo(s * 0.4, s * 0.3);
      ctx.quadraticCurveTo(0, s * 0.5, -s * 0.4, s * 0.3);
      ctx.closePath();
      ctx.fill();
      break;
    case 'watch':
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1c1210';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -s * 0.25);
      ctx.moveTo(0, 0);
      ctx.lineTo(s * 0.18, 0);
      ctx.stroke();
      break;
    case 'tape':
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2e6c9';
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'bottle':
      ctx.fillRect(-s * 0.12, -s * 0.45, s * 0.24, s * 0.3);
      ctx.beginPath();
      ctx.ellipse(0, s * 0.1, s * 0.32, s * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'wrench':
      ctx.beginPath();
      ctx.arc(0, -s * 0.25, s * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1c1210';
      ctx.beginPath();
      ctx.arc(s * 0.1, -s * 0.32, s * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.fillRect(-s * 0.07, -s * 0.05, s * 0.14, s * 0.5);
      break;
    case 'fuse':
      ctx.fillRect(-s * 0.1, -s * 0.45, s * 0.2, s * 0.9);
      ctx.fillStyle = '#f2e6c9';
      ctx.fillRect(-s * 0.28, -s * 0.2, s * 0.56, s * 0.4);
      break;
    case 'candy':
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-s * 0.3, 0);
      ctx.lineTo(-s * 0.55, -s * 0.25);
      ctx.lineTo(-s * 0.55, s * 0.25);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(s * 0.3, 0);
      ctx.lineTo(s * 0.55, -s * 0.25);
      ctx.lineTo(s * 0.55, s * 0.25);
      ctx.closePath();
      ctx.fill();
      break;
    default:
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.35, 0, Math.PI * 2);
      ctx.fill();
  }
  ctx.restore();
}

// ---- scene backgrounds ----------------------------------------------------
// Each scene paints its own room: wall, floor, one focal prop, then the
// hotspot markers are drawn by render.js on top.

export function drawBackground(ctx, sceneId, state, time) {
  switch (sceneId) {
    case 'street': return drawStreet(ctx, state, time);
    case 'lobby': return drawLobby(ctx, state, time);
    case 'studio': return drawStudio(ctx, state, time);
    case 'projector': return drawProjectorRoom(ctx, state, time);
    case 'storage': return drawStorage(ctx, state, time);
    case 'archive': return drawArchive(ctx, state, time);
    case 'boiler': return drawBoiler(ctx, state, time);
    default: return drawLobby(ctx, state, time);
  }
}

function drawStreet(ctx, state, time) {
  wall(ctx, '#1a2a33', '#0a1a1a');
  // night sky + stars
  ctx.fillStyle = '#0a1a1a';
  ctx.fillRect(0, 0, CONFIG.width, 220);
  ctx.fillStyle = 'rgba(255,243,208,0.8)';
  for (let i = 0; i < 40; i++) {
    const x = jitter(7, i, 640) + 640;
    const y = jitter(11, i, 90) + 100;
    ctx.fillRect(x, y, 2, 2);
  }
  // moon
  ctx.fillStyle = '#f2e6c9';
  ctx.beginPath();
  ctx.arc(1080, 90, 34, 0, Math.PI * 2);
  ctx.fill();
  // building facade + marquee
  ctx.fillStyle = '#3a2a22';
  ctx.fillRect(380, 180, 520, 420);
  ctx.fillStyle = P.velvet;
  ctx.fillRect(400, 200, 480, 90);
  ctx.fillStyle = P.brass;
  ctx.fillRect(400, 200, 480, 6);
  ctx.fillRect(400, 284, 480, 6);
  ctx.fillStyle = P.amberSoft;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('BIOSKOP REX', 640, 245);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = P.cream;
  ctx.fillText('— sejak 1938 —', 640, 272);
  // marquee bulbs
  for (let x = 410; x <= 870; x += 28) {
    ctx.fillStyle = (Math.floor(time * 2 + x) % 2 === 0) ? P.amber : '#7a5a1a';
    ctx.beginPath();
    ctx.arc(x, 198, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // entrance doors
  doorShape(ctx, 560, 330, 160, 270, '#5a1620', 'MASUK');
  // old bicycle
  ctx.strokeStyle = '#2c2c2c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(220, 560, 26, 0, Math.PI * 2);
  ctx.arc(310, 560, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(220, 560);
  ctx.lineTo(265, 500);
  ctx.lineTo(310, 560);
  ctx.moveTo(265, 500);
  ctx.lineTo(265, 480);
  ctx.stroke();
  // notice board
  ctx.fillStyle = P.wood;
  ctx.fillRect(880, 300, 140, 180);
  ctx.fillStyle = P.paper;
  ctx.fillRect(892, 312, 116, 156);
  ctx.fillStyle = P.ink;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MALAM TERAKHIR', 950, 350);
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Senja di Pelabuhan', 950, 375);
  ctx.fillText('Pukul 23.00', 950, 400);
  ctx.fillText('Terima kasih,', 950, 425);
  ctx.fillText('1938–2026', 950, 445);
  // street
  ctx.fillStyle = '#1c1c22';
  ctx.fillRect(0, 600, CONFIG.width, 120);
  ctx.fillStyle = 'rgba(255,179,71,0.08)';
  ctx.fillRect(0, 600, CONFIG.width, 8);
}

function drawLobby(ctx, state, time) {
  wall(ctx, '#4a1a1a', '#2a0e0e');
  // red carpet
  ctx.fillStyle = '#7d2230';
  ctx.fillRect(480, 480, 320, 240);
  ctx.fillStyle = P.brass;
  ctx.fillRect(480, 480, 320, 4);
  ctx.fillRect(480, 716, 320, 4);
  // velvet curtains at the sides
  for (const side of [0, 1]) {
    const x0 = side === 0 ? 0 : CONFIG.width - 90;
    ctx.fillStyle = P.velvet;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(x0 + i * 15, 0);
      ctx.quadraticCurveTo(x0 + i * 15 + 8, 300, x0 + i * 15, 620);
      ctx.lineTo(x0 + i * 15 + 15, 620);
      ctx.quadraticCurveTo(x0 + i * 15 + 23, 300, x0 + i * 15 + 15, 0);
      ctx.closePath();
      ctx.fill();
    }
  }
  floorBoards(ctx, 600, '#3a2415', '#2c1a0e');
  // ticket counter (right side, under the poster wall)
  ctx.fillStyle = P.wood;
  ctx.fillRect(720, 420, 220, 180);
  ctx.fillStyle = P.woodLight;
  ctx.fillRect(720, 420, 220, 14);
  ctx.fillStyle = P.brass;
  ctx.fillRect(720, 420, 220, 4);
  // candy jar + cloth on the counter
  ctx.fillStyle = '#e26d8a';
  ctx.beginPath();
  ctx.arc(755, 400, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7d2230';
  ctx.fillRect(880, 404, 46, 16);
  // poster 1938
  pictureFrame(ctx, 380, 150, 150, 200, 'REX 1938', '#123a3a');
  ctx.fillStyle = P.cream;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MALAM PERTAMA', 455, 210);
  ctx.font = '12px Georgia, serif';
  ctx.fillText('12 Maret 1938', 455, 232);
  // black-and-white photo
  pictureFrame(ctx, 550, 170, 120, 150, 'Pendiri Rex', '#666');
  ctx.fillStyle = '#888';
  ctx.beginPath();
  ctx.arc(610, 235, 22, 0, Math.PI * 2);
  ctx.fill();
  // chandelier glow
  const glow = ctx.createRadialGradient(640, 90, 10, 640, 90, 260);
  glow.addColorStop(0, 'rgba(255,179,71,0.35)');
  glow.addColorStop(1, 'rgba(255,179,71,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(380, 0, 520, 340);
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.arc(640, 80, 26, 0, Math.PI * 2);
  ctx.fill();
  // Moli's cushion is in the boiler room now; in the lobby she sits on
  // the counter (drawn by render.js as an NPC).
  // doors
  doorShape(ctx, 60, 330, 110, 270, '#4a2c15', 'Studio 1');
  doorShape(ctx, 1130, 330, 110, 270, '#4a2c15', 'Arsip');
  doorShape(ctx, 990, 330, 90, 270, '#4a2c15', 'Proyektor');
}

function drawStudio(ctx, state, time) {
  wall(ctx, '#1a0e12', '#0a0508');
  // the screen — the focal point, glowing
  const lit = state.flags.victory;
  const sg = ctx.createRadialGradient(640, 250, 20, 640, 250, 420);
  sg.addColorStop(0, lit ? 'rgba(255,243,208,0.95)' : 'rgba(242,230,201,0.28)');
  sg.addColorStop(1, 'rgba(242,230,201,0.04)');
  ctx.fillStyle = sg;
  ctx.fillRect(300, 100, 680, 320);
  ctx.fillStyle = P.brass;
  ctx.fillRect(320, 110, 640, 270);
  ctx.fillStyle = lit ? '#fff3d0' : '#d8cbb0';
  ctx.fillRect(330, 120, 620, 250);
  if (lit) {
    // the last film plays: a painted sunset over a harbour
    const sky = ctx.createLinearGradient(0, 120, 0, 370);
    sky.addColorStop(0, '#ff9a3d');
    sky.addColorStop(0.6, '#c94a6b');
    sky.addColorStop(1, '#123a3a');
    ctx.fillStyle = sky;
    ctx.fillRect(330, 120, 620, 250);
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.arc(640, 300, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0a2323';
    ctx.fillRect(330, 320, 620, 50);
    ctx.fillStyle = '#123a3a';
    ctx.beginPath();
    ctx.moveTo(480, 320);
    ctx.lineTo(520, 260);
    ctx.lineTo(540, 320);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = P.cream;
    ctx.font = 'italic 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Senja di Pelabuhan', 640, 160);
  } else {
    ctx.fillStyle = '#8a7a5a';
    ctx.font = 'italic 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Layar gelap — menunggu film terakhir', 640, 250);
  }
  // seat rows
  for (let row = 0; row < 3; row++) {
    const y = 470 + row * 55;
    for (let col = 0; col < 8; col++) {
      const x = 300 + col * 92 + (row % 2) * 20;
      ctx.fillStyle = row === 0 ? P.seatRed : '#6e2222';
      roundRect(ctx, x, y, 70, 44, 8);
      ctx.fill();
      ctx.fillStyle = '#4a1616';
      ctx.fillRect(x, y, 70, 10);
    }
  }
  // Dimas sits in the front row
  // (drawn by render.js as an NPC; the seat under him is left empty here)
  // projector window
  ctx.fillStyle = '#2c1a0e';
  ctx.fillRect(1080, 180, 120, 90);
  ctx.fillStyle = 'rgba(255,179,71,0.5)';
  ctx.fillRect(1090, 190, 100, 70);
  ctx.fillStyle = '#1c1210';
  ctx.beginPath();
  ctx.arc(1140, 225, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.amber;
  ctx.beginPath();
  ctx.arc(1140, 225, 8, 0, Math.PI * 2);
  ctx.fill();
  // exit door
  doorShape(ctx, 60, 380, 110, 220, '#4a2c15', 'Lobi');
}

function drawProjectorRoom(ctx, state, time) {
  wall(ctx, '#1e2a24', '#0e1a16');
  floorBoards(ctx, 600, '#3a2a1a', '#2c2012');
  // the projector — the focal point, big and brass
  const beamOn = state.flags.generatorOn;
  ctx.fillStyle = '#2c2c2c';
  ctx.fillRect(480, 260, 320, 260);
  ctx.fillStyle = P.brass;
  ctx.fillRect(480, 260, 320, 12);
  ctx.fillRect(480, 508, 320, 12);
  // two reels
  ctx.fillStyle = '#8a5a30';
  ctx.beginPath();
  ctx.arc(560, 330, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(720, 330, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1210';
  for (const cx of [560, 720]) {
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(cx + Math.cos(i * 1.57) * 24, 330 + Math.sin(i * 1.57) * 24, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // lens
  ctx.fillStyle = beamOn ? P.amber : '#3a3a3a';
  ctx.beginPath();
  ctx.arc(640, 440, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1210';
  ctx.beginPath();
  ctx.arc(640, 440, 12, 0, Math.PI * 2);
  ctx.fill();
  // the beam, when the generator runs
  if (beamOn) {
    const beam = ctx.createLinearGradient(640, 440, 240, 300);
    beam.addColorStop(0, 'rgba(255,179,71,0.55)');
    beam.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(640, 420);
    ctx.lineTo(240, 260);
    ctx.lineTo(240, 360);
    ctx.lineTo(640, 460);
    ctx.closePath();
    ctx.fill();
  }
  // lever
  ctx.fillStyle = P.brass;
  ctx.fillRect(868, 300, 10, 200);
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.arc(873, 295, 14, 0, Math.PI * 2);
  ctx.fill();
  // film cans shelf
  ctx.fillStyle = P.wood;
  ctx.fillRect(1020, 300, 160, 180);
  ctx.fillStyle = '#8a5a30';
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      ctx.beginPath();
      ctx.arc(1045 + c * 45, 330 + r * 50, 16, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // exit
  doorShape(ctx, 60, 380, 110, 220, '#4a2c15', 'Lobi');
}

function drawStorage(ctx, state, time) {
  wall(ctx, '#2a2018', '#171208');
  floorBoards(ctx, 600, '#3a2c1a', '#2c2212');
  // three tall shelves
  for (let s = 0; s < 3; s++) {
    const x = 200 + s * 280;
    ctx.fillStyle = P.wood;
    ctx.fillRect(x, 200, 220, 320);
    ctx.fillStyle = P.woodDark;
    for (let r = 0; r < 3; r++) {
      ctx.fillRect(x, 280 + r * 90, 220, 8);
    }
    // cans and reels on the shelves
    ctx.fillStyle = '#8a5a30';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(x + 30 + i * 48, 252, 16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#c9a227';
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(x + 30 + i * 55, 330, 34, 40);
    }
    ctx.fillStyle = '#f2e6c9';
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(x + 30 + i * 55, 420, 30, 44);
    }
  }
  // hanging lamp
  ctx.strokeStyle = '#1c1210';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 0);
  ctx.lineTo(640, 120);
  ctx.stroke();
  const lampGlow = ctx.createRadialGradient(640, 140, 5, 640, 140, 200);
  lampGlow.addColorStop(0, 'rgba(255,179,71,0.5)');
  lampGlow.addColorStop(1, 'rgba(255,179,71,0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(440, 0, 400, 340);
  ctx.fillStyle = P.amber;
  ctx.beginPath();
  ctx.arc(640, 140, 16, 0, Math.PI * 2);
  ctx.fill();
  // dust
  ctx.fillStyle = 'rgba(242,230,201,0.25)';
  for (let i = 0; i < 24; i++) {
    const x = jitter(21, i, 560) + 640;
    const y = 200 + jitter(23, i, 180);
    ctx.fillRect(x, y, 2, 2);
  }
  doorShape(ctx, 60, 380, 110, 220, '#4a2c15', 'Lobi');
}

function drawArchive(ctx, state, time) {
  wall(ctx, '#23301e', '#121a0e');
  floorBoards(ctx, 600, '#3a2c1a', '#2c2212');
  // desk with papers
  ctx.fillStyle = P.wood;
  ctx.fillRect(200, 420, 260, 140);
  ctx.fillStyle = P.woodLight;
  ctx.fillRect(200, 420, 260, 12);
  ctx.fillStyle = P.paper;
  ctx.save();
  ctx.translate(300, 400);
  ctx.rotate(-0.06);
  ctx.fillRect(-50, -16, 100, 32);
  ctx.restore();
  ctx.save();
  ctx.translate(380, 405);
  ctx.rotate(0.08);
  ctx.fillRect(-46, -14, 92, 28);
  ctx.restore();
  // ink bottle + lamp on the desk
  ctx.fillStyle = '#1c1210';
  ctx.fillRect(430, 380, 18, 26);
  ctx.fillStyle = P.brass;
  ctx.fillRect(240, 370, 10, 40);
  ctx.beginPath();
  ctx.arc(245, 365, 16, 0, Math.PI * 2);
  ctx.fill();
  // the safe — brass dial, dark steel
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(560, 250, 180, 250);
  ctx.fillStyle = '#555';
  ctx.fillRect(572, 262, 156, 226);
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.arc(650, 360, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1210';
  ctx.beginPath();
  ctx.arc(650, 360, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.brass;
  ctx.fillRect(640, 300, 20, 8);
  ctx.fillRect(640, 412, 20, 8);
  // letter on the wall shelf
  ctx.fillStyle = P.paper;
  ctx.fillRect(800, 300, 160, 140);
  ctx.fillStyle = P.ink;
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Surat, 1938', 880, 340);
  ctx.font = '12px Georgia, serif';
  ctx.fillText('"Terima kasih.', 880, 365);
  ctx.fillText('Malam ini aku', 880, 385);
  ctx.fillText('jatuh cinta..."', 880, 405);
  // archive shelves
  ctx.fillStyle = P.wood;
  ctx.fillRect(1000, 200, 200, 280);
  ctx.fillStyle = P.paper;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 5; c++) {
      ctx.fillRect(1012 + c * 36, 216 + r * 64, 26, 44);
    }
  }
  doorShape(ctx, 60, 380, 110, 220, '#4a2c15', 'Lobi');
}

function drawBoiler(ctx, state, time) {
  wall(ctx, '#1e2626', '#0e1414');
  floorBoards(ctx, 600, '#2c2c2c', '#1c1c1c');
  // pipes along the top
  ctx.strokeStyle = '#555';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(0, 140);
  ctx.lineTo(CONFIG.width, 140);
  ctx.moveTo(0, 170);
  ctx.lineTo(CONFIG.width, 170);
  ctx.stroke();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 140);
  ctx.lineTo(CONFIG.width, 140);
  ctx.stroke();
  // steam puffs
  ctx.fillStyle = 'rgba(242,230,201,0.12)';
  for (let i = 0; i < 5; i++) {
    const x = 220 + i * 220;
    const y = 200 + Math.sin(time * 0.8 + i) * 8;
    ctx.beginPath();
    ctx.ellipse(x, y, 34, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // the generator — big, riveted, with a gauge
  const on = state.flags.generatorOn;
  ctx.fillStyle = on ? '#4a5a3a' : '#3a3a3a';
  roundRect(ctx, 420, 250, 300, 300, 16);
  ctx.fill();
  ctx.fillStyle = '#2c2c2c';
  roundRect(ctx, 450, 280, 240, 120, 10);
  ctx.fill();
  ctx.fillStyle = on ? '#7fd4a1' : '#c0392b';
  ctx.beginPath();
  ctx.arc(570, 340, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1c1210';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(570, 340);
  ctx.lineTo(570 + Math.cos(on ? -0.6 : 2.4) * 22, 340 + Math.sin(on ? -0.6 : 2.4) * 22);
  ctx.stroke();
  ctx.fillStyle = P.brass;
  for (const [rx, ry] of [[440, 270], [700, 270], [440, 530], [700, 530]]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // start crank
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(720, 470);
  ctx.lineTo(770, 470);
  ctx.lineTo(770, 430);
  ctx.stroke();
  // fuse box
  ctx.fillStyle = '#2c2c2c';
  ctx.fillRect(800, 250, 150, 200);
  ctx.fillStyle = P.brass;
  ctx.fillRect(800, 250, 150, 8);
  ctx.fillStyle = state.flags.fuseIn ? '#7fd4a1' : '#c0392b';
  ctx.beginPath();
  ctx.arc(875, 330, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.cream;
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SEKERING', 875, 400);
  // Moli's sleeping spot: a warm blanket by the boiler
  ctx.fillStyle = '#8a5a30';
  ctx.beginPath();
  ctx.ellipse(1080, 545, 70, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  doorShape(ctx, 60, 380, 110, 220, '#4a2c15', 'Lobi');
}

// Dust motes drifting in the light, drawn over the background.
export function drawDust(ctx, particles, time) {
  ctx.fillStyle = 'rgba(255,217,160,0.5)';
  for (const p of particles) {
    const x = (p.x + Math.sin(time * p.speed + p.phase) * 12) % CONFIG.width;
    const y = p.y + Math.sin(time * p.speed * 0.7 + p.phase) * 8;
    ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(time + p.phase));
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
}
