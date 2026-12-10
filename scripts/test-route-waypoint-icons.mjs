import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ROUTE_EVENTS } from '../src/missionRoute.js';
import { ROUTE_WAYPOINT_ICONS } from '../src/routeWaypointIcons.js';

test('each branching route activity resolves to a distinct painted waypoint icon', () => {
  const events = Object.keys(ROUTE_EVENTS).sort();
  assert.deepEqual(Object.keys(ROUTE_WAYPOINT_ICONS).sort(), events);
  const names = Object.values(ROUTE_WAYPOINT_ICONS);
  assert.equal(new Set(names).size, events.length);
  for (const name of names) {
    const asset = new URL(`../public/images/field-dispatch/nodes/${name}.webp`, import.meta.url);
    const art = readFileSync(asset);
    assert.equal(art.toString('ascii', 0, 4), 'RIFF', name);
    assert.equal(art.toString('ascii', 8, 12), 'WEBP', name);
  }
});
