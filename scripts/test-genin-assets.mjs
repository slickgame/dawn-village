import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { GENIN_ASSETS } from '../src/geninAssets.js';

const EXPECTED_ART_SETS = ['kaori', 'toma', 'minori', 'sora', 'kohana', 'nobu', 'kiko', 'ren', 'sade'];
const EXPECTED_REAR_STATES = [
  'idle',
  'attack',
  'dodge',
  'guard',
  'handSign',
  'hitLight',
  'hitHeavy',
  'exhausted',
  'knockedDown',
  'ko',
  'victory'
];
const publicRoot = path.join(process.cwd(), 'Genin');

assert.ok(fs.existsSync(publicRoot), `Genin public asset directory not found: ${publicRoot}`);
assert.deepEqual(Object.keys(GENIN_ASSETS).sort(), [...EXPECTED_ART_SETS].sort(), 'Asset registry must contain exactly the nine curated art sets.');

function collectMappedAssets(value, trail = []) {
  const rows = [];
  for (const [key, child] of Object.entries(value || {})) {
    const nextTrail = [...trail, key];
    if (typeof child === 'string') {
      rows.push({ key: nextTrail.join('.'), asset: child });
    } else if (child && typeof child === 'object') {
      rows.push(...collectMappedAssets(child, nextTrail));
    }
  }
  return rows;
}

let totalMapped = 0;
for (const artSetId of EXPECTED_ART_SETS) {
  const assets = GENIN_ASSETS[artSetId];
  assert.ok(assets?.portraits?.neutral, `${artSetId} is missing a neutral portrait mapping.`);

  const mapped = collectMappedAssets(assets);
  totalMapped += mapped.length;

  for (const { key, asset } of mapped) {
    assert.ok(asset.startsWith('/'), `${artSetId}.${key} must use a browser-root asset path: ${asset}`);
    const localFile = path.join(publicRoot, asset.slice(1));
    assert.ok(fs.existsSync(localFile), `${artSetId}.${key} points to a missing file: ${localFile}`);
  }

  const frontAssets = assets.battle?.front || {};
  const rearAssets = assets.battle?.rear || {};
  const missingRearStates = EXPECTED_REAR_STATES.filter(state => !rearAssets[state]);
  assert.deepEqual(
    missingRearStates,
    [],
    `${artSetId} is missing required rear combat states: ${missingRearStates.join(', ')}`
  );

  const front = Object.values(frontAssets).filter(Boolean).length;
  const rear = Object.values(rearAssets).filter(Boolean).length;
  const portraits = Object.values(assets.portraits || {}).filter(Boolean).length;
  assert.equal(rear, EXPECTED_REAR_STATES.length, `${artSetId} must have exactly ${EXPECTED_REAR_STATES.length} mapped rear combat states.`);
  console.log(`${artSetId.padEnd(8)} portraits=${String(portraits).padStart(2)} front=${String(front).padStart(2)} rear=${String(rear).padStart(2)}`);
}

console.log(`Genin asset registry test passed with ${totalMapped} mapped files and complete rear combat coverage for all nine curated Genin.`);
