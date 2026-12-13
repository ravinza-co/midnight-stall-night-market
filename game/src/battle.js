// Battle engine: energy, hand, block, enemy intents, win / lose.
// Pure logic — the painter reads this state, tests drive it headless.
import { cardById, DRAFT_POOL } from './cards.js';
import { buildStarterDeck, discardHand, drawCards, makeRng, shuffleDeck } from './deck.js';
import { generateMarketMap, reachableStops, stopById } from './night-map.js';
import { grantRelic, relicHooks } from './relics.js';

export const SPIRITS = {
  battle: [
    { name: 'Pocong Snacker', hp: 34, bite: 8, color: '#dfe6ee', shape: 'pocong' },
    { name: 'Kuntilanak Taster', hp: 40, bite: 9, color: '#e8e2f2', shape: 'kunti' },
    { name: 'Tuyul Thief', hp: 28, bite: 7, color: '#bfe3c0', shape: 'tuyul' },
    { name: 'Genderuwo Gourmet', hp: 48, bite: 10, color: '#8a6a4a', shape: 'genderuwo' },
  ],
  elite: [
    { name: 'Leak Glutton', hp: 68, bite: 12, color: '#e8b4b4', shape: 'leak' },
    { name: 'Barong Banqueter', hp: 76, bite: 11, color: '#f2d492', shape: 'barong' },
  ],
  boss: [
    { name: 'The Food Critic', hp: 110, bite: 14, color: '#2e2a3a', shape: 'critic' },
  ],
};

export function newRun(seed) {
  return {
    seed,
    rng: makeRng(seed),
    hp: 60,
    maxHp: 60,
    gold: 45,
    deck: buildStarterDeck(),
    relics: [],
    map: generateMarketMap(seed),
    currentStop: null,
    visitedStops: [],
    battlesWon: 0,
    phase: 'cover', // cover | map | battle | draft | rest | shop | event | won | lost
    battle: null,
    draftChoices: [],
    message: 'Feed them, or they feed on the stall.',
  };
}

export function chooseStop(run, stopId) {
  const legal = reachableStops(run.map, run.currentStop);
  if (!legal.includes(stopId)) return false;
  const stop = stopById(run.map, stopId);
  stop.visited = true;
  run.currentStop = stopId;
  run.visitedStops.push(stopId);
  if (stop.kind === 'battle' || stop.kind === 'elite' || stop.kind === 'boss') {
    startBattle(run, stop.kind);
  } else {
    run.phase = stop.kind; // rest | shop | event
  }
  return true;
}

export function startBattle(run, kind) {
  const pool = SPIRITS[kind];
  const base = pool[Math.floor(run.rng() * pool.length)];
  const depth = run.battlesWon;
  const enemy = {
    name: base.name, shape: base.shape, color: base.color,
    hp: base.hp + depth * 3, maxHp: base.hp + depth * 3,
    bite: base.bite + Math.floor(depth / 2),
    block: 0, weaken: 0, intent: null,
  };
  const hooks = relicHooks(run);
  run.battle = {
    kind, enemy, rng: run.rng,
    drawPile: shuffleDeck(run.deck, run.rng),
    discardPile: [],
    hand: [],
    energy: 3, maxEnergy: 3,
    block: hooks.startBlock,
    strength: 0,
    turn: 1,
    attacksThisTurn: 0,
    firstAttackBonus: hooks.firstAttackBonus,
    log: `${enemy.name} drifts up to the counter, hungry.`,
  };
  run.phase = 'battle';
  rollIntent(run);
  drawCards(run.battle, 5);
  return run.battle;
}

export function rollIntent(run) {
  const b = run.battle;
  const roll = run.rng();
  if (b.kind === 'boss' && b.turn % 3 === 0) {
    b.enemy.intent = { type: 'attack', amount: b.enemy.bite + 6, label: `Scathing review for ${b.enemy.bite + 6}` };
  } else if (roll < 0.62) {
    b.enemy.intent = { type: 'attack', amount: b.enemy.bite, label: `Bites for ${b.enemy.bite}` };
  } else if (roll < 0.82) {
    b.enemy.intent = { type: 'defend', amount: 9, label: 'Wraps in banana leaf (+9 block)' };
  } else {
    b.enemy.intent = { type: 'buff', amount: 2, label: 'Grows hungrier (+2 bite)' };
  }
  return b.enemy.intent;
}

export function applyBlock(target, amount) {
  target.block += amount;
  return target.block;
}

export function dealDamage(run, raw) {
  const enemy = run.battle.enemy;
  const blocked = Math.min(enemy.block, raw);
  enemy.block -= blocked;
  const dealt = raw - blocked;
  enemy.hp -= dealt;
  return dealt;
}

export function playCard(run, handIndex) {
  const b = run.battle;
  if (!b || run.phase !== 'battle') return { ok: false, why: 'no battle' };
  const cardId = b.hand[handIndex];
  if (!cardId) return { ok: false, why: 'no card' };
  const card = cardById(cardId);
  if (card.cost > b.energy) return { ok: false, why: 'not enough energy' };
  b.energy -= card.cost;
  b.hand.splice(handIndex, 1);
  b.discardPile.push(cardId);
  const events = [];
  if (card.damage) {
    const hits = card.hits || 1;
    for (let i = 0; i < hits; i += 1) {
      let amount = card.damage + b.strength;
      if (b.attacksThisTurn === 0) amount += b.firstAttackBonus;
      b.attacksThisTurn += 1;
      events.push(`dealt ${dealDamage(run, amount)}`);
    }
  }
  if (card.block) { applyBlock(b, card.block); events.push(`+${card.block} block`); }
  if (card.heal) { run.hp = Math.min(run.maxHp, run.hp + card.heal); events.push(`healed ${card.heal}`); }
  if (card.energy) { b.energy += card.energy; events.push(`+${card.energy} energy`); }
  if (card.strength) { b.strength += card.strength; events.push(`+${card.strength} strength`); }
  if (card.weaken) { b.enemy.weaken += card.weaken; events.push(`enemy weakened ${card.weaken}`); }
  if (card.draw) { drawCards(b, card.draw); events.push(`drew ${card.draw}`); }
  b.log = `${card.name}: ${events.join(', ')}.`;
  if (b.enemy.hp <= 0) winBattle(run);
  return { ok: true, card, events };
}

export function endTurn(run) {
  const b = run.battle;
  if (!b || run.phase !== 'battle') return { ok: false };
  discardHand(b);
  resolveEnemyTurn(run);
  if (run.phase !== 'battle') return { ok: true };
  b.turn += 1;
  b.energy = b.maxEnergy;
  b.block = 0;
  b.attacksThisTurn = 0;
  rollIntent(run);
  drawCards(b, 5);
  return { ok: true };
}

export function resolveEnemyTurn(run) {
  const b = run.battle;
  const enemy = b.enemy;
  const intent = enemy.intent;
  enemy.block = 0;
  if (intent.type === 'attack') {
    const amount = Math.max(0, intent.amount - enemy.weaken);
    const blocked = Math.min(b.block, amount);
    b.block -= blocked;
    const dealt = amount - blocked;
    run.hp -= dealt;
    b.log = `${enemy.name} bites for ${amount} — ${blocked} blocked, ${dealt} through.`;
  } else if (intent.type === 'defend') {
    applyBlock(enemy, intent.amount);
    b.log = `${enemy.name} wraps itself in banana leaf.`;
  } else {
    enemy.bite += intent.amount;
    b.log = `${enemy.name} grows hungrier. Its bite is now ${enemy.bite}.`;
  }
  if (run.hp <= 0) {
    run.hp = 0;
    run.phase = 'lost';
    run.message = 'The stall heart is eaten. The lanterns go dark.';
  }
  return b.log;
}

export function winBattle(run) {
  const kind = run.battle.kind;
  run.battlesWon += 1;
  run.gold += kind === 'boss' ? 0 : kind === 'elite' ? 32 : 16;
  const heal = relicHooks(run).afterBattleHeal;
  if (heal) run.hp = Math.min(run.maxHp, run.hp + heal);
  run.battle = null;
  if (kind === 'boss') {
    run.phase = 'won';
    run.message = 'The Food Critic weeps with joy. Five stars. The stall survives the night.';
    return;
  }
  run.draftChoices = draftChoices(run);
  run.phase = 'draft';
}

export function draftChoices(run) {
  const pool = shuffleDeck(DRAFT_POOL, run.rng);
  return pool.slice(0, 3);
}

export function pickDraft(run, index) {
  const cardId = run.draftChoices[index];
  if (!cardId) return false;
  run.deck.push(cardId);
  run.draftChoices = [];
  run.phase = 'map';
  return true;
}

export function skipDraft(run) {
  run.draftChoices = [];
  run.phase = 'map';
}

export function restAtTeaStall(run) {
  run.hp = Math.min(run.maxHp, run.hp + 18);
  run.phase = 'map';
  return run.hp;
}

export function buyFromSpiceShop(run, cardId) {
  const price = 30;
  if (run.gold < price || !DRAFT_POOL.includes(cardId)) return false;
  run.gold -= price;
  run.deck.push(cardId);
  return true;
}

export function prayAtShrine(run, relicId) {
  const granted = grantRelic(run, relicId);
  run.phase = 'map';
  return granted;
}

export function leaveStop(run) {
  run.phase = 'map';
}
