import { applyShotPreset, createInitialState, ITEM_DEFS, objectiveFor, say } from './state.js';
import { hotspotAt, hoverLabelFor } from './hotspots.js';
import { handleChoice, handleHotspot, sendMorse } from './puzzles.js';
import { endingText } from './story.js';
import { drawScene } from './render.js';
import { playSound, setMuted, wakeAudio } from './audio.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const hoverLabel = document.getElementById('hover-label');
const speakerName = document.getElementById('speaker-name');
const dialogueText = document.getElementById('dialogue-text');
const choiceRow = document.getElementById('choice-row');
const packItems = document.getElementById('pack-items');
const stepCount = document.getElementById('step-count');
const objectiveLine = document.getElementById('objective-line');
const morsePanel = document.getElementById('morse-panel');
const morseBuffer = document.getElementById('morse-buffer');
const endingPanel = document.getElementById('ending-panel');
const endingTextEl = document.getElementById('ending-text');
const helpPanel = document.getElementById('help-panel');
const muteButton = document.getElementById('mute-button');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
let state = createInitialState();
state.startedAt = performance.now();
if (shotName) {
  applyShotPreset(state, shotName);
  if (shotName === 'lens') state.radioWarm = true;
}
const frozenTime = shotName ? 4200 : null;
let lastFrame = performance.now();

function renderPack() {
  packItems.innerHTML = '';
  state.inventory.forEach((itemId, index) => {
    const def = ITEM_DEFS[itemId];
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `pack-item${state.selectedItem === itemId ? ' selected' : ''}`;
    button.innerHTML = `<span class="item-icon">${def.icon}</span><span class="item-name">${index + 1}. ${def.name}</span>`;
    button.title = def.hint;
    button.addEventListener('click', () => selectItem(itemId));
    packItems.appendChild(button);
  });
  for (let i = state.inventory.length; i < 4; i += 1) {
    const empty = document.createElement('div');
    empty.className = 'pack-empty';
    empty.textContent = '— empty —';
    packItems.appendChild(empty);
  }
}

function renderChoices() {
  choiceRow.innerHTML = '';
  for (const choice of state.choices) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = choice.label;
    button.addEventListener('click', () => {
      wakeAudio();
      const sound = handleChoice(state, choice.id);
      playSound(sound);
      renderUi();
    });
    choiceRow.appendChild(button);
  }
}

function renderUi() {
  speakerName.textContent = state.speaker;
  dialogueText.textContent = state.dialogue;
  stepCount.textContent = `Steps ${state.steps}`;
  objectiveLine.textContent = objectiveFor(state);
  morsePanel.hidden = !(state.scene === 'lamp' && state.radioWarm && !state.finished);
  morseBuffer.textContent = state.morseBuffer || '—';
  endingPanel.hidden = !state.finished;
  if (state.finished) endingTextEl.textContent = endingText(state);
  helpPanel.hidden = !state.helpOpen;
  muteButton.textContent = state.muted ? 'Muted · M' : 'Sound · M';
  renderPack();
  renderChoices();
}

function selectItem(itemId) {
  wakeAudio();
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
  if (state.selectedItem === 'log') {
    const sound = handleChoice(state, 'read-log');
    playSound(sound);
  } else {
    playSound('click');
  }
  renderUi();
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener('mousemove', (event) => {
  const point = canvasPoint(event);
  const spot = hotspotAt(state, point.x, point.y);
  state.hoverText = hoverLabelFor(state, spot);
  hoverLabel.textContent = state.hoverText;
  hoverLabel.classList.toggle('visible', Boolean(spot));
  canvas.style.cursor = spot ? 'pointer' : 'default';
});

canvas.addEventListener('click', (event) => {
  wakeAudio();
  const point = canvasPoint(event);
  const spot = hotspotAt(state, point.x, point.y);
  if (!spot) {
    state.maraTargetX = Math.max(60, Math.min(964, point.x));
    state.facing = state.maraTargetX >= state.maraX ? 1 : -1;
    return;
  }
  state.maraTargetX = spot.walkX;
  state.facing = spot.walkX >= state.maraX ? 1 : -1;
  if (spot.id === 'radio') state.radioWarm = true;
  const sound = handleHotspot(state, spot.id);
  playSound(sound);
  renderUi();
});

document.getElementById('morse-dot').addEventListener('click', () => {
  wakeAudio();
  state.morseBuffer += '.';
  playSound('beep');
  renderUi();
});

document.getElementById('morse-dash').addEventListener('click', () => {
  wakeAudio();
  state.morseBuffer += '-';
  playSound('beep');
  renderUi();
});

document.getElementById('morse-clear').addEventListener('click', () => {
  state.morseBuffer = '';
  playSound('click');
  renderUi();
});

document.getElementById('morse-send').addEventListener('click', () => {
  wakeAudio();
  playSound(sendMorse(state));
  renderUi();
});

document.getElementById('help-button').addEventListener('click', () => {
  state.helpOpen = !state.helpOpen;
  renderUi();
});

document.getElementById('help-close').addEventListener('click', () => {
  state.helpOpen = false;
  renderUi();
});

muteButton.addEventListener('click', () => {
  state.muted = !state.muted;
  setMuted(state.muted);
  renderUi();
});

document.getElementById('replay-button').addEventListener('click', () => {
  state = createInitialState();
  state.startedAt = performance.now();
  renderUi();
});

window.addEventListener('keydown', (event) => {
  if (event.key >= '1' && event.key <= '6') {
    const itemId = state.inventory[Number(event.key) - 1];
    if (itemId) selectItem(itemId);
  }
  if (event.key === 'h' || event.key === 'H') {
    state.helpOpen = !state.helpOpen;
    renderUi();
  }
  if (event.key === 'm' || event.key === 'M') {
    state.muted = !state.muted;
    setMuted(state.muted);
    renderUi();
  }
  if (event.key === 'Escape') {
    state.helpOpen = false;
    state.selectedItem = null;
    renderUi();
  }
  if (event.key === 'Enter' && state.choices.length === 0) {
    say(state, 'MARA', objectiveFor(state));
    renderUi();
  }
  if (event.key === 'ArrowLeft') { state.maraTargetX = Math.max(60, state.maraX - 60); state.facing = -1; }
  if (event.key === 'ArrowRight') { state.maraTargetX = Math.min(964, state.maraX + 60); state.facing = 1; }
});

function runPlaytest() {
  const log = [];
  const act = (name, fn) => { const sound = fn(); log.push(`${name}:${sound}`); };
  act('bucket', () => handleHotspot(state, 'bucket'));
  act('wrong-lamp-door', () => handleHotspot(state, 'lamp-door'));
  log.push(`doorStillLocked:${!state.doorOpen}`);
  act('scratch', () => handleChoice(state, 'scratch-miso'));
  act('feed', () => handleChoice(state, 'feed-miso'));
  act('shed1', () => handleHotspot(state, 'oil-shed'));
  act('shed2', () => handleHotspot(state, 'oil-shed'));
  act('door', () => handleHotspot(state, 'lamp-door'));
  act('lens-seized', () => handleHotspot(state, 'lens-0'));
  state.selectedItem = 'crank';
  act('crank', () => handleHotspot(state, 'crank-socket'));
  state.selectedItem = 'oilCan';
  act('oil', () => handleHotspot(state, 'reservoir'));
  act('log', () => handleHotspot(state, 'desk'));
  act('lens0', () => handleHotspot(state, 'lens-0'));
  act('lens1a', () => handleHotspot(state, 'lens-1'));
  act('lens1b', () => handleHotspot(state, 'lens-1'));
  act('lens2a', () => handleHotspot(state, 'lens-2'));
  act('lens2b', () => handleHotspot(state, 'lens-2'));
  act('lens3a', () => handleHotspot(state, 'lens-3'));
  act('lens3b', () => handleHotspot(state, 'lens-3'));
  act('lens3c', () => handleHotspot(state, 'lens-3'));
  log.push(`lensAligned:${state.lensAligned}`);
  act('lamp-too-early', () => handleHotspot(state, 'lamp-switch'));
  log.push(`lampStillDark:${!state.lampLit}`);
  state.morseBuffer = '..-';
  act('morse-wrong', () => sendMorse(state));
  log.push(`morseRejected:${!state.morseSent}`);
  state.morseBuffer = '-.-';
  act('morse-right', () => sendMorse(state));
  act('lamp', () => handleHotspot(state, 'lamp-switch'));
  log.push(`finished:${state.finished}`);
  log.push(`steps:${state.steps}`);
  const marker = document.createElement('div');
  marker.id = 'playtest-result';
  marker.textContent = `PLAYTEST ${log.join(' ')}`;
  document.body.appendChild(marker);
  document.title = `PLAYTEST finished:${state.finished} steps:${state.steps}`;
}

function frame(now) {
  const dt = Math.min(50, now - lastFrame);
  lastFrame = now;
  const dx = state.maraTargetX - state.maraX;
  if (Math.abs(dx) > 2) {
    state.maraX += Math.sign(dx) * Math.min(Math.abs(dx), dt * 0.32);
    state.facing = dx >= 0 ? 1 : -1;
  }
  drawScene(ctx, state, frozenTime ?? now);
  if (!frozenTime) requestAnimationFrame(frame);
}

renderUi();
if (params.get('playtest') === '1') {
  runPlaytest();
  renderUi();
}
drawScene(ctx, state, frozenTime ?? performance.now());
if (!frozenTime) requestAnimationFrame(frame);
