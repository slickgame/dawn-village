import assert from 'node:assert/strict';
import '../../src/combat.js';
import { ensureMissionState } from '../../src/missionGeneration.js';
import { generateSquad } from '../../src/generator.js';
import { ensurePrototypeVisuals } from '../../src/geninAssets.js';
import { finalizeCreator, freshCreator } from '../../src/joninCreation.js';
import { trainQueuedFusionDay } from '../../src/queuedFusionLearning.js';
import { followupKnowledgeKey, followupPairKey } from '../../src/terrainFollowups.js';
import { ensureIntegratedRun } from '../../src/trainingIntegration.js';
import { ensureEquipmentState } from '../../src/equipment.js';

export const recipeId = 'CJ-003';
export const joninId = 'player-jonin';

export function makeSuppressionFixture(seed = 'suppression-audit-6') {
  const jonin = finalizeCreator({ ...freshCreator(), name: 'Mika', affinity: 'Wind',
    selectedTechniqueIds: ['wind-blade', 'cutting-gale'] });
  const squad = generateSquad(seed);
  const student = squad.reduce((fastest, candidate) =>
    candidate.hidden.attributes.Agility > fastest.hidden.attributes.Agility ? candidate : fastest);
  // The audit starts after this Genin has met the campaign's Kunai Fan learning requirements.
  student.hidden.toolFamiliarity.Kunai = Math.max(55, student.hidden.toolFamiliarity.Kunai);
  student.visible.techniques = [...new Set([...student.visible.techniques, 'Kunai Fan'])];
  let run = ensureEquipmentState(ensurePrototypeVisuals(ensureIntegratedRun({ seed, day: 1, ryo: 0, jonin, squad })));
  for (let day = 1; day <= 15; day++) run = trainQueuedFusionDay({ ...run, day }, recipeId, day);
  run = ensureMissionState({ ...run, day: 16 });
  const offer = run.missions.board.find(mission => mission.rank === 'C' && mission.archetype === 'suppression'
    && !mission.hidden.escalation.active);
  const pairKey = followupPairKey(joninId, student.id);
  const knowledgeKey = followupKnowledgeKey(recipeId, joninId, student.id);
  assert.equal(run.comboKnowledge[knowledgeKey]?.learned, true);
  return { run, offer, studentId: student.id, pairKey, knowledgeKey };
}
