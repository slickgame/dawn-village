import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { routeWaypointArt } from '../src/routeWaypointIcons.js';
import {
  presentUniversalRouteNode,
  routeActivityHeading,
  UNIVERSAL_ROUTE_ACTIVITIES,
  universalRouteActivity,
  universalRouteLegend,
} from '../src/universalRouteActivities.js';

test('shared route activities use consistent names and artwork without replacing saved properties', () => {
  const project = (kind, label, art) => presentUniversalRouteNode({ kind, label, art, id: 'saved-id', next: ['next'], state: 'available' });
  const canon = (kind, samples) => {
    const style = universalRouteActivity(kind);
    for (const sample of samples) {
      const result = project(...sample);
      assert.deepEqual([result.label, result.art], [style.title, style.icon]);
      assert.deepEqual([result.kind, result.id, result.next, result.state], [sample[0], 'saved-id', ['next'], 'available']);
    }
    assert.equal(universalRouteLegend(kind).icon, style.icon);
  };
  canon('rest', [['rest', 'A Sheltered Clearing'], ['rest', 'Sheltered clearing']]);
  canon('supplies', [['supplies', 'Possible supplies'], ['supplies', 'Forage for supplies']]);
  canon('herbSupplies', [['herbSupplies', 'The Gatherers’ Rest']]);
  assert.equal(universalRouteActivity('herbSupplies').title, universalRouteActivity('supplies').title);
  assert.equal(universalRouteLegend('herbSupplies').label, universalRouteLegend('supplies').label);
  assert.notEqual(universalRouteLegend('herbSupplies').icon, universalRouteLegend('supplies').icon);
  canon('training', [['training', 'Scouting drill']]);
  canon('encounter', [['encounter', 'Unknown encounter']]);
  canon('field-event', [['field-event', 'Riverside scene']]);
  assert.equal(universalRouteLegend('encounter').icon, universalRouteLegend('field-event').icon);
  canon('bypass', [['direct', 'Keep moving'], ['travel', 'Continue']]);
});

test('display normalization does not rewrite authored stops, outcome reveals, or saved objects', () => {
  for (const kind of ['chest', 'key', 'herbSurvey', 'herbFinale', 'midpoint', 'finale']) {
    const node = Object.freeze({ kind, label: `Authored ${kind}`, next: Object.freeze(['end']) });
    assert.equal(universalRouteActivity(kind), null);
    for (const native of [true, false]) {
      assert.deepEqual(presentUniversalRouteNode(node, kind, {native}),
        { ...node, art: routeWaypointArt(kind, {native}) });
    }
    assert.equal(node.art, undefined);
  }
  const unknown = Object.freeze({kind: 'constructor', label: 'Unknown'});
  assert.equal(universalRouteActivity(unknown.kind), null);
  assert.equal(presentUniversalRouteNode(unknown), unknown);
  assert.equal(universalRouteActivity('elite'), null);
  const recoveryReceipt = Object.freeze({ title: 'Sheltered clearing', label: 'Sheltered clearing', hp: 3 });
  assert.equal(routeActivityHeading('rest', recoveryReceipt), 'Recovery');
  assert.equal(recoveryReceipt.title, 'Sheltered clearing');
  assert.equal(routeActivityHeading('supplies', { title: 'Forage for supplies', label: 'Forage for supplies' }), 'Search for supplies');
  assert.equal(routeActivityHeading('encounter', { title: 'Passing mapmaker', label: 'Unknown encounter' }), 'Passing mapmaker');
  assert.equal(routeActivityHeading('encounter', { title: 'Passing rain', label: 'Unknown encounter' }), 'Passing rain');
});

test('universal icons use approved artwork and keep scouting separate from hand signs', () => {
  const icons = Object.values(UNIVERSAL_ROUTE_ACTIVITIES).map(activity => activity.icon);
  assert.equal(new Set(icons).size, icons.length - 1, 'the two Field Event labels share one glyph');
  assert.notEqual(universalRouteActivity('training').icon, universalRouteActivity('hands').icon);
  for (const icon of icons) {
    assert.match(icon, /^\/images\/field-dispatch\/nodes\/a2-source\/.+\.webp$/);
    assert.equal(readFileSync(new URL('../public' + icon, import.meta.url)).toString('ascii', 8, 12), 'WEBP', icon);
  }
});
