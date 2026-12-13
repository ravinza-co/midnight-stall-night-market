// Seeded RNG, starter deck, shuffle / draw / discard for the stall run.
import { cardById } from './cards.js';

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function rng() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function shuffleDeck(deck, rng) {
  const out = deck.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function buildStarterDeck() {
  return [
    'sambalStrike', 'sambalStrike', 'sambalStrike', 'sambalStrike',
    'rendangGuard', 'rendangGuard', 'rendangGuard', 'rendangGuard',
    'esTehShield', 'martabakFlip',
  ].map((id) => cardById(id).id);
}

export function drawCards(state, count) {
  let drawn = 0;
  while (drawn < count) {
    if (state.drawPile.length === 0) {
      if (state.discardPile.length === 0) break;
      state.drawPile = shuffleDeck(state.discardPile, state.rng);
      state.discardPile = [];
    }
    state.hand.push(state.drawPile.pop());
    drawn += 1;
  }
  return drawn;
}

export function discardHand(state) {
  state.discardPile.push(...state.hand);
  state.hand = [];
}
