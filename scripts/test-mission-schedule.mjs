import assert from 'node:assert/strict';
import { test } from 'node:test';
import { catContract } from '../src/catMission.js';
import { herbContract } from '../src/herbMission.js';
import { lanternRoadPatrol, reedCrossingSurvey } from '../src/missionGeneration.js';
import { missionSchedule } from '../src/missionSchedule.js';
import { relayContract } from '../src/relayMission.js';
import { supplyContract } from '../src/supplyMission.js';

test('a posted patrol uses its travel and field-time range and reports only saved calendar conflicts', () => {
  const run = {
    day: 15, seed: 'audit', squad: [],
    calendar: { events: [
      { day: 14, title: 'Earlier deadline', style: 'deadline' },
      { day: 15, title: 'Nominations open', style: 'nomination' },
      { day: 16, title: 'Chūnin nominations close' },
      { day: 16, title: 'Equipment pickup' },
      { day: 17, title: 'Chūnin Exam', style: 'exam' },
      { day: 18, title: 'Second exam', style: 'exam' },
      { day: 19, title: 'Later deadline', style: 'deadline' },
    ] },
  };
  const before = structuredClone(run);
  const schedule = missionSchedule(run, lanternRoadPatrol(run));
  assert.equal(schedule.departureDay, 15);
  assert.deepEqual([schedule.earliestDuration, schedule.latestDuration], [2, 3]);
  assert.deepEqual([schedule.earliestReturnDay, schedule.latestReturnDay], [17, 18]);
  assert.deepEqual(schedule.conflicts.map(event => [event.day, event.timing]), [[16, 'away'], [17, 'possible'], [18, 'possible']]);
  assert.deepEqual(run, before);
});

test('legacy campaigns do not get sample events and specialist durations follow their engines', () => {
  const run = { day: 28, seed: 'audit', squad: [], missions: { history: [] } };
  for (const contract of [catContract, herbContract, supplyContract, reedCrossingSurvey]) {
    const schedule = missionSchedule(run, contract(run));
    assert.deepEqual([schedule.earliestReturnDay, schedule.latestReturnDay, schedule.conflicts], [29, 29, []]);
  }
  const relay = missionSchedule(run, relayContract(run));
  assert.deepEqual([relay.earliestReturnDay, relay.latestReturnDay], [30, 31]);
});

test('surveying Reed Crossing can save field time or use it to chart the route within the same day', () => {
  const run = { day: 3, seed: 'dawn', squad: [], jonin: { specialty: 'Sensory Arts' } };
  const schedule = missionSchedule(run, reedCrossingSurvey(run));
  assert.deepEqual([schedule.earliestReturnDay, schedule.latestReturnDay], [4, 4]);
});
