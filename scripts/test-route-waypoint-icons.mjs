import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ROUTE_EVENTS } from '../src/missionRoute.js';
import { ROUTE_A2_ART_KEYS, ROUTE_WAYPOINT_ICONS, routeWaypointArt, routeWaypointKey } from '../src/routeWaypointIcons.js';
import { universalRouteActivity } from '../src/universalRouteActivities.js';

test('legacy painted waypoint assets remain available for each native branching route activity', () => {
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

test('all 23 approved waypoints and the separate reserved Elite artwork resolve to real assets', () => {
  assert.equal(ROUTE_A2_ART_KEYS.length - 1, 23);
  const urls = ROUTE_A2_ART_KEYS.map(key => routeWaypointArt(key));
  assert.equal(urls.length, new Set(urls).size);
  for (const url of urls) {
    const bytes = readFileSync(new URL('../public' + url, import.meta.url));
    if (url === routeWaypointArt('elite')) assert.match(bytes.toString('utf8'), /<svg\b/);
    else assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', url);
  }
  const native = Object.keys(ROUTE_EVENTS).map(event => routeWaypointArt(event, {native:true}));
  assert.ok(native.every(url => urls.includes(url)));
  assert.equal(native.length, new Set(native).size);
  assert.notEqual(routeWaypointArt('elite'), routeWaypointArt('skirmish'));
  assert.equal(universalRouteActivity('elite'), null, 'the reserved asset must not register gameplay');
});

test('the same waypoint ids resolve to native investigation or travel milestones as appropriate', () => {
  assert.equal(routeWaypointKey('midpoint', {native:true}), 'catSurvey');
  assert.equal(routeWaypointKey('finale', {native:true}), 'catFinale');
  assert.equal(routeWaypointKey('midpoint'), 'checkpoint');
  assert.equal(routeWaypointKey('finale'), 'finale');
  assert.equal(routeWaypointKey('herbSurvey', {native:true}), 'herbSurvey');
  assert.equal(routeWaypointKey('herbFinale', {native:true}), 'herbFinale');
  assert.equal(routeWaypointKey('herbSupplies', {native:true}), 'herbSupplies');
  assert.equal(routeWaypointKey('encounter'), 'field-event');
  assert.equal(routeWaypointKey('constructor'), null);
});
