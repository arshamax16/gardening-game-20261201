// Staged garden states for screenshots: each one is a real game state the
// player could reach, pre-built so the cover shows the whole game at a
// glance — beds at several growth stages, the can in hand, both inventories
// and the season calendar. `?shot=cover|water|harvest|autumn` picks one.

import { newGame } from './state.js';

function setPlot(state, i, crop, stage, watered) {
  state.plots[i] = { crop, stage, watered };
}

export function demoState(kind) {
  const s = newGame();
  if (kind === 'cover') {
    // Day 12 of Spring: every stage on show, a few ripe, basket filling up.
    s.day = 12;
    s.seasonDay = 12;
    s.coins = 128;
    s.seeds = { carrot: 2, tomato: 4, sunflower: 1, pumpkin: 2 };
    s.harvest = { carrot: 5, tomato: 3, sunflower: 1, pumpkin: 0 };
    setPlot(s, 0, 'carrot', 0, true);
    setPlot(s, 1, 'carrot', 2, false);
    setPlot(s, 2, 'tomato', 1, true);
    setPlot(s, 3, 'tomato', 3, false);
    setPlot(s, 4, 'sunflower', 2, true);
    setPlot(s, 5, 'sunflower', 4, false);
    setPlot(s, 6, 'pumpkin', 1, true);
    setPlot(s, 7, 'pumpkin', 3, false);
    setPlot(s, 8, 'tomato', 0, true);
    setPlot(s, 9, 'carrot', 1, true);
    setPlot(s, 10, 'sunflower', 1, false);
    setPlot(s, 11, 'pumpkin', 5, false);
    s.tool = 'can';
    return s;
  }
  if (kind === 'water') {
    // Day 5: the can mid-pour over a thirsty tomato bed.
    s.day = 5;
    s.seasonDay = 5;
    s.coins = 64;
    s.seeds = { carrot: 2, tomato: 2, sunflower: 2, pumpkin: 1 };
    s.harvest = { carrot: 1, tomato: 0, sunflower: 0, pumpkin: 0 };
    setPlot(s, 0, 'carrot', 1, true);
    setPlot(s, 1, 'carrot', 2, true);
    setPlot(s, 2, 'tomato', 1, false);
    setPlot(s, 3, 'tomato', 2, true);
    setPlot(s, 6, 'sunflower', 1, true);
    setPlot(s, 7, 'pumpkin', 1, false);
    s.tool = 'can';
    s.pourPlot = 2;
    return s;
  }
  if (kind === 'harvest') {
    // Day 20: a bumper crop — nearly everything ripe, basket full.
    s.day = 20;
    s.seasonDay = 20;
    s.coins = 246;
    s.seeds = { carrot: 4, tomato: 3, sunflower: 2, pumpkin: 1 };
    s.harvest = { carrot: 9, tomato: 7, sunflower: 4, pumpkin: 2 };
    setPlot(s, 0, 'carrot', 2, false);
    setPlot(s, 1, 'carrot', 2, false);
    setPlot(s, 2, 'tomato', 3, false);
    setPlot(s, 3, 'tomato', 3, false);
    setPlot(s, 4, 'sunflower', 4, false);
    setPlot(s, 5, 'sunflower', 4, false);
    setPlot(s, 6, 'pumpkin', 5, false);
    setPlot(s, 7, 'pumpkin', 4, true);
    setPlot(s, 8, 'tomato', 2, true);
    setPlot(s, 9, 'carrot', 1, true);
    setPlot(s, 10, 'sunflower', 2, true);
    setPlot(s, 11, 'pumpkin', 2, false);
    s.tool = 'harvest';
    return s;
  }
  if (kind === 'autumn') {
    // Day 8 of Autumn: pumpkins rule the season, leaves turning gold.
    s.day = 38;
    s.seasonIndex = 2;
    s.seasonDay = 8;
    s.coins = 187;
    s.seeds = { carrot: 1, tomato: 2, sunflower: 1, pumpkin: 3 };
    s.harvest = { carrot: 6, tomato: 8, sunflower: 5, pumpkin: 3 };
    setPlot(s, 0, 'pumpkin', 5, false);
    setPlot(s, 1, 'pumpkin', 4, true);
    setPlot(s, 2, 'pumpkin', 3, true);
    setPlot(s, 3, 'pumpkin', 5, false);
    setPlot(s, 4, 'tomato', 3, false);
    setPlot(s, 5, 'sunflower', 4, false);
    setPlot(s, 6, 'pumpkin', 2, true);
    setPlot(s, 7, 'carrot', 2, false);
    setPlot(s, 8, 'tomato', 1, true);
    setPlot(s, 10, 'pumpkin', 1, true);
    s.tool = 'can';
    return s;
  }
  return s;
}
