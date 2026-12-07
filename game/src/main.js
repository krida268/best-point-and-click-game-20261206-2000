// Engine for The Midnight Greenhouse: walking, input, dialogue, pack UI, and the render loop.

import { createGameState, currentObjective, hasItem, keeperRating, ITEM_NAMES } from './state.js';
import { applyAction } from './puzzles.js';
import { cursorLabel, hotspotAt } from './hotspots.js';
import { GROUND_Y, paintEntryHall, paintLilyPond, paintOrchidDome } from './scenes.js';
import { drawFrogPell, drawKeeperWren } from './character.js';
import { drawItemIcon } from './icons.js';
import { createSoundscape } from './audio.js';
import { OPENING_LINE, hintFor } from './story.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const tooltip = document.getElementById('tooltip');
const speakerEl = document.getElementById('speaker');
const dialogueTextEl = document.getElementById('dialogue-text');
const choicesEl = document.getElementById('choices');
const packEl = document.getElementById('pack');
const objectiveEl = document.getElementById('objective');
const stepCountEl = document.getElementById('step-count');

let state = createGameState();
const sounds = createSoundscape();
const keeper = { x: 512, targetX: null, facing: 1, walkPhase: 0, pending: null };
let hover = null;
let bloomStartedAt = null;
let domeSpin = 0;
let lastFrame = performance.now();

const SCENE_ENTRY_X = {
  'entry>pond': 96,
  'pond>entry': 928,
  'pond>dome': 96,
  'dome>pond': 928,
};

function showDialogue(speaker, text, choices = []) {
  speakerEl.textContent = speaker;
  dialogueTextEl.textContent = text;
  choicesEl.innerHTML = '';
  for (const choice of choices) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = choice.label;
    button.addEventListener('click', () => {
      sounds.play('click');
      doAction(choice.action);
    });
    choicesEl.appendChild(button);
  }
}

function refreshHud() {
  objectiveEl.textContent = currentObjective(state);
  stepCountEl.textContent = `Steps ${state.steps}`;
  packEl.innerHTML = '';
  if (state.inventory.length === 0) {
    const empty = document.createElement('span');
    empty.className = 'pack-empty';
    empty.textContent = 'Your pack is empty.';
    packEl.appendChild(empty);
    return;
  }
  for (const item of state.inventory) {
    const slot = document.createElement('div');
    slot.className = 'pack-item' + (state.selectedItem === item ? ' selected' : '');
    slot.title = ITEM_NAMES[item];
    const icon = document.createElement('canvas');
    icon.width = 30;
    icon.height = 30;
    drawItemIcon(icon.getContext('2d'), item, state);
    const label = document.createElement('span');
    label.textContent = ITEM_NAMES[item].replace('Keeper\'s ', '').replace(' Bottle', '');
    slot.appendChild(icon);
    slot.appendChild(label);
    slot.addEventListener('click', () => onPackClick(item));
    packEl.appendChild(slot);
  }
}

function onPackClick(item) {
  sounds.play('click');
  if (state.selectedItem === 'salt' && item === 'can') {
    state.selectedItem = null;
    doAction({ type: 'use', item: 'salt', target: 'can' });
    return;
  }
  if (state.selectedItem === item) {
    state.selectedItem = null;
    refreshHud();
    return;
  }
  if (item === 'log' && !state.selectedItem) {
    doAction({ type: 'read', target: 'log', page: state.flags.logPage || 1 });
    return;
  }
  if ((item === 'can' || item === 'salt') && !state.selectedItem) {
    state.selectedItem = item;
    refreshHud();
    showDialogue('Wren', item === 'can' ? 'The watering can. Click the pump spout to fill it, or the orchid to water.' : 'The moon-salt bottle. Select it, then click the watering can to stir in one pinch.');
    return;
  }
  state.selectedItem = item;
  refreshHud();
}

function doAction(action) {
  const previousScene = state.scene;
  const result = applyAction(state, action);
  if (result.sound) sounds.play(result.sound);
  if (result.goto) {
    const key = `${previousScene}>${result.goto}`;
    keeper.x = SCENE_ENTRY_X[key] ?? 512;
    keeper.targetX = null;
    sounds.setScene(result.goto);
  }
  if (action.type === 'turn' && action.target === 'domeCrank') domeSpin = Math.PI / 2;
  if (result.text) showDialogue(result.speaker, result.text, result.choices || []);
  if (result.bloomed && bloomStartedAt === null) {
    bloomStartedAt = performance.now();
    state.finishedAt = bloomStartedAt;
    state.selectedItem = null;
    hover = null;
    tooltip.hidden = true;
    sounds.play('bloom');
  }
  refreshHud();
  return result;
}

function performHotspot(hotspot) {
  if (state.selectedItem) {
    const item = state.selectedItem;
    state.selectedItem = null;
    doAction({ type: 'use', item, target: hotspot.id });
    return;
  }
  doAction(hotspot.action(state));
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

canvas.addEventListener('mousemove', (event) => {
  if (!state.started || state.finished) {
    hover = null;
    tooltip.hidden = true;
    return;
  }
  const point = canvasPoint(event);
  hover = hotspotAt(state, state.scene, point.x, point.y);
  const label = cursorLabel(state, hover);
  if (label) {
    tooltip.hidden = false;
    tooltip.textContent = label;
    const wrap = canvas.parentElement.getBoundingClientRect();
    const tx = Math.min(event.clientX - wrap.left + 14, wrap.width - 190);
    tooltip.style.left = `${tx}px`;
    tooltip.style.top = `${event.clientY - wrap.top - 30}px`;
    canvas.style.cursor = 'pointer';
  } else {
    tooltip.hidden = true;
    canvas.style.cursor = 'default';
  }
});

canvas.addEventListener('mouseleave', () => {
  hover = null;
  tooltip.hidden = true;
});

canvas.addEventListener('click', (event) => {
  if (!state.started || state.finished) return;
  sounds.play('click');
  const point = canvasPoint(event);
  const hotspot = hotspotAt(state, state.scene, point.x, point.y);
  choicesEl.innerHTML = '';
  if (hotspot) {
    keeper.targetX = hotspot.walkX;
    keeper.pending = hotspot;
  } else {
    keeper.targetX = Math.max(40, Math.min(984, point.x));
    keeper.pending = null;
  }
});

document.addEventListener('keydown', (event) => {
  if (!state.started || state.finished) return;
  const key = event.key.toLowerCase();
  if (key >= '1' && key <= '6') {
    const item = state.inventory[Number(key) - 1];
    if (item) onPackClick(item);
  } else if (key === 'h') {
    showDialogue('Hint', hintFor(state));
  } else if (key === 'm') {
    toggleSound();
  } else if (key === 'escape') {
    state.selectedItem = null;
    refreshHud();
  } else if (key === 'arrowleft' || key === 'a') {
    keeper.targetX = Math.max(40, keeper.x - 140);
    keeper.pending = null;
  } else if (key === 'arrowright' || key === 'd') {
    keeper.targetX = Math.min(984, keeper.x + 140);
    keeper.pending = null;
  }
});

function toggleSound() {
  const muted = sounds.toggleMute();
  document.getElementById('sound-button').textContent = muted ? 'Sound: off' : 'Sound: on';
}

document.getElementById('sound-button').addEventListener('click', toggleSound);
document.getElementById('hint-button').addEventListener('click', () => {
  if (state.started) showDialogue('Hint', hintFor(state));
});
document.getElementById('restart-button').addEventListener('click', restartGame);
document.getElementById('again-button').addEventListener('click', restartGame);

function restartGame() {
  state = createGameState();
  keeper.x = 512;
  keeper.targetX = null;
  keeper.pending = null;
  bloomStartedAt = null;
  document.getElementById('ending').hidden = true;
  document.getElementById('intro').hidden = true;
  state.started = true;
  state.startedAt = performance.now();
  sounds.setScene('entry');
  showDialogue('Wren', OPENING_LINE);
  refreshHud();
}

document.getElementById('begin-button').addEventListener('click', () => {
  state.started = true;
  state.startedAt = performance.now();
  document.getElementById('intro').hidden = true;
  sounds.start();
  sounds.play('chime');
  showDialogue('Wren', OPENING_LINE);
  refreshHud();
});

function updateKeeper(dt) {
  if (keeper.targetX === null) return;
  const dx = keeper.targetX - keeper.x;
  if (Math.abs(dx) < 4) {
    keeper.x = keeper.targetX;
    keeper.targetX = null;
    keeper.walkPhase = 0;
    if (keeper.pending) {
      const hotspot = keeper.pending;
      keeper.pending = null;
      performHotspot(hotspot);
    }
    return;
  }
  keeper.facing = dx > 0 ? 1 : -1;
  keeper.x += Math.sign(dx) * Math.min(Math.abs(dx), 270 * dt);
  keeper.walkPhase += dt;
}

function bloomProgress(now) {
  if (bloomStartedAt === null) return 0;
  return Math.min(1, (now - bloomStartedAt) / 4200);
}

function maybeShowEnding(now) {
  if (bloomStartedAt === null) return;
  if (bloomProgress(now) < 1) return;
  const ending = document.getElementById('ending');
  if (!ending.hidden) return;
  const seconds = Math.round((state.finishedAt - state.startedAt) / 1000);
  const minutes = Math.floor(seconds / 60);
  const rest = String(seconds % 60).padStart(2, '0');
  document.getElementById('ending-text').textContent =
    'The first grey light touches the glass, and the Pale Lantern Orchid opens — petal after petal, pale gold, lit from inside. The whole glasshouse glows like a held lantern. Somewhere behind you, a frog clears his throat, very quietly, so as not to spoil it.';
  document.getElementById('ending-score').textContent =
    `${state.steps} steps · ${minutes}:${rest} · ${keeperRating(state.steps)}`;
  ending.hidden = false;
}

function render(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const time = now / 1000;
  updateKeeper(dt);
  if (domeSpin > 0) domeSpin = Math.max(0, domeSpin - dt * 2.2);

  const view = { hover, bloomT: bloomProgress(now), domeSpin };
  if (state.scene === 'entry') paintEntryHall(ctx, state, time, view);
  else if (state.scene === 'pond') paintLilyPond(ctx, state, time, view);
  else paintOrchidDome(ctx, state, time, view);

  if (state.scene === 'pond') {
    drawFrogPell(ctx, 507, 382, time, speakerEl.textContent === 'Pell the Frog');
  }
  drawKeeperWren(ctx, keeper.x, GROUND_Y, keeper.facing, keeper.walkPhase, time, hasItem(state, 'lantern'));

  maybeShowEnding(now);
  requestAnimationFrame(render);
}

refreshHud();
requestAnimationFrame(render);

// A small handle for scripted playtests and screenshots: the game's own state and actions.
window.__greenhouse = {
  get state() { return state; },
  apply: (action) => doAction(action),
  begin: () => document.getElementById('begin-button').click(),
  setKeeperX: (x) => { keeper.x = x; keeper.targetX = null; keeper.pending = null; },
  selectItem: (item) => { state.selectedItem = item; refreshHud(); },
  snapshot: () => ({
    scene: state.scene,
    steps: state.steps,
    inventory: [...state.inventory],
    canState: state.canState,
    domePosition: state.domePosition,
    flags: { ...state.flags },
    finished: state.finished,
  }),
};
