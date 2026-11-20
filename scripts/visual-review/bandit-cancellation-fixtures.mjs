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

export function trainedSuppressionRun({ seed, ordinal = 0, day = 16 }) {
  const jonin = finalizeCreator({ ...freshCreator(), name: 'Mika', affinity: 'Wind',
    selectedTechniqueIds: ['wind-blade', 'cutting-gale'] });
  const squad = generateSquad(seed);
  const student = squad[ordinal];
  // Start with a Genin who already meets the campaign's requirements for Kunai Fan.
  student.equipmentLoadout = { weapon: null, tool: 'standard-kunai-pouch' };
  student.hidden.toolFamiliarity.Kunai = Math.max(55, student.hidden.toolFamiliarity.Kunai);
  student.visible.techniques = [...new Set([...student.visible.techniques, 'Kunai Fan'])];
  let run = ensureEquipmentState(ensurePrototypeVisuals(ensureIntegratedRun({ seed, day: 1, ryo: 0, jonin, squad })));
  for (let date = day - 15; date < day; date++) run = trainQueuedFusionDay({ ...run, day: date }, recipeId, date);
  run = ensureMissionState({ ...run, day });
  const offer = run.missions.board.find(mission => mission.rank === 'C' && mission.archetype === 'suppression'
    && !mission.hidden.escalation.active);
  const pairKey = followupPairKey(joninId, student.id);
  const knowledgeKey = followupKnowledgeKey(recipeId, joninId, student.id);
  assert.equal(run.comboKnowledge[knowledgeKey]?.learned, true);
  return { run, offer, studentId: student.id, pairKey, knowledgeKey };
}
