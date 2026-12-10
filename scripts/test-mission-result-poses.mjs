import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {test} from 'node:test';
import {PROTOTYPE_VISUAL_ORDER} from '../src/geninAssets.js';
import {getMissionResultPose, MISSION_RESULT_ART_IDS} from '../src/missionResultPoses.js';

const byActor = (visualProfile, name = 'A squadmate') => ({
  squad: [{id: 'field-learner', name, visualProfile}],
});
const posePath = (artId, phase) => `/images/mission-result-poses/${artId}-${phase}.webp`;
const getArt = src => readFile(new URL(`../public${src}`, import.meta.url));

test('both crossing outcomes resolve by canonical art set for all nine Genin and the Jōnin', () => {
  assert.deepEqual(MISSION_RESULT_ART_IDS, [...PROTOTYPE_VISUAL_ORDER, 'player-jonin']);
  for (const treatment of ['steady', 'slipped']) {
    const phase = treatment === 'steady' ? 'success' : 'failure';
    for (const artSetId of PROTOTYPE_VISUAL_ORDER) {
      const run = byActor({artSetId}, 'A custom display name');
      assert.equal(getMissionResultPose(run, 'field-learner', treatment), posePath(artSetId, phase));
    }
    assert.equal(getMissionResultPose({}, 'player-jonin', treatment), posePath('player-jonin', phase));
  }
});

test('the art lookup uses legacy library keys only when the current art key is absent', () => {
  assert.equal(getMissionResultPose(byActor({artSetId: 'ren', libraryAssetId: 'kaori'}),
    'field-learner', 'steady'), posePath('ren', 'success'));
  assert.equal(getMissionResultPose(byActor({libraryAssetId: 'nobu'}),
    'field-learner', 'slipped'), posePath('nobu', 'failure'));
  assert.equal(getMissionResultPose(byActor({artSetId: 'missing', libraryAssetId: 'kaori'}),
    'field-learner', 'steady'), null);
});

test('other exercise treatments, unmatched actors, and unrecognized art keep the portrait fallback', () => {
  for (const treatment of [undefined, null, 'skip', 'practice', 'edge', 'coached', 'success', 'failure']) {
    assert.equal(getMissionResultPose(byActor({artSetId: 'kiko'}), 'field-learner', treatment), null);
    assert.equal(getMissionResultPose({}, 'player-jonin', treatment), null);
  }
  assert.equal(getMissionResultPose(byActor({artSetId: 'kiko'}), 'missing-learner', 'steady'), null);
  assert.equal(getMissionResultPose(byActor({artSetId: 'kiko'}), undefined, 'steady'), null);
  assert.equal(getMissionResultPose(byActor(undefined, 'Kaori'), 'field-learner', 'steady'), null);
  for (const artSetId of ['constructor', '__proto__', '../nobu', 'player-jonin', 'https://invalid.test/sprite.webp']) {
    assert.equal(getMissionResultPose(byActor({artSetId}), 'field-learner', 'steady'), null);
  }
});

function checkWebP(data) {
  assert.equal(data.toString('ascii', 0, 4), 'RIFF');
  assert.equal(data.toString('ascii', 8, 12), 'WEBP');
  assert.equal(data.readUInt32LE(4) + 8, data.length);
}

test('all twenty shipped poses are full-canvas alpha WebP binaries, not LFS pointers', async () => {
  for (const artId of MISSION_RESULT_ART_IDS) {
    for (const phase of ['success', 'failure']) {
      const data = await getArt(posePath(artId, phase));
      checkWebP(data);
      assert.equal(data.toString('ascii', 12, 16), 'VP8X');
      assert.ok(data[20] & 0x10, `${artId}-${phase} must carry alpha`);
      assert.equal(data.readUIntLE(24, 3) + 1, 768);
      assert.equal(data.readUIntLE(27, 3) + 1, 1152);
    }
  }
});

test('the runtime Willow Ford plate is byte-identical to the approved optimized image', async () => {
  const plate = await getArt('/images/chakra-control/willow-ford.webp');
  checkWebP(plate);
  assert.equal(createHash('sha256').update(plate).digest('hex'),
    'a8ede5e2df28c4831ebd8df44b758a9b45c6732bbc89a2ea39cc9b63314af6a8');
});
