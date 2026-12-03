// Shared by the patrol scene and the matrix's read-only view of saved memories.
export const FIELD_ENCOUNTER_TITLES = Object.freeze({
  banter: 'You Had to Be There',
  help: 'A Loose Strap',
  handoff: 'A Hand Without Asking',
  disagreement: 'A Sharp Reply',
  contest: 'Anything You Can Do',
  credit: 'That Was My Idea',
  ambition: 'What I Am Working Toward',
  reconciliation: 'Can We Start Again?',
});

// Some outcomes were recorded under display labels instead of encounter keys.
const savedAliases = new Map([
  ['inside joke', 'banter'],
  ['pack handoff', 'handoff'],
  ['friendly contest', 'contest'],
]);

export function savedFieldEncounterKind(trigger) {
  const key = typeof trigger === 'string' ? trigger.trim().toLowerCase() : '';
  return Object.hasOwn(FIELD_ENCOUNTER_TITLES, key) ? key : savedAliases.get(key) || null;
}
