import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ROUTE_WAYPOINT_ICONS } from '../src/routeWaypointIcons.js';
import {
  presentUniversalRouteNode,
  routeActivityHeading,
  UNIVERSAL_ROUTE_ACTIVITIES,
  universalRouteActivity,
  universalRouteLegend,
} from '../src/universalRouteActivities.js';

test('Cat, Herb and travel engine aliases use the same displayed names and icons', () => {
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
  canon('supplies', [['supplies', 'Possible supplies'], ['herbSupplies', 'The Gatherers’ Rest'], ['supplies', 'Forage for supplies']]);
  canon('training', [['training', 'Scouting drill']]);
  canon('encounter', [['encounter', 'Unknown encounter']]);
  canon('bypass', [['direct', 'Keep moving'], ['travel', 'Continue']]);
});

test('display normalization does not rewrite authored stops, outcome reveals, or saved objects', () => {
  for (const kind of ['hands', 'chest', 'herbSurvey', 'herbFinale', 'midpoint', 'finale', 'constructor']) {
    const node = Object.freeze({ kind, label: `Authored ${kind}`, next: Object.freeze(['end']) });
    assert.equal(universalRouteActivity(kind), null);
    assert.equal(presentUniversalRouteNode(node), node);
  }
  const recoveryReceipt = Object.freeze({ title: 'Sheltered clearing', label: 'Sheltered clearing', hp: 3 });
  assert.equal(routeActivityHeading('rest', recoveryReceipt), 'Recovery');
  assert.equal(recoveryReceipt.title, 'Sheltered clearing');
  assert.equal(routeActivityHeading('supplies', { title: 'Forage for supplies', label: 'Forage for supplies' }), 'Search for supplies');
  assert.equal(routeActivityHeading('encounter', { title: 'Passing mapmaker', label: 'Unknown encounter' }), 'Passing mapmaker');
  assert.equal(routeActivityHeading('encounter', { title: 'Passing rain', label: 'Unknown encounter' }), 'Passing rain');
});

test('universal icons are distinct painted assets and scouting is not hand signs', () => {
  const icons = Object.values(UNIVERSAL_ROUTE_ACTIVITIES).map(activity => activity.icon);
  assert.equal(new Set(icons).size, icons.length);
  assert.notEqual(universalRouteActivity('training').icon, `/images/field-dispatch/nodes/${ROUTE_WAYPOINT_ICONS.hands}.webp`);
  for (const icon of icons) {
    const bytes = readFileSync(new URL('../public' + icon, import.meta.url));
    assert.equal(bytes.subarray(0, 4).toString(), 'RIFF');
    assert.equal(bytes.subarray(8, 12).toString(), 'WEBP');
  }
});
