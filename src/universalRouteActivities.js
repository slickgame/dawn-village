const fieldIcons = '/images/field-dispatch/nodes/';
const celIcons = '/images/mission-debrief/cel-icons/';

// Shared vocabulary for route maps, not the event registry. Each engine keeps
// its own requirements, descriptions, outcomes, and saved event IDs.
export const UNIVERSAL_ROUTE_ACTIVITIES = Object.freeze({
  rest: Object.freeze({
    title: 'Recovery', legendLabel: 'Recovery', icon: fieldIcons + 'recovery-resting-hearth.webp',
    detail: 'A sheltered spot for the squad to recover.',
  }),
  supplies: Object.freeze({
    title: 'Search for supplies', legendLabel: 'Supplies', icon: fieldIcons + 'supplies.webp',
    detail: 'A stop where the squad may find supplies.',
  }),
  training: Object.freeze({
    title: 'Scouting drill', legendLabel: 'Scouting drill', icon: celIcons + 'compass.webp',
    detail: 'A place to practice reading the ground and nearby trails.',
  }),
  encounter: Object.freeze({
    title: 'Chance encounter', legendLabel: 'Chance encounter', icon: celIcons + 'scroll.webp',
    detail: 'A disturbance on the trail. The outcome is unknown.',
  }),
  bypass: Object.freeze({
    title: 'Keep moving', legendLabel: 'Direct travel', icon: celIcons + 'map.webp',
    detail: 'Pass through without taking a side activity. Follow a marked exit to the next stage.',
  }),
});

const aliases = Object.freeze({herbSupplies: 'supplies', direct: 'bypass', skip: 'bypass', travel: 'bypass', move: 'bypass'});

export function universalRouteActivity(kind) {
  const key = Object.hasOwn(aliases, kind) ? aliases[kind] : kind;
  return Object.hasOwn(UNIVERSAL_ROUTE_ACTIVITIES, key) ? UNIVERSAL_ROUTE_ACTIVITIES[key] : null;
}

export function universalRouteLegend(kind) {
  const activity = universalRouteActivity(kind);
  return activity ? {label: activity.legendLabel, icon: activity.icon} : null;
}

export function presentUniversalRouteNode(node, kind = node.kind) {
  const activity = universalRouteActivity(kind);
  return activity ? {...node, label: activity.title, art: activity.icon} : node;
}

export function routeActivityHeading(kind, receipt) {
  // A named reveal (such as Passing mapmaker) tells the player what really
  // happened. Only default titles echoing the original choice are normalized.
  if (receipt?.title && receipt.title !== receipt.label) return receipt.title;
  return universalRouteActivity(kind)?.title || receipt?.title || receipt?.label || null;
}
