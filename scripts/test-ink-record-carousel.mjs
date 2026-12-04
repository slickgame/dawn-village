import assert from 'node:assert/strict';
import {test} from 'node:test';
import {carouselStops,closestCarouselPage,carouselDropPage} from '../src/inkRecordCarousel.js';

test('measures a single card with no overflow and exposes both ends for a short deck',()=>{
  assert.deepEqual(carouselStops([0],740,740),[0]);
  assert.deepEqual(carouselStops([0,410,820],1230,1010),[0,220]);
  assert.deepEqual(carouselStops([0,505.5,1011],1517,1363),[0,154]);
});

test('deduplicates clamped stops and never overshoots a small viewport',()=>{
  assert.deepEqual(carouselStops([0,.7,317,633,950],1270,345),[0,317,633,925]);
  assert.deepEqual(carouselStops([0,320,640,960],1280,320),[0,320,640,960]);
});

test('left and right drags settle in the intended direction even before the midpoint',()=>{
  const stops=[0,310,620];
  assert.equal(carouselDropPage(stops,0,68,68),1);
  assert.equal(carouselDropPage(stops,310,247,-63),0);
  assert.equal(carouselDropPage(stops,0,480,480),2);
  assert.equal(carouselDropPage(stops,620,620,80),2);
});

test('a click, short nudge, or backward drag at the beginning cannot skip a page',()=>{
  const stops=[0,230];
  assert.equal(carouselDropPage(stops,0,0,0),0);
  assert.equal(carouselDropPage(stops,0,15,15),0);
  assert.equal(carouselDropPage(stops,0,0,-90),0);
  assert.equal(closestCarouselPage(stops,210),1);
});
