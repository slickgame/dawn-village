import assert from 'node:assert/strict';
import { assignGeninArtSets, GENIN_ART_POOL, RESERVED_ART_NAMES } from '../src/geninRoster.js';

const expectedArtSet = new Map(GENIN_ART_POOL.map(entry => [entry.id, entry]));
const counts = new Map(GENIN_ART_POOL.map(entry => [entry.id, 0]));
const reserved = new Set(RESERVED_ART_NAMES);
const RUNS = 5000;

function fakeGeneratedSquad(runIndex) {
  // Deliberately use reserved art-set names in some generated names so the test
  // also proves art identities can never leak into the in-game name layer.
  const first = runIndex % 2 === 0 ? 'Kaori' : 'Asha';
  const second = runIndex % 3 === 0 ? 'Sora' : 'Mira';
  const third = runIndex % 5 === 0 ? 'Ren' : 'Taro';
  return [first, second, third].map((name, index) => ({
    id: `fake-${runIndex}-${index}`,
    name: `${name} Test${index}`,
    gender: index % 2 ? 'Boy' : 'Girl',
    visualProfile: { marker: index * 100, designStatus: 'placeholder' },
    appearance: { marker: index * 100 }
  }));
}

for (let i = 0; i < RUNS; i++) {
  const squad = assignGeninArtSets(`pool-test-${i}`, fakeGeneratedSquad(i));
  assert.equal(squad.length, 3, 'Every assignment must contain exactly three Genin.');

  const artIds = squad.map(student => student.visualProfile.artSetId);
  assert.equal(new Set(artIds).size, 3, `Duplicate art set found in run ${i}.`);

  for (const student of squad) {
    const artId = student.visualProfile.artSetId;
    const artSet = expectedArtSet.get(artId);
    assert.ok(artSet, `Unknown art set ${artId}.`);
    assert.equal(student.gender, artSet.gender, `Gender mismatch for ${artId}.`);
    assert.equal(student.visualProfile.designStatus, 'curated-art-set');
    assert.ok(artSet.portraitAsset, `Art set ${artId} has no neutral portrait registered.`);
    assert.equal(
      student.visualProfile.portraitAsset,
      artSet.portraitAsset,
      `Portrait mapping mismatch for ${artId}.`
    );

    const generatedFirstName = student.name.split(/\s+/)[0].toLowerCase();
    assert.ok(!reserved.has(generatedFirstName), `Reserved art-set name leaked into student name: ${student.name}`);
    counts.set(artId, counts.get(artId) + 1);
  }
}

for (const entry of GENIN_ART_POOL) {
  assert.ok(counts.get(entry.id) > 0, `${entry.folder} never appeared in ${RUNS} assignments.`);
}

const values = [...counts.values()];
const min = Math.min(...values);
const max = Math.max(...values);
assert.ok(max / min < 1.2, `Roster distribution is unexpectedly skewed: min=${min}, max=${max}`);

console.log(`Genin visual roster test passed across ${RUNS} assignments (${RUNS * 3} student slots).`);
for (const entry of GENIN_ART_POOL) {
  console.log(`${entry.folder.padEnd(8)} ${String(counts.get(entry.id)).padStart(5)} selections`);
}
