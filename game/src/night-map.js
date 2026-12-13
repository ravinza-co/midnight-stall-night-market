// The branching map of night-market stops. Every run walks the rows
// from the market gate to the Food Critic's table — the boss node that
// ends the run, one way or the other.
import { makeRng } from './deck.js';

export const STOP_KINDS = {
  battle: { label: 'Hungry Spirit', icon: 'spirit', color: '#7fb2d9' },
  elite: { label: 'Elite Glutton', icon: 'crown', color: '#e2483d' },
  rest: { label: 'Tea Rest', icon: 'cup', color: '#7fae7a' },
  shop: { label: 'Spice Shop', icon: 'shop', color: '#e3c878' },
  event: { label: 'Lantern Shrine', icon: 'lantern', color: '#c9a0dc' },
  boss: { label: 'The Food Critic', icon: 'critic', color: '#ffd94f' },
};

export function generateMarketMap(seed) {
  const rng = makeRng(seed ^ 0x9e3779b9);
  const rows = [];
  const rowKinds = [
    ['battle', 'battle'],
    ['battle', 'event', 'battle'],
    ['rest', 'battle', 'shop'],
    ['battle', 'elite', 'battle'],
    ['shop', 'battle', 'rest'],
    ['elite', 'battle'],
    ['rest', 'shop'],
    ['boss'],
  ];
  rowKinds.forEach((kinds, row) => {
    const nodes = kinds.map((kind, col) => ({
      id: `r${row}c${col}`,
      row, col, kind,
      x: 0.5 + (col - (kinds.length - 1) / 2) * 0.24 + (rng() - 0.5) * 0.03,
      y: 0.88 - row * 0.115,
      next: [],
      visited: false,
    }));
    rows.push(nodes);
  });
  for (let row = 0; row < rows.length - 1; row += 1) {
    for (const node of rows[row]) {
      const targets = rows[row + 1]
        .slice()
        .sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x))
        .slice(0, 2);
      node.next = targets.map((t) => t.id);
    }
    // Guarantee every next-row node is reachable from some node.
    for (const target of rows[row + 1]) {
      if (!rows[row].some((n) => n.next.includes(target.id))) {
        const nearest = rows[row]
          .slice()
          .sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return { rows, nodes: rows.flat() };
}

export function reachableStops(map, currentId) {
  if (!currentId) return map.rows[0].map((n) => n.id);
  const current = map.nodes.find((n) => n.id === currentId);
  return current ? current.next.slice() : [];
}

export function stopById(map, id) {
  return map.nodes.find((n) => n.id === id) || null;
}
