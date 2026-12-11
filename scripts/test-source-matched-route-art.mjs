import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ROUTE_A2_ART_KEYS,
  isSourceMatchedRouteArt,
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

test('source-matched route art needs the explicit flag and a permitted host', () => {
  assert.equal(isSourceMatchedRouteArt({hostname:'localhost', search:flag}),true);
  assert.equal(isSourceMatchedRouteArt({hostname:'[::1]', search:flag}),true);
  assert.equal(isSourceMatchedRouteArt({hostname:previewHost, search:flag}),true);
  assert.equal(isSourceMatchedRouteArt({hostname:previewHost, search:'?route-art=A2-source'}),false);
  assert.equal(isSourceMatchedRouteArt({hostname:previewHost + '.example.org', search:flag}),false);
  assert.equal(isSourceMatchedRouteArt({hostname:'dawn-village-playtest.vercel.app', search:flag}),false);
  withLocation(previewHost, '', () => assert.equal(routeWaypointArt('hands'), normal+'hands.svg'));
  withLocation('dawn-village-playtest.vercel.app', flag, () => {
    assert.equal(routeWaypointArt('hands'), normal+'hands.svg');
    assert.equal(routeWaypointArt('hands',{treatment:'source'}), normal+'hands.svg');
  });
});

test('all regular icon keys and the existing Cat, Herb, and travel aliases opt in without changing Elite', () => {
  withLocation(previewHost, flag, () => {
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
