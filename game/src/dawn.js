// The dawn clock: night minutes, the golden mark, and the three endings of the night.

export const NIGHT_MINUTES_TOTAL = 60;
export const GOLDEN_MARK_MINUTE = 40;

export function nightMinutesLeft(state) {
  return Math.max(0, NIGHT_MINUTES_TOTAL - state.nightMinutes);
}

export function dawnPhase(state) {
  if (state.nightMinutes >= NIGHT_MINUTES_TOTAL) return 'grey-dawn';
  if (state.nightMinutes >= GOLDEN_MARK_MINUTE) return 'small-hours';
  return 'deep-night';
}

// 0 at moonrise, 1 at dawn: where the moon stands on its arc across the glass.
export function moonArcPosition(state) {
  return Math.min(1, state.nightMinutes / NIGHT_MINUTES_TOTAL);
}

// How far the sky has paled toward dawn, 0..1, for scene painting.
export function dawnLightT(state) {
  const t = (state.nightMinutes - (NIGHT_MINUTES_TOTAL - 14)) / 14;
  return Math.max(0, Math.min(1, t));
}

export function endingKind(state) {
  const f = state.flags;
  if (f.goldenBloomed) return 'golden';
  if (state.nightMinutes > NIGHT_MINUTES_TOTAL) return 'grey';
  return 'pale';
}

export function endingFor(state) {
  const f = state.flags;
  const kind = endingKind(state);
  const witness = f.owlPromise && f.hatchOpen
    ? ' From the open hatch above, Sable the owl looks down once, approving, and is gone into the blue.'
    : f.owlPromise
      ? ' Somewhere above the glass a wing beats once against the closed hatch, and is gone.'
      : ' Somewhere behind you, a frog clears his throat, very quietly, so as not to spoil it.';
  if (kind === 'golden') {
    return {
      kind,
      title: 'The Golden Bloom',
      text:
        'The first grey light touches the glass, and two flowers open together: the Pale Lantern Orchid, pale gold and lit from inside, and beside it the star flower, small and bright as a struck match. The whole glasshouse glows like a held lantern.' + witness,
    };
  }
  if (kind === 'grey') {
    return {
      kind,
      title: 'Grey Dawn',
      text:
        'The light comes thin and grey before the last bud has opened, and the orchid flowers into a morning already half spent. It is a bloom, keeper — but the night was longer than the work, and the glasshouse knows it.' + witness,
    };
  }
  const seedNote = f.seedWatered && !f.seedInTime
    ? ' In the small pot, the star seed has sprouted green — alive, but its flower sleeps until another year.'
    : f.seedPlanted
      ? ' In the small pot, the star seed waits in dry soil for a keeper with a quicker night.'
      : '';
  return {
    kind,
    title: 'First Light',
    text:
      'The first grey light touches the glass, and the Pale Lantern Orchid opens — petal after petal, pale gold, lit from inside. The whole glasshouse glows like a held lantern.' + seedNote + witness,
  };
}

export function keeperRating(state) {
  const kind = endingKind(state);
  if (kind === 'golden') {
    if (state.steps <= 28) return 'Keeper of the Two Flowers';
    return 'Keeper of the Golden Hour';
  }
  if (kind === 'grey') return 'Keeper of the Grey Dawn';
  if (state.steps <= 20) return 'Keeper of the First Light';
  if (state.steps <= 30) return 'Steady Hand of the Glasshouse';
  return 'Patient Gardener';
}
