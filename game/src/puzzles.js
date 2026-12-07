// Puzzle logic for The Midnight Greenhouse: pure state transitions, no DOM, so a script can playtest it.

import { addItem, countStep, hasItem } from './state.js';
import {
  EXAMINES,
  LOG_PAGES,
  PLAQUE_TEXT,
  REFUSALS,
  SALT_LABEL,
  frogAnswer,
  frogChoices,
  frogGreeting,
} from './story.js';

function say(speaker, text, extra = {}) {
  return { ok: true, speaker, text, ...extra };
}

function refuse(text) {
  return { ok: false, speaker: 'Wren', text };
}

function noteOrder(state) {
  const f = state.flags;
  if (f.prunedBeforePump !== null) return;
  if (f.pruned && f.pumpFixed) f.prunedBeforePump = f.prunedAtStep < f.pumpAtStep;
}

function checkBloom(state) {
  const f = state.flags;
  if (f.watered && state.domePosition === 2 && !f.bloomed) {
    f.bloomed = true;
    state.finished = true;
    return true;
  }
  return false;
}

function readLogPage(state, page) {
  const f = state.flags;
  const firstRead = !f.readLog;
  f.readLog = true;
  f.logPage = page;
  if (firstRead) {
    addItem(state, 'log');
    countStep(state);
  }
  const choices = [];
  if (page < LOG_PAGES.length) choices.push({ label: 'Next page', action: { type: 'read', target: 'log', page: page + 1 } });
  choices.push({ label: 'Close the log', action: { type: 'close', target: 'log' } });
  return say("Keeper's Log", LOG_PAGES[page - 1], { choices, sound: 'page' });
}

function examineTarget(state, target) {
  const f = state.flags;
  switch (target) {
    case 'desk':
      return say('Wren', EXAMINES.desk);
    case 'drawer':
      if (!f.readLog) return refuse(EXAMINES.drawerLocked);
      if (f.tookShears) return say('Wren', EXAMINES.drawerEmpty);
      return takeShears(state);
    case 'hook':
      return say('Wren', f.tookCrank ? EXAMINES.hookEmpty : EXAMINES.hook);
    case 'lanternStand':
      return say('Wren', f.tookLantern ? EXAMINES.lanternGone : EXAMINES.lanternStand);
    case 'coat':
      return say('Wren', EXAMINES.coat);
    case 'window':
      return say('Wren', EXAMINES.window);
    case 'pond':
      return say('Wren', EXAMINES.pond);
    case 'pump':
      return examinePump(state);
    case 'spout':
      if (!f.pumpFixed) return say('Wren', EXAMINES.spoutDry);
      return say('Wren', EXAMINES.pumpRunning);
    case 'shelf':
      return say('Wren', f.tookSalt ? EXAMINES.shelfEmpty : EXAMINES.shelf);
    case 'orchid':
      if (f.bloomed) return say('Wren', EXAMINES.orchidBlooming);
      if (f.watered) return say('Wren', EXAMINES.orchidWatered);
      if (f.pruned) return say('Wren', EXAMINES.orchidPruned);
      return say('Wren', EXAMINES.orchidSick);
    case 'plaque':
      f.readPlaque = true;
      return say('Wren', PLAQUE_TEXT);
    case 'domeGlass':
      return say('Wren', state.domePosition === 2 ? EXAMINES.domeGlassAligned : EXAMINES.domeGlass);
    case 'can':
      if (state.canState === 'salted') return say('Wren', EXAMINES.canSalted);
      if (state.canState === 'filled') return say('Wren', EXAMINES.canFilled);
      return say('Wren', EXAMINES.canEmpty);
    case 'salt':
      return say('Wren', SALT_LABEL);
    default:
      return say('Wren', 'You look closely. Nothing here needs your hands just now.');
  }
}

function examinePump(state) {
  const f = state.flags;
  if (f.pumpFixed) return say('Wren', EXAMINES.pumpRunning);
  if (f.crankFitted) return turnValve(state);
  if (!hasItem(state, 'lantern')) return say('Wren', EXAMINES.pumpDark);
  return say('Wren', EXAMINES.pumpNoCrank);
}

function takeShears(state) {
  const f = state.flags;
  f.tookShears = true;
  addItem(state, 'shears');
  countStep(state);
  return say('Wren', 'The drawer slides open. Inside, on a fold of cloth: silver shears, bright as a fish. You take them.', { sound: 'take' });
}

function takeTarget(state, target) {
  const f = state.flags;
  switch (target) {
    case 'desk':
      return readLogPage(state, 1);
    case 'drawer':
      if (!f.readLog) return refuse(EXAMINES.drawerLocked);
      if (f.tookShears) return say('Wren', EXAMINES.drawerEmpty);
      return takeShears(state);
    case 'hook':
      if (f.tookCrank) return say('Wren', EXAMINES.hookEmpty);
      f.tookCrank = true;
      addItem(state, 'crank');
      countStep(state);
      return say('Wren', 'You lift the iron crank off its hook. It is heavier than it looks, and colder.', { sound: 'take' });
    case 'lanternStand':
      if (f.tookLantern) return say('Wren', EXAMINES.lanternGone);
      f.tookLantern = true;
      addItem(state, 'lantern');
      countStep(state);
      return say('Wren', 'You take the brass lantern and light it. A small, steady sun joins you for the night.', { sound: 'take' });
    case 'canStand':
      if (hasItem(state, 'can')) return say('Wren', 'The watering can is already in your pack.');
      addItem(state, 'can');
      countStep(state);
      return say('Wren', 'You take the watering can from beside the path. Empty, and smelling faintly of rain.', { sound: 'take' });
    case 'shelf':
      if (f.tookSalt) return say('Wren', EXAMINES.shelfEmpty);
      f.tookSalt = true;
      addItem(state, 'salt');
      countStep(state);
      return say('Wren', `You take the small bottle with the crescent moon. ${SALT_LABEL}`, { sound: 'take' });
    default:
      return refuse(REFUSALS.genericTake);
  }
}

function fitCrank(state) {
  const f = state.flags;
  if (f.pumpFixed) return say('Wren', EXAMINES.pumpRunning);
  if (f.crankFitted) return turnValve(state);
  if (!hasItem(state, 'lantern')) return refuse(REFUSALS.crankInDark);
  f.crankFitted = true;
  countStep(state);
  return say('Wren', 'By lantern light you fit the crank to the square socket. It seats with a deep, satisfied clunk. Now the valve wheel.', { sound: 'clunk' });
}

function turnValve(state) {
  const f = state.flags;
  if (f.pumpFixed) return say('Wren', REFUSALS.valveDone);
  if (!f.crankFitted) return refuse(REFUSALS.valveWithoutCrank);
  f.pumpFixed = true;
  f.pumpAtStep = state.steps;
  countStep(state);
  noteOrder(state);
  return say('Wren', 'The valve wheel groans, then turns. Deep in the pump something wakes, coughs, and settles into a steady mutter. Clear water arcs from the spout.', { sound: 'pump' });
}

function fillCan(state, source) {
  const f = state.flags;
  if (!hasItem(state, 'can')) return refuse('You have nothing to carry water in. The watering can stands by the pond path.');
  if (source === 'pond') return refuse(REFUSALS.fillAtPond);
  if (!f.pumpFixed) return refuse(REFUSALS.fillBeforePump);
  if (state.canState !== 'empty') return refuse(REFUSALS.fillTwice);
  state.canState = 'filled';
  countStep(state);
  return say('Wren', 'You hold the can under the spout. Living water, cold and bright, fills it to the brim.', { sound: 'fill' });
}

function saltCan(state) {
  if (!hasItem(state, 'can')) return refuse('The salt goes in water, and you have no can of water yet.');
  if (state.canState === 'empty') return refuse(REFUSALS.saltDryCan);
  if (state.canState === 'salted') return refuse(REFUSALS.saltTwice);
  state.canState = 'salted';
  countStep(state);
  return say('Wren', 'One pinch of moon-salt, stirred in with a fingertip. The water sparkles faintly, like the pond remembering the moon.', { sound: 'chime' });
}

function pruneOrchid(state) {
  const f = state.flags;
  if (f.pruned) return refuse(REFUSALS.pruneDone);
  f.pruned = true;
  f.prunedAtStep = state.steps;
  countStep(state);
  noteOrder(state);
  return say('Wren', 'The silver shears close with a soft snip. The blackened leaf falls, and the orchid seems to stand a little straighter in the moonlight.', { sound: 'snip' });
}

function waterOrchid(state) {
  const f = state.flags;
  if (f.watered) return refuse(REFUSALS.waterDone);
  if (!f.pruned) return refuse(REFUSALS.waterBeforePrune);
  if (state.canState === 'empty') return refuse('The can is empty. The orchid needs living water with moon-salt, not good intentions.');
  if (state.canState === 'filled') return refuse(REFUSALS.waterPlain);
  f.watered = true;
  state.canState = 'empty';
  countStep(state);
  const bloomed = checkBloom(state);
  return say(
    'Wren',
    bloomed
      ? 'The salted water sinks into the roots — and the moonbeam is already resting on the orchid. The buds stir.'
      : 'You water the roots slowly, the way the log describes. The buds swell a little, as if listening. Only the moonbeam is missing now.',
    { sound: 'pour', bloomed },
  );
}

function turnDome(state) {
  state.domePosition = (state.domePosition + 1) % 4;
  countStep(state);
  const bloomed = checkBloom(state);
  if (bloomed) {
    return say('Wren', 'The dome turns, the moths settle in the beam — and the moonlight comes to rest on the orchid. The buds begin to open.', { sound: 'dome', bloomed });
  }
  if (!state.flags.watered) {
    return say('Wren', `${REFUSALS.domeBeforeWater} The dome now stands at notch ${state.domePosition + 1} of 4.`, { sound: 'dome' });
  }
  const moths = state.domePosition === 2
    ? 'The moths settle in the beam, and the moonlight rests on the orchid.'
    : 'The moths drift on, unsettled. The beam is not resting on the orchid yet.';
  return say('Wren', `The dome creaks around to notch ${state.domePosition + 1} of 4. ${moths}`, { sound: 'dome' });
}

function useItemOn(state, item, target) {
  const f = state.flags;
  if (!hasItem(state, item)) return refuse('You are not carrying that. Check your pack, and the log\'s list of where things sleep.');
  if (item === 'shears' && target === 'orchid') return pruneOrchid(state);
  if (item === 'shears' && target === 'frog') return refuse(REFUSALS.shearsOnFrog);
  if (item === 'shears' && target === 'pump') return refuse(REFUSALS.shearsOnPump);
  if (item === 'crank' && target === 'pump') return fitCrank(state);
  if (item === 'crank' && target === 'orchid') return refuse(REFUSALS.crankOnOrchid);
  if (item === 'can' && target === 'spout') return fillCan(state, 'spout');
  if (item === 'can' && target === 'pond') return fillCan(state, 'pond');
  if (item === 'can' && target === 'orchid') return waterOrchid(state);
  if (item === 'salt' && target === 'can') return saltCan(state);
  if (item === 'salt' && target === 'orchid') return refuse(REFUSALS.saltOnOrchidDry);
  if (item === 'lantern' && target === 'pond') return refuse(REFUSALS.lanternOnPond);
  if (item === 'lantern' && target === 'pump') return examinePump(state);
  if (item === 'log' && target === 'frog') return refuse(REFUSALS.logOnFrog);
  if (item === 'log') return readLogPage(state, f.logPage || 1);
  return refuse(REFUSALS.genericUse);
}

function talkToFrog(state) {
  const greeting = frogGreeting(state);
  state.flags.metFrog = true;
  const choices = frogChoices(state).map((c) => ({ label: c.label, action: { type: 'topic', topic: c.topic } }));
  return say(greeting.speaker, greeting.text, { choices, sound: 'frog' });
}

export function applyAction(state, action) {
  if (state.finished && action.type !== 'restart') {
    return say('Wren', 'The orchid is in bloom. The night\'s work is done.');
  }
  switch (action.type) {
    case 'examine':
      return examineTarget(state, action.target);
    case 'take':
      return takeTarget(state, action.target);
    case 'read':
      return readLogPage(state, action.page || 1);
    case 'close':
      return say('Wren', 'You close the log. The night\'s work is clear now: leaf, pump, water, moonbeam.');
    case 'use':
      return useItemOn(state, action.item, action.target);
    case 'turn':
      if (action.target === 'domeCrank') return turnDome(state);
      if (action.target === 'pump') return turnValve(state);
      return refuse(REFUSALS.genericUse);
    case 'talk':
      return talkToFrog(state);
    case 'topic': {
      const text = frogAnswer(state, action.topic);
      if (action.topic === 'bye') return say('Pell the Frog', text);
      const choices = frogChoices(state).map((c) => ({ label: c.label, action: { type: 'topic', topic: c.topic } }));
      return say('Pell the Frog', text, { choices, sound: 'frog' });
    }
    case 'goto':
      state.scene = action.scene;
      return say('Wren', action.line || '', { goto: action.scene });
    default:
      return refuse(REFUSALS.genericUse);
  }
}
