// Proof tests: full run loop, battle rules, map reachability, determinism.
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  chooseStop, endTurn, newRun, pickDraft, playCard, restAtTeaStall,
} from '../game/src/battle.js';
import { DISH_CARDS, DRAFT_POOL } from '../game/src/cards.js';
import { buildStarterDeck, makeRng, shuffleDeck } from '../game/src/deck.js';
import { reachableStops } from '../game/src/night-map.js';
import { stagedRun } from '../game/src/shots.js';

test('starter deck is 10 known dish cards', () => {
  const deck = buildStarterDeck();
  assert.equal(deck.length, 10);
  for (const id of deck) assert.ok(DISH_CARDS[id], id);
  assert.ok(DRAFT_POOL.length >= 12);
});

test('seeded shuffle is deterministic', () => {
  const a = shuffleDeck(buildStarterDeck(), makeRng(42));
  const b = shuffleDeck(buildStarterDeck(), makeRng(42));
  assert.deepEqual(a, b);
});

test('map: boss reachable, every node reachable, rows end at boss', () => {
  const run = newRun(20261213);
  const { map } = run;
  assert.equal(map.rows.length, 8);
  assert.equal(map.rows[7][0].kind, 'boss');
  const seen = new Set(map.rows[0].map((n) => n.id));
  for (let row = 0; row < 7; row += 1) {
    for (const node of map.rows[row]) {
      assert.ok(node.next.length >= 1, node.id);
      for (const id of node.next) seen.add(id);
    }
  }
  assert.equal(seen.size, map.nodes.length);
});

test('battle: draw 5, energy gates cards, intent resolves, block absorbs', () => {
  const run = newRun(7);
  run.phase = 'map';
  assert.equal(chooseStop(run, run.map.rows[0][0].id), true);
  assert.equal(run.phase, 'battle');
  assert.equal(run.battle.hand.length, 5);
  assert.equal(run.battle.energy, 3);
  assert.ok(run.battle.enemy.intent.label.length > 3);
  // Force a known hand: two 2-cost cards cannot both be played on 3 energy.
  run.battle.hand = ['baksoBomb', 'kerupukWall', 'esTehShield'];
  const enemyHp = run.battle.enemy.hp;
  assert.equal(playCard(run, 0).ok, true);
  assert.equal(run.battle.enemy.hp, enemyHp - 16);
  assert.equal(run.battle.energy, 1);
  assert.equal(playCard(run, 0).ok, false); // kerupukWall costs 2
  assert.equal(playCard(run, 1).ok, true); // es teh costs 0, +4 block
  assert.equal(run.battle.block, 4);
  run.battle.enemy.intent = { type: 'attack', amount: 9, label: 'Bites for 9' };
  const hp = run.hp;
  endTurn(run);
  assert.equal(run.hp, hp - 5); // 9 - 4 block
  assert.equal(run.battle.turn, 2);
  assert.equal(run.battle.hand.length, 5);
  assert.equal(run.battle.energy, 3);
  assert.equal(run.battle.block, 0);
});

test('full run: map to boss win through real choices', () => {
  const run = newRun(99);
  run.phase = 'map';
  run.hp = 500; run.maxHp = 500; // proof of loop completion, not balance
  let guard = 0;
  while (run.phase !== 'won' && run.phase !== 'lost' && guard < 400) {
    guard += 1;
    if (run.phase === 'map') {
      const options = reachableStops(run.map, run.currentStop);
      assert.ok(options.length > 0, 'map always offers a stop');
      chooseStop(run, options[0]);
    } else if (run.phase === 'battle') {
      // Greedy: play every affordable card, then end turn.
      let played = true;
      while (played && run.phase === 'battle') {
        played = false;
        for (let i = 0; i < run.battle.hand.length; i += 1) {
          if (DISH_CARDS[run.battle.hand[i]].cost <= run.battle.energy) {
            playCard(run, i);
            played = true;
            break;
          }
        }
      }
      if (run.phase === 'battle') endTurn(run);
    } else if (run.phase === 'draft') {
      const before = run.deck.length;
      assert.equal(pickDraft(run, 0), true);
      assert.equal(run.deck.length, before + 1);
    } else if (run.phase === 'rest') {
      restAtTeaStall(run);
    } else {
      run.phase = 'map'; // shop / shrine: walk on
    }
  }
  assert.equal(run.phase, 'won');
  assert.ok(run.battlesWon >= 4);
  assert.equal(run.visitedStops.length, 8);
});

test('lose path: stall heart eaten ends the run', () => {
  const run = newRun(5);
  run.phase = 'map';
  chooseStop(run, run.map.rows[0][0].id);
  run.hp = 3;
  run.battle.block = 0;
  run.battle.enemy.intent = { type: 'attack', amount: 9, label: 'Bites for 9' };
  endTurn(run);
  assert.equal(run.phase, 'lost');
  assert.equal(run.hp, 0);
});

test('staged screenshot states are real engine states', () => {
  const cover = stagedRun('cover');
  assert.equal(cover.phase, 'cover');
  const battle = stagedRun('battle');
  assert.equal(battle.phase, 'battle');
  assert.equal(battle.battle.hand.length, 5);
  assert.equal(battle.battle.enemy.intent.label, 'Bites for 9');
  const hp = battle.battle.enemy.hp;
  assert.equal(playCard(battle, 0).ok, true);
  assert.equal(battle.battle.enemy.hp, hp - 8);
  const map = stagedRun('map');
  assert.equal(map.phase, 'map');
  assert.equal(map.visitedStops.length, 4);
  const draft = stagedRun('draft');
  assert.equal(draft.phase, 'draft');
  assert.equal(draft.draftChoices.length, 3);
});

test('same seed, same run opening', () => {
  const a = newRun(1234);
  const b = newRun(1234);
  a.phase = 'map'; b.phase = 'map';
  chooseStop(a, a.map.rows[0][0].id);
  chooseStop(b, b.map.rows[0][0].id);
  assert.deepEqual(a.battle.hand, b.battle.hand);
  assert.equal(a.battle.enemy.name, b.battle.enemy.name);
});
