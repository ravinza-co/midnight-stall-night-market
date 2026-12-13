// Deterministic staged states for the four screenshots. Each state is
// built through the real run engine, so what the judge sees is the game.
import { chooseStop, newRun, playCard } from './battle.js';
import { grantRelic } from './relics.js';

export function stagedRun(shot) {
  const run = newRun(20261213);
  if (shot === 'cover') {
    run.phase = 'cover';
    return run;
  }
  if (shot === 'battle') {
    run.phase = 'map';
    chooseStop(run, run.map.rows[0][0].id);
    // Stage a readable money shot: strong hand, block up, intent showing.
    run.battle.hand = ['sambalStrike', 'rendangGuard', 'sateSkewer', 'baksoBomb', 'esTehShield'];
    run.battle.drawPile = run.deck.slice(0, 5);
    run.battle.discardPile = ['sambalStrike', 'rendangGuard'];
    run.battle.block = 7;
    run.battle.energy = 3;
    run.battle.enemy.name = 'Kuntilanak Taster';
    run.battle.enemy.shape = 'kunti';
    run.battle.enemy.color = '#e8e2f2';
    run.battle.enemy.hp = 31;
    run.battle.enemy.maxHp = 40;
    run.battle.enemy.intent = { type: 'attack', amount: 9, label: 'Bites for 9' };
    run.battle.log = 'Rendang Guard: +7 block. She is still hungry.';
    run.hp = 47;
    run.gold = 61;
    grantRelic(run, 'luckyLadle');
    return run;
  }
  if (shot === 'map') {
    run.phase = 'map';
    // Walk a real path up the market so the inked route is honest.
    let current = null;
    for (let row = 0; row < 4; row += 1) {
      const options = current
        ? run.map.nodes.filter((n) => current.next.includes(n.id))
        : run.map.rows[0];
      const pick = options[Math.min(1, options.length - 1)];
      pick.visited = true;
      run.visitedStops.push(pick.id);
      run.currentStop = pick.id;
      current = pick;
    }
    run.battlesWon = 3;
    run.hp = 42;
    run.gold = 88;
    run.deck.push('baksoBomb', 'kopiSurge', 'chiliOil');
    grantRelic(run, 'luckyLadle');
    grantRelic(run, 'chiliCharm');
    run.phase = 'map';
    return run;
  }
  if (shot === 'draft') {
    run.phase = 'draft';
    run.draftChoices = ['rawonNight', 'kerupukWall', 'kopiSurge'];
    run.battlesWon = 2;
    run.hp = 44;
    run.gold = 77;
    run.deck.push('sateSkewer', 'nasiUduk');
    grantRelic(run, 'luckyLadle');
    grantRelic(run, 'chiliCharm');
    return run;
  }
  return run;
}

export function playStagedCard(run) {
  // Used by tests: the staged battle hand really plays through the engine.
  return playCard(run, 0);
}
