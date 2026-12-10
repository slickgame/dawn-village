import assert from 'node:assert/strict';
import { test } from 'node:test';
import { campaignCalendarEvents, currentCampaignDay, periodStartForDay } from '../src/campaignCalendar.js';

test('older campaigns use their saved day without adding exam dates', () => {
  const run = { day: 31, squad: [] };
  assert.equal(currentCampaignDay(run), 31);
  assert.equal(periodStartForDay(currentCampaignDay(run)), 29);
  assert.equal(periodStartForDay(56), 29);
  assert.equal(periodStartForDay(57), 57);
  assert.equal(currentCampaignDay({ day: 'invalid' }), 1);
  assert.equal(campaignCalendarEvents(run).size, 0);
});

test('the calendar groups scheduled and hospital events on the same day, without writing the save', () => {
  const run = {
    day: 15,
    calendar: { events: [
      { id: 'first', day: 17, title: 'Nomination deadline', details: 'Check eligible Genin.' },
      { id: 'second', day: 17, title: 'Equipment pickup' },
      { id: 'earlier', day: 16, title: 'Map Room briefing' },
      { id: 'invalid', day: 0, title: 'Invalid date' },
    ] },
    squad: [
      { id: 'patient', name: 'Marek', hospitalized: true, hospitalStay: { dischargeDay: 17, injuryIds: [] } },
      { id: 'returned', name: 'Mira', lastHospitalDischarge: { day: 14 } },
    ],
  };
  const before = structuredClone(run);
  const events = campaignCalendarEvents(run);
  assert.deepEqual([...events.keys()], [14, 16, 17]);
  assert.deepEqual(events.get(17).map(event => event.title), ['Nomination deadline', 'Equipment pickup', 'Marek discharge']);
  assert.match(events.get(17).at(-1).details, /scheduled for discharge/);
  assert.match(events.get(14).at(0).details, /was discharged/);
  assert.deepEqual(run, before);
});
