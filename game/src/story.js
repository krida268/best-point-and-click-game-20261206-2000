// Story text for The Midnight Greenhouse: the keeper's log, Pell the frog, examines, and hints.

export const OPENING_LINE =
  'The glasshouse breathes around you — wet leaves, warm stone, and somewhere a leaf turning black. The Pale Lantern Orchid blooms at dawn, if it lives that long.';

export const LOG_PAGES = [
  'Log, first page, in a careful hand: "When the Lantern Orchid blackens, do not panic. Read, then work. The silver shears sleep in my desk drawer. The iron crank hangs on the hook by the door, and the brass lantern stands beside it. Take all three before you wander."',
  'Second page: "First, cut the blackened leaf clean away — a dying leaf drinks before the roots do, and poisons what it touches. Then wake the pump: fit its crank, open the valve, and let living water run. Still pond water will not do; the orchid knows the difference."',
  'Third page: "Fill the can at the spout. Stir in one pinch of moon-salt — the bottle on the pond shelf — no more, for dry salt burns. Water the roots. Last, turn the dome until the moths settle in the beam; they know where the moonlight rests. Then wait for first light."',
];

export const PLAQUE_TEXT =
  'The brass plaque reads: "Pale Lantern Orchid, planted by Keeper Ansel in the year of the long frost. It flowers once a year, at dawn, and only for a keeper who has done the night\'s work properly."';

export const SALT_LABEL =
  'The label, in faded ink: "MOON-SALT. One pinch to a can of living water. Never dry, never double. — A."';

export const EXAMINES = {
  desk: 'The keeper\'s desk: a log book, a stub of candle, and a drawer with a brass pull.',
  drawerLocked: 'The drawer is shut fast. Whatever is inside, the log on the desk probably mentions it.',
  drawerEmpty: 'The drawer holds only a twist of twine and the smell of cedar. The shears are in your pack.',
  hook: 'A stout iron crank hangs on the hook, oiled and ready. It fits something with a square socket.',
  hookEmpty: 'The hook is empty. The crank is in your pack, heavier than it looks.',
  lanternStand: 'A brass lantern, trimmed and full of oil. Its light would reach the darkest corner of the glasshouse.',
  lanternGone: 'A pale ring on the stand where the lantern stood for years.',
  coat: 'The old keeper\'s coat. In the pocket: a button, a seed packet marked "later", and lint. You leave them be.',
  window: 'Through the glass, the moon is climbing over the garden wall. It will stand over the dome before long.',
  pond: 'The lily pond, still as a held breath. A frog watches you from the broadest pad.',
  pumpDark: 'The pump squats in the shadow of the reeds. You can feel a square socket, but the valve wheel is lost in darkness.',
  pumpNoCrank: 'The pump\'s crank socket is empty, and the valve wheel is stiff with a season of rust. It wants its iron crank.',
  pumpCranked: 'The crank is fitted. Now the valve wheel — a quarter turn should wake the pump.',
  pumpRunning: 'The pump mutters and sighs, and clear water arcs from the spout in a bright thread.',
  shelf: 'A wooden shelf of bottles: plant tonic, rainwater, and one small bottle with a crescent moon on its label.',
  shelfEmpty: 'The shelf holds tonic and rainwater. The moon-salt bottle is in your pack.',
  orchidSick: 'The Pale Lantern Orchid. One great leaf has gone black and soft, and the buds hang closed and grey. It has until dawn, perhaps.',
  orchidPruned: 'The orchid stands cleaner now, the black leaf gone. The buds are still closed, waiting for water and light.',
  orchidWatered: 'The orchid\'s roots glisten. The buds have swollen a little, as if listening. Only the moonbeam is missing now.',
  orchidBlooming: 'Petals are unfolding one by one, pale gold, lit from inside like paper lanterns.',
  domeGlass: 'Above the glass, the moon hangs over the third pane, and the moths drift in slow circles, undecided.',
  domeGlassAligned: 'The moonbeam falls straight through the dome onto the orchid, and the moths have settled in the light like dust in a sunbeam.',
  spoutDry: 'The pump spout is dry. No pump, no living water.',
  canEmpty: 'Your watering can is empty and smells faintly of rain.',
  canFilled: 'The can is full of clear, living pump water.',
  canSalted: 'The water in the can sparkles faintly. One pinch of moon-salt, stirred in. It is ready.',
};

export const REFUSALS = {
  pruneWithoutShears: 'You reach for the blackened leaf, then stop. Bare fingers would tear the stem. The log mentioned silver shears.',
  pruneDone: 'The cut is clean already. There is nothing more to prune — the orchid needs water and moonlight now.',
  waterBeforePrune: 'You lift the can, then lower it. The blackened leaf would drink first, and poison the roots. Cut it away before any water touches this plant.',
  waterPlain: 'Plain water would wet the roots and nothing more. The log is clear: living water, with one pinch of moon-salt stirred in.',
  waterDone: 'The roots are already dark with water. More would drown what you have saved.',
  saltDryCan: 'Dry salt on dry roots burns. Fill the can with living water first, then stir the pinch in.',
  saltTwice: 'One pinch, the label says, and you have already given it one. A second would burn the roots you are trying to save.',
  fillAtPond: 'You dip the can toward the still pond, then remember the log: living water from the pump, not the pond. The orchid knows the difference.',
  fillBeforePump: 'The spout gives nothing but a cough of rusty air. Wake the pump first.',
  fillTwice: 'The can is already full. Carrying two cans of water is a trick for another night.',
  crankInDark: 'Your fingers find the socket, but the valve wheel hides in shadow. You need light before you can work here.',
  valveWithoutCrank: 'The valve wheel turns a finger\'s width and stops. Without the crank fitted, the pump has no strength to give.',
  valveDone: 'The pump is already running, muttering happily to itself.',
  domeBeforeWater: 'You turn the dome a notch. Moonlight on a thirsty orchid only shows how thirsty it is. Water first, then light.',
  shearsOnFrog: 'Pell regards the shears with enormous calm. "I am not a leaf," he says. "Whatever the log told you."',
  shearsOnPump: 'The shears click against cast iron. Some problems are not solved by pruning, and this is one.',
  crankOnOrchid: 'You consider the orchid, then the crank. No. The orchid needs gentler tools than this.',
  saltOnOrchidDry: 'You hold the bottle over the dry roots and stop. Dry salt burns. It goes in the water, not on the plant.',
  lanternOnPond: 'You raise the lantern over the pond. The moon\'s reflection nods back at you. Pretty, but not useful.',
  logOnFrog: 'You hold the log out to Pell. He reads upside down for a moment. "Page three," he says. "It is always page three with you keepers."',
  genericUse: 'That does not belong there. The log\'s remedy is particular, and the night is short.',
  genericTake: 'It is fixed in place, or too heavy, or too much a part of the glasshouse to carry.',
};

// Pell the frog remembers the order of your work and what you have already done.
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
  if (f.bloomed) {
    return { speaker: 'Pell the Frog', text: '"There," says Pell, watching the light. "Told you it was the leaf. It is always the leaf."' };
  }
  if (f.watered) {
    return { speaker: 'Pell the Frog', text: '"Roots wet, leaf gone. Now it is only the moon\'s turn. Turn the dome until my moths settle — they are better at this than either of us."' };
  }
  if (f.pruned && f.pumpFixed) {
    return { speaker: 'Pell the Frog', text: '"Leaf cut, pump awake. You work like Ansel did. Fill the can at the spout, one pinch of salt — one — and mind you do not drown it."' };
  }
  if (f.pruned && !f.pumpFixed) {
    return { speaker: 'Pell the Frog', text: '"You cut first. Sensible. Now the pump wants its crank and a little light — it sulks in the dark corner by the reeds."' };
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
  if (f.pruned || f.pumpFixed) choices.push({ label: 'Am I doing this right?', topic: 'progress' });
  choices.push({ label: 'Goodnight, Pell.', topic: 'bye' });
  return choices;
}

export function frogAnswer(state, topic) {
  const f = state.flags;
  if (topic === 'first') {
    if (!f.readLog) return '"Read the log first. Ansel\'s handwriting is better than my memory, and my memory is excellent."';
    if (!f.pruned) return '"The black leaf, keeper. Silver shears, clean cut, before any water. Everything else can wait its turn."';
    if (!f.pumpFixed) return '"The pump. Crank from the hook by the door, lantern to see the valve by. It has sulked since October."';
    if (!f.watered) return '"Living water from the spout, one pinch of moon-salt — the bottle with the crescent — then the roots. In that order."';
    return '"The dome, keeper. Turn it until the moths settle in the beam. Then we both watch the sky change."';
  }
  if (topic === 'orchid') {
    return '"The Pale Lantern. Ansel planted it the year of the long frost, from a seed no bigger than a freckle. It flowers once a year, at dawn, for exactly as long as it takes the light to cross the glass. Miss the night\'s work and it sleeps another year — or worse."';
  }
  if (topic === 'ansel') {
    return '"Ansel talked to the plants and apologised to the pump. Forty years he kept this glasshouse, and every spring he read me the log aloud, in case I ever had to teach a keeper. Consider yourself taught."';
  }
  if (topic === 'progress') {
    if (f.prunedBeforePump === true) return '"Leaf first, then the pump — Ansel\'s own order. He would have approved, and he approved of very little before his tea."';
    if (f.prunedBeforePump === false) return '"You woke the pump before cutting. It worked, but Ansel would have tutted. He tutted in iambic pentameter."';
    return '"So far, so good. The night is young and the moon is patient, which is more than I can say for the orchid."';
  }
  return '"Goodnight, keeper. Mind the wet stones by the pond."';
}

export function hintFor(state) {
  const f = state.flags;
  if (!f.readLog) return 'Hint: the keeper\'s log is on the desk in the entry hall. Click it to read all three pages.';
  if (!f.tookShears) return 'Hint: the log says the silver shears sleep in the desk drawer. Click the drawer.';
  if (!f.pruned) return 'Hint: carry the shears to the dome, select them in your pack, then click the blackened leaf on the orchid.';
  if (!f.tookCrank || !f.tookLantern) return 'Hint: the iron crank hangs on the hook by the door, and the brass lantern stands beside it. Take both.';
  if (!f.crankFitted) return 'Hint: at the pond, select the iron crank and click the pump to fit it.';
  if (!f.pumpFixed) return 'Hint: with the crank fitted, click the pump again to open the valve.';
  if (state.canState === 'empty') return 'Hint: the watering can stands by the pond path. Take it, then click the pump spout to fill it.';
  if (state.canState === 'filled' && !f.tookSalt) return 'Hint: the moon-salt bottle sits on the pond shelf — the one with the crescent on its label.';
  if (state.canState === 'filled') return 'Hint: select the moon-salt bottle and click the watering can in your pack to stir in one pinch.';
  if (!f.watered) return 'Hint: select the salted watering can and click the orchid in the dome.';
  return 'Hint: turn the dome crank in the dome until the moonbeam rests on the orchid — watch where the moths settle.';
}

export const ENDING_TEXT =
  'The first grey light touches the glass, and the Pale Lantern Orchid opens — petal after petal, pale gold, lit from inside. The whole glasshouse glows like a held lantern. Somewhere behind you, a frog clears his throat, very quietly, so as not to spoil it.';
