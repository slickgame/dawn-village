import React, { useMemo } from 'react';
import SquadBonds from './SquadBonds.jsx';
import { generateSquad } from './generator.js';
import { ensurePrototypeVisuals } from './geninAssets.js';
import { ensureRelationshipState } from './relationships.js';

const SEED = 'rotation-campaign-83';
const CAST = [
  ['Naori Kade', 'Naori Kade of the Southern Watch', 'kaori', 'Kaori'],
  ['Mina Sol', 'Mina Sol–Akamatsu of the River Gate', 'ren', 'Ren'],
  ['Orin Rasen', 'Orin Rasen of the Lantern Crossing', 'kohana', 'Kohana']
];
const FIELDS = ['trust', 'respect', 'rivalry', 'friction', 'familiarity'];
const STRESS_ROWS = [
  [0, 1, [27, 15,  8, 12, 12]],
  [0, 2, [14, 37, 21, 18, 28]],
  [0, 3, [25, 56, 39, 61, 42]],
  [1, 0, [41, 29, 53, 47, 56]],
  [1, 2, [29, 86, 30, 16, 80]],
  [1, 3, [88, 92, 67, 34, 98]],
  [2, 0, [74, 71,  8, 11, 68]],
  [2, 1, [62, 73, 80, 41, 97]],
  [2, 3, [85, 63, 43, 26, 72]],
  [3, 0, [55, 38, 22, 23, 23]],
  [3, 1, [14, 18, 71, 75, 42]],
  [3, 2, [32, 42, 16, 14, 48]]
];

// A read-only, separate fixture for the Relationships matrix. The stress layout uses
// synthetic ranks and memories to exercise long content without loading or writing a save.
export function relationshipPreviewFixture(stress = false) {
  const day = stress ? 84 : 4;
  const seedRun = ensurePrototypeVisuals({
    seed: SEED,
    day,
    squadNumber: 1,
    jonin: { name: stress ? 'Kaede Ichinose–Mizukami' : 'Kaede' },
    squad: generateSquad(SEED)
  });
  const base = ensureRelationshipState({
    ...seedRun,
    squad: seedRun.squad.map((student, index) => {
      const [name, longName, artSetId, assetFolder] = CAST[index];
      return {
        ...student,
        name: stress ? longName : name,
        visualProfile: { ...student.visualProfile, libraryAssetId: artSetId, artSetId, assetFolder }
      };
    })
  });
  const [naori, mina, orin] = base.squad;
  const ids = ['player-jonin', naori.id, mina.id, orin.id];
  const edges = { ...base.relationships.edges };
  const revise = (from, toward, changes) => {
    const key = `${ids[from]}=>${ids[toward]}`;
    edges[key] = { ...edges[key], ...changes };
  };

  if (stress) {
    for (const [from, toward, values] of STRESS_ROWS) {
      revise(from, toward, Object.fromEntries(FIELDS.map((field, index) => [field, values[index]])));
    }
    revise(2, 1, {
      lastChangedDay: day,
      memories: [{
        id: 'relationship-preview:earlier-crossing',
        type: 'shared-pressure',
        trigger: 'Inspection of the south embankment after the first flood warning',
        mission: 'Northern Flood Watch and the Last Crossing at the Lantern River',
        note: 'An earlier scout report notes that the pair tested the support posts and marked a safer bend on the south bank, even though the replacement ropes had not reached the watch station. The old report does not record how the moment changed their bond.',
        day: day - 7,
        positive: true
      }, {
        id: 'relationship-preview:long-report',
        type: 'field-reconciliation',
        trigger: 'What we learned rebuilding the East Lantern footbridge during the all-night flood watch',
        mission: 'Northern Flood Watch and the Last Crossing at the Lantern River',
        note: 'The squad returned to the east footbridge long after the lanterns went out. Mina set a second guide rope while Naori chalked a safer route across the wet stones. During the last crossing, a torn wrap forced the pair to pause and take turns holding the railing. They filed one shared account of what went wrong and marked the spot where the next patrol should check its gear before stepping onto the planks.',
        day,
        positive: true,
        appliedDelta: { trust: 3, respect: 0, rivalry: 1, friction: -4, familiarity: 3 }
      }]
    });
  } else {
    revise(0, 1, { respect: 37 });
    revise(0, 2, { respect: 37 });
    revise(1, 0, { respect: 42 });
    revise(2, 0, { respect: 42 });
    revise(3, 0, { respect: 42 });
    revise(1, 2, {
      lastChangedDay: day,
      respect: 29,
      memories: [{
        id: 'relationship-preview:cat-search-help',
        type: 'professional-respect',
        trigger: 'Help during the cat search',
        mission: 'Missing Cat Recovery',
        note: 'Mina Sol helps Naori Kade secure a loose awning while searching.',
        day,
        positive: true,
        appliedDelta: { trust: 1, respect: 4, rivalry: 0, friction: 0, familiarity: 2 }
      }]
    });
  }

  return {
    run: { ...base, relationships: { ...base.relationships, edges } },
    initialPair: { fromId: mina.id, towardId: naori.id }
  };
}

export default function RelationshipsPreview({ stress = false }) {
  const { run, initialPair } = useMemo(() => relationshipPreviewFixture(stress), [stress]);
  return <SquadBonds run={run} initialView="relationships" initialPair={initialPair}
    previewLabel={stress ? 'Layout stress test' : 'Read-only preview'}
    onClose={() => window.location.assign(import.meta.env.BASE_URL)} />;
}
