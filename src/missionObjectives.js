import { rngFromSeed } from './generator.js';
import { campaignFighterUnavailable } from './hospitalCare.js';
import { missionIncludesShinobi } from './missionDeployment.js';
import { FERRY_ESCORT_ARCHETYPE, LANTERN_RUN_ARCHETYPE, REED_CROSSING_ARCHETYPE, ROADBLOCK_ESCAPE_ARCHETYPE, ferryLandingCleared, isCourierExtractionArchetype, reedFootbridgeCleared } from './missionGeneration.js';

const OBJECTIVE_META = {
  escort: { title: 'Protect the Client', primary: 'Client condition', secondary: 'Safe arrival' },
  rescue: { title: 'Locate & Extract Civilians', primary: 'Civilians secured', secondary: 'Extraction quality' },
  investigation: { title: 'Build the Case', primary: 'Evidence', secondary: 'Confidence' },
  patrol: { title: 'Clear the Patrol Zone', primary: 'Coverage', secondary: 'Anomalies checked' },
  [REED_CROSSING_ARCHETYPE]: { title: 'Mark the Crossing', primary: 'Posted route', secondary: 'Footbridge' },
  [FERRY_ESCORT_ARCHETYPE]: { title: 'Board the First Ferry', primary: 'Passenger handoff', secondary: 'Landing' },
  [LANTERN_RUN_ARCHETYPE]: { title: 'Evacuate the Courier', primary: 'Courier', secondary: 'Carrier' },
  [ROADBLOCK_ESCAPE_ARCHETYPE]: { title: 'Evacuate the Courier', primary: 'Courier', secondary: 'Carrier' },
  delivery: { title: 'Complete the Handoff', primary: 'Cargo integrity', secondary: 'Recipient verified' },
  suppression: { title: 'Secure the Position', primary: 'Area control', secondary: 'Escape routes covered' }
};

function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
function unique(list) { return [...new Set((list || []).filter(Boolean))]; }

function qualityResult(score) {
  if (score >= 88) return 'Excellent';
  if (score >= 68) return 'Secure';
  if (score >= 45) return 'Compromised';
  return 'Failed';
}

function baseState(mission) {
  const archetype = mission?.archetype || 'patrol';
  const meta = OBJECTIVE_META[archetype] || OBJECTIVE_META.patrol;
  const common = {
    archetype,
    title: meta.title,
    primaryLabel: meta.primary,
    secondaryLabel: meta.secondary,
    resolved: false,
    result: 'Pending',
    quality: 0,
    choiceId: null,
    choiceLabel: null,
    narrative: null
  };
  if (archetype === 'escort') return { ...common, clientCondition: 100, safeArrival: false };
  if (archetype === 'rescue') return { ...common, civiliansTotal: 3, civiliansSecured: 0, extractionQuality: 0 };
  if (archetype === 'investigation') return { ...common, evidence: 0, evidenceTarget: 6, confidence: 0 };
  if (archetype === 'delivery') return { ...common, cargoIntegrity: 100, recipientVerified: false };
  if (archetype === 'suppression') return { ...common, areaControl: 0, escapeRoutesCovered: 0 };
  if (archetype === REED_CROSSING_ARCHETYPE) return { ...common, mapStatus: null };
  if (archetype === FERRY_ESCORT_ARCHETYPE) return { ...common, passengerHandoff: null };
  if (isCourierExtractionArchetype(archetype)) return { ...common, extraction: null };
  return { ...common, coverage: 0, coverageTarget: 4, anomaliesChecked: 0 };
}

export function ensureMissionObjectiveState(runInput) {
  const mission = runInput?.missions?.activeMission;
  if (!mission) return runInput;
  if (mission.objectiveState) return runInput;
  const nextMission = {
    ...mission,
    objectiveState: baseState(mission),
    relationshipHooks: [...(mission.relationshipHooks || [])]
  };
  return { ...runInput, missions: { ...runInput.missions, activeMission: nextMission } };
}

function fieldContext(run) {
  const field = run?.missions?.activeMission?.fieldState || {};
  return {
    intel: Number(field.intel || 0),
    readiness: Number(field.readiness || 0),
    time: Number(field.timeSpent || 0)
  };
}

function choice(id, label, detail, options = {}) {
  return {
    id: `m41b-objective-${id}`,
    label,
    detail,
    objectiveAction: true,
    requirement: options.requirement || null,
    available: options.available !== false,
    unavailableReason: options.unavailableReason || null,
    time: Number(options.time || 0),
    risk: options.risk || 'Measured',
    relationshipType: options.relationshipType || null,
    relationshipNote: options.relationshipNote || null
  };
}

export function objectiveChoicesForRun(run) {
  const mission = run?.missions?.activeMission;
  const state = mission?.objectiveState;
  const node = mission?.fieldState?.nodes?.[mission?.fieldState?.currentNodeIndex || 0];
  if (!mission || !state || state.resolved || node?.type !== 'objective') return [];
  const { intel, readiness } = fieldContext(run);

  // This mission's objective is resolved only by its real tile interaction.
  if (isCourierExtractionArchetype(state.archetype)) return [];

  if (state.archetype === REED_CROSSING_ARCHETYPE) {
    if (!reedFootbridgeCleared(mission)) return [];
    return [
      choice('reed-detour', 'Mark a temporary detour', 'Send families along the dry high bank today. Tomoe can post a temporary route from your notes.', { risk: 'Low' }),
      choice('reed-chart', 'Chart the reopened crossing', 'Check the surveyed path and mark the bridge, firm banks, and flood limits for a permanent chart. Earn an objective bonus.', {
        time: 1, risk: 'Low', requirement: 'Intel 4+', available: intel >= 4,
        unavailableReason: 'Requires Intel 4+ from surveying the flood markers.', relationshipType: 'shared-responsibility',
        relationshipNote: 'The Genin cross-check one another’s route markings before the chart goes up in Dawn.'
      })
    ];
  }

  if (state.archetype === FERRY_ESCORT_ARCHETYPE) {
    if (!ferryLandingCleared(mission)) return [];
    const usedCurrentReading = mission.fieldState.nodes.some(item => item.outcome?.requirement === 'current-reading');
    return [
      choice('ferry-single-file', 'Board in single file', 'Keep the squad on the dock while Mina brings each passenger across the gangplank.', { risk: 'Low' }),
      choice('ferry-sheltered', 'Board at the sheltered mooring', 'Use the eddy you found to steady the deck and load the ferry’s passengers and their baskets together. Earn an objective bonus.', {
        risk: 'Low', requirement: 'Current Reading used', available: usedCurrentReading,
        unavailableReason: 'Use Current Reading on the ferry approach to find the sheltered mooring.'
      })
    ];
  }

  if (state.archetype === 'escort') return [
    choice('escort-tight', 'Tight Protective Formation', 'Keep the client inside a compact squad formation and accept a slower final approach.', { time: 1, risk: 'Low', relationshipType: 'protective-trust', relationshipNote: 'Two Genin coordinate closely around a vulnerable client.' }),
    choice('escort-screen', 'Let the Genin Screen the Perimeter', 'Give the students responsibility for the outer ring while the Jonin stays near the client.', { time: 0, risk: 'Moderate', requirement: 'Readiness 3+', available: readiness >= 3, unavailableReason: 'Requires Readiness 3+ from earlier field preparation.', relationshipType: 'trusted-responsibility', relationshipNote: 'The Jonin entrusts the Genin with real responsibility under pressure.' }),
    choice('escort-push', 'Push for the Destination', 'Prioritize speed and reduce exposure time, accepting greater risk to the client if the route is not truly clear.', { time: 0, risk: 'High', relationshipType: 'shared-pressure', relationshipNote: 'The squad commits to a fast, stressful final movement together.' })
  ];

  if (state.archetype === 'rescue') return [
    choice('rescue-methodical', 'Systematic Search & Extraction', 'Sweep the site together, locate every civilian, then move them as one protected group.', { time: 2, risk: 'Low', relationshipType: 'shared-responsibility', relationshipNote: 'The Genin divide responsibilities and depend on one another during the rescue.' }),
    choice('rescue-split', 'Split into Search Pairs', 'Cover the site faster by trusting smaller teams to locate and guide survivors.', { time: 1, risk: 'Moderate', requirement: 'Intel 3+', available: intel >= 3, unavailableReason: 'Requires Intel 3+ so the Jonin can split the squad without searching blindly.', relationshipType: 'trusted-independence', relationshipNote: 'A Genin is trusted to operate semi-independently with a teammate.' }),
    choice('rescue-triage', 'Stabilize the Worst-Off First', 'Prioritize injured civilians before organizing the full extraction.', { time: 2, risk: 'Measured', requirement: 'Readiness 2+', available: readiness >= 2, unavailableReason: 'Requires Readiness 2+ to organize treatment and security at the same time.', relationshipType: 'protective-empathy', relationshipNote: 'One student sees another take responsibility for vulnerable civilians.' })
  ];

  if (state.archetype === 'investigation') return [
    choice('investigation-case', 'Build a Methodical Case', 'Document the site, compare physical evidence, and leave only when the findings support a coherent explanation.', { time: 2, risk: 'Low', relationshipType: 'professional-respect', relationshipNote: 'The Genin compare observations and learn whose judgment holds up under scrutiny.' }),
    choice('investigation-stakeout', 'Observe Before Revealing the Squad', 'Use the intelligence already gathered to watch the site and confirm who is involved.', { time: 1, risk: 'Moderate', requirement: 'Intel 3+', available: intel >= 3, unavailableReason: 'Requires Intel 3+ to know what the squad should be watching for.', relationshipType: 'competitive-observation', relationshipNote: 'A sharp observation by one Genin draws competitive attention from another.' }),
    choice('investigation-act', 'Act on the Best Lead Now', 'Commit to the strongest current theory instead of spending more time collecting evidence.', { time: 0, risk: 'High', relationshipType: 'judgment-test', relationshipNote: 'The squad sees whose judgment was trusted when certainty was impossible.' })
  ];

  if (state.archetype === 'patrol') return [
    choice('patrol-full', 'Complete Full Coverage', 'Check every marker and approach before beginning the return leg.', { time: 2, risk: 'Low', relationshipType: 'shared-discipline', relationshipNote: 'The Genin work through an unglamorous assignment as a coordinated team.' }),
    choice('patrol-anomaly', 'Investigate the Suspicious Area', 'Spend extra time on the most questionable signs instead of treating every sector equally.', { time: 1, risk: 'Moderate', requirement: 'Intel 2+', available: intel >= 2, unavailableReason: 'Requires Intel 2+ to identify a meaningful anomaly.', relationshipType: 'professional-respect', relationshipNote: 'One Genin’s earlier observation changes how the squad conducts the patrol.' }),
    choice('patrol-schedule', 'Finish on Schedule', 'Accept standard coverage and return before fatigue and delay accumulate.', { time: 0, risk: 'Measured', relationshipType: 'routine-cohesion', relationshipNote: 'The squad completes the assignment efficiently without chasing every uncertainty.' })
  ];

  if (state.archetype === 'delivery') return [
    choice('delivery-verify', 'Verify the Recipient Before Handoff', 'Confirm the destination, recipient, and surrounding security before releasing the package.', { time: 1, risk: 'Low', requirement: 'Intel 2+', available: intel >= 2, unavailableReason: 'Requires Intel 2+ to perform a meaningful verification instead of a blind handoff.', relationshipType: 'trusted-responsibility', relationshipNote: 'The Jonin lets the students perform part of the secure handoff procedure.' }),
    choice('delivery-secure', 'Secure the Cargo Through the Final Approach', 'Slow down and put the package inside the most defensible part of the formation.', { time: 1, risk: 'Low', relationshipType: 'protective-trust', relationshipNote: 'The Genin coordinate around something they cannot afford to lose.' }),
    choice('delivery-rush', 'Make the Handoff Immediately', 'Complete the delivery before more problems can develop, sacrificing verification for speed.', { time: 0, risk: 'High', relationshipType: 'shared-pressure', relationshipNote: 'The squad commits to a fast handoff while uncertainty remains.' })
  ];

  return [
    choice('suppression-encircle', 'Encircle the Position', 'Use the squad’s preparation to close exits before engaging the hostile group.', { time: 1, risk: 'Low', requirement: 'Readiness 3+', available: readiness >= 3, unavailableReason: 'Requires Readiness 3+ to coordinate the encirclement.', relationshipType: 'combat-trust', relationshipNote: 'Each Genin has to hold an assigned sector and trust the others to do the same.' }),
    choice('suppression-block', 'Cut Off the Likely Escape Route', 'Use accumulated intelligence to deny the route most likely to be used by fleeing opposition.', { time: 1, risk: 'Measured', requirement: 'Intel 3+', available: intel >= 3, unavailableReason: 'Requires Intel 3+ to identify the likely escape route.', relationshipType: 'competitive-observation', relationshipNote: 'A useful field read becomes the basis of the squad’s tactical plan.' }),
    choice('suppression-direct', 'Direct Assault', 'Move straight onto the position and force the expected confrontation immediately.', { time: 0, risk: 'High', relationshipType: 'shared-pressure', relationshipNote: 'The squad enters a direct confrontation with little room for hesitation.' })
  ];
}

function pairForHook(run, seedSuffix) {
  const squad = (run?.squad || []).filter(student => missionIncludesShinobi(run, student.id) && !campaignFighterUnavailable(student));
  if (squad.length < 2) return null;
  const rng = rngFromSeed(`${run?.missions?.activeMission?.id || 'mission'}|relationship|${seedSuffix}`);
  const firstIndex = Math.floor(rng() * squad.length);
  let secondIndex = Math.floor(rng() * (squad.length - 1));
  if (secondIndex >= firstIndex) secondIndex += 1;
  return [squad[firstIndex], squad[secondIndex]];
}

function relationshipHook(run, choiceRow, quality, narrative) {
  if (!choiceRow.relationshipType) return null;
  const pair = pairForHook(run, choiceRow.id);
  if (!pair) return null;
  const [from, toward] = pair;
  const intensity = quality >= 85 ? 3 : quality >= 65 ? 2 : 1;
  return {
    id: `hook-${run.missions.activeMission.id}-${choiceRow.id}`,
    type: choiceRow.relationshipType,
    fromId: from.id,
    fromName: from.name,
    towardId: toward.id,
    towardName: toward.name,
    intensity,
    positive: quality >= 55,
    trigger: choiceRow.label,
    note: choiceRow.relationshipNote || narrative,
    futureUse: 'M4.2 relationship memory seed'
  };
}

function resolveByArchetype(run, choiceRow) {
  const mission = run.missions.activeMission;
  const state = mission.objectiveState;
  const { intel, readiness } = fieldContext(run);
  const rng = rngFromSeed(`${mission.hidden?.generationSeed || mission.id}|m41b|${choiceRow.id}`);
  const variance = Math.round((rng() - 0.5) * 10);
  let quality = 60;
  let details = {};
  let narrative = '';

  if (state.archetype === REED_CROSSING_ARCHETYPE) {
    const charted = choiceRow.id === 'm41b-objective-reed-chart';
    quality = charted ? 92 : 72;
    details = { mapStatus: charted ? 'surveyed' : 'detour' };
    narrative = charted
      ? 'The squad marks safe footing, ford limits, and the cleared footbridge on a chart Tomoe can post for future crossings.'
      : 'The footbridge is clear. The squad flags a dry high-bank detour for families while the damaged river path stays closed.';
  } else if (state.archetype === FERRY_ESCORT_ARCHETYPE) {
    const sheltered = choiceRow.id === 'm41b-objective-ferry-sheltered';
    quality = sheltered ? 92 : 76;
    details = { passengerHandoff: sheltered ? 'Sheltered mooring' : 'Single-file boarding' };
    narrative = sheltered
      ? 'In the sheltered current, Mina holds the ferry steady and the passengers board with their baskets and cargo.'
      : 'The squad guides the passengers over the gangplank in single file. Everyone boards safely.';
  } else if (state.archetype === 'escort') {
    if (choiceRow.id.endsWith('tight')) quality = 82 + readiness * 2 + Math.floor(intel / 2) + variance;
    else if (choiceRow.id.endsWith('screen')) quality = 67 + readiness * 5 + intel * 2 + variance;
    else quality = 52 + readiness * 3 + intel * 2 + variance;
    quality = clamp(quality, 25, 100);
    const clientCondition = clamp(choiceRow.id.endsWith('push') ? quality + 5 : quality + 12, 0, 100);
    details = { clientCondition, safeArrival: clientCondition > 35 };
    narrative = clientCondition >= 80 ? 'The client reaches the destination in strong condition.' : clientCondition >= 50 ? 'The client arrives safely, but the final approach was rough.' : 'The client reaches the destination badly shaken and the escort is judged compromised.';
  } else if (state.archetype === 'rescue') {
    if (choiceRow.id.endsWith('methodical')) quality = 78 + intel * 3 + readiness * 2 + variance;
    else if (choiceRow.id.endsWith('split')) quality = 64 + intel * 5 + readiness * 3 + variance;
    else quality = 72 + intel * 2 + readiness * 4 + variance;
    quality = clamp(quality, 25, 100);
    const civiliansSecured = quality >= 55 ? 3 : quality >= 40 ? 2 : 1;
    details = { civiliansSecured, extractionQuality: quality };
    narrative = civiliansSecured === 3 ? 'All missing civilians are secured for extraction.' : `${civiliansSecured} of 3 civilians are secured; the rescue is incomplete.`;
  } else if (state.archetype === 'investigation') {
    if (choiceRow.id.endsWith('case')) quality = 76 + intel * 4 + readiness + variance;
    else if (choiceRow.id.endsWith('stakeout')) quality = 70 + intel * 5 + readiness * 2 + variance;
    else quality = 48 + intel * 4 + readiness * 2 + variance;
    quality = clamp(quality, 20, 100);
    const evidence = clamp(Math.round(quality / 15), 1, 8);
    details = { evidence, confidence: quality };
    narrative = evidence >= 6 ? 'The squad returns with enough evidence to support a confident conclusion.' : evidence >= 4 ? 'The evidence is useful but leaves important uncertainty.' : 'The squad acts on a thin case and returns with major unanswered questions.';
  } else if (state.archetype === 'patrol') {
    if (choiceRow.id.endsWith('full')) quality = 84 + intel * 2 + readiness * 2 + variance;
    else if (choiceRow.id.endsWith('anomaly')) quality = 72 + intel * 4 + readiness * 2 + variance;
    else quality = 62 + intel * 2 + readiness + variance;
    quality = clamp(quality, 30, 100);
    const coverage = quality >= 78 ? 4 : quality >= 58 ? 3 : 2;
    const anomaliesChecked = choiceRow.id.endsWith('anomaly') ? 2 : quality >= 80 ? 1 : 0;
    details = { coverage, anomaliesChecked };
    narrative = coverage === 4 ? 'The assigned zone is thoroughly cleared before the squad turns home.' : 'The patrol is completed, but some sectors receive only a standard check.';
  } else if (state.archetype === 'delivery') {
    if (choiceRow.id.endsWith('verify')) quality = 85 + intel * 2 + readiness * 2 + variance;
    else if (choiceRow.id.endsWith('secure')) quality = 82 + readiness * 3 + variance;
    else quality = 55 + intel * 2 + readiness * 2 + variance;
    if(mission.fieldState?.applications?.concealedCargo) quality += 8;
    quality = clamp(quality, 25, 100);
    const cargoIntegrity = clamp(quality + (choiceRow.id.endsWith('rush') ? 0 : 10), 0, 100);
    const recipientVerified = choiceRow.id.endsWith('verify') || (intel >= 4 && quality >= 70);
    details = { cargoIntegrity, recipientVerified };
    narrative = cargoIntegrity >= 85 && recipientVerified ? 'The cargo arrives intact and the recipient is positively verified.' : cargoIntegrity >= 60 ? 'The delivery is completed, but the handoff leaves some procedural concerns.' : 'The cargo or handoff is badly compromised.';
  } else {
    if (choiceRow.id.endsWith('encircle')) quality = 76 + readiness * 5 + intel * 2 + variance;
    else if (choiceRow.id.endsWith('block')) quality = 72 + intel * 5 + readiness * 2 + variance;
    else quality = 58 + readiness * 3 + intel * 2 + variance;
    quality = clamp(quality, 25, 100);
    const areaControl = quality;
    const escapeRoutesCovered = choiceRow.id.endsWith('direct') ? (quality >= 80 ? 1 : 0) : quality >= 65 ? 2 : 1;
    details = { areaControl, escapeRoutesCovered };
    narrative = escapeRoutesCovered >= 2 ? 'The squad controls the approaches before the expected confrontation begins.' : 'The opposition still has room to maneuver when the confrontation starts.';
  }

  const result = qualityResult(quality);
  return { quality, result, details, narrative };
}

export function resolveMissionObjectiveChoice(runInput, choiceId) {
  const run = ensureMissionObjectiveState(runInput);
  const mission = run?.missions?.activeMission;
  const state = mission?.objectiveState;
  if (!mission || !state || state.resolved) return { run, ok: false, reason: 'The mission objective is not awaiting a decision.' };
  const choiceRow = objectiveChoicesForRun(run).find(item => item.id === choiceId);
  if (!choiceRow) return { run, ok: false, reason: 'Unknown mission-objective choice.' };
  if (!choiceRow.available) return { run, ok: false, reason: choiceRow.unavailableReason || 'That objective approach is not currently available.' };

  const resolution = resolveByArchetype(run, choiceRow);
  const hook = relationshipHook(run, choiceRow, resolution.quality, resolution.narrative);
  const objectiveState = {
    ...state,
    ...resolution.details,
    resolved: true,
    result: resolution.result,
    quality: resolution.quality,
    choiceId: choiceRow.id,
    choiceLabel: choiceRow.label,
    narrative: resolution.narrative
  };
  const field = mission.fieldState || {};
  const log = [...(field.log || []), `OBJECTIVE: ${choiceRow.label}. ${resolution.narrative}`].slice(-30);
  const nextMission = {
    ...mission,
    objectiveState,
    relationshipHooks: hook ? [...(mission.relationshipHooks || []), hook].slice(-20) : [...(mission.relationshipHooks || [])],
    fieldState: { ...field, timeSpent: Number(field.timeSpent || 0) + choiceRow.time, log }
  };
  const nextRun = { ...run, missions: { ...run.missions, activeMission: nextMission } };
  return {
    ok: true,
    run: nextRun,
    objective: objectiveState,
    relationshipHook: hook,
    outcome: {
      label: choiceRow.label,
      narrative: resolution.narrative,
      objectiveResult: resolution.result,
      objectiveQuality: resolution.quality,
      relationshipHook: hook
    }
  };
}

export function objectiveSummary(mission) {
  const state = mission?.objectiveState;
  if (!state) return null;
  const base = {
    archetype: state.archetype,
    title: state.title,
    result: state.result,
    quality: state.quality,
    resolved: state.resolved,
    choiceLabel: state.choiceLabel,
    narrative: state.narrative,
    primaryLabel: state.primaryLabel,
    secondaryLabel: state.secondaryLabel
  };
  if (state.archetype === 'escort') return { ...base, primaryValue: `${state.clientCondition}%`, secondaryValue: state.safeArrival ? 'Arrived' : 'Compromised' };
  if (state.archetype === 'rescue') return { ...base, primaryValue: `${state.civiliansSecured}/${state.civiliansTotal}`, secondaryValue: `${state.extractionQuality}%` };
  if (state.archetype === 'investigation') return { ...base, primaryValue: `${state.evidence}/${state.evidenceTarget}`, secondaryValue: `${state.confidence}%` };
  if (state.archetype === 'delivery') return { ...base, primaryValue: `${state.cargoIntegrity}%`, secondaryValue: state.recipientVerified ? 'Verified' : 'Unverified' };
  if (state.archetype === 'suppression') return { ...base, primaryValue: `${state.areaControl}%`, secondaryValue: `${state.escapeRoutesCovered} route${state.escapeRoutesCovered === 1 ? '' : 's'}` };
  if (state.archetype === REED_CROSSING_ARCHETYPE) return {
    ...base,
    primaryValue: state.mapStatus === 'surveyed' ? 'Permanent chart' : state.mapStatus === 'detour' ? 'High-bank detour' : 'Pending',
    secondaryValue: reedFootbridgeCleared(mission) ? 'Cleared' : 'Unsecured'
  };
  if (state.archetype === FERRY_ESCORT_ARCHETYPE) return {
    ...base,
    primaryValue: state.passengerHandoff || 'Pending',
    secondaryValue: ferryLandingCleared(mission) ? 'Cleared' : 'Unsecured'
  };
  if (isCourierExtractionArchetype(state.archetype)) return {
    ...base,
    primaryValue: state.extraction ? 'Extracted at the lantern' : state.resolved ? 'Not extracted' : 'Pending',
    secondaryValue: state.extraction?.actorName || '—'
  };
  return { ...base, primaryValue: `${state.coverage}/${state.coverageTarget}`, secondaryValue: `${state.anomaliesChecked}` };
}

export function relationshipHookSummary(mission) {
  return [...(mission?.relationshipHooks || [])].map(entry => ({ ...entry }));
}

