export const ITEM_DEFS = {
  lantern: { name: 'Hand Lantern', icon: '🏮', hint: 'A steady flame for dark corners.' },
  log: { name: "Keeper's Log", icon: '📕', hint: 'Last night\'s handwriting, still damp.' },
  fish: { name: 'Silver Fish', icon: '🐟', hint: 'Miso\'s favourite bribe.' },
  brassKey: { name: 'Brass Key', icon: '🗝️', hint: 'Warm from Miso\'s collar pouch.' },
  crank: { name: 'Iron Crank', icon: '⚙️', hint: 'Fits the Fresnel ring socket.' },
  oilCan: { name: 'Oil Can', icon: '🛢️', hint: 'Lamp oil, smelling of pine and tin.' },
};

export const LENS_TARGET = [1, 3, 0, 2];
export const KESTREL_CALL = '-.-';

export function createInitialState() {
  return {
    scene: 'dock',
    steps: 0,
    startedAt: 0,
    finished: false,
    muted: false,
    helpOpen: false,
    selectedItem: null,
    inventory: ['lantern', 'log'],
    maraX: 595,
    maraTargetX: 595,
    facing: -1,
    fishTaken: false,
    catFed: false,
    catScratched: false,
    catHintGiven: false,
    hasKey: false,
    doorOpen: false,
    crankTaken: false,
    oilTaken: false,
    crankInstalled: false,
    oilPoured: false,
    lensTeeth: [0, 1, 2, 3],
    lensAligned: false,
    morseBuffer: '',
    morseSent: false,
    morseAttempts: 0,
    lampLit: false,
    telescopeSeen: false,
    logRead: false,
    speaker: 'MARA',
    dialogue: 'Storm watch. The Kestrel is feeling for the channel, and Gullrock\'s great lamp is dark. Miso first — she guards the brass key like it pays rent.',
    choices: [],
    hoverText: '',
    lastAction: 'start',
  };
}

export function addItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function removeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

export function countStep(state, actionName) {
  state.steps += 1;
  state.lastAction = actionName;
}

export function say(state, speaker, dialogue, choices = []) {
  state.speaker = speaker;
  state.dialogue = dialogue;
  state.choices = choices;
}

export function objectiveFor(state) {
  if (state.finished) return 'The Kestrel is safe. Gullrock keeps its light.';
  if (state.lampLit) return 'Watch the beam find the Kestrel.';
  if (state.scene === 'dock' && !state.catFed) return 'Find a fish and win Miso over.';
  if (state.scene === 'dock' && !state.doorOpen) return 'Use the brass key on the lamp-room door.';
  if (!state.crankInstalled) return 'Free the seized Fresnel ring with the iron crank.';
  if (!state.oilPoured) return 'Pour lamp oil into the reservoir.';
  if (!state.lensAligned) return 'Turn the four lens teeth until each one glows true.';
  if (!state.morseSent) return 'Send Kestrel her call sign on the radio.';
  return 'Light the great lamp.';
}

export function applyShotPreset(state, shotName) {
  if (shotName === 'interior') {
    state.scene = 'lamp';
    state.fishTaken = true;
    state.catFed = true;
    state.catScratched = true;
    state.hasKey = true;
    state.doorOpen = true;
    state.crankTaken = true;
    state.oilTaken = true;
    state.inventory = ['lantern', 'log', 'brassKey', 'crank', 'oilCan'];
    state.maraX = 585;
    state.maraTargetX = 585;
    state.steps = 7;
    say(state, 'MISO', 'You fed me before the storm, keeper. So: the ring is seized, the log knows the teeth, and the radio knows Kestrel\'s name. In that order, mostly.', [
      { id: 'read-log', label: 'Read the keeper\'s log' },
      { id: 'ask-miso', label: 'Ask Miso about the lens' },
      { id: 'look-telescope', label: 'Check the telescope' },
    ]);
  }
  if (shotName === 'lens') {
    applyShotPreset(state, 'interior');
    state.crankInstalled = true;
    state.oilPoured = true;
    state.lensTeeth = [1, 3, 0, 1];
    state.steps = 12;
    say(state, 'MARA', 'Three teeth glow true. One still points at the gulls. Click the last segment and the Fresnel ring will sing in tune.');
  }
  if (shotName === 'ending') {
    applyShotPreset(state, 'lens');
    state.lensTeeth = [...LENS_TARGET];
    state.lensAligned = true;
    state.morseSent = true;
    state.lampLit = true;
    state.finished = true;
    state.steps = 16;
    say(state, 'MARA', 'There she is — turning away from the teeth of the reef. Gullrock keeps its promise tonight.');
  }
  if (shotName === 'cover') {
    state.inventory = ['lantern', 'log', 'fish'];
    state.fishTaken = true;
    state.selectedItem = 'fish';
    state.steps = 2;
    say(state, 'MISO', 'A silver fish, keeper? Then perhaps the brass key is not so heavy after all. Fed cats keep their promises.', [
      { id: 'feed-miso', label: 'Offer the silver fish' },
      { id: 'scratch-miso', label: 'Scratch her ears first' },
      { id: 'ask-key', label: 'Ask about the key' },
    ]);
  }
  return state;
}
