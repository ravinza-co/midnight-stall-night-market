// Midnight Stall: Deck of the Night Market — composition and input.
// A roguelike deckbuilder: walk the market map, fight hungry spirits
// with dish cards, draft new recipes, face the Food Critic.
import {
  buyFromSpiceShop, chooseStop, endTurn, leaveStop, newRun, pickDraft,
  playCard, prayAtShrine, restAtTeaStall, skipDraft,
} from './battle.js';
import { cardById } from './cards.js';
import { spiritLine } from './dialogue.js';
import {
  drawBlockShield, drawButton, drawEnergyFlames, drawHealthBar,
  drawIntentBanner, drawPile, drawRelicShelf, drawSpeechCard, drawTopStrip,
} from './hud.js';
import { reachableStops, STOP_KINDS } from './night-map.js';
import { RELICS } from './relics.js';
import { bite, cardPlay, chime, draftPick, ensureAudio } from './sound.js';
import { H, paintCardFace, paintCook, paintNightMarket, paintSpirit, paintStall, W } from './stall-paint.js';
import { stagedRun } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let run = shot ? stagedRun(shot) : newRun((Date.now() % 1000000000) || 7);
let hits = [];
let hover = null;
let flash = null;

function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function title(text, sub, y = 92) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 64px Georgia, serif';
  ctx.fillStyle = 'rgba(20,10,40,0.85)';
  ctx.fillText(text, W / 2 + 4, y + 4);
  const grad = ctx.createLinearGradient(0, y - 36, 0, y + 36);
  grad.addColorStop(0, '#fff0b8');
  grad.addColorStop(1, '#f2a83d');
  ctx.fillStyle = grad;
  ctx.fillText(text, W / 2, y);
  if (sub) {
    ctx.font = 'italic 700 25px Georgia, serif';
    ctx.fillStyle = '#ffe9f2';
    ctx.fillText(sub, W / 2, y + 52);
  }
}

function panel(x, y, w, h) {
  ctx.fillStyle = 'rgba(24,16,48,0.88)';
  rr(x, y, w, h, 22); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.75)';
  ctx.lineWidth = 3; ctx.stroke();
}

function addHit(x, y, w, h, action, id = null) {
  hits.push({ x, y, w, h, action, id });
}

function drawCover(t) {
  paintNightMarket(ctx, t);
  paintStall(ctx, 400, 468, 1.12);
  paintCook(ctx, 400, 392, 1.18);
  // queue of three hungry spirits
  paintSpirit(ctx, 838, 430, 0.92, 'pocong', '#dfe6ee', t);
  paintSpirit(ctx, 992, 452, 1.02, 'kunti', '#e8e2f2', t + 1);
  paintSpirit(ctx, 1148, 438, 0.88, 'tuyul', '#bfe3c0', t + 2);
  title('MIDNIGHT STALL', 'Deck of the Night Market — feed them, or they feed on the stall.');
  drawSpeechCard(ctx, 742, 168, 430, spiritLine(run), 'THE QUEUE');
  // fanned preview hand — the deck is the weapon
  const preview = ['sambalStrike', 'baksoBomb', 'rendangGuard'];
  preview.forEach((id, i) => {
    paintCardFace(ctx, id, 196 + i * 132, 586, 148, 196, { angle: (i - 1) * 0.13 });
  });
  drawTopStrip(ctx, run);
  const btn = drawButton(ctx, 852, 606, 300, 62, '▶  Open the stall', hover === 'start');
  addHit(btn.x, btn.y, btn.w, btn.h, 'start');
  ctx.fillStyle = 'rgba(255,243,208,0.92)';
  ctx.font = '700 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Click cards to serve them · 1–5 play · E end turn', 1002, 692);
}

function drawBattle(t) {
  paintNightMarket(ctx, t);
  const b = run.battle;
  paintStall(ctx, 318, 452, 0.92);
  paintCook(ctx, 318, 386, 1.02, run.hp <= run.maxHp / 3 ? 'hurt' : 'ready');
  paintSpirit(ctx, 948, 348, 1.28, b.enemy.shape, b.enemy.color, t);
  drawTopStrip(ctx, run);
  drawIntentBanner(ctx, 948, 128, b.enemy.intent);
  drawHealthBar(ctx, 150, 486, 330, run.hp, run.maxHp, 'COOK — stall heart');
  drawHealthBar(ctx, 800, 486, 330, b.enemy.hp, b.enemy.maxHp, b.enemy.name.toUpperCase());
  drawBlockShield(ctx, 516, 428, b.block);
  drawBlockShield(ctx, 764, 428, b.enemy.block);
  if (b.strength > 0) {
    ctx.fillStyle = '#ffb84f';
    ctx.font = '800 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`🌶 strength +${b.strength}`, 318, 150);
  }
  // battle log pill
  ctx.fillStyle = 'rgba(14,9,30,0.85)';
  rr(130, 76, 560, 44, 22); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffe9b8';
  ctx.font = '700 19px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(b.log, 410, 99);
  ctx.fillStyle = '#fff3d0';
  ctx.font = '800 19px Georgia, serif';
  ctx.fillText(`TURN ${b.turn}`, 410, 140);
  // piles + energy
  drawPile(ctx, 84, 430, b.drawPile.length, 'DRAW', '#7a2a4a');
  drawPile(ctx, 1196, 430, b.discardPile.length, 'DISCARD', '#3a4a6a');
  drawEnergyFlames(ctx, 26, 612, b.energy, b.maxEnergy);
  // hand of oversized cards
  const n = b.hand.length;
  b.hand.forEach((cardId, i) => {
    const card = cardById(cardId);
    const x = 640 + (i - (n - 1) / 2) * 162;
    const y = 606 + Math.abs(i - (n - 1) / 2) * 7;
    const playable = card.cost <= b.energy;
    paintCardFace(ctx, cardId, x, y, 154, 214, {
      angle: (i - (n - 1) / 2) * 0.045,
      playable,
      hover: hover === `card${i}`,
      lift: hover === `card${i}` && playable ? 22 : 0,
    });
    addHit(x - 77, y - 107, 154, 214, 'card', i);
    ctx.fillStyle = 'rgba(14,9,30,0.85)';
    ctx.beginPath(); ctx.arc(x, y + 122, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.font = '800 16px Georgia, serif';
    ctx.fillText(String(i + 1), x, y + 123);
  });
  const btn = drawButton(ctx, 1046, 622, 206, 58, 'End turn  ⏎', hover === 'end');
  addHit(btn.x, btn.y, btn.w, btn.h, 'end');
  if (flash && performance.now() - flash.at < 650) {
    ctx.fillStyle = flash.color;
    ctx.font = '800 54px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(flash.text, flash.x, flash.y - (performance.now() - flash.at) / 14);
  }
}

function drawMap(t) {
  paintNightMarket(ctx, t);
  panel(198, 44, 884, 640);
  title('THE NIGHT MARKET', 'Every row is a stop. The last table ends the run.', 92);
  const map = run.map;
  const legal = reachableStops(map, run.currentStop);
  const px = (node) => 640 + (node.x - 0.5) * 1020;
  const py = (node) => 616 - node.row * 57;
  // paths
  for (const node of map.nodes) {
    for (const nextId of node.next) {
      const next = map.nodes.find((n) => n.id === nextId);
      const walked = node.visited && next.visited;
      ctx.strokeStyle = walked ? '#ffd94f' : 'rgba(255,233,184,0.34)';
      ctx.lineWidth = walked ? 6 : 3;
      ctx.setLineDash(walked ? [] : [7, 8]);
      ctx.beginPath();
      ctx.moveTo(px(node), py(node));
      ctx.quadraticCurveTo((px(node) + px(next)) / 2, (py(node) + py(next)) / 2 - 14, px(next), py(next));
      ctx.stroke();
    }
  }
  ctx.setLineDash([]);
  for (const node of map.nodes) {
    const kind = STOP_KINDS[node.kind];
    const x = px(node);
    const y = py(node);
    const isLegal = legal.includes(node.id);
    const r = node.kind === 'boss' ? 35 : 26;
    if (isLegal) {
      const pulse = 1 + Math.sin(t * 4) * 0.08;
      ctx.fillStyle = 'rgba(255,217,79,0.30)';
      ctx.beginPath(); ctx.arc(x, y, r * 1.45 * pulse, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = node.visited ? '#5a4a2a' : kind.color;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = node.id === run.currentStop ? '#fff' : '#2a1c05';
    ctx.lineWidth = node.id === run.currentStop ? 5 : 3;
    ctx.stroke();
    ctx.fillStyle = '#1c1430';
    ctx.font = `${r}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const glyphs = { battle: '👻', elite: '👑', rest: '🍵', shop: '🌶', event: '🏮', boss: '★' };
    ctx.fillText(glyphs[node.kind], x, y + 2);
    if (node.kind === 'boss' || isLegal) {
      ctx.fillStyle = '#ffe9b8';
      ctx.font = '800 15px Georgia, serif';
      ctx.fillText(kind.label, x, y + r + 14);
    }
    if (isLegal) addHit(x - r, y - r, r * 2, r * 2, 'stop', node.id);
  }
  drawTopStrip(ctx, run);
  // legend strip — every stop kind named once, no label collisions
  const legend = [
    ['👻', 'Hungry Spirit'], ['👑', 'Elite'], ['🍵', 'Tea Rest'],
    ['🌶', 'Spice Shop'], ['🏮', 'Shrine'], ['★', 'Food Critic (boss)'],
  ];
  ctx.font = '700 16px Georgia, serif';
  ctx.textBaseline = 'middle';
  let lx = 268;
  for (const [glyph, label] of legend) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd94f';
    ctx.fillText(glyph, lx, 662);
    ctx.fillStyle = '#ffe9b8';
    ctx.fillText(label, lx + 26, 662);
    lx += 34 + ctx.measureText(label).width + 26;
  }
}

function drawDraft(t) {
  paintNightMarket(ctx, t);
  paintStall(ctx, 640, 588, 0.62);
  title('RECIPE DRAFT', 'Pick 1 of 3 new dishes for your deck.', 96);
  run.draftChoices.forEach((cardId, i) => {
    const x = 340 + i * 300;
    paintCardFace(ctx, cardId, x, 356, 218, 302, { hover: hover === `draft${i}`, lift: hover === `draft${i}` ? 14 : 0 });
    addHit(x - 109, 205, 218, 302, 'draft', i);
  });
  drawTopStrip(ctx, run);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = '700 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Deck grows: ${run.deck.length} cards → ${run.deck.length + 1}   ·   relics on the shelf above`, 640, 556);
  const btn = drawButton(ctx, 530, 596, 220, 54, 'Skip draft', hover === 'skip');
  addHit(btn.x, btn.y, btn.w, btn.h, 'skip');
}

function drawStopScene(t) {
  paintNightMarket(ctx, t);
  paintStall(ctx, 400, 468, 1.05);
  paintCook(ctx, 400, 396, 1.1);
  const scenes = {
    rest: ['TEA REST', 'Heal 18 HP at the tea auntie’s bench.', 'Rest (+18 ♥)'],
    shop: ['SPICE SHOP', 'Buy a recipe for 30 gold. You carry ' + run.gold + ' gold.', 'Buy Bakso Bomb (30)'],
    event: ['LANTERN SHRINE', 'A small lucky relic waits under the lanterns.', 'Take the relic'],
  };
  const [head, sub, action] = scenes[run.phase];
  title(head, sub, 110);
  drawSpeechCard(ctx, 720, 220, 460, spiritLine(run), 'THE MARKET');
  if (run.phase === 'event') {
    const next = Object.values(RELICS).find((r) => !run.relics.includes(r.id));
    if (next) {
      ctx.fillStyle = '#ffe9b8';
      ctx.font = '800 26px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${next.name} — ${next.text}`, 950, 360);
    }
  }
  if (run.phase === 'shop') {
    paintCardFace(ctx, 'baksoBomb', 950, 420, 190, 264, {});
  }
  drawTopStrip(ctx, run);
  const btn = drawButton(ctx, 800, 596, 320, 60, action, hover === 'stop-action');
  addHit(btn.x, btn.y, btn.w, btn.h, 'stop-action');
  const leave = drawButton(ctx, 800, 524, 320, 52, 'Walk on →', hover === 'leave');
  addHit(leave.x, leave.y, leave.w, leave.h, 'leave');
}

function drawEnd(t) {
  paintNightMarket(ctx, t);
  paintStall(ctx, 640, 520, 0.95);
  paintCook(ctx, 640, 452, 0.95, run.phase === 'lost' ? 'hurt' : 'ready');
  if (run.phase === 'won') {
    paintSpirit(ctx, 980, 420, 1.0, 'critic', '#2e2a3a', t);
    title('FIVE STARS ★★★★★', run.message, 120);
  } else {
    paintSpirit(ctx, 300, 420, 1.0, 'kunti', '#e8e2f2', t);
    paintSpirit(ctx, 980, 420, 1.0, 'pocong', '#dfe6ee', t + 1);
    title('THE STALL GOES DARK', run.message, 120);
  }
  panel(390, 196, 500, 150);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = '700 23px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`Battles won: ${run.battlesWon}    Deck: ${run.deck.length} cards`, 640, 240);
  ctx.fillText(`Gold: ${run.gold}    Relics: ${run.relics.length}    HP: ${run.hp}/${run.maxHp}`, 640, 282);
  ctx.fillText(`Stops visited: ${run.visitedStops.length} of ${run.map.nodes.length}`, 640, 324);
  const btn = drawButton(ctx, 490, 596, 300, 60, '↻  New night, new run', hover === 'again');
  addHit(btn.x, btn.y, btn.w, btn.h, 'again');
}

function draw(now) {
  hits = [];
  const t = shot ? 1.7 : now / 1000;
  if (run.phase === 'cover') drawCover(t);
  else if (run.phase === 'battle') drawBattle(t);
  else if (run.phase === 'map') drawMap(t);
  else if (run.phase === 'draft') drawDraft(t);
  else if (run.phase === 'won' || run.phase === 'lost') drawEnd(t);
  else drawStopScene(t);
  if (!shot) requestAnimationFrame(draw);
}

function act(action, id) {
  ensureAudio();
  if (action === 'start') { run.phase = 'map'; chime(); }
  else if (action === 'stop') { if (chooseStop(run, id)) chime(); }
  else if (action === 'card') {
    const before = run.battle ? run.battle.enemy.hp : 0;
    const result = playCard(run, id);
    if (result.ok) {
      cardPlay();
      const dealt = run.battle ? before - run.battle.enemy.hp : before;
      if (dealt > 0) flash = { text: `-${dealt}`, x: 948, y: 250, color: '#ffd94f', at: performance.now() };
      if (run.phase === 'draft' || run.phase === 'won') chime();
    }
  } else if (action === 'end') {
    const hpBefore = run.hp;
    endTurn(run);
    if (run.hp < hpBefore) {
      bite();
      flash = { text: `-${hpBefore - run.hp}`, x: 318, y: 250, color: '#ff7a6a', at: performance.now() };
    }
  } else if (action === 'draft') { if (pickDraft(run, id)) draftPick(); }
  else if (action === 'skip') skipDraft(run);
  else if (action === 'stop-action') {
    if (run.phase === 'rest') { restAtTeaStall(run); chime(); }
    else if (run.phase === 'shop') { if (buyFromSpiceShop(run, 'baksoBomb')) { draftPick(); leaveStop(run); } }
    else if (run.phase === 'event') {
      const next = Object.values(RELICS).find((r) => !run.relics.includes(r.id));
      if (next) prayAtShrine(run, next.id);
      else leaveStop(run);
      chime();
    }
  } else if (action === 'leave') leaveStop(run);
  else if (action === 'again') { run = newRun((Date.now() % 1000000000) || 7); run.phase = 'map'; }
  if (shot) draw(0);
}

function toGame(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((evt.clientX - rect.left) / rect.width) * W,
    y: ((evt.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('click', (evt) => {
  const p = toGame(evt);
  const hit = hits.slice().reverse().find((h) => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h);
  if (hit) act(hit.action, hit.id);
});

canvas.addEventListener('mousemove', (evt) => {
  const p = toGame(evt);
  const hit = hits.slice().reverse().find((h) => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h);
  hover = hit ? (hit.action === 'card' ? `card${hit.id}` : hit.action === 'draft' ? `draft${hit.id}` : hit.action) : null;
  canvas.style.cursor = hit ? 'pointer' : 'default';
});

window.addEventListener('keydown', (evt) => {
  const key = evt.key.toLowerCase();
  if (run.phase === 'cover' && (key === 'enter' || key === ' ')) act('start');
  else if (run.phase === 'battle' && /^[1-9]$/.test(key)) act('card', Number(key) - 1);
  else if (run.phase === 'battle' && (key === 'e' || key === 'enter')) act('end');
  else if (run.phase === 'draft' && /^[1-3]$/.test(key)) act('draft', Number(key) - 1);
  else if ((run.phase === 'won' || run.phase === 'lost') && key === 'r') act('again');
});

draw(0);
