import {rngFromSeed} from './generator.js';
import {buildRoutineEncounterSpec, ensureRoutineEncounterState} from './routineEncounter.js';
import {startingDisciplines} from './startingDisciplines.js';
import {recordJoninTechniqueUse, recordStudentTechniqueUse} from './techniqueLearning.js';
import {techniqueById, techniqueByLabel} from './techniques.js';

const APPROACHES = {
  Woodland: {sound: 'an empty side trail', bend: 'a screened forest bend'},
  Riverland: {sound: 'a reed-lined bank', bend: 'the broken weir', landmarks: 8},
  'Rocky Hills': {sound: 'an empty ledge', bend: 'a zigzag cut below the ridge'},
  'Deep Forest': {sound: 'a hollow off the trail', bend: 'a turn under the cedar canopy'},
  Wetlands: {sound: 'a path behind the reeds', bend: 'a bend in the causeway'},
  'Open Road': {sound: 'a lane beside the abandoned tollhouse', bend: 'the tollhouse approach', landmarks: 12}
};

const ROUTE_TECHNIQUES = [
  {id:'distant-voice', label:'Lure the lookout aside', optionalOnly:true,
    detail: approach=>`Project a false call from ${approach.sound}. A successful lure bypasses this optional contact.`},
  {id:'looping-corridor', label:'Delay pursuit at the bend',
    detail: approach=>`Distort ${approach.bend}. A successful cast delays the lookout’s opening turn.`},
  {id:'chakra-pulse-scan', label:'Scan the next approach',
    detail: ()=> 'Read nearby Chakra traces for intelligence and warning. A weak reading can expose the caster at contact.'},
  {id:'chakra-signature-suppression', label:'Scout with a dampened signature', upkeep:2,
    detail: ()=> 'Cover the caster’s approach long enough to reconnoiter. Includes upkeep for this stretch.'},
  {id:'concealment-veil-squad', label:'Screen the squad’s approach',
    detail: ()=> 'Cover the caster and up to two squadmates while the rest keep watch. Success improves readiness.'}
];

const PREFIX = 'route-technique:';
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const stat = (stats, key) => clamp(Number(stats?.[key] ?? 50) || 0, 0, 100);

function routeOpportunity(run) {
  const mission = run?.missions?.activeMission;
  const field = mission?.fieldState;
  const node = field?.nodes?.[field.currentNodeIndex];
  const approach = APPROACHES[mission?.route?.terrain];
  if (!approach || !node || node.resolved || field.routeComplete ||
      !['travel', 'event', 'investigation'].includes(node.type) ||
      ['revealed', 'combat', 'victory', 'withdrawn', 'defeat'].includes(mission.encounterState?.status) ||
      mission.routineEncounters?.active) return null;

  const runWithRoutine = ensureRoutineEncounterState(run);
  const routine = runWithRoutine.missions.activeMission.routineEncounters;
  const patrol = routine.plan.find(contact => contact.nodeIndex === node.index + 1 &&
    !routine.resolvedIds?.includes(contact.id));
  if (!patrol) return null;
  const lookout = buildRoutineEncounterSpec(mission, patrol).enemies[0];
  return {run:runWithRoutine, mission, node, approach, patrol, lookout};
}

function routeCasters(run) {
  const j = run.jonin;
  return [
    ...(j ? [{id:'player-jonin', name:j.name || 'Jōnin', labels:j.knownTechniques || [],
      stats:j.attributes, disciplines:startingDisciplines(j), sensory:j.sensoryProficiency}] : []),
    ...(run.squad || []).map(s => ({id:s.id, name:s.name, labels:s.visible?.techniques || [],
      stats:s.hidden?.attributes, disciplines:s.hidden?.disciplineAptitudes,
      sensory:s.hidden?.specialtyAptitudes?.['Sensory Arts']}))
  ];
}

function casterPower(caster, id) {
  const {stats, disciplines} = caster;
  if (id === 'body-flicker') return .55 * stat(stats,'Agility') + .45 * stat(stats,'Control');
  if (id === 'chakra-pulse-scan') return .45 * stat(stats,'Perception') + .3 * stat(stats,'Control') +
    .15 * stat(stats,'Chakra') + .1 * Number(caster.sensory || 40);
  if (id === 'chakra-signature-suppression' || id === 'concealment-veil-squad') {
    return .45 * stat(stats,'Control') + .35 * stat(stats,'Resolve') + .2 * stat(disciplines,'Ninjutsu');
  }
  return .3 * stat(stats,'Control') + .25 * stat(stats,'Perception') +
    .15 * stat(stats,'Chakra') + .3 * stat(disciplines,'Genjutsu');
}

export function fieldTechniqueCasters(run, techniqueId, actors, {extraCost=0}={}) {
  const move = techniqueById(techniqueId);
  if (!move) return [];
  const resources = new Map(actors.map(actor=>[actor.id,actor]));
  const cost = move.cost + extraCost;
  return routeCasters(run).filter(caster=>resources.has(caster.id) &&
    caster.labels.some(label=>techniqueByLabel(label)?.id===techniqueId)).map(caster=>{
    const actor = resources.get(caster.id);
    return {...caster,move,cost,available:actor.hp>0 && actor.chakra>=cost};
  }).sort((a,b)=>casterPower(b,techniqueId)-casterPower(a,techniqueId));
}

export function checkFieldTechnique(techniqueId, caster, seed, difficulty) {
  const accuracy = caster.move.category==='Genjutsu' ? caster.move.accuracyBase : 72;
  const chance = clamp(accuracy + 1.05 * (casterPower(caster,techniqueId) - difficulty), 15, 95);
  const roll = rngFromSeed(seed)() * 100;
  const margin = chance - roll;
  const result = margin>=20 ? 'strong' : margin>=0 ? 'success' : roll<=Math.min(98,chance+12) ? 'partial' : 'failed';
  return {result,margin};
}

function choicesAt(opportunity) {
  const {run, mission, node, approach, patrol} = opportunity;
  const allies = Object.entries(mission.resources?.allies || {}).map(([id,actor])=>({...actor,id}));
  return ROUTE_TECHNIQUES.flatMap(spec=>{
    if (spec.optionalOnly && patrol.mandatory) return [];
    const candidates = fieldTechniqueCasters(run,spec.id,allies,{extraCost:spec.upkeep});
    const caster = candidates.find(candidate=>candidate.available) || candidates[0];
    if (!caster) return [];
    const {cost,move,available} = caster;
    return [{
      id:`${PREFIX}${mission.id}:${node.index}:${spec.id}:${caster.id}`,
      label:spec.label,
      detail:spec.detail(approach),
      requirement:'Field technique',
      application:true,
      available,
      unavailableReason:available ? null : `${caster.name} needs ${cost} Chakra and must be conscious.`,
      fieldChakraCost:cost,
      source:{actorId:caster.id, actorName:caster.name, source:move.label, kind:'technique'},
      move,
      caster
    }];
  });
}

export function routeTechniqueChoices(run) {
  const opportunity = routeOpportunity(run);
  if (!opportunity) return [];
  return choicesAt(opportunity).map(({move:_move,caster:_caster,...choice})=>choice);
}

function contest(opportunity, choice) {
  const {mission, node, approach, patrol, lookout} = opportunity;
  const {caster, move} = choice;
  const resistance = .55 * stat(lookout.stats,'Resolve') + .45 * stat(lookout.stats,'Perception');
  const landmarks = move.id === 'looping-corridor' ? (approach.landmarks || 0) : 0;
  const groupSize = Math.min(3,Object.values(mission.resources.allies).filter(actor=>actor.hp>0).length);
  const groupPenalty = move.id === 'concealment-veil-squad' ? (groupSize-1)*4 : 0;
  const seed = mission.hidden?.generationSeed || mission.id;
  const castSeed = `${seed}|v179-route-technique|${node.index}|${patrol.id}|${move.id}|${caster.id}`;
  return checkFieldTechnique(move.id,caster,castSeed,resistance+landmarks+groupPenalty).result;
}

function techniqueResult(opportunity, choice) {
  const tier = contest(opportunity,choice);
  const success = tier === 'strong' || tier === 'success';
  const partial = tier === 'partial';
  const {approach, patrol, lookout} = opportunity;
  const notice = 'The squad has advance warning of a hostile lookout on the next stretch.';
  const read = {tier,encounterId:patrol.id,moveId:choice.move.id,casterId:choice.caster.id};
  const outcome = {fieldTechnique:read,intel:0,readiness:0,extraTime:0,warning:null};
  switch (choice.move.id) {
    case 'distant-voice':
      read.bypass = success;
      outcome.readiness = success || partial ? 1 : 0;
      outcome.extraTime = tier==='failed' ? 1 : 0;
      outcome.warning = partial ? notice : null;
      outcome.text = success ? `The lookout follows the false call toward ${approach.sound}. The squad passes beyond the patrol before the lookout returns.`
        : partial ? 'The false call turns the lookout for a moment. The squad spots the patrol, but the route ahead is still contested.'
          : 'The lookout recognizes the false call. The squad stops to regroup before continuing.';
      break;
    case 'looping-corridor':
      read.delayTargetId = lookout.id;
      read.delayPoints = tier==='strong' ? 20 : success ? 10 : partial ? 5 : 0;
      outcome.readiness = read.delayPoints ? 1 : 0;
      outcome.warning = read.delayPoints ? notice : null;
      outcome.text = read.delayPoints ? `The lookout loses time retracing ${approach.bend}. Their first combat turn is delayed by ${read.delayPoints} gauge points.`
        : 'The lookout checks the landmarks and breaks through the illusion. The patrol keeps its pace.';
      break;
    case 'chakra-pulse-scan':
      read.certainty = success ? 'Confirmed' : partial ? 'Probable' : 'Ambiguous';
      read.exposure = partial || tier==='failed';
      outcome.intel = success ? 2 : partial ? 1 : 0;
      outcome.readiness = success ? 1 : 0;
      outcome.warning = success ? notice : null;
      outcome.text = success ? 'Confirmed: a lookout holds the next stretch. The squad records the position before moving.'
        : partial ? 'Probable: a signal along the route may belong to a lookout. The pulse briefly gives away the caster’s position.'
          : 'Ambiguous: the echoes cannot identify a reliable contact. The pulse briefly gives away the caster’s position.';
      break;
    case 'chakra-signature-suppression':
      outcome.intel = success ? 1 : 0;
      outcome.readiness = success || partial ? 1 : 0;
      outcome.text = success ? 'The dampened signature lets the caster find a sheltered approach and return with a reliable sightline.'
        : partial ? 'The scout stays out of sight long enough to signal the squad to take cover.'
          : 'The lookout notices the approach. The caster ends suppression and returns to formation.';
      break;
    case 'concealment-veil-squad':
      outcome.readiness = success ? 2 : partial ? 1 : 0;
      outcome.text = success ? 'The screened members move into cover while the others hold watch. The squad regroups in a prepared formation.'
        : partial ? 'One member’s cover breaks during the approach. The others still mark a safer place to regroup.'
          : 'The lookout sees through the veil. The squad regroups without finding an advantage.';
      break;
  }
  return outcome;
}

export function recordFieldTechniqueUse(run, caster, seed) {
  const context = {day:run.day,roll:rngFromSeed(seed)};
  const {id:actorId,move:{label:source}} = caster;
  if (actorId==='player-jonin') return {...run,jonin:recordJoninTechniqueUse(run.jonin,source,context).jonin};
  return {...run,squad:run.squad.map(student=>student.id===actorId
    ? recordStudentTechniqueUse(student,source,context).student : student)};
}

export function resolveRouteTechnique(run, id, base) {
  if (typeof id !== 'string' || !id.startsWith(PREFIX)) return null;
  const opportunity = routeOpportunity(run);
  const choice = opportunity && choicesAt(opportunity).find(row=>row.id===id);
  if (!choice?.available) return {ok:false,run,reason:choice?.unavailableReason || 'This route technique is no longer available.'};
  const baseline = base.fieldChoicesForCurrentNode(opportunity.run).find(row=>row.available && !row.requirement);
  if (!baseline) return {ok:false,run,reason:'No route transition is available.'};
  const result = base.resolveFieldChoice(opportunity.run,baseline.id);
  if (!result.ok) return result;

  const {node,patrol} = opportunity;
  const applied = techniqueResult(opportunity,choice);
  const mission = result.run.missions.activeMission;
  const field = mission.fieldState;
  const actorId = choice.source.actorId;
  const resource = mission.resources.allies[actorId];
  const chakra = resource.chakra-choice.fieldChakraCost;
  const narrative = `${choice.source.actorName} uses ${choice.source.source}. ${applied.text}`;
  const outcome = {
    choiceId:id,label:choice.label,requirement:choice.requirement,source:choice.source,
    fieldChakraCost:choice.fieldChakraCost,fieldTechnique:applied.fieldTechnique,
    intel:applied.intel,readiness:applied.readiness,time:result.outcome.time+applied.extraTime,
    warning:applied.warning,narrative
  };
  const warnings = applied.warning ? [...new Set([...(field.warnings || []),applied.warning])] : field.warnings;
  const log = [...field.log.slice(0,-1),narrative,...(applied.warning ? [`WARNING: ${applied.warning}`] : [])].slice(-24);
  const routine = mission.routineEncounters;
  const nextMission = {
    ...mission,
    resources:{...mission.resources,allies:{...mission.resources.allies,[actorId]:{...resource,chakra,chakraRatio:chakra/Math.max(1,resource.maxChakra || 1)}}},
    fieldState:{
      ...field, warnings, log, lastConsequence:outcome,
      intel:field.intel-result.outcome.intel+outcome.intel,
      readiness:field.readiness-result.outcome.readiness+outcome.readiness,
      timeSpent:field.timeSpent+applied.extraTime,
      nodes:field.nodes.map(row=>row.index===node.index?{...row,outcome}:row)
    },
    ...(applied.fieldTechnique.bypass ? {routineEncounters:{
      ...routine,
      resolvedIds:[...(routine.resolvedIds || []),patrol.id],
      history:[...(routine.history || []),{id:patrol.id,result:'avoided',nodeIndex:patrol.nodeIndex,day:run.day || 1,source:choice.move.id}].slice(-12)
    }} : {})
  };
  const updated = {...result.run,missions:{...result.run.missions,activeMission:nextMission}};
  return {...result,outcome,mission:nextMission,run:recordFieldTechniqueUse(updated,choice.caster,`${id}|practice`)};
}
