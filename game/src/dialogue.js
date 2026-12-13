// Spirit lines — state-aware hunger, spoken at the counter.
export const SPIRIT_LINES = {
  cover: 'One stall. One cook. A whole market of hungry ghosts.',
  battleStart: '“Feed me something unforgettable, cook.”',
  enemyHurt: '“Ow! That sambal has a memory!”',
  enemyBlock: '“Banana leaf. You cannot season what you cannot reach.”',
  playerHurt: '“Your stall heart tastes like home…”',
  draft: '“Take the recipe. You earned it tonight.”',
  rest: 'The tea auntie pours without asking. “Sit. Breathe.”',
  shop: '“Spices, recipes, courage — thirty gold, no refunds.”',
  shrine: 'The lantern shrine hums. Something small and lucky waits.',
  boss: '“I have closed a hundred stalls with one review. Impress me.”',
  won: '“Five stars. I shall haunt only for dessert.”',
  lost: 'The queue sighs, full at last. The stall heart is gone.',
};

export function spiritLine(run) {
  if (run.phase === 'won') return SPIRIT_LINES.won;
  if (run.phase === 'lost') return SPIRIT_LINES.lost;
  if (run.phase === 'draft') return SPIRIT_LINES.draft;
  if (run.phase === 'rest') return SPIRIT_LINES.rest;
  if (run.phase === 'shop') return SPIRIT_LINES.shop;
  if (run.phase === 'event') return SPIRIT_LINES.shrine;
  if (run.phase === 'battle' && run.battle) {
    if (run.battle.kind === 'boss' && run.battle.turn === 1) return SPIRIT_LINES.boss;
    if (run.battle.enemy.hp <= run.battle.enemy.maxHp / 3) return SPIRIT_LINES.enemyHurt;
    if (run.hp <= run.maxHp / 3) return SPIRIT_LINES.playerHurt;
    return SPIRIT_LINES.battleStart;
  }
  if (run.phase === 'cover') return SPIRIT_LINES.cover;
  return 'The market rows glitter. Choose your next stop, cook.';
}
