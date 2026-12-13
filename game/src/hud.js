// HUD: health bars, energy flames, piles, intent banner, relic shelf.
import { RELICS } from './relics.js';
import { paintDishIcon } from './stall-paint.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function drawHealthBar(ctx, x, y, w, hp, maxHp, label) {
  ctx.fillStyle = 'rgba(16,10,32,0.78)';
  rr(ctx, x - 6, y - 30, w + 12, 58, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.65)';
  ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#fff3d0';
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 2, y - 15);
  ctx.fillStyle = '#3a1626';
  rr(ctx, x, y, w, 17, 8); ctx.fill();
  const frac = Math.max(0, Math.min(1, hp / maxHp));
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, '#e2483d');
  grad.addColorStop(1, '#ff8a5a');
  ctx.fillStyle = grad;
  if (frac > 0) { rr(ctx, x, y, Math.max(16, w * frac), 17, 8); ctx.fill(); }
  ctx.fillStyle = '#fff';
  ctx.font = '800 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`♥ ${hp} / ${maxHp}`, x + w / 2, y + 9);
}

export function drawBlockShield(ctx, x, y, block) {
  if (block <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#7fb2d9';
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.quadraticCurveTo(28, -22, 26, 2);
  ctx.quadraticCurveTo(24, 30, 0, 42);
  ctx.quadraticCurveTo(-24, 30, -26, 2);
  ctx.quadraticCurveTo(-28, -22, 0, -30);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#eaf4ff'; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.fillStyle = '#12304d';
  ctx.font = '800 24px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(block), 0, 4);
  ctx.restore();
}

export function drawEnergyFlames(ctx, x, y, energy, maxEnergy) {
  ctx.fillStyle = 'rgba(16,10,32,0.78)';
  rr(ctx, x - 14, y - 44, 150, 92, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,170,80,0.8)'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('ENERGY', x + 61, y - 28);
  for (let i = 0; i < maxEnergy; i += 1) {
    const fx = x + 24 + i * 40;
    const lit = i < energy;
    ctx.fillStyle = lit ? '#ff8a2b' : 'rgba(120,110,130,0.45)';
    ctx.beginPath();
    ctx.moveTo(fx, y - 14);
    ctx.bezierCurveTo(fx + 15, y + 6, fx + 11, y + 24, fx, y + 30);
    ctx.bezierCurveTo(fx - 11, y + 24, fx - 15, y + 6, fx, y - 14);
    ctx.fill();
    if (lit) {
      ctx.fillStyle = '#ffd94f';
      ctx.beginPath();
      ctx.moveTo(fx, y + 2);
      ctx.bezierCurveTo(fx + 8, y + 14, fx + 6, y + 24, fx, y + 28);
      ctx.bezierCurveTo(fx - 6, y + 24, fx - 8, y + 14, fx, y + 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#fff';
  ctx.font = '800 19px Georgia, serif';
  ctx.fillText(`${energy} / ${maxEnergy}`, x + 61, y + 40);
}

export function drawPile(ctx, x, y, count, label, faceColor) {
  ctx.save();
  ctx.translate(x, y);
  for (let i = 2; i >= 0; i -= 1) {
    ctx.fillStyle = i === 0 ? faceColor : 'rgba(40,28,60,0.9)';
    rr(ctx, -34 + i * 4, -48 - i * 4, 68, 96, 10); ctx.fill();
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2.4; ctx.stroke();
  }
  ctx.fillStyle = '#ffd94f';
  ctx.font = '22px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('★', 0, -14);
  ctx.fillStyle = '#fff';
  ctx.font = '800 25px Georgia, serif';
  ctx.fillText(String(count), 0, 16);
  ctx.font = '700 14px Georgia, serif';
  ctx.fillStyle = '#ffe9b8';
  ctx.fillText(label, 0, 66);
  ctx.restore();
}

export function drawIntentBanner(ctx, x, y, intent) {
  const icons = { attack: '⚔', defend: '🛡', buff: '↑' };
  ctx.fillStyle = intent.type === 'attack' ? 'rgba(150,28,22,0.92)' : 'rgba(28,70,110,0.92)';
  rr(ctx, x - 138, y - 26, 276, 52, 26); ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = '800 23px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`${icons[intent.type] || ''} ${intent.label}`, x, y + 1);
}

export function drawTopStrip(ctx, run) {
  ctx.fillStyle = 'rgba(14,9,30,0.82)';
  rr(ctx, 18, 14, 486, 48, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffe9b8';
  ctx.font = '700 20px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(`♥ ${run.hp}/${run.maxHp}    ● ${run.gold} gold    ▦ deck ${run.deck.length}    ⚔ won ${run.battlesWon}`, 38, 39);
  drawRelicShelf(ctx, run, 516, 38);
}

export function drawRelicShelf(ctx, run, x, y) {
  if (!run.relics.length) return;
  ctx.fillStyle = 'rgba(14,9,30,0.82)';
  rr(ctx, x, y - 24, run.relics.length * 52 + 16, 48, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  run.relics.forEach((id, i) => {
    const relic = RELICS[id];
    ctx.fillStyle = '#3a2a55';
    ctx.beginPath(); ctx.arc(x + 34 + i * 52, y, 19, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffd94f'; ctx.lineWidth = 2.4; ctx.stroke();
    paintDishIcon(ctx, relic.icon === 'ladle' || relic.icon === 'kettle' ? 'cup' : relic.icon, x + 34 + i * 52, y, 11);
  });
}

export function drawSpeechCard(ctx, x, y, w, text, speaker) {
  ctx.fillStyle = 'rgba(255,248,230,0.96)';
  rr(ctx, x, y, w, 74, 14); ctx.fill();
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#8a2a22';
  ctx.font = '700 14px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(speaker, x + 16, y + 18);
  ctx.fillStyle = '#33241a';
  ctx.font = 'italic 19px Georgia, serif';
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > w - 32 && line) { lines.push(line); line = word; }
    else line = test;
  }
  if (line) lines.push(line);
  lines.slice(0, 2).forEach((l, i) => ctx.fillText(l, x + 16, y + 42 + i * 22));
}

export function drawButton(ctx, x, y, w, h, label, hot = false) {
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, hot ? '#ffe6ae' : '#ffd98a');
  grad.addColorStop(1, hot ? '#f2b64f' : '#e09a34');
  ctx.fillStyle = grad;
  rr(ctx, x, y, w, h, h / 2); ctx.fill();
  ctx.strokeStyle = '#8a5a12'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#2a1c05';
  ctx.font = '800 21px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  return { x, y, w, h };
}
