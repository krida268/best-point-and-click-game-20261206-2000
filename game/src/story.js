// story.js — the Gullrock tale as pure, testable state transitions.
// One job: what Mara can do, in what order, and what everyone says about it.
// No canvas, no DOM, no timers: Node tests drive these functions directly.

export function createState() {
  return {
    scene: 'yard', // 'yard' (Scene A) -> 'lamp' (Scene B)
    inventory: [], // item ids in pickup order: fish, oil, key
    selected: null, // selected inventory item id, or null
    steps: 0, // successful puzzle actions, shown on the win panel
    flags: {
      fishTaken: false,
      oilTaken: false,
      catFed: false,
      catMoved: false,
      keyTaken: false,
      doorOpen: false,
      oilPoured: false,
      lampLit: false,
      won: false,
      heardRadio: false,
      catChoice: null, // 'gentle' | 'joke' — Miso remembers
      radioChoice: null, // 'calm' | 'count' — the radio voice remembers
    },
    dialogue: {
      speaker: 'Mara',
      text: 'Gullrock light is out and the supply ship is feeling for the channel. I have minutes, not hours.',
      choices: null,
    },
  };
}

function say(state, speaker, text, choices = null) {
  state.dialogue = { speaker, text, choices };
  return state.dialogue;
}

function result(state, ok, speaker, text, choices = null) {
  say(state, speaker, text, choices);
  return { ok, dialogue: state.dialogue };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function selectItem(state, id) {
  if (!hasItem(state, id)) return false;
  state.selected = state.selected === id ? null : id;
  return true;
}

export function takeFish(state) {
  if (state.flags.fishTaken) {
    return result(state, false, 'Mara', 'The bucket holds only rainwater now. One herring was all the sea left me.');
  }
  state.flags.fishTaken = true;
  state.inventory.push('fish');
  state.steps += 1;
  return result(state, true, 'Mara', 'One salt herring, still bright-eyed. Somewhere on this rock, a cat is making plans.');
}

export function takeOil(state) {
  if (state.flags.oilTaken) {
    return result(state, false, 'Mara', 'The shed keeps nothing else worth carrying. Just rope, tar, and my own footprints.');
  }
  state.flags.oilTaken = true;
  state.inventory.push('oil');
  state.steps += 1;
  return result(state, true, 'Mara', 'Lamp oil, half a can. Heavy enough to matter, light enough to run with.');
}

export function talkCat(state) {
  if (state.flags.catFed) {
    const memory = state.flags.catChoice === 'joke'
      ? 'Miso headbutts my boot — still laughing at my terrible joke, apparently.'
      : 'Miso leans into my glove. Fed cats keep their promises.';
    return result(state, true, 'Miso', `${memory} The brass key is yours, keeper. I was only keeping it warm.`);
  }
  if (hasItem(state, 'fish')) {
    return result(state, true, 'Miso', 'Miso stares at the herring, then at me, then back at the herring. Diplomacy has begun.', [
      { id: 'gentle', label: '“Easy, Miso. Share the rock with me.”' },
      { id: 'joke', label: '“One fish for one key. Final offer, admiral.”' },
    ]);
  }
  return result(state, true, 'Miso', 'Miso sits squarely on something brass and pretends it is a throne. He will not be moved by weather, only by fish.');
}

export function chooseDialogue(state, choiceId) {
  if (choiceId === 'gentle' || choiceId === 'joke') {
    state.flags.catChoice = choiceId;
    if (hasItem(state, 'fish')) return feedCat(state);
    return result(state, true, 'Mara', 'Words alone will not move a cat off a key. I need that herring first.');
  }
  if (choiceId === 'calm' || choiceId === 'count') {
    state.flags.radioChoice = choiceId;
    return result(state, true, 'Radio', choiceId === 'count'
      ? '“Counting with you, Gullrock. Ship is nine cables off the reef. Light, keeper. Light.”'
      : '“Steady, Gullrock. Wind backing north-west. Bring her home slow and bright.”');
  }
  return result(state, false, 'Mara', 'That answer died in my throat. Choose again.');
}

export function feedCat(state) {
  if (state.flags.catFed) {
    return result(state, false, 'Miso', 'Miso licks a paw, sated and smug. A second fish would be tribute, not trade.');
  }
  if (!hasItem(state, 'fish')) {
    return result(state, false, 'Mara', 'I have nothing to offer but apologies, and Miso does not accept those.');
  }
  state.inventory = state.inventory.filter((id) => id !== 'fish');
  if (state.selected === 'fish') state.selected = null;
  state.flags.catFed = true;
  state.flags.catMoved = true;
  state.steps += 1;
  const line = state.flags.catChoice === 'joke'
    ? 'Miso takes the herring like a harbourmaster signing a treaty — then steps aside. There: the brass key, warm from cat.'
    : 'Miso eats in three dignified bites, rubs my wrist once, and steps aside. The brass key gleams where he sat.';
  return result(state, true, 'Mara', line);
}

export function takeKey(state) {
  if (!state.flags.catMoved) {
    return result(state, false, 'Mara', 'The key is under the cat, and the cat is under no obligation. Fish first.');
  }
  if (state.flags.keyTaken) {
    return result(state, false, 'Mara', 'The brass key is already in my pocket, biting my thigh through the cloth.');
  }
  state.flags.keyTaken = true;
  state.inventory.push('key');
  state.steps += 1;
  return result(state, true, 'Mara', 'Brass key, still warm. Up the iron stair, then — before the ship finds the reef by touch.');
}

export function unlockDoor(state) {
  if (state.flags.doorOpen) {
    state.scene = 'lamp';
    return result(state, true, 'Mara', 'The lamp room smells of cold iron and old storms. Miso slips in behind me, official as ever.');
  }
  if (!hasItem(state, 'key')) {
    return result(state, false, 'Mara', 'Locked. The lamp-room key is brass, cat-warmed, and not in my hand. Miso. Of course, Miso.');
  }
  state.flags.doorOpen = true;
  state.scene = 'lamp';
  state.steps += 1;
  return result(state, true, 'Mara', 'The key turns like it remembers me. Inside: a cold lamp, a dark wick, and a ship coming blind.');
}

export function listenRadio(state) {
  if (!state.flags.heardRadio) {
    state.flags.heardRadio = true;
    return result(state, true, 'Radio', '“Gullrock, Gullrock — supply ship Kestrel, nine cables off your reef and closing. Show us a light, keeper.”', [
      { id: 'calm', label: '“Steady, Kestrel. Light is coming.”' },
      { id: 'count', label: '“Count the cables with me, Kestrel.”' },
    ]);
  }
  const next = nextHint(state);
  return result(state, true, 'Radio', `“Still with you, Gullrock.” ${next}`);
}

export function nextHint(state) {
  const f = state.flags;
  if (!f.fishTaken) return 'Something silver waits in the dock bucket.';
  if (!f.catFed) return 'A cat guards the key. A herring guards the cat\u2019s good opinion.';
  if (!f.keyTaken) return 'The brass key lies where the cat sat.';
  if (!f.doorOpen) return 'The lamp-room door wants the brass key.';
  if (!f.oilPoured) return 'A dry lamp helps no one. Pour the oil.';
  if (!f.lampLit) return 'Oil is in. Now the wick wheel — turn, and let her shine.';
  return 'She shines. Watch the ship turn.';
}

export function pourOil(state) {
  if (state.scene !== 'lamp') {
    return result(state, false, 'Mara', 'Pour oil where — into the rain? The lamp waits upstairs, behind a locked door.');
  }
  if (state.flags.oilPoured) {
    return result(state, false, 'Mara', 'The reservoir brims already. One more drop and I am polishing the floor with fire.');
  }
  if (!hasItem(state, 'oil')) {
    return result(state, false, 'Mara', 'The lamp is bone dry and my hands are empty. The oil can still sits in the yard shed.');
  }
  state.flags.oilPoured = true;
  state.inventory = state.inventory.filter((id) => id !== 'oil');
  if (state.selected === 'oil') state.selected = null;
  state.steps += 1;
  return result(state, true, 'Mara', 'Oil glugs into the reservoir, dark as tea. Now the wick wheel — gently, the way Father taught me.');
}

export function lightLamp(state) {
  if (state.scene !== 'lamp') {
    return result(state, false, 'Mara', 'There is nothing to light out here but my own lantern, and it is already doing its best.');
  }
  if (state.flags.lampLit) {
    return result(state, true, 'Mara', 'She burns steady and gold. Gullrock is a lighthouse again.');
  }
  if (!state.flags.oilPoured) {
    return result(state, false, 'Mara', 'The wick wheel turns on dry cotton. No oil, no flame — the shed can still save us.');
  }
  state.flags.lampLit = true;
  state.flags.won = true;
  state.steps += 1;
  return result(state, true, 'Miso', 'Light! Miso squints into the beam like he lit it himself. Out on the water, Kestrel\u2019s bow swings wide of the reef. We did it, keeper.');
}

export function watchShip(state) {
  if (state.flags.won) {
    return result(state, true, 'Mara', 'Kestrel rides the lit channel, horn sounding twice — thank you, in ship language.');
  }
  return result(state, true, 'Mara', 'Through the glass: Kestrel\u2019s running lights, too close to the white water. The lamp. Now.');
}

export function examineLamp(state) {
  if (state.flags.won) return watchShip(state);
  if (!state.flags.oilPoured) return pourOil(state);
  return lightLamp(state);
}

// One entry point for every hotspot click. `usedItem` is the selected
// inventory item (or null); the story decides what the pairing means.
export function useHotspot(state, hotspotId, usedItem = null) {
  switch (hotspotId) {
    case 'bucket': return takeFish(state);
    case 'shed': return takeOil(state);
    case 'cat':
    case 'catLamp':
      if (usedItem === 'fish' || (usedItem === null && hasItem(state, 'fish') && state.flags.catChoice !== null)) return feedCat(state);
      if (usedItem === 'fish') return feedCat(state);
      if (state.flags.catMoved && !state.flags.keyTaken && usedItem === null) return takeKey(state);
      return talkCat(state);
    case 'door': return unlockDoor(state);
    case 'radio': return listenRadio(state);
    case 'lamp': return examineLamp(state);
    case 'wick': return lightLamp(state);
    case 'window': return watchShip(state);
    default: return result(state, false, 'Mara', 'Nothing answers there but rain.');
  }
}

// Verb label for the hover pill, aware of story state so the cursor always
// promises what a click will really do.
export function verbLabel(state, hotspotId) {
  const f = state.flags;
  switch (hotspotId) {
    case 'bucket': return f.fishTaken ? 'Look in the bucket' : 'Take the fish';
    case 'shed': return f.oilTaken ? 'Look in the shed' : 'Take the oil can';
    case 'cat':
      if (!f.catFed && hasItem(state, 'fish')) return 'Give fish to Miso';
      if (f.catMoved && !f.keyTaken) return 'Take the brass key';
      return 'Talk to Miso';
    case 'catLamp': return 'Talk to Miso';
    case 'door': return f.doorOpen ? 'Enter the lamp room' : 'Unlock the lamp-room door';
    case 'radio': return 'Listen to the weather radio';
    case 'lamp': return f.oilPoured ? 'Light the great lamp' : 'Pour oil in the lamp';
    case 'wick': return 'Turn the wick wheel';
    case 'window': return 'Watch the ship';
    default: return 'Look';
  }
}
