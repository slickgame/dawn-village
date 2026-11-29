import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { renderPairScene } from '../public/design-reviews/squadmates-combat/cast-art.js';
import { getEncounter, roster } from '../public/design-reviews/squadmates-combat/model.js';

function paintingPath(first, second, kind) {
  const html = renderPairScene(first, second, kind);
  const path = html.match(/class="cast-still" src="([^"]+)"/)?.[1];
  assert.ok(path, kind + ' ' + first.art + ' to ' + second.art);
  return path;
}

test('every ordered encounter and each additional review drill resolves to its own shipped painting', () => {
  const paths = new Set();
  let additionalDrills = 0;
  for (const encounter of ['reconciliation', 'credit', 'contest']) {
    for (const first of roster) for (const second of roster) {
      if (first.id === second.id) continue;
      const pair = first.art + '-' + second.art;
      const review = getEncounter(first.id, second.id, encounter);
      const actor = (person, id) => ({ ...person, id, name: 'Saved ' + id });
      const field = paintingPath(actor(first, 'a'), actor(second, 'b'), encounter === 'contest' ? 'trailKnot' : encounter);
      const expected = pair === 'nobu-kiko' ? 'cast-art/' + encounter + '-nobu-kiko.webp'
        : 'ordered-art/' + encounter + '/' + pair + '.webp';
      assert.equal(field, '/design-reviews/squadmates-combat/' + expected);
      assert.ok(!paths.has(field), field);
      paths.add(field);
      const sample = paintingPath(first, second, review.sceneKind);
      const drill = encounter === 'contest' && (review.context.includes('packing drill') ? 'packing'
        : review.context.includes('route-memory drill') ? 'memory' : null);
      if (drill) {
        const knots = getEncounter(first.id, second.id, encounter, 'trail-knots');
        assert.ok(knots.hasAlternateDrill && knots.context.includes('trail-knot drill'));
        assert.equal(paintingPath(first, second, knots.sceneKind), field);
        assert.equal(sample, '/design-reviews/squadmates-combat/ordered-art/contest-' + drill + '/' + pair + '.webp');
        assert.ok(!paths.has(sample), sample);
        paths.add(sample);
        additionalDrills++;
      } else {
        assert.equal(sample, field);
      }
    }
  }
  assert.equal(additionalDrills, 54);
  assert.equal(paths.size, 324);
  const hashes = new Set();
  for (const path of paths) {
    const file = readFileSync(new URL('../public' + path, import.meta.url));
    assert.equal(file.toString('ascii', 8, 12), 'WEBP', path);
    const digest = createHash('sha256').update(file).digest('hex');
    assert.ok(!hashes.has(digest), 'Duplicate painting at ' + path);
    hashes.add(digest);
  }
});
