// Sunnypatch Valley — bootstrap: builds the 3D garden, wires the HUD and
// input to the rules, and runs the frame loop. Played with mouse + keyboard,
// fully offline. `?shot=<kind>` loads a staged garden for screenshots.

import { newGame, plantSeed, waterPlot, harvestPlot, buySeed, endDay, isRipe } from './state.js';
import { GardenScene } from './scene.js';
import { Hud } from './hud.js';
import { Input, tagBeds } from './input.js';
import { SoundBank } from './audio.js';
import { demoState } from './demo.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const state = shot ? demoState(shot) : newGame();

const canvas = document.getElementById('scene');
const scene = new GardenScene(canvas);
tagBeds(scene.bedMeshes);
const sounds = new SoundBank();

const hud = new Hud(state, {
  onTool: (tool) => {
    state.tool = tool;
    hud.render();
  },
  onBuy: (cropId) => {
    const res = buySeed(state, cropId);
    hud.toast(res.msg);
    if (res.ok) sounds.coin();
    hud.render();
  },
  onEndDay: () => doEndDay(),
});

function doEndDay() {
  const res = endDay(state);
  sounds.endDay();
  scene.sync(state);
  hud.render();
  if (res.seasonChanged) {
    hud.seasonBanner(res.season);
    hud.toast(`🌅 ${res.season} has arrived — Day ${res.day}!`);
  } else {
    hud.toast(`🌙 Day ${res.day} dawns — ${res.grew} crop${res.grew === 1 ? '' : 's'} grew${res.ripeNow ? `, ${res.ripeNow} ripe!` : '.'}`);
  }
}

new Input(canvas, scene.camera, scene.bedMeshes, {
  onBedClick: (index) => {
    const plot = state.plots[index];
    let res;
    if (isRipe(state, index)) {
      // A ripe crop is harvested by clicking it, whatever tool is held —
      // the guide says "click a ripe crop to harvest", so the click itself
      // must do it (the Watering Can used to just toast "Already ripe").
      res = harvestPlot(state, index);
      if (res.ok) sounds.harvest();
    } else if (state.tool === 'can') {
      res = waterPlot(state, index);
      if (res.ok) {
        scene.pourAt(index);
        sounds.water();
      }
    } else if (state.tool === 'harvest') {
      res = harvestPlot(state, index);
      if (res.ok) sounds.harvest();
    } else if (state.tool.startsWith('seed-')) {
      const cropId = state.tool.slice(5);
      res = plantSeed(state, index, cropId);
      if (res.ok) sounds.plant();
    } else {
      res = { ok: false, msg: 'Pick a tool first!' };
    }
    if (res.ok) {
      scene.sync(state);
      hud.render();
    }
    hud.toast(res.msg);
  },
  onTool: (tool) => {
    state.tool = tool;
    hud.render();
  },
  onEndDay: () => doEndDay(),
});

scene.sync(state);
hud.render();
if (state.pourPlot !== undefined) scene.pourAt(state.pourPlot);

// Handle for automated play-tests: window.__game exposes the live state.
window.__game = { state, isRipe: (i) => isRipe(state, i) };

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  scene.update(dt, now / 1000);
  scene.render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
