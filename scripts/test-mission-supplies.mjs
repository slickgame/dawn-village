import assert from 'node:assert/strict';
import {
  missionResourceRows,
  updateMissionResourcesFromCombatReport
} from '../src/missionPersistence.js';

const run = {
  squad: [{ id: 'student-1', name: 'Test Genin' }],
  missions: {
    activeMission: {
      id: 'mission-1',
      resources: {
        allies: {
          'student-1': {
            hp: 100,
            maxHp: 100,
            hpRatio: 1,
            chakra: 50,
            maxChakra: 50,
            chakraRatio: 1,
            supplies: { Kunai: 6 }
          }
        },
        inventory: {},
        encountersCompleted: 0,
        lastCombatReportId: null
      }
    }
  }
};

const report = {
  id: 'combat-1',
  endingState: {
    allies: [{
      id: 'student-1',
      name: 'Test Genin',
      hp: 88,
      maxHp: 100,
      chakra: 42,
      maxChakra: 50,
      supplies: { Kunai: 5 }
    }],
    inventory: {}
  }
};

const updated = updateMissionResourcesFromCombatReport(run, report);
assert.equal(updated.missions.activeMission.resources.allies['student-1'].supplies.Kunai, 5, 'Spent kunai must persist after combat.');
assert.equal(updated.missions.activeMission.resources.encountersCompleted, 1, 'Encounter count should increment once.');
assert.equal(missionResourceRows(updated)[0].supplies.Kunai, 5, 'Mission report rows must show remaining kunai stock.');

const duplicate = updateMissionResourcesFromCombatReport(updated, report);
assert.equal(duplicate.missions.activeMission.resources.encountersCompleted, 1, 'Re-applying the same report must not double count.');
assert.equal(duplicate.missions.activeMission.resources.allies['student-1'].supplies.Kunai, 5, 'Duplicate report application must not reset supply.');

console.log('Mission projectile persistence regression test passed.');
console.log('Kunai stock: 6 start -> 5 after one committed throw.');
