import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { ROUTE_WAYPOINT_ICONS } from '../src/routeWaypointIcons.js';
import { UNIVERSAL_ROUTE_ACTIVITIES } from '../src/universalRouteActivities.js';
import { ROUTE_ICON_STUDY, routeIconStudyArt } from '../src/routeIconStudy.js';
import { routeWaypointArt } from '../src/routeWaypointIcons.js';

test('the icon study covers every native activity and every universal route mark', () => {
  const studyIds = new Set(ROUTE_ICON_STUDY.map(row => row.id));
  assert.equal(studyIds.size,23);
  assert.equal(studyIds.size,ROUTE_ICON_STUDY.length);
  const native = {midpoint:'catSurvey',finale:'catFinale'};
  for (const id of Object.keys(ROUTE_WAYPOINT_ICONS)) assert.ok(studyIds.has(native[id] ?? id),id);
  for (const id of Object.keys(UNIVERSAL_ROUTE_ACTIVITIES)) assert.ok(studyIds.has(id === 'encounter' ? 'field-event' : id),id);
  assert.ok(studyIds.has('checkpoint') && studyIds.has('finale'), 'both shared journey checkpoints need distinct icons');
});

test('every treatment renders a distinct editable motif and leaves the Current art intact', () => {
  const vectorArt = /^data:image\/svg\+xml;charset=UTF-8,/;
  for (const entry of ROUTE_ICON_STUDY) {
    assert.equal(routeIconStudyArt(entry.id,'current'),entry.current);
    assert.ok(existsSync(new URL('../public'+entry.current,import.meta.url)),entry.current);
    const variants = ['props','ink','action'].map(style=>routeIconStudyArt(entry.id,style));
    assert.equal(new Set(variants).size,3,entry.id);
    for (const art of variants) {
      assert.match(art,vectorArt,entry.id);
      const fragment = decodeURIComponent(art.replace(vectorArt,''));
      assert.match(fragment,/viewBox="0 0 96 96"/);
      assert.match(fragment,/<path /);
    }
  }
  for (const style of ['props','ink','action']) {
    assert.notEqual(routeIconStudyArt('spar',style),routeIconStudyArt('skirmish',style));
    assert.notEqual(routeIconStudyArt('checkpoint',style),routeIconStudyArt('finale',style));
    assert.equal(routeIconStudyArt('encounter',style),routeIconStudyArt('field-event',style));
    assert.equal(routeIconStudyArt('direct',style),routeIconStudyArt('bypass',style));
  }
});

test('the gallery matches the approved default and keeps the earlier artwork for comparison', () => {
  for (const entry of ROUTE_ICON_STUDY) {
    const art = routeIconStudyArt(entry.id,'source');
    assert.equal(art,routeWaypointArt(entry.id));
    assert.match(art,/^\/images\/field-dispatch\/nodes\/a2-source\//);
    assert.ok(existsSync(new URL('../public'+art,import.meta.url)));
    const prior = routeIconStudyArt(entry.id,'a2');
    assert.match(prior,/^\/images\/field-dispatch\/nodes\/a2\//);
    assert.ok(existsSync(new URL('../public'+prior,import.meta.url)));
  }
  const elite = routeIconStudyArt('elite','a2');
  assert.equal(elite,routeWaypointArt('elite'));
  assert.notEqual(elite,routeIconStudyArt('skirmish','a2'));
  assert.ok(!Object.hasOwn(UNIVERSAL_ROUTE_ACTIVITIES,'elite'));
  assert.ok(!ROUTE_ICON_STUDY.some(entry=>entry.id==='elite'));
});
