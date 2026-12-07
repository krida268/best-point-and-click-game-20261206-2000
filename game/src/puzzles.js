// Puzzle logic for The Midnight Greenhouse: pure state transitions, no DOM, so a script can playtest it.

import { addItem, burnNightMinutes, countStep, hasItem, removeItem } from './state.js';
import { GOLDEN_MARK_MINUTE, NIGHT_MINUTES_TOTAL } from './dawn.js';
import {
  EXAMINES,
  LEDGER_TEXT,
  LOG_PAGES,
  PLAQUE_TEXT,
  REFUSALS,
  SALT_LABEL,
  hintFor,
} from './story.js';
import {
  frogAnswer,
  frogChoices,
  frogGreeting,
  owlAnswer,
  owlChoices,
  owlGreeting,
  owlPromiseChoices,
} from './dialogue.js';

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

// The pump is awake only when the valve is open AND the intake grate is clear.
function maybeWakePump(state) {
  const f = state.flags;
  if (f.valveOpen && f.grateCleared && !f.pumpFixed) {
    f.pumpFixed = true;
    f.pumpAtStep = state.steps;
    noteOrder(state);
    return true;
  }
  return false;
}

function checkBloom(state) {
  const f = state.flags;
  if (f.watered && state.domePosition === 2 && !f.bloomed) {
    f.bloomed = true;
    if (f.seedWatered && f.seedInTime) f.goldenBloomed = true;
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

function vaultIsDark(state) {
  return state.scene === 'vault' && !hasItem(state, 'lantern');
}

function examineTarget(state, target) {
  const f = state.flags;
  if (vaultIsDark(state) && target !== 'vaultDoorBack') return refuse(EXAMINES.vaultDark);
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
    case 'oilFlask':
      return say('Wren', f.tookOil ? EXAMINES.oilGone : EXAMINES.oilFlask);
    case 'coat':
      if (f.tookKey) return say('Wren', EXAMINES.coatEmpty);
      return say('Wren', f.readLog ? EXAMINES.coatKey : EXAMINES.coat);
    case 'window':
      return say('Wren', EXAMINES.window);
    case 'vaultDoor':
      return say('Wren', f.vaultUnlocked ? EXAMINES.vaultDoorOpen : EXAMINES.vaultDoor);
    case 'seedDrawers':
      return say('Wren', EXAMINES.seedDrawers);
    case 'seedDrawer':
      return say('Wren', f.tookPacket ? EXAMINES.seedDrawerOpen : EXAMINES.seedDrawers);
    case 'saltJar':
      return say('Wren', f.tookSalt ? EXAMINES.saltJarGone : EXAMINES.saltJar);
    case 'ledger':
      f.readLedger = true;
      return say('Wren', LEDGER_TEXT);
    case 'herbBundle':
      return say('Wren', EXAMINES.herbBundle);
    case 'pond':
      return say('Wren', EXAMINES.pond);
    case 'pump':
      return examinePump(state);
    case 'grate':
      if (f.grateCleared) return say('Wren', EXAMINES.grateClear);
      if (!hasItem(state, 'lantern')) return say('Wren', EXAMINES.grateDark);
      return say('Wren', EXAMINES.grateChoked);
    case 'spout':
      if (f.pumpFixed) return say('Wren', EXAMINES.pumpRunning);
      if (f.valveOpen) return say('Wren', EXAMINES.spoutBrown);
      return say('Wren', EXAMINES.spoutDry);
    case 'shelf':
      return say('Wren', EXAMINES.shelf);
    case 'orchid':
      if (f.bloomed) return say('Wren', EXAMINES.orchidBlooming);
      if (f.watered) return say('Wren', EXAMINES.orchidWatered);
      if (f.pruned) return say('Wren', EXAMINES.orchidPruned);
      return say('Wren', EXAMINES.orchidSick);
    case 'emptyPot':
      if (f.goldenBloomed) return say('Wren', EXAMINES.potBlooming);
      if (f.seedWatered) return say('Wren', EXAMINES.potWatered);
      if (f.seedPlanted) return say('Wren', EXAMINES.potPlanted);
      return say('Wren', EXAMINES.emptyPot);
    case 'plaque':
      f.readPlaque = true;
      return say('Wren', PLAQUE_TEXT);
    case 'domeGlass':
      return say('Wren', state.domePosition === 2 ? EXAMINES.domeGlassAligned : EXAMINES.domeGlass);
    case 'domeCrank':
      return say('Wren', f.domeOiled ? EXAMINES.domeCrankOiled : EXAMINES.domeCrankStiff);
    case 'ladder':
      return say('Wren', EXAMINES.ladder);
    case 'waterClock':
      return say(
        'Wren',
        `${EXAMINES.waterClock} It stands at minute ${state.nightMinutes} of ${NIGHT_MINUTES_TOTAL}; the golden mark is minute ${GOLDEN_MARK_MINUTE}.`,
      );
    case 'hatch':
      return say('Wren', f.hatchOpen ? EXAMINES.hatchOpen : EXAMINES.hatchClosed);
    case 'roofGlass':
      return say('Wren', EXAMINES.roofGlass);
    case 'can':
      if (state.canState === 'salted') return say('Wren', EXAMINES.canSalted);
      if (state.canState === 'filled') return say('Wren', EXAMINES.canFilled);
      return say('Wren', EXAMINES.canEmpty);
    case 'salt':
      return say('Wren', SALT_LABEL);
    case 'packet':
      return say('Wren', EXAMINES.packet);
    case 'seed':
      return say('Wren', EXAMINES.seed);
    default:
      return say('Wren', 'You look closely. Nothing here needs your hands just now.');
  }
}

function examinePump(state) {
  const f = state.flags;
  if (f.pumpFixed) return say('Wren', EXAMINES.pumpRunning);
  if (f.valveOpen) return say('Wren', EXAMINES.pumpBrown);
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
  if (vaultIsDark(state) && target !== 'vaultDoorBack') return refuse(EXAMINES.vaultDark);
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
    case 'oilFlask':
      if (f.tookOil) return say('Wren', EXAMINES.oilGone);
      f.tookOil = true;
      addItem(state, 'oil');
      countStep(state);
      return say('Wren', 'You take the oil flask. The log said the dome crank drinks oil before it will turn.', { sound: 'take' });
    case 'coat':
      if (f.tookKey) return say('Wren', EXAMINES.coatEmpty);
      if (!f.readLog) return say('Wren', EXAMINES.coat);
      f.tookKey = true;
      addItem(state, 'key');
      countStep(state);
      return say('Wren', 'In the coat pocket, cold and heavy: the brass vault key, exactly where the log said Ansel always left it. You take it.', { sound: 'take' });
    case 'vaultDoor':
      if (!f.vaultUnlocked) return refuse(REFUSALS.vaultLocked);
      return gotoScene(state, 'vault', 'The seed vault breathes cold, dry air: drawers, jars, and forty years of patience.');
    case 'seedDrawer':
      if (f.tookPacket) return say('Wren', EXAMINES.seedDrawerOpen);
      f.tookPacket = true;
      addItem(state, 'packet');
      countStep(state);
      return say('Wren', 'The LATER drawer slides open. Inside, alone on a square of cloth: a paper packet sealed with wax, marked "LATER" in Ansel\'s hand. You take it.', { sound: 'take' });
    case 'saltJar':
      if (f.tookSalt) return say('Wren', EXAMINES.saltJarGone);
      f.tookSalt = true;
      addItem(state, 'salt');
      countStep(state);
      return say('Wren', `You take the small bottle with the crescent moon. ${SALT_LABEL}`, { sound: 'take' });
    case 'canStand':
      if (hasItem(state, 'can')) return say('Wren', 'The watering can is already in your pack.');
      addItem(state, 'can');
      countStep(state);
      return say('Wren', 'You take the watering can from beside the path. Empty, and smelling faintly of rain.', { sound: 'take' });
    case 'grate':
      return clearGrate(state);
    case 'hatch':
      return toggleHatch(state);
    default:
      return refuse(REFUSALS.genericTake);
  }
}

function unlockVault(state) {
  const f = state.flags;
  if (f.vaultUnlocked) return say('Wren', EXAMINES.vaultDoorOpen);
  f.vaultUnlocked = true;
  countStep(state);
  return say('Wren', 'The brass key turns with a deep, well-kept click. The stone door swings inward on cold, dry air. The seed vault is open.', { sound: 'unlock' });
}

function clearGrate(state) {
  const f = state.flags;
  if (f.grateCleared) return say('Wren', REFUSALS.grateDone);
  if (!hasItem(state, 'lantern')) return refuse(REFUSALS.grateInDark);
  f.grateCleared = true;
  countStep(state);
  const woke = maybeWakePump(state);
  return say(
    'Wren',
    woke
      ? 'By lantern light you haul the mat of wet leaves off the intake grate. The pump\'s mutter deepens, and the water at the spout runs clear and bright.'
      : 'By lantern light you haul the mat of wet leaves off the intake grate and pile them on the stones. The water can draw clean now, once the pump wakes.',
    { sound: 'grate' },
  );
}

function fitCrank(state) {
  const f = state.flags;
  if (f.pumpFixed) return say('Wren', EXAMINES.pumpRunning);
  if (f.valveOpen) return say('Wren', EXAMINES.pumpBrown);
  if (f.crankFitted) return turnValve(state);
  if (!hasItem(state, 'lantern')) return refuse(REFUSALS.crankInDark);
  f.crankFitted = true;
  countStep(state);
  return say('Wren', 'By lantern light you fit the crank to the square socket. It seats with a deep, satisfied clunk. Now the valve wheel.', { sound: 'clunk' });
}

function turnValve(state) {
  const f = state.flags;
  if (f.pumpFixed) return say('Wren', REFUSALS.valveDone);
  if (f.valveOpen) return say('Wren', EXAMINES.pumpBrown);
  if (!f.crankFitted) return refuse(REFUSALS.valveWithoutCrank);
  f.valveOpen = true;
  countStep(state);
  const woke = maybeWakePump(state);
  return say(
    'Wren',
    woke
      ? 'The valve wheel groans, then turns. Deep in the pump something wakes, coughs, and settles into a steady mutter. Clear water arcs from the spout.'
      : 'The valve wheel groans, then turns. The pump coughs awake — but the water from the spout runs brown and leafy. The intake grate is choked, exactly as the log warned.',
    { sound: 'pump' },
  );
}

function fillCan(state, source) {
  const f = state.flags;
  if (!hasItem(state, 'can')) return refuse('You have nothing to carry water in. The watering can stands by the pond path.');
  if (source === 'pond') return refuse(REFUSALS.fillAtPond);
  if (!f.valveOpen) return refuse(REFUSALS.fillBeforePump);
  if (!f.grateCleared) return refuse(REFUSALS.fillBrown);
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

function openPacket(state) {
  const f = state.flags;
  if (f.packetOpened) return refuse(REFUSALS.packetOpened);
  f.packetOpened = true;
  removeItem(state, 'packet');
  addItem(state, 'seed');
  countStep(state);
  return say('Wren', 'The silver shears snip the wax seal cleanly. Inside the packet: one pale seed, warm as a held breath, faintly luminous. The star seed.', { sound: 'snip' });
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
    { sound: 'pour', bloomed, golden: f.goldenBloomed },
  );
}

function plantSeed(state) {
  const f = state.flags;
  if (f.seedPlanted) return refuse(REFUSALS.plantDone);
  if (hasItem(state, 'packet')) return refuse(REFUSALS.packetSealed);
  if (!hasItem(state, 'seed')) return refuse(REFUSALS.plantNoSeed);
  f.seedPlanted = true;
  removeItem(state, 'seed');
  countStep(state);
  return say('Wren', 'You press the star seed into the dark soil of the small pot and cover it gently. Forty years it waited. Now it wants the same salted water as the orchid — before the water clock passes its golden mark.', { sound: 'plant' });
}

function waterSeed(state) {
  const f = state.flags;
  if (!f.seedPlanted) return refuse('The small pot holds only dark soil. Plant the star seed first — the log\'s fourth page tells where it sleeps.');
  if (f.seedWatered) return refuse(REFUSALS.seedWaterDone);
  if (state.canState === 'empty') return refuse(REFUSALS.seedWaterEmpty);
  if (state.canState === 'filled') return refuse(REFUSALS.seedWaterPlain);
  f.seedWatered = true;
  state.canState = 'empty';
  countStep(state);
  f.seedInTime = state.nightMinutes <= GOLDEN_MARK_MINUTE;
  const bloomed = checkBloom(state);
  return say(
    'Wren',
    f.seedInTime
      ? 'The salted water darkens the soil, and almost at once a green shoot curls up, quick as a held breath let go. The clock is still above its golden mark. Two flowers, if the orchid blooms.'
      : 'The salted water darkens the soil, and a green shoot curls up, alive and brave. But the water clock has passed its golden mark; the star flower will sleep until another year.',
    { sound: 'pour', bloomed, golden: f.goldenBloomed },
  );
}

function oilDomeCrank(state) {
  const f = state.flags;
  if (f.domeOiled) return refuse(REFUSALS.oilDone);
  f.domeOiled = true;
  countStep(state);
  return say('Wren', 'Oil from the long-spouted flask creeps into the rusted axle. The dome crank wheel shudders, sighs, and turns smooth as a millstone in a stream.', { sound: 'oil' });
}

function turnDome(state) {
  const f = state.flags;
  if (!f.domeOiled) return refuse(REFUSALS.domeStiff);
  state.domePosition = (state.domePosition + 1) % 4;
  countStep(state);
  const bloomed = checkBloom(state);
  if (bloomed) {
    return say('Wren', 'The dome turns, the moths settle in the beam — and the moonlight comes to rest on the orchid. The buds begin to open.', { sound: 'dome', bloomed, golden: f.goldenBloomed });
  }
  if (!f.watered) {
    return say('Wren', `${REFUSALS.domeBeforeWater} The dome now stands at notch ${state.domePosition + 1} of 4.`, { sound: 'dome' });
  }
  const moths = state.domePosition === 2
    ? 'The moths settle in the beam, and the moonlight rests on the orchid.'
    : 'The moths drift on, unsettled. The beam is not resting on the orchid yet.';
  return say('Wren', `The dome creaks around to notch ${state.domePosition + 1} of 4. ${moths}`, { sound: 'dome' });
}

function toggleHatch(state) {
  const f = state.flags;
  if (f.hatchOpen) {
    f.hatchOpen = false;
    return say('Wren', 'You draw the roof hatch shut. The stars go out like a lamp being cupped.', { sound: 'hatch' });
  }
  f.hatchOpen = true;
  if (!f.hatchOpenedOnce) {
    f.hatchOpenedOnce = true;
    countStep(state);
  }
  return say(
    'Wren',
    f.owlPromise
      ? 'You swing the roof hatch open to the stars. A promise kept, keeper. Somewhere above, a wing settles.'
      : 'You swing the roof hatch open to the stars. Cool night air breathes down through it.',
    { sound: 'hatch' },
  );
}

// Two pack items used together: salt into water, shears into the sealed packet.
export function combineItems(state, a, b) {
  const pair = [a, b].sort().join('+');
  if (!hasItem(state, a) || !hasItem(state, b)) {
    return refuse('You are not carrying both of those. Check your pack, and the log\'s list of where things sleep.');
  }
  if (pair === 'can+salt') return saltCan(state);
  if (pair === 'packet+shears') return openPacket(state);
  if (pair === 'can+seed') return refuse(REFUSALS.seedInCan);
  if (pair === 'lantern+oil') return refuse(REFUSALS.oilOnLantern);
  if (pair === 'seed+shears') return refuse('The seed is free of its packet already. It wants soil now, not shears.');
  if (a === 'key' || b === 'key') return refuse('The key fits one lock in this glasshouse: the seed vault door.');
  if (a === 'log' || b === 'log') return refuse('The log is for reading, keeper. Its pages are quite particular about what combines with what.');
  return refuse(REFUSALS.combineGeneric);
}

function useItemOn(state, item, target) {
  const f = state.flags;
  if (!hasItem(state, item)) return refuse('You are not carrying that. Check your pack, and the log\'s list of where things sleep.');
  if (item === 'shears' && target === 'orchid') return pruneOrchid(state);
  if (item === 'shears' && target === 'packet') return openPacket(state);
  if (item === 'shears' && target === 'frog') return refuse(REFUSALS.shearsOnFrog);
  if (item === 'shears' && target === 'owl') return refuse(REFUSALS.shearsOnOwl);
  if (item === 'shears' && target === 'pump') return refuse(REFUSALS.shearsOnPump);
  if (item === 'crank' && target === 'pump') return fitCrank(state);
  if (item === 'crank' && target === 'orchid') return refuse(REFUSALS.crankOnOrchid);
  if (item === 'crank' && target === 'grate') return refuse('The crank fits the pump socket, not the grate. The grate wants hands and lantern light.');
  if (item === 'can' && target === 'spout') return fillCan(state, 'spout');
  if (item === 'can' && target === 'pond') return fillCan(state, 'pond');
  if (item === 'can' && target === 'orchid') return waterOrchid(state);
  if (item === 'can' && target === 'emptyPot') return waterSeed(state);
  if (item === 'salt' && target === 'can') return saltCan(state);
  if (item === 'salt' && target === 'orchid') return refuse(REFUSALS.saltOnOrchidDry);
  if (item === 'salt' && target === 'emptyPot') return refuse('Dry salt on dry soil burns. It goes in the water first — one pinch, stirred into the can.');
  if (item === 'key' && target === 'vaultDoor') return unlockVault(state);
  if (item === 'key') return refuse(REFUSALS.vaultWrongKey);
  if (item === 'oil' && target === 'domeCrank') return oilDomeCrank(state);
  if (item === 'oil' && target === 'pump') return refuse('The pump\'s trouble is leaves and rust of a different kind. The oil is for the dome crank, whose axle has forgotten how to turn.');
  if (item === 'seed' && target === 'emptyPot') return plantSeed(state);
  if (item === 'seed' && target === 'orchid') return refuse('The orchid has its own pot and its own remedy. The star seed wants the small empty pot beside it.');
  if (item === 'packet' && target === 'emptyPot') return refuse(REFUSALS.packetSealed);
  if (item === 'lantern' && target === 'pond') return refuse(REFUSALS.lanternOnPond);
  if (item === 'lantern' && target === 'pump') return examinePump(state);
  if (item === 'lantern' && target === 'grate') return examineTarget(state, 'grate');
  if (item === 'log' && target === 'frog') return refuse(REFUSALS.logOnFrog);
  if (item === 'log' && target === 'owl') return refuse(REFUSALS.logOnOwl);
  if (item === 'log') return readLogPage(state, f.logPage || 1);
  return refuse(REFUSALS.genericUse);
}

function talkToFrog(state) {
  const greeting = frogGreeting(state);
  state.flags.metFrog = true;
  const choices = frogChoices(state).map((c) => ({ label: c.label, action: { type: 'topic', npc: 'frog', topic: c.topic } }));
  return say(greeting.speaker, greeting.text, { choices, sound: 'frog' });
}

function talkToOwl(state) {
  const greeting = owlGreeting(state);
  state.flags.metOwl = true;
  const choices = owlChoices(state).map((c) => ({ label: c.label, action: { type: 'topic', npc: 'owl', topic: c.topic } }));
  return say(greeting.speaker, greeting.text, { choices, sound: 'hoot' });
}

function answerTopic(state, npc, topic) {
  if (npc === 'owl') {
    if (topic === 'promiseYes') state.flags.owlPromise = true;
    if (topic === 'key') state.flags.owlToldKey = true;
    const text = owlAnswer(state, topic);
    if (topic === 'bye') return say('Sable the Owl', text);
    const raw = topic === 'promise' ? owlPromiseChoices() : owlChoices(state);
    const choices = raw.map((c) => ({ label: c.label, action: { type: 'topic', npc: 'owl', topic: c.topic } }));
    return say('Sable the Owl', text, { choices, sound: 'hoot' });
  }
  const text = frogAnswer(state, topic);
  if (topic === 'bye') return say('Pell the Frog', text);
  const choices = frogChoices(state).map((c) => ({ label: c.label, action: { type: 'topic', npc: 'frog', topic: c.topic } }));
  return say('Pell the Frog', text, { choices, sound: 'frog' });
}

function gotoScene(state, scene, line) {
  if (scene === 'vault' && !state.flags.vaultUnlocked) return refuse(REFUSALS.vaultLocked);
  state.scene = scene;
  burnNightMinutes(state, 1);
  return say('Wren', line || '', { goto: scene });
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
      return say('Wren', 'You close the log. The night\'s work is clear now: leaf, pump and grate, vault and salt, water, oil, moonbeam — and a second pot, if the clock allows.');
    case 'use':
      return useItemOn(state, action.item, action.target);
    case 'combine':
      return combineItems(state, action.a, action.b);
    case 'turn':
      if (action.target === 'domeCrank') return turnDome(state);
      if (action.target === 'pump') return turnValve(state);
      return refuse(REFUSALS.genericUse);
    case 'talk':
      return action.target === 'owl' ? talkToOwl(state) : talkToFrog(state);
    case 'topic':
      return answerTopic(state, action.npc || 'frog', action.topic);
    case 'goto':
      return gotoScene(state, action.scene, action.line);
    case 'hint':
      return say('Hint', hintFor(state));
    default:
      return refuse(REFUSALS.genericUse);
  }
}
