import { routeWaypointArt } from './routeWaypointIcons.js';

const fieldActivity = (kind, title, legendLabel, detail) => Object.freeze({
  title, legendLabel, icon: routeWaypointArt(kind), detail
});
export const AUTHORED_FIELD_ACTIVITY_KINDS = Object.freeze([
  'hands','teach','element','relationship','spar','control','aid','throwing'
]);
export const isAuthoredFieldActivityKind = kind => AUTHORED_FIELD_ACTIVITY_KINDS.includes(kind);

// Shared vocabulary for route maps, not the event registry. Each engine keeps
// its own requirements, descriptions, outcomes, and saved event IDs.
export const UNIVERSAL_ROUTE_ACTIVITIES = Object.freeze({
  rest: Object.freeze({
    title: 'Recovery', legendLabel: 'Recovery', icon: routeWaypointArt('rest'),
    detail: 'Rest in a sheltered clearing to restore some health and chakra and ease fatigue. Two available shinobi can practice trail knots together.',
  }),
  supplies: Object.freeze({
    title: 'Search for supplies', legendLabel: 'Supplies', icon: routeWaypointArt('supplies'),
    detail: 'A stop where the squad may find supplies.',
  }),
  training: Object.freeze({
    title: 'Scouting drill', legendLabel: 'Scouting drill', icon: routeWaypointArt('training'),
    detail: 'A place to practice reading the ground and nearby trails.',
  }),
  encounter: Object.freeze({
    title: 'Chance encounter', legendLabel: 'Chance encounter', icon: routeWaypointArt('encounter'),
    detail: 'A disturbance on the trail. The outcome is unknown.',
  }),
  'field-event': Object.freeze({
    title: 'Field Event', legendLabel: 'Field Event', icon: routeWaypointArt('field-event'),
    detail: 'A non-combat surprise along the trail. Visit to find out what happens.',
  }),
  skirmish: Object.freeze({
    title: 'Skirmish', legendLabel: 'Skirmish', icon: routeWaypointArt('skirmish'),
    detail: 'Optional D-rank combat. Injuries and spent chakra carry forward to the footbridge, but this fight is not part of the bridge objective.',
  }),
  hands: fieldActivity('hands', 'Hand signs', 'Training', 'Choose a hand-sign exercise and an eligible shinobi to practice it.'),
  teach: fieldActivity('teach', 'Squad instruction', 'Training', 'Choose a qualified mentor and a teammate to learn one of their techniques.'),
  element: fieldActivity('element', 'Nature practice', 'Training', 'Choose a nature and a shinobi for elemental practice or technique work.'),
  relationship: fieldActivity('relationship', 'Squad moment', 'Relationships', 'See what comes up between deployed teammates and decide how to respond.'),
  spar: fieldActivity('spar', 'Paired sparring', 'Challenge', 'Pair two shinobi for a controlled drill and choose what they practice.'),
  control: fieldActivity('control', 'Chakra control', 'Training', 'Choose an eligible shinobi and a Chakra Control exercise.'),
  aid: fieldActivity('aid', 'First aid', 'First aid', 'Choose a healer, a patient and a treatment the squad can use.'),
  throwing: fieldActivity('throwing', 'Throwing practice', 'Training', 'Choose an eligible shinobi and practice with the tools they are carrying.'),
  bypass: Object.freeze({
    title: 'Travel record', legendLabel: 'Travel record', icon: routeWaypointArt('bypass'),
    detail: 'An earlier leg of this journey. Its recorded results do not change.',
  }),
});

const aliases = Object.freeze({direct: 'bypass', skip: 'bypass', travel: 'bypass', move: 'bypass'});
const herbSuppliesActivity = Object.freeze({
  ...UNIVERSAL_ROUTE_ACTIVITIES.supplies,
  icon: routeWaypointArt('herbSupplies'),
});

export function universalRouteActivity(kind) {
  if (kind === 'herbSupplies') return herbSuppliesActivity;
  const key = Object.hasOwn(aliases, kind) ? aliases[kind] : kind;
  return Object.hasOwn(UNIVERSAL_ROUTE_ACTIVITIES, key) ? UNIVERSAL_ROUTE_ACTIVITIES[key] : null;
}

export function universalRouteLegend(kind) {
  const activity = universalRouteActivity(kind);
  return activity ? {label: activity.legendLabel, icon: activity.icon} : null;
}

export function presentUniversalRouteNode(node, kind = node.kind, context) {
  const activity = universalRouteActivity(kind);
  // Keep a required/authored waypoint's title if it has no universal activity.
  // In particular the art catalogue must not replace milestone text.
  const art = routeWaypointArt(kind, context);
  return art ? {...node, label: activity?.title || node.label, art} : node;
}

export function routeActivityHeading(kind, receipt) {
  // A named reveal (such as Passing mapmaker) tells the player what really
  // happened. Only default titles echoing the original choice are normalized.
  if (kind === 'direct' || kind === 'bypass') return 'Travel record';
  if (receipt?.title && receipt.title !== receipt.label) return receipt.title;
  return universalRouteActivity(kind)?.title || receipt?.title || receipt?.label || null;
}
