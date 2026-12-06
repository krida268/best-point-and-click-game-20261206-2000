// shots.js — deterministic screenshot staging for Gullrock.
// One job: reach each cover moment by playing the real story functions,
// then freeze time so headless renders are stable frame after frame.

import { createState, takeFish, takeOil, talkCat, chooseDialogue, takeKey, unlockDoor, pourOil, lightLamp } from './story.js';
import { hotspotById } from './config.js';

export const SHOT_TIME = 2.4; // frozen clock: rain, glints and beam hold still

function actorsAt(x, y, facing = 1) {
  return { mara: { x, y, facing, walking: false } };
}

// 01 cover: cat fed, key + oil in hand, Mara faces the lamp-room door.
export function stageCover() {
  const state = createState();
  takeFish(state);
  takeOil(state);
  talkCat(state);
  chooseDialogue(state, 'gentle'); // feeds Miso, Miso remembers
  takeKey(state);
  state.dialogue = {
    speaker: 'Miso',
    text: 'Miso leans into my glove. Fed cats keep their promises. The brass key is yours, keeper.',
    choices: null,
  };
  const door = hotspotById('yard', 'door');
  return { state, actors: actorsAt(612, 442, 1), hover: door, hoverChoice: -1, showTitle: false, showHelp: false, showWin: false, typewriter: 9999, elapsedText: '0:42' };
}

// 02 cat: the two-way choice with Miso, fish still in the inventory strip.
export function stageCat() {
  const state = createState();
  takeOil(state);
  takeFish(state);
  talkCat(state); // opens the 2-option choice
  const cat = hotspotById('yard', 'cat');
  return { state, actors: actorsAt(492, 444, 1), hover: cat, hoverChoice: 0, showTitle: false, showHelp: false, showWin: false, typewriter: 9999, elapsedText: '0:18' };
}

// 03 lamp: inside the lamp room, oil poured, Miso in tow, lamp about to light.
export function stageLamp() {
  const state = createState();
  takeFish(state);
  takeOil(state);
  talkCat(state);
  chooseDialogue(state, 'joke');
  takeKey(state);
  unlockDoor(state);
  pourOil(state);
  state.dialogue = {
    speaker: 'Mara',
    text: 'Oil glugs into the reservoir, dark as tea. Now the wick wheel — gently, the way Father taught me.',
    choices: null,
  };
  const wick = hotspotById('lamp', 'wick');
  return { state, actors: actorsAt(600, 436, 1), hover: wick, hoverChoice: -1, showTitle: false, showHelp: false, showWin: false, typewriter: 9999, elapsedText: '1:05' };
}

// 04 dawn: back outside under the turning beam, Kestrel safe, win panel up top.
export function stageDawn() {
  const state = createState();
  takeFish(state);
  takeOil(state);
  talkCat(state);
  chooseDialogue(state, 'gentle');
  takeKey(state);
  unlockDoor(state);
  pourOil(state);
  lightLamp(state);
  state.scene = 'yard'; // Mara steps out to watch her light work
  return { state, actors: actorsAt(560, 442, -1), hover: null, hoverChoice: -1, showTitle: false, showHelp: false, showWin: true, typewriter: 9999, elapsedText: '1:31' };
}

export function stageShot(name) {
  switch (name) {
    case 'cover': return stageCover();
    case 'cat': return stageCat();
    case 'lamp': return stageLamp();
    case 'dawn': return stageDawn();
    default: return null;
  }
}
