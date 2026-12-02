import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { renderPairScene } from '../public/design-reviews/squadmates-combat/cast-art.js';
import { encounters, getEncounter, roster } from '../public/design-reviews/squadmates-combat/model.js';

const base = '/design-reviews/squadmates-combat/';
const original = '/design-reviews/squadmates/art/';
const legacy = {
  banter: original+'banter.webp',
  disagreement: original+'disagreement.webp',
  strap: original+'help.webp',
  credit: base+'cast-art/credit-nobu-kiko.webp',
  reconciliation: base+'cast-art/reconciliation-nobu-kiko.webp',
  trailKnot: base+'cast-art/contest-nobu-kiko.webp'
};
const directories = {help:'rations', trailKnot:'contest', contestMemory:'contest-memory', contestPacking:'contest-packing'};

function expectedPath(first, second, kind) {
  if (first.art === 'nobu' && second.art === 'kiko' && legacy[kind]) return legacy[kind];
  if (kind === 'ambition' && second.art === 'rin') return base+'cast-art/ambition-'+first.art+'-rin.webp';
  return base+'ordered-art/'+(directories[kind] || kind)+'/'+first.art+'-'+second.art+'.webp';
}

function paintingPath(first, second, kind) {
  const html = renderPairScene(first, second, kind);
  const src = html.match(/class="cast-still" src="([^"]+)"/)?.[1];
  assert.equal(src, expectedPath(first, second, kind), kind+' '+first.name+' / '+second.name);
  assert.doesNotMatch(html, /cast-face|cast-setting|cast-task-prop/);
  const [actor, partner] = kind === 'strap' ? [second, first] : [first, second];
  const label = html.match(/aria-label="([^"]+)"/)?.[1];
  assert.ok(label?.startsWith(actor.name+' ') && label.endsWith(' '+partner.name+'.'), label);
  return src;
}

test('every ordered catalogue scene, alternate drill and campaign-only painting has a distinct shipped image', () => {
  const paths = new Set();
  function add(path) {
    assert.ok(!paths.has(path), 'Unexpected reuse of '+path);
    paths.add(path);
  }
  let catalogue = 0, alternateDrills = 0, campaign = 0;
  for (const first of roster) for (const second of roster) {
    if (first.id === second.id) continue;
    const mentor = first.art === 'rin' || second.art === 'rin';
    const rename = (person, id) => ({...person, name:'Saved '+id, id:person.art === 'rin' ? 'player-jonin' : id});
    const fieldFirst = rename(first, 'East'), fieldSecond = rename(second, 'West');
    for (const encounter of encounters) {
      const review = getEncounter(first.id, second.id, encounter.id);
      const sample = paintingPath(first, second, review.sceneKind);
      add(sample);
      catalogue++;
      let fieldPath = sample, fieldKind = review.sceneKind;
      if (review.hasAlternateDrill) {
        const knots = getEncounter(first.id, second.id, encounter.id, 'trail-knots');
        assert.equal(knots.sceneKind, 'trailKnot');
        assert.ok(knots.context.includes('trail-knot drill'));
        fieldKind = knots.sceneKind;
        fieldPath = paintingPath(first, second, fieldKind);
        add(fieldPath);
        alternateDrills++;
      }
      if (encounter.id === 'help') continue; // The campaign uses a strap repair in place of the ration exchange.
      if (encounter.id === 'ambition' ? second.art !== 'rin' : mentor && !['contest','credit','reconciliation'].includes(encounter.id)) continue;
      assert.equal(paintingPath(fieldFirst, fieldSecond, fieldKind), fieldPath);
      campaign++;
    }
    add(paintingPath(fieldFirst, fieldSecond, 'disagreement'));
    campaign++;
    if (!mentor) {
      add(paintingPath(fieldFirst, fieldSecond, 'strap'));
      campaign++;
    }
  }
  assert.deepEqual([catalogue, alternateDrills, campaign], [540, 54, 513]);
  assert.equal(paths.size, 756);
  const hashes = new Set();
  for (const path of paths) {
    const file = readFileSync(new URL('../public' + path, import.meta.url));
    assert.equal(file.toString('ascii', 8, 12), 'WEBP', path);
    const digest = createHash('sha256').update(file).digest('hex');
    assert.ok(!hashes.has(digest), 'Duplicate painting at ' + path);
    hashes.add(digest);
  }
});
