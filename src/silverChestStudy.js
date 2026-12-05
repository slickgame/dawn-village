import {cacheLootPlan, CHEST_PILOT_ROUTE_VERSION} from './cachePilotLoot.js';
import {chestLootOdds} from './chestLootPreview.js';

const basicWeights = {'trail-boots':2000, 'field-staff':1000, 'scout-cloak':1000};
const knownBasics = new Set(Object.keys(basicWeights).map(id => 'gear:' + id));
const modes = new Set(['current', 'proposed']);
// Each fixture has a matching Silver Key and a two-slot supply draw. The
// proposed gear results use ordinary seeded rolls, not scripted rewards.
const studySeeds = {boots:'silver-study:143', staff:'silver-study:76', cloak:'silver-study:54', supplies:'silver-study:190'};

export function silverStudyMode(activity, tier, query) {
  return activity === 'chest' && tier === 'Silver' && modes.has(query) ? query : null;
}

export function silverStudyPlan(version, context, mode) {
  if (mode !== 'proposed' || !(version >= CHEST_PILOT_ROUTE_VERSION)
      || context?.rank !== 'D' || !['cat', 'herb'].includes(context.kind)) return null;
  const plan = cacheLootPlan('Silver', version, context);
  // Only redistribute the 40% basic-gear share. All other rows stay where they are.
  return {...plan, rows:plan.rows.map(row => Object.hasOwn(basicWeights, row.gearId)
    ? {...row, weight:basicWeights[row.gearId]} : row)};
}

export function silverStudySeed(sample) {
  return Object.hasOwn(studySeeds, sample) ? studySeeds[sample] : studySeeds.staff;
}

export function silverStudyOdds(version, context, mode) {
  return chestLootOdds('Silver', version, context, silverStudyPlan(version, context, mode));
}

export function silverStudyDiscoveries(odds) {
  // Label the items being compared, but keep rare passive and signature gear undiscovered.
  return odds.map(row => row.itemId).filter(id => !id.startsWith('gear:') || knownBasics.has(id));
}
