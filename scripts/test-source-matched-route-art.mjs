import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ROUTE_A2_ART_KEYS,
  routeWaypointArt,
} from '../src/routeWaypointIcons.js';
import { routeIconStudyArt } from '../src/routeIconStudy.js';

const normal = '/images/field-dispatch/nodes/a2/';
const matched = '/images/field-dispatch/nodes/a2-source/';
const previewHost = 'dawn-village-playtest-example-slickgames-projects.vercel.app';
const flag = '?route-art=a2-source';

function withLocation(hostname, search, fn) {
  const before = Object.getOwnPropertyDescriptor(globalThis, 'location');
  Object.defineProperty(globalThis, 'location', {configurable:true, value:{hostname,search}});
  try { fn(); }
  finally {
    if (before) Object.defineProperty(globalThis, 'location', before);
    else delete globalThis.location;
  }
}

test('source-matched art is the default with or without the former preview URL flag', () => {
  assert.equal(routeWaypointArt('hands'),matched+'hands.webp');
  for (const hostname of ['localhost', previewHost, 'dawn-village-playtest.vercel.app']) {
    for (const search of ['', flag, '?route-art=a2']) {
      withLocation(hostname, search, () => {
        assert.equal(routeWaypointArt('hands'),matched+'hands.webp');
        assert.equal(routeWaypointArt('hands',{treatment:'a2'}),normal+'hands.svg');
      });
    }
  }
});

test('all regular icon keys and the existing Cat, Herb, and travel aliases use approved art without changing Elite', () => {
  withLocation(previewHost, '', () => {
    const keys = ROUTE_A2_ART_KEYS.filter(key => key !== 'elite');
    assert.equal(keys.length,23);
    for (const key of keys) {
      assert.equal(routeWaypointArt(key), matched+key+'.webp');
      assert.equal(routeIconStudyArt(key,'source'), matched+key+'.webp');
      assert.equal(routeIconStudyArt(key,'a2'), normal+key+'.svg');
    }
    assert.equal(routeWaypointArt('midpoint',{native:true}),matched+'catSurvey.webp');
    assert.equal(routeWaypointArt('finale',{native:true}),matched+'catFinale.webp');
    assert.equal(routeWaypointArt('midpoint'),matched+'checkpoint.webp');
    assert.equal(routeWaypointArt('finale'),matched+'finale.webp');
    assert.equal(routeWaypointArt('herbSupplies',{native:true}),matched+'herbSupplies.webp');
    assert.equal(routeWaypointArt('encounter'),matched+'field-event.webp');
    assert.equal(routeWaypointArt('travel'),matched+'bypass.webp');
    assert.equal(routeWaypointArt('elite'),normal+'elite.svg');
    assert.equal(routeIconStudyArt('elite','source'),normal+'elite.svg');
    assert.equal(routeWaypointArt('constructor'),null);
  });
});
