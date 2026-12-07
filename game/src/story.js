import { say } from './state.js';

export function openingChoices() {
  return [
    { id: 'feed-miso', label: 'Offer the silver fish' },
    { id: 'scratch-miso', label: 'Scratch her ears first' },
    { id: 'ask-key', label: 'Ask about the key' },
  ];
}

export function talkToMiso(state) {
  if (!state.catFed) {
    const memory = state.catScratched
      ? 'Miso leans into the glove that scratched her ears. "You remember manners, keeper. Fish would make it a contract."'
      : 'Miso sits on the key pouch like a small orange magistrate. "No fish, no key. Storm law."';
    say(state, 'MISO', memory, openingChoices());
    return;
  }
  if (!state.catHintGiven && state.scene === 'lamp') {
    state.catHintGiven = true;
    const warmth = state.catScratched ? 'Because you scratched first and paid second, I will be generous: ' : '';
    say(state, 'MISO', `${warmth}the log gives the teeth as north, east, south, west. A tooth glows when it points home. The radio wants Kestrel's initial, not a speech.`);
    return;
  }
  say(state, 'MISO', state.lampLit
    ? 'I supervised. History will note the fish, and then the lamp.'
    : 'I am supervising from the warmest available dignity. Continue, keeper.');
}

export function readKeepersLog(state) {
  state.logRead = true;
  say(state, 'KEEPER\'S LOG', '"Ring seized in the last blow. Crank first, oil second. Teeth, north to west: one, three, none, two — each glows when true. Kestrel answers to K: dash, dot, dash. Light only after she knows."');
}

export function lookThroughTelescope(state) {
  state.telescopeSeen = true;
  say(state, 'MARA', state.morseSent
    ? 'Through the glass: Kestrel\'s bow light steadies. She heard us. Now give her the beam.'
    : 'Through the glass: Kestrel is crabbing sideways toward the reef, close enough to read her name. She needs her call sign before the light, or she may turn the wrong way.');
}

export function examineKestrel(state) {
  say(state, 'MARA', state.finished
    ? 'Kestrel slides past the reef with sea room to spare. Her stern light blinks twice — thanks, in sailor.'
    : 'Kestrel rides the swell beyond the breakers, hunting for a mark that is not there. Every minute costs her sea room.');
}

export function wrongUseLine(itemName, hotspotName) {
  const lines = [
    `The ${itemName} has opinions about the ${hotspotName}, and none of them are useful.`,
    `Mara considers the ${itemName} against the ${hotspotName}, then files the idea under "storm madness."`,
    `No. The ${hotspotName} declines the ${itemName} with professional courtesy.`,
  ];
  const pick = (itemName.length + hotspotName.length) % lines.length;
  return lines[pick];
}

export function endingText(state) {
  const rating = state.steps <= 16 ? 'a keeper\'s clean watch' : state.steps <= 24 ? 'a steady watch' : 'a soggy but successful watch';
  return `The beam sweeps out, Kestrel answers with two blinks, and dawn thins the storm to silver. Finished in ${state.steps} steps — ${rating}.`;
}

export function lampGateMessage(state) {
  if (!state.crankInstalled) return 'The ignition lever moves a finger\'s width and stops. The seized ring holds the whole lamp hostage.';
  if (!state.oilPoured) return 'The wick is dry as old rope. Oil first, heroics second.';
  if (!state.lensAligned) return 'A crooked beam would paint the reef in the wrong place. Align the teeth before lighting.';
  if (!state.morseSent) return 'Not yet. Kestrel must hear her call sign first, or the sudden beam could swing her onto the rocks.';
  return '';
}

export function lensProgressText(state) {
  const trueCount = state.lensTeeth.filter((tooth, index) => tooth === [1, 3, 0, 2][index]).length;
  return `${trueCount} of 4 teeth glow true.`;
}
