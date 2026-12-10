import { rngFromSeed } from './generator.js';
import { campaignFighterUnavailable } from './hospitalCare.js';

function addHooks(runInput, hooks) {
  const mission = runInput?.missions?.activeMission;
  if (!mission || !hooks?.length) return runInput;
  const existing = mission.relationshipHooks || [];
  const seen = new Set(existing.map(hook => hook.id));
  const fresh = hooks.filter(hook => hook?.id && !seen.has(hook.id));
  if (!fresh.length) return runInput;
  return {
    ...runInput,
    missions: {
      ...runInput.missions,
      activeMission: { ...mission, relationshipHooks: [...existing, ...fresh].slice(-30) }
    }
  };
}

function observerFor(run, actorId, seed) {
  const candidates = (run?.squad || []).filter(student => student.id !== actorId && !campaignFighterUnavailable(student));
  if (!candidates.length) return null;
  const rng = rngFromSeed(`${run?.missions?.activeMission?.id || 'mission'}|observer|${seed}`);
  return candidates[Math.floor(rng() * candidates.length)];
}

export function recordFieldRelationshipSeed(runInput, outcome) {
  const source = outcome?.source;
  if (!source?.actorId || source.actorId === 'player-jonin') return runInput;
  const actor = (runInput?.squad || []).find(student => student.id === source.actorId);
  const observer = observerFor(runInput, source.actorId, `${source.actorId}|${outcome.choiceId || outcome.label}`);
  if (!actor || !observer) return runInput;
  const impact = Number(outcome.intel || 0) + Number(outcome.readiness || 0);
  const standout = impact >= 3;
  const hook = {
    id: `hook-field-${runInput.missions.activeMission.id}-${outcome.choiceId || outcome.label}-${actor.id}`,
    type: standout ? 'rivalry-inspiration' : 'field-trust',
    fromId: observer.id,
    fromName: observer.name,
    towardId: actor.id,
    towardName: actor.name,
    intensity: standout ? 2 : 1,
    positive: true,
    trigger: outcome.label,
    note: standout
      ? `${observer.name} watches ${actor.name}'s successful field application make a clear difference and files it away as a standard to match.`
      : `${observer.name} sees ${actor.name} contribute reliably to the squad outside combat.`,
    futureUse: 'M4.2 trust/rivalry seed'
  };
  return addHooks(runInput, [hook]);
}

export function recordCombatRelationshipSeeds(runInput, report) {
  if (!report?.missionEncounterId) return runInput;
  const mission = runInput?.missions?.activeMission;
  if (!mission) return runInput;
  const squad = runInput.squad || [];
  const geninIds = new Set(squad.map(student => student.id));
  const hooks = [];

  const performance = squad.map(student => ({
    student,
    kos: Number(report.kosByActor?.[student.id] || 0),
    techniques: Number(report.techniqueUsesByActor?.[student.id] || 0),
    actions: Number(report.actionsByActor?.[student.id] || 0)
  })).sort((a, b) => (b.kos * 4 + b.techniques * 1.2 + b.actions * 0.2) - (a.kos * 4 + a.techniques * 1.2 + a.actions * 0.2));

  const standout = performance[0];
  if (standout && (standout.kos > 0 || standout.techniques >= 2)) {
    const observer = observerFor(runInput, standout.student.id, `${report.id}|standout`);
    if (observer) hooks.push({
      id: `hook-combat-${report.id}-standout-${standout.student.id}`,
      type: 'rivalry-inspiration',
      fromId: observer.id,
      fromName: observer.name,
      towardId: standout.student.id,
      towardName: standout.student.name,
      intensity: standout.kos > 0 ? 3 : 2,
      positive: true,
      trigger: 'Standout combat performance',
      note: `${observer.name} sees ${standout.student.name} perform decisively in a real fight. That success can later feed admiration, competitive pressure, or rivalry depending on their relationship.`,
      futureUse: 'M4.2 rivalry/inspiration seed'
    });
  }

  for (const knockedOutId of report.knockedOutAllies || []) {
    if (!geninIds.has(knockedOutId)) continue;
    const knockedOut = squad.find(student => student.id === knockedOutId);
    const observer = observerFor(runInput, knockedOutId, `${report.id}|ko|${knockedOutId}`);
    if (!knockedOut || !observer) continue;
    hooks.push({
      id: `hook-combat-${report.id}-ko-${knockedOutId}`,
      type: 'protective-concern',
      fromId: observer.id,
      fromName: observer.name,
      towardId: knockedOut.id,
      towardName: knockedOut.name,
      intensity: 2,
      positive: true,
      trigger: 'Teammate knocked out',
      note: `${observer.name} sees ${knockedOut.name} go down in the field. M4.2 can interpret that memory as concern, guilt, protective trust, or frustration depending on the relationship.`,
      futureUse: 'M4.2 emotional-reaction seed'
    });
  }

  return addHooks(runInput, hooks);
}
