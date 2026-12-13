// Dish cards of the Midnight Stall. Every card is a dish the cook can
// serve; spirits fear flavour more than steel. Original names and art.
export const DISH_CARDS = {
  sambalStrike: {
    id: 'sambalStrike', name: 'Sambal Strike', cost: 1, kind: 'attack',
    damage: 8, color: '#e2483d', icon: 'chili',
    text: 'Deal 8 damage.', flavour: 'It bites back.',
  },
  rendangGuard: {
    id: 'rendangGuard', name: 'Rendang Guard', cost: 1, kind: 'block',
    block: 7, color: '#8a5a2b', icon: 'pot',
    text: 'Gain 7 block.', flavour: 'Slow-cooked courage.',
  },
  sateSkewer: {
    id: 'sateSkewer', name: 'Sate Skewer', cost: 1, kind: 'attack',
    damage: 5, hits: 2, color: '#d98a2b', icon: 'skewer',
    text: 'Deal 5 damage twice.', flavour: 'Two sticks, no mercy.',
  },
  baksoBomb: {
    id: 'baksoBomb', name: 'Bakso Bomb', cost: 2, kind: 'attack',
    damage: 16, color: '#b5542d', icon: 'bowl',
    text: 'Deal 16 damage.', flavour: 'The big meatball.',
  },
  esTehShield: {
    id: 'esTehShield', name: 'Es Teh Shield', cost: 0, kind: 'block',
    block: 4, color: '#c98a3d', icon: 'glass',
    text: 'Gain 4 block.', flavour: 'Ice-cold, sweet, brave.',
  },
  kerupukWall: {
    id: 'kerupukWall', name: 'Kerupuk Wall', cost: 2, kind: 'block',
    block: 13, color: '#e3c878', icon: 'cracker',
    text: 'Gain 13 block.', flavour: 'Crunchy fortifications.',
  },
  kopiSurge: {
    id: 'kopiSurge', name: 'Kopi Surge', cost: 0, kind: 'buff',
    energy: 1, draw: 1, color: '#5b3a24', icon: 'cup',
    text: 'Gain 1 energy. Draw 1.', flavour: 'Tubruk courage.',
  },
  chiliOil: {
    id: 'chiliOil', name: 'Chili Oil', cost: 1, kind: 'buff',
    strength: 2, color: '#c22e1f', icon: 'bottle',
    text: 'Gain 2 strength.', flavour: 'Every dish hits harder.',
  },
  nasiUduk: {
    id: 'nasiUduk', name: 'Nasi Uduk', cost: 1, kind: 'heal',
    heal: 6, block: 4, color: '#e8ddc0', icon: 'rice',
    text: 'Heal 6. Gain 4 block.', flavour: 'Coconut rice comfort.',
  },
  martabakFlip: {
    id: 'martabakFlip', name: 'Martabak Flip', cost: 1, kind: 'attack',
    damage: 6, draw: 1, color: '#d9a441', icon: 'pan',
    text: 'Deal 6 damage. Draw 1.', flavour: 'Flipped with style.',
  },
  gulaiWave: {
    id: 'gulaiWave', name: 'Gulai Wave', cost: 2, kind: 'attack',
    damage: 11, block: 6, color: '#a86a1e', icon: 'wave',
    text: 'Deal 11 damage. Gain 6 block.', flavour: 'A curry tsunami.',
  },
  pisangGoreng: {
    id: 'pisangGoreng', name: 'Pisang Goreng', cost: 0, kind: 'attack',
    damage: 4, color: '#e0b84f', icon: 'banana',
    text: 'Deal 4 damage.', flavour: 'Hot, crisp, thrown.',
  },
  sotoSteam: {
    id: 'sotoSteam', name: 'Soto Steam', cost: 1, kind: 'debuff',
    weaken: 3, block: 5, color: '#7fae7a', icon: 'steam',
    text: 'Enemy deals 3 less. Gain 5 block.', flavour: 'Steam in the eyes.',
  },
  rawonNight: {
    id: 'rawonNight', name: 'Rawon Night', cost: 3, kind: 'attack',
    damage: 24, color: '#3a2e4a', icon: 'moon',
    text: 'Deal 24 damage.', flavour: 'Black soup, black night.',
  },
  tempeShield: {
    id: 'tempeShield', name: 'Tempe Shield', cost: 1, kind: 'block',
    block: 9, color: '#c9a86a', icon: 'tempe',
    text: 'Gain 9 block.', flavour: 'Fermented and fearless.',
  },
  bandrekWarmth: {
    id: 'bandrekWarmth', name: 'Bandrek Warmth', cost: 1, kind: 'heal',
    heal: 9, color: '#9a5a34', icon: 'mug',
    text: 'Heal 9.', flavour: 'Ginger warms the stall.',
  },
  mieGorengRush: {
    id: 'mieGorengRush', name: 'Mie Goreng Rush', cost: 1, kind: 'attack',
    damage: 7, energy: 0, draw: 0, color: '#d97b2b', icon: 'noodle',
    text: 'Deal 7 damage.', flavour: 'Wok hei, full speed.',
  },
  kleponPop: {
    id: 'kleponPop', name: 'Klepon Pop', cost: 0, kind: 'buff',
    draw: 2, color: '#5f9e52', icon: 'klepon',
    text: 'Draw 2 cards.', flavour: 'Palm sugar surprise.',
  },
};

export const DRAFT_POOL = [
  'sateSkewer', 'baksoBomb', 'kerupukWall', 'kopiSurge', 'chiliOil',
  'nasiUduk', 'martabakFlip', 'gulaiWave', 'pisangGoreng', 'sotoSteam',
  'rawonNight', 'tempeShield', 'bandrekWarmth', 'mieGorengRush', 'kleponPop',
];

export function cardById(id) {
  const card = DISH_CARDS[id];
  if (!card) throw new Error(`unknown dish card: ${id}`);
  return card;
}
