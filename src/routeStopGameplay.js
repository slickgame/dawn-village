import { SEARCH_APPROACHES } from './catSearch.js';
import { HEALING_PALM_FIELD_PRACTICE_XP } from './fieldTechniqueLessons.js';
import { FIELD_PRACTICE_BALANCE, fieldLearners, practiceTechniques, previewFieldPractice } from './fieldPractice.js';
import { CONTROL_CROSSING_SLIP_CHANCE, FUNDAMENTALS, fundamentalChoices, previewFundamental } from './fundamentalPractice.js';
import { HAND_EXERCISES, handSignCandidates } from './handSignFieldPractice.js';
import { DROP_RATES } from './missionRewards.js';
import { availableRouteElement, routeActivityFallback } from './missionRoute.js';
import { PAIRED_INSTRUCTION_XP, pairedChoices, previewPairedPractice } from './pairedFieldPractice.js';
import { routeFieldState } from './routeFieldState.js';
import { ROUTE_RECOVERY_BALANCE, previewRouteRecovery } from './routeRecovery.js';
import { trailKnotPartners } from './trailKnotDrills.js';

const row = (label, value) => ({ label, value });
const number = value => String(Math.round(value * 1000) / 1000);
const percent = ratio => number(ratio * 100) + '%';
const displayRange = values => {
  const list = values.map(number).map(Number);
  const low = Math.min(...list), high = Math.max(...list);
  return low === high ? number(high) : number(low) + '–' + number(high);
};
const unique = values => [...new Set(values)];
const maxGain = previews => Math.max(0, ...previews.flatMap(preview =>
  (preview.changes || [preview]).map(change => change.after - change.before)));

function recoveryRows(run, adaptation) {
  const { resourceFraction, fatigue } = ROUTE_RECOVERY_BALANCE;
  const totals = { hp: 0, chakra: 0, fatigue: 0 };
  for (const result of previewRouteRecovery(run)) {
    for (const metric of result.metrics) totals[metric.resource] += metric.delta;
  }
  const gains = [
    totals.hp > 0 && '+' + totals.hp + ' HP',
    totals.chakra > 0 && '+' + totals.chakra + ' chakra',
    totals.fatigue < 0 && '−' + Math.abs(totals.fatigue) + ' fatigue',
  ].filter(Boolean);
  const squadGains = gains.length ? gains.join(' · ') + ' total.' : 'No recovery needed right now.';
  const practice = trailKnotPartners(run).length >= 2 ? ' Two deployed shinobi can also practice trail knots together.' : '';
  const squad = row('This squad', squadGains + practice);
  if (adaptation) return [
    row('Recovery instead', adaptation),
    row('Rest benefits', 'Up to ' + percent(resourceFraction) + ' max HP and chakra, rounded up, and −' + fatigue + ' fatigue per conscious shinobi.'),
    squad,
  ];
  return [
    row('HP & chakra', 'Conscious shinobi recover up to ' + percent(resourceFraction) + ' of each maximum, rounded up.'),
    row('Fatigue', 'Up to ' + fatigue + ' less per conscious shinobi.'),
    squad,
  ];
}

function fundamentals(run, mode) {
  return Object.keys(FUNDAMENTALS[mode].options).flatMap(exercise =>
    fundamentalChoices(run, mode, exercise).map(choice => previewFundamental(run, choice)).filter(result => result.ok));
}

function controlRows(run) {
  const previews = fundamentals(run, 'control');
  const learners = previews.map(p => p.costs[0]);
  const coach = previews.find(p => p.exercise === 'coached')?.costs[1];
  const value = '+' + number(maxGain(previews));
  return [
    row('Control', 'Up to ' + value + ' permanent Control for the learner. Growth limits and drill affect the gain.'),
    row('Practice cost', displayRange(learners.map(p => p.chakra)) + ' chakra · +' +
      displayRange(learners.map(p => p.fatigue)) + ' fatigue for the learner.' +
      (coach ? ' Coach: ' + coach.chakra + ' chakra · +' + coach.fatigue + ' fatigue.' : '')),
    ...(previews.some(p => p.exercise === 'crossing')
      ? [row('Crossing', percent(CONTROL_CROSSING_SLIP_CHANCE) + ' slip chance. Less Control gained, no HP loss.')] : []),
  ];
}

function aidRows(run) {
  const previews = fundamentals(run, 'aid');
  const bandage = previews.filter(p => p.exercise === 'bandage');
  const palm = previews.filter(p => p.exercise === 'medical');
  const lesson = previews.filter(p => p.exercise === 'learn');
  const healing = candidates => Math.max(...candidates.map(p => p.healing.after - p.healing.before));
  const rows = [];
  if (bandage.length) {
    const [{ supply, costs }] = bandage;
    const gain = maxGain(bandage);
    rows.push(row('First Aid Kit', 'Up to +' + healing(bandage) + ' HP' +
      (gain ? ' · up to +' + gain + ' Field Medicine' : '') +
      '. Uses ' + (supply.before - supply.after) + ' kit and adds ' + costs[0].fatigue + ' helper fatigue.'));
  }
  if (palm.length) {
    const [{ costs }] = palm;
    rows.push(row('Healing Palm', 'Up to +' + healing(palm) + ' HP · +' + HEALING_PALM_FIELD_PRACTICE_XP +
      ' technique XP. Healer spends ' + costs[0].chakra + ' chakra and adds ' + costs[0].fatigue + ' fatigue.'));
  }
  if (lesson.length) {
    const [{ costs }] = lesson;
    rows.push(row('Medical lesson', 'Up to +' + number(maxGain(lesson)) +
      ' Healing Palm learning points. ' + costs[0].chakra + ' chakra · +' + costs[0].fatigue +
      ' fatigue each, no healing.'));
  }
  return rows;
}

function throwingRows(run) {
  const previews = fundamentals(run, 'throwing');
  const drills = previews.filter(p => !p.learning);
  const lessons = previews.filter(p => p.learning);
  const available = unique(drills.map(p => p.tool));
  const costs = previews.flatMap(p => p.costs.filter(cost => cost.toolsSpent > 0));
  const paired = unique(drills.filter(p => p.relationshipChance).map(p =>
    percent(p.relationshipChance) + ' ' + p.relationshipLabel.toLowerCase()));
  const study = lessons.length ? 'Up to +' + number(maxGain(lessons)) + ' technique learning points.' : '';
  return [
    ...(drills.length ? [row('Tool familiarity', 'Up to +' + number(maxGain(drills)) +
      ' per thrower for ' + available.join(', ') + '.')] : []),
    row('Carried tools', displayRange(costs.map(cost => cost.toolsSpent)) + ' spent per thrower · +' +
      displayRange(costs.map(cost => cost.fatigue)) + ' fatigue.' +
      (lessons.length ? ' Lessons also spend chakra.' : '')),
    ...(paired.length || study ? [row(paired.length ? 'Pair drills' : 'Technique learning',
      [paired.length ? 'Chance of ' + paired.join(' or ') + '.' : '', study].filter(Boolean).join(' '))] : []),
  ];
}

function pairedRows(run, mode) {
  const previews = pairedChoices(run, mode).map(choice => previewPairedPractice(run, choice)).filter(p => p.ok);
  if (mode === 'teach') {
    const learning = previews.filter(p => p.changes.some(c => c.learning));
    const known = previews.some(p => p.changes.some(c => !c.learning));
    const { chakra, fatigue } = previews[0].costs[0];
    return [
      row('Technique development', [
        learning.length ? 'Up to +' + number(maxGain(learning)) + ' learning points.' : '',
        known ? '+' + PAIRED_INSTRUCTION_XP + ' XP for practicing a known technique.' : '',
      ].filter(Boolean).join(' ')),
      row('Lesson cost', chakra + ' chakra · +' + fatigue + ' fatigue each.'),
      row('Pairing', 'Choose a qualified teacher, learner and transferable technique.'),
    ];
  }
  const costs = previews.flatMap(p => p.costs);
  const hard = costs.filter(cost => cost.hpRisk);
  const breakthrough = previews.some(p => p.breakthroughPreview?.length);
  const teaching = previews.some(p => p.teachingPractice?.length);
  const effects = [
    maxGain(previews) ? 'Up to +' + number(maxGain(previews)) + ' Taijutsu proficiency per learner.' : '',
    teaching ? 'Can count toward teaching qualification.' : '',
    breakthrough ? 'Eligible learners may begin a new technique.' : '',
  ].filter(Boolean);
  return [
    ...(effects.length ? [row('Development', effects.join(' '))] : []),
    row('Practice cost', '+' + displayRange(costs.flatMap(cost => [cost.fatigueMin, cost.fatigue])) +
      ' fatigue · no chakra.' + (hard.length ? ' Hard bouts: ' + percent(hard[0].hitChance) +
      ' chance per student to lose ' + displayRange(hard.map(cost => cost.hpRisk)) + ' HP.' : '')),
    row('Relationships', 'Trust, cohesion or friendly rivalry may develop, depending on the pair and drill.'),
  ];
}

function handRows(run) {
  const eligible = Object.entries(HAND_EXERCISES).map(([kind, spec]) =>
    ({ kind, spec, actors: handSignCandidates(run, kind) })).filter(({ spec, actors }) => actors.length >= spec.count);
  const gain = eligible.flatMap(({ spec, actors }) => actors.map(a => Math.min(spec.gain[1], 100 - a.handSigns)));
  return [
    row('Hand-sign speed', 'Up to +' + number(Math.max(...gain)) + ' speed per participant.'),
    row('Practice cost', '+' + displayRange(eligible.flatMap(({ spec }) => spec.fatigue)) + ' fatigue · no chakra.'),
    ...(eligible.some(({ kind }) => kind === 'pair') ? [row('Relationships', 'Paired practice may build rapport.')] : []),
  ];
}

function natureRows(run) {
  const balance = FIELD_PRACTICE_BALANCE;
  const elements = availableRouteElement(run);
  const previews = elements.flatMap(element => fieldLearners(run, element).flatMap(a => [
    { mode: 'nature' }, { mode: 'learn' },
    ...practiceTechniques(run, a.id, element).map(t => ({ mode: 'known', technique: t.label })),
  ].map(choice => ({ mode: choice.mode, ...previewFieldPractice(run, { ...choice, element, actorId: a.id }) }))))
    .filter(p => p.ok);
  const growth = previews.filter(p => p.mode === 'nature');
  const learn = previews.filter(p => p.mode === 'learn');
  const technique = [
    previews.some(p => p.mode === 'known') ? '+' + balance.practiceXp + ' XP for a known technique.' : '',
    learn.length ? 'Up to +' + number(maxGain(learn)) + ' ' +
      (learn.every(p => p.research) ? 'research' : learn.some(p => p.research) ? 'learning or research' : 'learning') + ' points.' : '',
  ].filter(Boolean);
  return [
    ...(growth.length ? [row('Nature proficiency', 'Up to +' + number(maxGain(growth)) + ' for one matching affinity.')] : []),
    ...(technique.length ? [row('Technique development', technique.join(' '))] : []),
    row('Practice cost', balance.chakra + ' chakra · +' + balance.fatigue + ' fatigue for the learner.'),
  ];
}

/** A current-stop synopsis, not a resolution. It never generates loot, rolls a drill, or exposes a hidden outcome. */
export function getRouteStopGameplay(run, stop, knownFallback) {
  const state = run && routeFieldState(run);
  if (!stop?.event || !Array.isArray(state?.actors)) return [];
  const fallback = knownFallback === undefined ? routeActivityFallback(run, stop) : knownFallback;
  if (fallback?.event === 'direct') return [
    row('Activity unavailable', fallback.reason),
    row('Pass through', 'No resources or practice gained. The marked exits stay the same.'),
  ];
  if (fallback || stop.event === 'rest') return recoveryRows(run, fallback?.reason);

  switch (stop.event) {
    case 'control': return controlRows(run);
    case 'aid': return aidRows(run);
    case 'throwing': return throwingRows(run);
    case 'teach':
    case 'spar': return pairedRows(run, stop.event);
    case 'hands': return handRows(run);
    case 'element': return natureRows(run);
    case 'relationship': return [
      row('Squad bonds', 'Responses can change trust, respect, familiarity, rivalry or friction.'),
      row('Your choice', 'You can refocus the squad and leave relationships unchanged.'),
    ];
    case 'chest': return [
      row('Key cost', 'A matching key is required and spent on opening.'),
      row('Supplies', 'Contents are undisclosed. Carried supplies need pack space.'),
    ];
    case 'key': return [
      row('Team key ring', 'Collect 1 key for a matching chest. Keys do not use pack slots.'),
    ];
    case 'supplies':
    case 'herbSupplies': return [
      row('Possible supplies', percent(1 - DROP_RATES.field.None / 10000) + ' chance to find supplies. Contents are undisclosed.'),
      row('Carrying finds', state.carriedPacks ? 'Pack a find if you have space, or leave it behind.' : 'Any find joins the squad’s carried supplies.'),
    ];
    case 'herbSurvey': return [
      row('Field practice', 'Field Medicine, Survival or Reconnaissance, depending on the check.'),
      row('Mission evidence', 'Verified findings carry into the harvest. A chart remains available if identification is uncertain.'),
    ];
    case 'herbFinale': return [
      row('Harvest target', '4 verified silverleaf leaves. Leave the roots intact to preserve the patch.'),
      row('Plant identification', state.identified ? 'Silverleaf already verified.' : 'Use the clinic chart before collecting unverified leaves.'),
    ];
    case 'midpoint': return [
      row('Field practice', 'Successful checks can develop ' + SEARCH_APPROACHES.map(p => p.skill).join(', ') + '.'),
      row('Search evidence', 'Up to 3 verified clues carry to the final search. The squad gets a lure when moving on.'),
    ];
    case 'finale': return [
      row('Search decision', 'Use verified clues to choose one location. A wrong guess or no evidence fails the search.'),
    ];
    default: return [];
  }
}
