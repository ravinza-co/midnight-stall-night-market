// Relics on the stall shelf — small permanent blessings for the run.
export const RELICS = {
  luckyLadle: {
    id: 'luckyLadle', name: 'Lucky Ladle', icon: 'ladle',
    text: 'Start each battle with 4 block.',
  },
  chiliCharm: {
    id: 'chiliCharm', name: 'Chili Charm', icon: 'chili',
    text: 'Your first attack each turn deals +3.',
  },
  brassKettle: {
    id: 'brassKettle', name: 'Brass Kettle', icon: 'kettle',
    text: 'Heal 3 after every battle.',
  },
  moonApron: {
    id: 'moonApron', name: 'Moon Apron', icon: 'moon',
    text: 'Max HP +10. Heal 10 now.',
  },
};

export function grantRelic(run, relicId) {
  if (!RELICS[relicId]) throw new Error(`unknown relic: ${relicId}`);
  if (run.relics.includes(relicId)) return false;
  run.relics.push(relicId);
  if (relicId === 'moonApron') {
    run.maxHp += 10;
    run.hp = Math.min(run.maxHp, run.hp + 10);
  }
  return true;
}

export function relicHooks(run) {
  return {
    startBlock: run.relics.includes('luckyLadle') ? 4 : 0,
    firstAttackBonus: run.relics.includes('chiliCharm') ? 3 : 0,
    afterBattleHeal: run.relics.includes('brassKettle') ? 3 : 0,
  };
}
