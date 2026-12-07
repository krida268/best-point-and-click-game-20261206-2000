// Engine for The Midnight Greenhouse: walking, input, dialogue, pack UI, the dawn clock, and the render loop.

import { createGameState, currentObjective, hasItem, ITEM_NAMES } from './state.js';
import { GOLDEN_MARK_MINUTE, NIGHT_MINUTES_TOTAL, endingFor, keeperRating } from './dawn.js';
import { applyAction } from './puzzles.js';
import { HOTSPOTS, cursorLabel, hotspotAt } from './hotspots.js';
import { GROUND_Y, paintEntryHall, paintGlassRoof, paintLilyPond, paintOrchidDome, paintSeedVault } from './scenes.js';
import { drawFrogPell, drawKeeperWren, drawOwlSable } from './character.js';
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
const dawnClockEl = document.getElementById('dawn-clock');

const SHORT_NAMES = {
  log: 'Log',
  shears: 'Shears',
  crank: 'Crank',
  lantern: 'Lantern',
  can: 'Can',
  salt: 'Moon-Salt',
  key: 'Vault Key',
  oil: 'Oil Flask',
  packet: 'Packet',
  seed: 'Star Seed',
};

const PACK_LINES = {
  can: 'The watering can. Click the pump spout to fill it, the orchid to water it, or the small pot for the star seed.',
  salt: 'The moon-salt bottle. Select it, then click the watering can to stir in one pinch.',
  key: 'The brass vault key. It fits the stone seed-vault door in the entry hall.',
  oil: 'The oil flask. The dome crank wheel drinks oil before it will turn.',
  packet: 'The sealed seed packet, marked LATER. The silver shears would open it cleanly.',
  seed: 'The star seed, pale and warm. It wants the small empty pot beside the orchid.',
  shears: 'The silver shears. For the blackened leaf — and for wax seals.',
  crank: 'The iron crank. It fits the pump\'s square socket.',
  lantern: 'The brass lantern. Its light reaches the pump, the grate, and the vault\'s dark.',
};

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
  'entry>vault': 110,
  'vault>entry': 110,
  'dome>roof': 110,
  'roof>dome': 928,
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

function refreshDawnClock() {
  const left = Math.max(0, NIGHT_MINUTES_TOTAL - state.nightMinutes);
  const goldenNote = !state.flags.seedWatered && state.nightMinutes <= GOLDEN_MARK_MINUTE
    ? ` · golden mark ${GOLDEN_MARK_MINUTE}`
    : '';
  dawnClockEl.textContent = `Night ${state.nightMinutes} · dawn in ${left}${goldenNote}`;
  dawnClockEl.classList.toggle('late', state.nightMinutes > GOLDEN_MARK_MINUTE);
}

function refreshHud() {
  objectiveEl.textContent = currentObjective(state);
  stepCountEl.textContent = `Steps ${state.steps}`;
  refreshDawnClock();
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
    label.textContent = SHORT_NAMES[item] || ITEM_NAMES[item];
    slot.appendChild(icon);
    slot.appendChild(label);
    slot.addEventListener('click', () => onPackClick(item));
    packEl.appendChild(slot);
  }
}

function onPackClick(item) {
  sounds.play('click');
  // Two pack items together: combine them (salt into water, shears into the sealed packet).
  if (state.selectedItem && state.selectedItem !== item) {
    const a = state.selectedItem;
    state.selectedItem = null;
    doAction({ type: 'combine', a, b: item });
    return;
  }
  if (state.selectedItem === item) {
    state.selectedItem = null;
    refreshHud();
    return;
  }
  if (item === 'log') {
    doAction({ type: 'read', target: 'log', page: state.flags.logPage || 1 });
    return;
  }
  state.selectedItem = item;
  refreshHud();
  if (PACK_LINES[item]) showDialogue('Wren', PACK_LINES[item]);
}

function doAction(action) {
  const previousScene = state.scene;
  const result = applyAction(state, action);
  if (result.sound) sounds.play(result.sound);
  if (result.goto) {
    const key = `${previousScene}>${result.goto}`;
    keeper.x = SCENE_ENTRY_X[key] ?? 512;
    keeper.targetX = null;
    hover = null;
    tooltip.hidden = true;
    sounds.setScene(result.goto);
  }
  if (action.type === 'turn' && action.target === 'domeCrank' && result.ok) domeSpin = Math.PI / 2;
  if (result.text) showDialogue(result.speaker, result.text, result.choices || []);
  if (result.bloomed && bloomStartedAt === null) {
    bloomStartedAt = performance.now();
    state.finishedAt = bloomStartedAt;
    state.selectedItem = null;
    hover = null;
    tooltip.hidden = true;
    sounds.play(result.golden ? 'golden' : 'bloom');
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
  if (key >= '1' && key <= '9') {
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
  const result = endingFor(state);
  document.getElementById('ending-title').textContent = result.title;
  document.getElementById('ending-text').textContent = result.text;
  document.getElementById('ending-score').textContent =
    `${state.steps} steps · ${minutes}:${rest} · night minute ${state.nightMinutes} · ${keeperRating(state)}`;
  ending.hidden = false;
}

const SCENE_PAINTERS = {
  entry: paintEntryHall,
  vault: paintSeedVault,
  pond: paintLilyPond,
  dome: paintOrchidDome,
  roof: paintGlassRoof,
};

function render(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const time = now / 1000;
  updateKeeper(dt);
  if (domeSpin > 0) domeSpin = Math.max(0, domeSpin - dt * 2.2);

  const bloomT = bloomProgress(now);
  const view = {
    hover: hover && hover.scene === state.scene ? hover : null,
    bloomT,
    goldenT: state.flags.goldenBloomed ? bloomT : 0,
    domeSpin,
    keeperX: keeper.x,
  };
  SCENE_PAINTERS[state.scene](ctx, state, time, view);

  if (state.scene === 'pond') {
    drawFrogPell(ctx, 507, 382, time, speakerEl.textContent === 'Pell the Frog');
  }
  if (state.scene === 'roof') {
    drawOwlSable(ctx, 512, 272, time, speakerEl.textContent === 'Sable the Owl');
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
  setHover: (id) => {
    hover = HOTSPOTS.find((h) => h.id === id && h.scene === state.scene) || null;
    const label = cursorLabel(state, hover);
    if (label && hover) {
      tooltip.hidden = false;
      tooltip.textContent = label;
      tooltip.style.left = `${Math.min(hover.x + hover.w / 2, 820)}px`;
      tooltip.style.top = `${Math.max(4, hover.y - 34)}px`;
    } else {
      tooltip.hidden = true;
    }
    return label;
  },
  snapshot: () => ({
    scene: state.scene,
    steps: state.steps,
    nightMinutes: state.nightMinutes,
    inventory: [...state.inventory],
    canState: state.canState,
    domePosition: state.domePosition,
    flags: { ...state.flags },
    finished: state.finished,
    ending: state.finished ? endingFor(state).kind : null,
  }),
};
