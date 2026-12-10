import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { roadblockFieldArt } from '../src/roadblockFieldPresentation.js';

test('the route uses a distinct roadblock painting without replacing the combat background', () => {
  const depart = roadblockFieldArt('departure');
  const reveal = roadblockFieldArt('contact');
  const handoff = roadblockFieldArt('handoff');
  const home = roadblockFieldArt('return');
  assert.equal(new Set([depart.src, reveal.src, handoff.src, home.src]).size, 4);
  assert.equal(roadblockFieldArt('travel').src, handoff.src);
  assert.equal(reveal.fallbackSrc, handoff.src);
  assert.notEqual(reveal.src, '/images/backgrounds/hoshino-crossing-charted.webp');
  assert.equal(roadblockFieldArt('unrecognized'), roadblockFieldArt('travel'));
});

test('the story scene illustrations are real packaged WebPs, with descriptive image text', () => {
  for (const beat of ['departure','travel','contact','handoff','return']) {
    const {src, alt, position} = roadblockFieldArt(beat);
    const file = readFileSync(new URL('../public' + src, import.meta.url));
    assert.equal(file.toString('ascii', 0, 4), 'RIFF', beat);
    assert.equal(file.toString('ascii', 8, 12), 'WEBP', beat);
    assert.ok(alt.length > 20, beat);
    assert.match(position, /^\d+% \d+%$/);
  }
});
