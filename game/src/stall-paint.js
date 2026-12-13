// Painted night-market scene: sky, lanterns, stall, cook, spirits, cards.
// Everything is drawn in code — no image files, no network.
import { cardById } from './cards.js';

export const W = 1280;
export const H = 720;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function paintNightMarket(ctx, t = 0) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#141033');
  sky.addColorStop(0.55, '#2a1a4a');
  sky.addColorStop(1, '#3d1f3f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // stars + moon
  ctx.fillStyle = 'rgba(255,244,200,0.85)';
  for (let i = 0; i < 90; i += 1) {
    const x = (i * 173) % W;
    const y = (i * 97) % 300;
    ctx.globalAlpha = 0.35 + ((i * 37) % 60) / 100;
    ctx.fillRect(x, y, 2.4, 2.4);
  }
  ctx.globalAlpha = 1;
  const moon = ctx.createRadialGradient(1140, 92, 8, 1140, 92, 90);
  moon.addColorStop(0, 'rgba(255,240,190,0.95)');
  moon.addColorStop(0.35, 'rgba(255,230,160,0.55)');
  moon.addColorStop(1, 'rgba(255,230,160,0)');
  ctx.fillStyle = moon;
  ctx.beginPath(); ctx.arc(1140, 92, 90, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(1140, 92, 38, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(220,190,120,0.5)';
  ctx.beginPath(); ctx.arc(1126, 80, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1154, 104, 6, 0, Math.PI * 2); ctx.fill();
  // distant rooftops + neighbouring stalls
  ctx.fillStyle = '#1c1440';
  for (let i = 0; i < 9; i += 1) {
    const x = i * 155 - 30;
    const h = 120 + ((i * 53) % 90);
    ctx.fillRect(x, 430 - h, 140, h);
    ctx.beginPath();
    ctx.moveTo(x - 8, 430 - h); ctx.lineTo(x + 70, 388 - h); ctx.lineTo(x + 148, 430 - h);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,196,86,0.75)';
  for (let i = 0; i < 46; i += 1) {
    ctx.fillRect((i * 211) % W, 300 + ((i * 71) % 110), 7, 10);
  }
  // ground — wet market stones reflecting lantern light
  const ground = ctx.createLinearGradient(0, 430, 0, H);
  ground.addColorStop(0, '#2e2148');
  ground.addColorStop(1, '#191030');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 430, W, H - 430);
  ctx.strokeStyle = 'rgba(160,130,220,0.16)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 462 + row * 58);
    ctx.lineTo(W, 452 + row * 58);
    ctx.stroke();
  }
  // lantern strings
  for (let s = 0; s < 3; s += 1) {
    const y0 = 54 + s * 62;
    ctx.strokeStyle = 'rgba(20,12,40,0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-20, y0);
    ctx.quadraticCurveTo(W / 2, y0 + 92, W + 20, y0 - 8);
    ctx.stroke();
    const colors = ['#ff5a4e', '#ffb84f', '#ff7ab0', '#7fd9c9', '#ffd94f'];
    for (let i = 0; i < 11; i += 1) {
      const u = (i + 0.5) / 11;
      const x = -20 + u * (W + 40);
      const y = y0 + Math.sin(u * Math.PI) * 46 + Math.sin(t * 1.4 + i + s * 2) * 3;
      paintLantern(ctx, x, y + 16, 17 - s * 2, colors[(i + s) % colors.length]);
    }
  }
}

export function paintLantern(ctx, x, y, r, color) {
  const glow = ctx.createRadialGradient(x, y, 2, x, y, r * 3.2);
  glow.addColorStop(0, color + 'cc');
  glow.addColorStop(1, color + '00');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, r * 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(90,30,10,0.55)';
  ctx.lineWidth = 1.6;
  for (const dx of [-0.45, 0, 0.45]) {
    ctx.beginPath();
    ctx.ellipse(x + dx * r, y, r * 0.34, r * 0.96, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#5a3410';
  ctx.fillRect(x - r * 0.4, y - r - 5, r * 0.8, 6);
  ctx.fillRect(x - r * 0.4, y + r - 1, r * 0.8, 6);
}

export function paintStall(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // posts
  ctx.fillStyle = '#6a4423';
  ctx.fillRect(-190, -210, 16, 300);
  ctx.fillRect(174, -210, 16, 300);
  // striped awning
  for (let i = 0; i < 8; i += 1) {
    ctx.fillStyle = i % 2 ? '#f2e3c2' : '#c93b32';
    ctx.beginPath();
    ctx.moveTo(-215 + i * 54, -212);
    ctx.lineTo(-161 + i * 54, -212);
    ctx.lineTo(-148 + i * 54, -158);
    ctx.lineTo(-202 + i * 54, -158);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#8a2a22';
  ctx.fillRect(-215, -222, 432, 14);
  // scalloped edge
  for (let i = 0; i < 8; i += 1) {
    ctx.fillStyle = i % 2 ? '#e8d5ae' : '#b5342c';
    ctx.beginPath();
    ctx.arc(-188 + i * 54, -158, 27, 0, Math.PI);
    ctx.fill();
  }
  // hanging sign
  ctx.fillStyle = '#3a2410';
  rr(ctx, -118, -146, 236, 44, 8); ctx.fill();
  ctx.strokeStyle = '#e8b84f'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 25px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('★ MIDNIGHT STALL ★', 0, -123);
  // counter
  const wood = ctx.createLinearGradient(0, 20, 0, 110);
  wood.addColorStop(0, '#8a5a2b');
  wood.addColorStop(1, '#5f3c1a');
  ctx.fillStyle = wood;
  rr(ctx, -205, 22, 410, 92, 8); ctx.fill();
  ctx.fillStyle = '#a06a34';
  ctx.fillRect(-215, 8, 430, 20);
  ctx.strokeStyle = 'rgba(40,22,6,0.5)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 6; i += 1) {
    ctx.beginPath(); ctx.moveTo(-205 + i * 68, 26); ctx.lineTo(-205 + i * 68, 110); ctx.stroke();
  }
  // menu board
  ctx.fillStyle = '#24302a';
  rr(ctx, 118, -92, 76, 96, 6); ctx.fill();
  ctx.strokeStyle = '#8a5a2b'; ctx.stroke();
  ctx.fillStyle = '#f2e9d0';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('MENU', 156, -76);
  ctx.font = '12px Georgia, serif';
  ['Sambal 8', 'Rendang 7', 'Bakso 16', 'Rawon 24'].forEach((line, i) => {
    ctx.fillText(line, 156, -54 + i * 18);
  });
  // pots + steam on counter
  paintPot(ctx, -128, 8, 34, '#c94f38');
  paintPot(ctx, -44, 8, 27, '#d98a2b');
  paintPot(ctx, 34, 8, 30, '#7fae7a');
  // chili strings
  for (const sx of [-168, 198]) {
    for (let i = 0; i < 6; i += 1) {
      ctx.fillStyle = i % 2 ? '#e2483d' : '#c22e1f';
      ctx.beginPath();
      ctx.ellipse(sx + Math.sin(i * 2.1) * 5, -92 + i * 17, 6, 11, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function paintPot(ctx, x, y, r, soup) {
  ctx.fillStyle = '#4a4a55';
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.42, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = soup;
  ctx.beginPath(); ctx.ellipse(x, y - r * 0.1, r * 0.92, r * 0.3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,210,0.8)';
  ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.16, r * 0.22, r * 0.09, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const dx of [-0.4, 0.1, 0.5]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * r, y - r * 0.5);
    ctx.bezierCurveTo(x + dx * r - 8, y - r * 1.0, x + dx * r + 9, y - r * 1.25, x + dx * r, y - r * 1.7);
    ctx.stroke();
  }
}

export function paintCook(ctx, x, y, scale = 1, mood = 'ready') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // body — teal shirt + apron
  ctx.fillStyle = '#1f7a72';
  rr(ctx, -52, -6, 104, 118, 26); ctx.fill();
  ctx.fillStyle = '#f2e9d0';
  rr(ctx, -38, 26, 76, 86, 12); ctx.fill();
  ctx.fillStyle = '#e2483d';
  ctx.beginPath(); ctx.arc(0, 58, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('★', 0, 59);
  // arms: one holding ladle up, one on counter
  ctx.strokeStyle = '#e8b088';
  ctx.lineWidth = 19; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-46, 22); ctx.lineTo(-86, 66); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(46, 22); ctx.lineTo(88, -34); ctx.stroke();
  // ladle
  ctx.strokeStyle = '#8a8a95'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(88, -34); ctx.lineTo(116, -84); ctx.stroke();
  ctx.fillStyle = '#b8b8c4';
  ctx.beginPath(); ctx.ellipse(120, -90, 17, 12, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e2483d';
  ctx.beginPath(); ctx.ellipse(120, -92, 12, 8, -0.6, 0, Math.PI * 2); ctx.fill();
  // head
  ctx.fillStyle = '#f0bc92';
  ctx.beginPath(); ctx.arc(0, -58, 46, 0, Math.PI * 2); ctx.fill();
  // hair + headband
  ctx.fillStyle = '#2a1a12';
  ctx.beginPath(); ctx.arc(0, -70, 46, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  ctx.fillStyle = '#c93b32';
  rr(ctx, -47, -88, 94, 20, 9); ctx.fill();
  ctx.fillStyle = '#ffd94f';
  ctx.beginPath(); ctx.arc(0, -78, 8, 0, Math.PI * 2); ctx.fill();
  // face
  ctx.fillStyle = '#241610';
  ctx.beginPath(); ctx.arc(-16, -56, 4.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(16, -56, 4.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#241610'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(-24, -68); ctx.lineTo(-8, -64); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(24, -68); ctx.lineTo(8, -64); ctx.stroke();
  ctx.strokeStyle = '#8a4a2a'; ctx.lineWidth = 4;
  ctx.beginPath();
  if (mood === 'hurt') ctx.arc(0, -24, 11, Math.PI * 1.15, Math.PI * 1.85);
  else ctx.arc(0, -42, 14, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  ctx.fillStyle = 'rgba(232,110,90,0.5)';
  ctx.beginPath(); ctx.arc(-30, -40, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(30, -40, 8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function paintSpirit(ctx, x, y, scale, shape, color, t = 0) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 1.8) * 7);
  ctx.scale(scale, scale);
  const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, 150);
  glow.addColorStop(0, 'rgba(170,220,255,0.35)');
  glow.addColorStop(1, 'rgba(170,220,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, 150, 0, Math.PI * 2); ctx.fill();
  if (shape === 'critic') {
    // tall dark figure, top hat, glowing review stars
    ctx.fillStyle = '#2e2a3a';
    rr(ctx, -58, -30, 116, 190, 40); ctx.fill();
    ctx.fillStyle = '#f0e6d8';
    ctx.beginPath(); ctx.arc(0, -78, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#17141f';
    ctx.fillRect(-46, -196, 92, 82);
    ctx.fillRect(-66, -120, 132, 14);
    ctx.fillStyle = '#c93b32';
    ctx.fillRect(-46, -132, 92, 16);
    ctx.fillStyle = '#ffd94f';
    ctx.font = '700 22px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('★ ★ ★', 0, -152);
    // monocle + stern face
    ctx.strokeStyle = '#e8b84f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(19, -82, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#17141f';
    ctx.beginPath(); ctx.arc(-17, -82, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(19, -82, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#17141f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-16, -48); ctx.lineTo(16, -48); ctx.stroke();
    ctx.fillStyle = '#f2e9d0';
    rr(ctx, 44, 6, 62, 80, 6); ctx.fill();
    ctx.fillStyle = '#8a2a22';
    ctx.font = '700 15px Georgia, serif';
    ctx.fillText('REVIEW', 75, 30);
    ctx.fillStyle = '#3a3410';
    ctx.font = '19px Georgia, serif';
    ctx.fillText('★☆☆☆☆', 75, 58);
  } else if (shape === 'pocong') {
    ctx.fillStyle = color;
    rr(ctx, -46, -118, 92, 250, 44); ctx.fill();
    ctx.strokeStyle = 'rgba(120,130,150,0.6)'; ctx.lineWidth = 4;
    for (const yy of [-30, 26, 82]) {
      ctx.beginPath(); ctx.moveTo(-46, yy); ctx.lineTo(46, yy); ctx.stroke();
    }
    ctx.fillStyle = '#20242e';
    ctx.beginPath(); ctx.ellipse(0, -82, 31, 36, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(-11, -90, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(11, -90, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(0, -64, 10, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
    ctx.fillStyle = '#c93b32';
    ctx.beginPath(); ctx.arc(0, -128, 10, 0, Math.PI * 2); ctx.fill();
  } else if (shape === 'kunti') {
    ctx.fillStyle = color;
    rr(ctx, -50, -40, 100, 176, 36); ctx.fill();
    ctx.fillStyle = '#1c1626';
    ctx.beginPath(); ctx.ellipse(0, -66, 56, 84, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4ecdc';
    ctx.beginPath(); ctx.ellipse(0, -78, 33, 42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c1626';
    ctx.beginPath(); ctx.arc(-12, -86, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(12, -86, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a2a3a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -58, 12, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    ctx.strokeStyle = '#f4ecdc'; ctx.lineWidth = 15; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-44, 6); ctx.lineTo(-86, 52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(44, 6); ctx.lineTo(86, 52); ctx.stroke();
  } else {
    // generic hungry ghost body, tinted per spirit
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-58, 128);
    ctx.bezierCurveTo(-70, 30, -56, -70, 0, -96);
    ctx.bezierCurveTo(56, -70, 70, 30, 58, 128);
    for (let i = 0; i < 4; i += 1) {
      ctx.quadraticCurveTo(44 - i * 29, 104, 29 - i * 29, 128);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.ellipse(-22, -46, 17, 30, -0.4, 0, Math.PI * 2); ctx.fill();
    // hungry face
    ctx.fillStyle = '#241c2e';
    ctx.beginPath(); ctx.arc(-19, -44, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(19, -44, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-16.5, -47, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(21.5, -47, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5a1f2a';
    ctx.beginPath(); ctx.ellipse(0, -8, 17, 21, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    for (const dx of [-11, -4, 4, 11]) {
      ctx.beginPath();
      ctx.moveTo(dx - 3.4, -26); ctx.lineTo(dx + 3.4, -26); ctx.lineTo(dx, -15);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#e87a8a';
    ctx.beginPath(); ctx.ellipse(0, 5, 10, 6, 0, 0, Math.PI * 2); ctx.fill();
    if (shape === 'leak' || shape === 'barong') {
      ctx.fillStyle = '#ffd94f';
      ctx.beginPath();
      ctx.moveTo(-38, -88); ctx.lineTo(-38, -122); ctx.lineTo(-14, -98);
      ctx.lineTo(0, -128); ctx.lineTo(14, -98); ctx.lineTo(38, -122); ctx.lineTo(38, -88);
      ctx.closePath(); ctx.fill();
    }
    if (shape === 'tuyul') {
      ctx.strokeStyle = color; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, -94); ctx.quadraticCurveTo(8, -126, 30, -128); ctx.stroke();
    }
    // little arms reaching for food
    ctx.strokeStyle = color; ctx.lineWidth = 17; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-50, 30); ctx.quadraticCurveTo(-92, 44, -104, 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(50, 30); ctx.quadraticCurveTo(92, 44, 104, 12); ctx.stroke();
  }
  ctx.restore();
}

export function paintCardFace(ctx, cardId, x, y, w, h, opts = {}) {
  const card = cardById(cardId);
  ctx.save();
  ctx.translate(x, y);
  if (opts.angle) ctx.rotate(opts.angle);
  if (opts.lift) ctx.translate(0, -opts.lift);
  // shadow + body
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(ctx, -w / 2 + 5, -h / 2 + 8, w, h, 16); ctx.fill();
  const body = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  body.addColorStop(0, '#fff6e0');
  body.addColorStop(1, '#f0dcb2');
  ctx.fillStyle = body;
  rr(ctx, -w / 2, -h / 2, w, h, 16); ctx.fill();
  ctx.strokeStyle = opts.playable === false ? '#9a8a70' : card.color;
  ctx.lineWidth = opts.hover ? 6 : 4;
  ctx.stroke();
  // art window
  ctx.fillStyle = card.color;
  rr(ctx, -w / 2 + 10, -h / 2 + 34, w - 20, h * 0.42, 11); ctx.fill();
  paintDishIcon(ctx, card.icon, 0, -h / 2 + 34 + h * 0.21, w * 0.30);
  // name banner
  ctx.fillStyle = '#33241a';
  rr(ctx, -w / 2 + 8, -h / 2 + 7, w - 16, 25, 8); ctx.fill();
  ctx.fillStyle = '#fff3d0';
  ctx.font = `700 ${Math.max(14, w * 0.115)}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(card.name, 0, -h / 2 + 20);
  // effect text — big, one or two lines, never a wall
  ctx.fillStyle = '#33241a';
  ctx.font = `700 ${Math.max(15, w * 0.125)}px Georgia, serif`;
  wrapText(ctx, card.text, 0, h * 0.16, w - 22, Math.max(19, w * 0.15));
  ctx.fillStyle = '#8a6a4a';
  ctx.font = `italic ${Math.max(11, w * 0.082)}px Georgia, serif`;
  ctx.fillText(card.flavour, 0, h / 2 - 17);
  // cost pip — gas flame with the number
  ctx.fillStyle = '#ff8a2b';
  ctx.beginPath(); ctx.arc(-w / 2 + 4, -h / 2 + 4, 21, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff3d0'; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = '800 24px Georgia, serif';
  ctx.fillText(String(card.cost), -w / 2 + 4, -h / 2 + 5);
  if (opts.playable === false) {
    ctx.fillStyle = 'rgba(30,20,40,0.42)';
    rr(ctx, -w / 2, -h / 2, w, h, 16); ctx.fill();
  }
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lineHeight));
}

export function paintDishIcon(ctx, icon, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  if (icon === 'chili' || icon === 'bottle') {
    ctx.strokeStyle = '#fff3d0'; ctx.lineWidth = r * 0.34;
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, -r * 0.5);
    ctx.quadraticCurveTo(r * 0.9, -r * 0.1, r * 0.35, r * 0.85);
    ctx.stroke();
    ctx.strokeStyle = '#3f7a34'; ctx.lineWidth = r * 0.2;
    ctx.beginPath(); ctx.moveTo(-r * 0.7, -r * 0.5); ctx.quadraticCurveTo(-r * 0.95, -r * 0.95, -r * 0.4, -r); ctx.stroke();
  } else if (icon === 'skewer') {
    for (const dx of [-0.45, 0.35]) {
      ctx.strokeStyle = '#f2e3c2'; ctx.lineWidth = r * 0.13;
      ctx.beginPath(); ctx.moveTo(dx * r - r * 0.3, r); ctx.lineTo(dx * r + r * 0.3, -r); ctx.stroke();
      for (let i = 0; i < 3; i += 1) {
        ctx.fillStyle = i % 2 ? '#8a4a2a' : '#b5542d';
        ctx.beginPath();
        ctx.ellipse(dx * r + (0.18 - i * 0.18) * r, -r * 0.55 + i * r * 0.5, r * 0.34, r * 0.27, 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (icon === 'glass' || icon === 'cup' || icon === 'mug') {
    ctx.fillStyle = 'rgba(255,243,208,0.92)';
    rr(ctx, -r * 0.55, -r * 0.8, r * 1.1, r * 1.6, r * 0.16); ctx.fill();
    ctx.fillStyle = '#a85a1e';
    rr(ctx, -r * 0.46, -r * 0.5, r * 0.92, r * 1.2, r * 0.12); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [dx, dy] of [[-0.2, -0.2], [0.22, 0.16], [-0.05, 0.48]]) {
      rr(ctx, dx * r - r * 0.17, dy * r - r * 0.17, r * 0.34, r * 0.34, 4); ctx.fill();
    }
    ctx.strokeStyle = '#e2483d'; ctx.lineWidth = r * 0.16;
    ctx.beginPath(); ctx.moveTo(r * 0.2, -r * 0.55); ctx.lineTo(r * 0.62, -r * 1.15); ctx.stroke();
  } else if (icon === 'moon') {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2e4a';
    ctx.beginPath(); ctx.arc(r * 0.42, -r * 0.3, r * 0.72, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd94f';
    ctx.font = `${r * 0.7}px Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('★', r * 0.55, r * 0.55);
  } else if (icon === 'banana') {
    ctx.strokeStyle = '#fff0b0'; ctx.lineWidth = r * 0.42;
    ctx.beginPath();
    ctx.moveTo(-r * 0.8, -r * 0.7);
    ctx.quadraticCurveTo(-r * 0.1, r * 0.95, r * 0.9, r * 0.35);
    ctx.stroke();
  } else if (icon === 'klepon') {
    for (const [dx, dy] of [[-0.45, 0.25], [0.1, -0.35], [0.55, 0.3]]) {
      ctx.fillStyle = '#dff2d0';
      ctx.beginPath(); ctx.arc(dx * r, dy * r, r * 0.42, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8a5a2b';
      ctx.beginPath(); ctx.arc(dx * r, dy * r - r * 0.1, r * 0.16, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    // bowl / pot / rice / noodle / wave / steam / pan / cracker / tempe
    ctx.fillStyle = '#fff6e0';
    ctx.beginPath(); ctx.ellipse(0, r * 0.28, r * 0.95, r * 0.62, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#e8d5ae';
    ctx.beginPath(); ctx.ellipse(0, r * 0.28, r * 0.95, r * 0.24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(0, r * 0.12, r * 0.62, r * 0.34, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e2483d';
    ctx.beginPath(); ctx.arc(-r * 0.25, -r * 0.28, r * 0.17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5f9e52';
    ctx.beginPath(); ctx.arc(r * 0.3, -r * 0.34, r * 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = r * 0.13;
    for (const dx of [-0.35, 0.25]) {
      ctx.beginPath();
      ctx.moveTo(dx * r, -r * 0.55);
      ctx.bezierCurveTo(dx * r - r * 0.2, -r * 0.85, dx * r + r * 0.2, -r * 0.95, dx * r, -r * 1.2);
      ctx.stroke();
    }
  }
  ctx.restore();
}
