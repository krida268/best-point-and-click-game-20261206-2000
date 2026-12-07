import { addItem, countStep, removeItem, say, KESTREL_CALL, LENS_TARGET } from './state.js';
import { examineKestrel, lampGateMessage, lensProgressText, lookThroughTelescope, readKeepersLog, talkToMiso, wrongUseLine } from './story.js';
import { ITEM_DEFS } from './state.js';

function selectedName(state) {
  return state.selectedItem ? ITEM_DEFS[state.selectedItem].name : '';
}

function useSelectedOn(state, hotspotName, expectedItem, onMatch) {
  if (!state.selectedItem) return false;
  if (state.selectedItem === expectedItem) {
    onMatch();
    state.selectedItem = null;
    return true;
  }
  say(state, 'MARA', wrongUseLine(selectedName(state), hotspotName));
  return true;
}

export function handleChoice(state, choiceId) {
  countStep(state, `choice:${choiceId}`);
  if (choiceId === 'scratch-miso') {
    state.catScratched = true;
    say(state, 'MISO', state.catFed
      ? 'A post-fish scratch. Civilisation endures. The lens teeth glow when they point home, keeper.'
      : 'Miso permits exactly four scratches. "Manners noted. Fish still required. I am not a charity with whiskers."', [
        { id: 'feed-miso', label: 'Offer the silver fish' },
        { id: 'ask-key', label: 'Ask about the key' },
      ]);
    return 'purr';
  }
  if (choiceId === 'ask-key') {
    say(state, 'MISO', state.catFed
      ? 'The brass key is yours already. Try the lamp-room door; doors respect keys.'
      : '"The key opens the lamp room. The pouch opens for fish. This is the whole constitution."', [
        { id: 'feed-miso', label: 'Offer the silver fish' },
        { id: 'scratch-miso', label: 'Scratch her ears first' },
      ]);
    return 'click';
  }
  if (choiceId === 'feed-miso') return feedMiso(state);
  if (choiceId === 'read-log') { readKeepersLog(state); return 'page'; }
  if (choiceId === 'ask-miso') { talkToMiso(state); return 'purr'; }
  if (choiceId === 'look-telescope') { lookThroughTelescope(state); return 'click'; }
  return 'click';
}

export function feedMiso(state) {
  if (state.catFed) {
    say(state, 'MISO', 'One fish was the contract. A second would be flattery, and I accept flattery only after the lamp is lit.');
    return 'purr';
  }
  if (!state.inventory.includes('fish')) {
    say(state, 'MISO', 'You offer an empty glove. Bold. The dock bucket keeps the silver fish, keeper.');
    return 'click';
  }
  removeItem(state, 'fish');
  state.catFed = true;
  state.hasKey = true;
  addItem(state, 'brassKey');
  const memory = state.catScratched ? 'Miso leans into the glove that scratched her ears. ' : '';
  say(state, 'MISO', `${memory}Fed cats keep their promises. The brass key is yours, keeper. I shall supervise from somewhere dry.`);
  return 'chime';
}

export function turnLensTooth(state, toothIndex) {
  if (!state.crankInstalled) {
    say(state, 'MARA', 'The Fresnel ring will not budge. Salt and storm have seized it; the iron crank from the oil shed fits that socket.');
    return 'thud';
  }
  if (!state.oilPoured) {
    say(state, 'MARA', 'The crank turns, but the dry ring shrieks. Oil the reservoir before asking glass to dance.');
    return 'thud';
  }
  state.lensTeeth[toothIndex] = (state.lensTeeth[toothIndex] + 1) % 4;
  state.lensAligned = state.lensTeeth.every((tooth, index) => tooth === LENS_TARGET[index]);
  if (state.lensAligned) {
    say(state, 'MARA', 'The fourth tooth settles and the whole Fresnel ring hums — four small suns in a row. Now the radio: Kestrel must hear her name.');
    return 'chime';
  }
  say(state, 'MARA', `The segment clicks round. ${lensProgressText(state)} ${state.logRead ? 'North, east, south, west: one, three, none, two.' : 'The keeper\'s log would know the order.'}`);
  return 'click';
}

export function sendMorse(state) {
  countStep(state, 'morse:send');
  if (state.morseSent) {
    say(state, 'RADIO', 'Kestrel already answered: two blinks through the rain. The lamp may speak now.');
    return 'beep';
  }
  if (state.morseBuffer === KESTREL_CALL) {
    state.morseSent = true;
    state.morseBuffer = '';
    say(state, 'RADIO', 'Dash, dot, dash — K for Kestrel. A lamp blinks back from the swell: heard, holding course. Light Gullrock.');
    return 'chime';
  }
  state.morseAttempts += 1;
  const sent = state.morseBuffer || 'silence';
  state.morseBuffer = '';
  say(state, 'MARA', state.morseAttempts >= 2
    ? `Static eats "${sent}". Kestrel answers to her initial: K — dash, dot, dash. The log said so, in ink and underline.`
    : `Static eats "${sent}". Wrong name, wrong ship. ${state.logRead ? 'K is dash, dot, dash.' : 'The keeper\'s log keeps her call sign.'}`);
  return 'thud';
}

export function handleHotspot(state, hotspotId) {
  countStep(state, `hotspot:${hotspotId}`);
  if (hotspotId === 'bucket') {
    if (useSelectedOn(state, 'dock bucket', '__none__', () => {})) return 'click';
    if (state.fishTaken) {
      say(state, 'MARA', 'Only rainwater and one judgemental crab remain in the bucket.');
      return 'click';
    }
    state.fishTaken = true;
    addItem(state, 'fish');
    say(state, 'MARA', 'One silver fish, still flashing. Miso will call this diplomacy.');
    return 'splash';
  }
  if (hotspotId === 'miso') {
    if (state.selectedItem === 'fish') return feedMiso(state);
    if (useSelectedOn(state, 'Miso', '__none__', () => {})) return 'click';
    talkToMiso(state);
    return 'purr';
  }
  if (hotspotId === 'oil-shed') {
    if (useSelectedOn(state, 'oil shed', '__none__', () => {})) return 'click';
    if (!state.crankTaken) {
      state.crankTaken = true;
      addItem(state, 'crank');
      say(state, 'MARA', 'Inside the shed: an iron crank with lamp-room teeth, and the oil can behind it. One more reach.');
      return 'clank';
    }
    if (!state.oilTaken) {
      state.oilTaken = true;
      addItem(state, 'oilCan');
      say(state, 'MARA', 'Lamp oil, full to the shoulder. The shed gives up its last useful secret.');
      return 'clank';
    }
    say(state, 'MARA', 'The oil shed holds rope, tins, and the smell of every storm since 1962. Nothing else tonight needs.');
    return 'click';
  }
  if (hotspotId === 'lamp-door') {
    if (!state.doorOpen) {
      if (state.selectedItem === 'brassKey' || state.hasKey) {
        state.doorOpen = true;
        state.scene = 'lamp';
        state.maraTargetX = 585;
        say(state, 'MARA', 'The brass key turns like it remembers me. Inside: cedar, lamp oil, and a Fresnel ring that has not moved since the last blow.');
        return 'chime';
      }
      say(state, 'MARA', 'Locked. The lamp-room door wants the brass key, and Miso wants fish. Storm law is simple law.');
      return 'thud';
    }
    state.scene = state.scene === 'dock' ? 'lamp' : 'dock';
    say(state, 'MARA', state.scene === 'lamp' ? 'Back into the cedar-and-oil warmth of the lamp room.' : 'Out into the rain again. The Kestrel is still out there, counting on us.');
    return 'click';
  }
  if (hotspotId === 'kestrel') {
    if (useSelectedOn(state, 'Kestrel', '__none__', () => {})) return 'click';
    examineKestrel(state);
    return 'click';
  }
  if (hotspotId === 'desk') {
    if (state.selectedItem === 'log') { readKeepersLog(state); return 'page'; }
    if (useSelectedOn(state, 'keeper\'s desk', '__none__', () => {})) return 'click';
    readKeepersLog(state);
    return 'page';
  }
  if (hotspotId === 'telescope') {
    if (useSelectedOn(state, 'telescope', '__none__', () => {})) return 'click';
    lookThroughTelescope(state);
    return 'click';
  }
  if (hotspotId === 'crank-socket') {
    if (state.crankInstalled) {
      say(state, 'MARA', 'The crank sits in its socket, ready to argue with the ring.');
      return 'click';
    }
    if (useSelectedOn(state, 'crank socket', 'crank', () => {
      state.crankInstalled = true;
      say(state, 'MARA', 'The iron crank seats with a clunk. The ring can move now — once it is oiled.');
    })) return state.crankInstalled ? 'clank' : 'click';
    say(state, 'MARA', 'A square socket, empty. The oil shed keeps an iron crank shaped exactly like this absence.');
    return 'click';
  }
  if (hotspotId === 'reservoir') {
    if (state.oilPoured) {
      say(state, 'MARA', 'The reservoir glistens, full and ready.');
      return 'click';
    }
    if (useSelectedOn(state, 'oil reservoir', 'oilCan', () => {
      state.oilPoured = true;
      say(state, 'MARA', 'Oil ribbons into the reservoir. The ring sighs like an old hinge forgiven. Now the teeth.');
    })) return state.oilPoured ? 'splash' : 'click';
    say(state, 'MARA', 'The reservoir is dry. Lamp oil lives in the shed, next to the crank.');
    return 'click';
  }
  if (hotspotId.startsWith('lens-')) {
    return turnLensTooth(state, Number(hotspotId.slice(5)));
  }
  if (hotspotId === 'radio') {
    if (useSelectedOn(state, 'radio', '__none__', () => {})) return 'click';
    if (state.morseSent) {
      say(state, 'RADIO', 'Kestrel\'s answering blink still echoes in the static. The lamp is the next sentence.');
      return 'beep';
    }
    say(state, 'MARA', `The radio warms with a soft crackle. ${state.logRead ? 'Kestrel: dash, dot, dash.' : 'Her call sign is in the log — or in her name.'} Use the key panel.`);
    return 'beep';
  }
  if (hotspotId === 'lamp-switch') {
    if (useSelectedOn(state, 'lamp switch', '__none__', () => {})) return 'click';
    const gate = lampGateMessage(state);
    if (gate) {
      say(state, 'MARA', gate);
      return 'thud';
    }
    state.lampLit = true;
    state.finished = true;
    say(state, 'MARA', 'The wick catches, the Fresnel ring blooms, and Gullrock throws a road of light across the water. Kestrel turns — safe water, at last.');
    return 'chime';
  }
  if (hotspotId === 'gull') {
    say(state, 'MARA', 'A gull named Biscuit, according to three generations of logs. Biscuit has seen worse storms and better keepers.');
    return 'click';
  }
  say(state, 'MARA', 'Nothing there but weather, and weather is already winning on points.');
  return 'click';
}
