// Dialogue for The Midnight Greenhouse: Pell the frog and Sable the owl, who both remember your work.

import { GOLDEN_MARK_MINUTE } from './dawn.js';

// --- Pell the frog, on his lily pad ---

export function frogGreeting(state) {
  const f = state.flags;
  if (!f.metFrog) {
    if (f.pruned && f.pumpFixed) {
      return {
        speaker: 'Pell the Frog',
        text: '"A keeper. At night. And busy already — leaf cut, pump awake." The frog settles deeper on his lily pad. "Ansel would have liked you. He is not here, so I shall have to do."',
      };
    }
    if (f.pruned || f.pumpFixed) {
      return {
        speaker: 'Pell the Frog',
        text: '"A keeper. At night. With that face — and halfway through the remedy already." The frog settles deeper on his lily pad. "The orchid is blackening, isn\'t it. It always starts with the leaf."',
      };
    }
    return {
      speaker: 'Pell the Frog',
      text: '"A keeper. At night. With that face." The frog settles deeper on his lily pad. "The orchid is blackening, isn\'t it. It always starts with the leaf."',
    };
  }
  if (f.goldenBloomed) {
    return { speaker: 'Pell the Frog', text: '"Two flowers," says Pell, watching the light. "Forty years that little pot sat empty. Ansel always said the right keeper would come on the right night."' };
  }
  if (f.bloomed) {
    return { speaker: 'Pell the Frog', text: '"There," says Pell, watching the light. "Told you it was the leaf. It is always the leaf."' };
  }
  if (f.watered) {
    return { speaker: 'Pell the Frog', text: '"Roots wet, leaf gone. Now it is only the moon\'s turn. Oil that dome crank if you have not, then turn it until my moths settle — they are better at this than either of us."' };
  }
  if (f.pruned && f.pumpFixed) {
    return { speaker: 'Pell the Frog', text: '"Leaf cut, pump awake, grate clear. You work like Ansel did. Fill the can at the spout, one pinch of salt — one — and mind you do not drown it."' };
  }
  if (f.pruned && !f.pumpFixed) {
    return { speaker: 'Pell the Frog', text: '"You cut first. Sensible. Now the pump wants its crank, a little light, and its grate cleared of leaves — it sulks in the dark corner by the reeds."' };
  }
  if (!f.pruned && f.pumpFixed) {
    return { speaker: 'Pell the Frog', text: '"Pump before pruning? Bold. The black leaf is still drinking first up in the dome, keeper. Shears, then water."' };
  }
  return { speaker: 'Pell the Frog', text: '"Still here, still worried about the leaf. The log on the desk, keeper. Ansel wrote everything down for a reason."' };
}

export function frogChoices(state) {
  const f = state.flags;
  const choices = [
    { label: 'What should I do first?', topic: 'first' },
    { label: 'Tell me about the orchid.', topic: 'orchid' },
    { label: 'Do you remember Keeper Ansel?', topic: 'ansel' },
  ];
  if (f.readLog) choices.push({ label: 'Where is the moon-salt?', topic: 'vault' });
  if (f.readLog) choices.push({ label: 'Who keeps the roof?', topic: 'owl' });
  if (f.pruned || f.pumpFixed) choices.push({ label: 'Am I doing this right?', topic: 'progress' });
  choices.push({ label: 'Goodnight, Pell.', topic: 'bye' });
  return choices;
}

export function frogAnswer(state, topic) {
  const f = state.flags;
  if (topic === 'first') {
    if (!f.readLog) return '"Read the log first. Ansel\'s handwriting is better than my memory, and my memory is excellent."';
    if (!f.pruned && !f.pumpFixed) return '"The black leaf, keeper. Silver shears, clean cut, before any water. Everything else can wait its turn."';
    if (!f.pumpFixed) return '"The pump. Crank from the hook by the door, lantern to see the valve by, and clear the leaves off its grate or the water comes up brown."';
    if (!f.pruned) return '"The leaf, now. It has been drinking first all night while you played with the pump."';
    if (!f.watered) return '"Living water from the spout, one pinch of moon-salt — the bottle with the crescent, in the vault — then the roots. In that order."';
    return '"Oil the dome crank and turn it until the moths settle in the beam. Then we both watch the sky change."';
  }
  if (topic === 'orchid') {
    return '"The Pale Lantern. Ansel planted it the year of the long frost, from a seed no bigger than a freckle. It flowers once a year, at dawn, for exactly as long as it takes the light to cross the glass. Miss the night\'s work and it sleeps another year — or worse."';
  }
  if (topic === 'ansel') {
    return '"Ansel talked to the plants and apologised to the pump. Forty years he kept this glasshouse, and every spring he read me the log aloud, in case I ever had to teach a keeper. Consider yourself taught."';
  }
  if (topic === 'vault') {
    if (f.tookSalt) return '"You found it, then. Crescent moon on the label. One pinch, keeper — the roots remember a second."';
    if (f.tookKey) return '"You have the key. Stone door in the entry hall, salt on the shelf inside. Mind the dark in there — take your lantern."';
    return '"In the seed vault, away from the damp. Ansel kept the vault key in his coat pocket and never once hung it up. Forty years, keeper. The coat is in the entry hall."';
  }
  if (topic === 'owl') {
    return '"Sable. Up on the roof beam, by the water clock. She sees everything and forgives nothing. If you make her a promise, keeper, keep it — she counts."';
  }
  if (topic === 'progress') {
    if (f.prunedBeforePump === true) return '"Leaf first, then the pump — Ansel\'s own order. He would have approved, and he approved of very little before his tea."';
    if (f.prunedBeforePump === false) return '"You woke the pump before cutting. It worked, but Ansel would have tutted. He tutted in iambic pentameter."';
    return '"So far, so good. The night is young and the moon is patient, which is more than I can say for the orchid."';
  }
  return '"Goodnight, keeper. Mind the wet stones by the pond."';
}

// --- Sable the owl, on the roof beam ---

export function owlGreeting(state) {
  const f = state.flags;
  if (!f.metOwl) {
    return {
      speaker: 'Sable the Owl',
      text: '"A keeper, on my roof." The owl turns her head all the way around to look at you, then, mercifully, turns it back. "The orchid is blackening. I can see it from here. I can see everything from here."',
    };
  }
  if (f.goldenBloomed) {
    return { speaker: 'Sable the Owl', text: '"Two flowers," says Sable. "I have waited forty years to say that. You kept the night well, keeper."' };
  }
  if (f.bloomed) {
    return { speaker: 'Sable the Owl', text: '"It opened," says Sable, watching the light below. "One flower. The glasshouse glows either way, keeper. That is the mercy of it."' };
  }
  if (f.owlPromise && f.hatchOpen) {
    return { speaker: 'Sable the Owl', text: '"The hatch stands open, as promised." Sable settles her feathers. "A keeper who keeps a promise to an owl. Ansel would have written that down."' };
  }
  if (f.owlPromise && !f.hatchOpen) {
    return { speaker: 'Sable the Owl', text: '"You promised me the hatch, keeper." One eye opens. "It is still shut. I am counting, the way the water clock counts."' };
  }
  if (f.seedPlanted && !f.seedWatered) {
    return { speaker: 'Sable the Owl', text: `"The seed is in the soil. The water clock stands at minute ${state.nightMinutes}; the golden mark is ${GOLDEN_MARK_MINUTE}. Salted water, keeper, and soon."` };
  }
  if (f.watered) {
    return { speaker: 'Sable the Owl', text: '"The orchid drinks. Now the dome, the oil, the moon. I shall watch the beam for you — it is what the beam is for."' };
  }
  return { speaker: 'Sable the Owl', text: `"Still climbing my ladder, keeper. The water clock stands at minute ${state.nightMinutes}. Dawn is not patient, whatever Pell tells you."` };
}

export function owlChoices(state) {
  const f = state.flags;
  const choices = [
    { label: 'What do you watch from up here?', topic: 'watch' },
    { label: 'Do you remember Keeper Ansel?', topic: 'ansel' },
  ];
  if (f.tookKey && !f.owlToldKey) choices.push({ label: 'Ansel left his vault key in his coat.', topic: 'key' });
  if (f.tookPacket || f.packetOpened) choices.push({ label: 'What is a star seed?', topic: 'seed' });
  if (!f.owlPromise) choices.push({ label: 'Will you watch the orchid for me?', topic: 'promise' });
  choices.push({ label: 'Am I doing this right?', topic: 'progress' });
  choices.push({ label: 'Goodnight, Sable.', topic: 'bye' });
  return choices;
}

export function owlAnswer(state, topic) {
  const f = state.flags;
  if (topic === 'watch') {
    return '"Everything. The moon\'s road across the glass, the moths deciding where to settle, Pell pretending not to listen. And the water clock, keeper — it drips the night away whether you work or wander. Minute by minute. I hear every one."';
  }
  if (topic === 'ansel') {
    return '"Ansel climbed this ladder every night for forty years to wind the clock and tell me the weather. He left the second pot empty on purpose. \'For the keeper who comes after,\' he said. I have been waiting to see if he was right."';
  }
  if (topic === 'key') {
    return '"In his coat. Of course in his coat." Sable makes a sound that might be laughter. "The salt is on the vault shelf, and the drawer marked LATER is not locked. Take your lantern in — the vault keeps its dark."';
  }
  if (topic === 'seed') {
    if (f.seedWatered) return '"It drinks already. If the clock was kind, you will see two flowers at dawn. I have waited forty years to see two flowers."';
    if (f.seedPlanted) return `"It is in the soil. Salted water now, keeper — the golden mark is minute ${GOLDEN_MARK_MINUTE} and the clock stands at ${state.nightMinutes}."`;
    if (!f.packetOpened) return '"Sealed in wax, that packet. Your silver shears will open it cleanly. Then the small pot by the orchid — the one that has waited forty years."';
    return '"A grain of moonlight that decided to be a seed. Plant it in the small pot by the orchid, water it with the same salted water, and do it before the water clock passes minute forty."';
  }
  if (topic === 'promise') {
    return '"Watch it? I watch everything." Sable considers you with both eyes. "But a promise should cost something, keeper. Leave my roof hatch open tonight, and I will watch your orchid like it was my own egg."';
  }
  if (topic === 'promiseYes') {
    return '"Then it is a promise." Sable bows, very slightly. "Open the hatch when you go down. I will be watching the beam, and I will remember that you kept your word."';
  }
  if (topic === 'promiseNo') {
    return '"Then I will watch the way I watch everything: without owing you anything." One eye closes. "The hatch, keeper. That is my price. Ask again when you mean it."';
  }
  if (topic === 'progress') {
    const clock = `The water clock stands at minute ${state.nightMinutes} of sixty; the golden mark is ${GOLDEN_MARK_MINUTE}.`;
    if (f.prunedBeforePump === true) return `"Leaf before pump. From up here, that is the order that looks like Ansel. ${clock}"`;
    if (f.prunedBeforePump === false) return `"Pump before leaf. It worked — but I saw the black leaf drinking while you worked. ${clock}"`;
    if (f.watered) return `"The roots are wet and the buds are listening. Oil, dome, moonbeam. ${clock}"`;
    if (f.pruned) return `"The leaf is cut. The pump, the grate, the water — in that order. ${clock}"`;
    return `"The leaf still blackens below, keeper. Shears first. ${clock}"`;
  }
  return '"Goodnight, keeper. Mind the ladder. It is older than both of us."';
}

// Choices offered mid-conversation, e.g. Sable naming her price for a promise.
export function owlPromiseChoices() {
  return [
    { label: 'Leave the hatch open for her.', topic: 'promiseYes' },
    { label: 'Ask without a price.', topic: 'promiseNo' },
  ];
}
