import {herbEnemy} from './herbThreat.js';
import {checkFieldTechnique,fieldTechniqueCasters,recordFieldTechniqueUse} from './routeTechniques.js';

const opportunities = {
  survey: [
    {id:'chakra-pulse-scan', difficulty:36, detail:'Read chakra traces around the stream bend and look for an approach from cover.'},
    {id:'concealment-veil-squad', difficulty:42, detail:'Screen the caster and up to two squadmates while the rest mark a covered approach.'}
  ],
  commit: [
    {id:'looping-corridor', detail:'Set up an illusion around the stream bend. It only delays Nao’s opening turn if you begin combat from here.'}
  ]
};

function activeOpportunity(state) {
  if (!state || state.pendingFinds?.length) return null;
  const route = state.routeMap;
  if (state.stage === 'route' && !route?.outcome &&
      route?.nodes.find(node => node.id === route.active)?.event === 'herbSurvey') return 'survey';
  if (state.stage === 'survey' && !route) return 'survey';
  if (state.stage === 'commit' && state.threatRevealed && state.verifiedNeed && state.rank !== 'D') return 'commit';
  return null;
}

function optionsAt(run, mission, slot) {
  const state = mission.herb;
  if (!slot || state.fieldTechniques?.[slot] || (slot === 'survey' && state.cover)) return [];
  return opportunities[slot].flatMap(offer => {
    const casters = fieldTechniqueCasters(run, offer.id, state.actors);
    const caster = casters.find(row => row.available) || casters[0];
    if (!caster) return [];
    return [{offer, caster, id:`${mission.id}:${slot}:${state.step}:${offer.id}:${caster.id}`}];
  });
}

export function herbRouteTechniqueChoices(run) {
  const mission = run.missions?.activeMission;
  if (!mission?.herb) return [];
  return optionsAt(run, mission, activeOpportunity(mission.herb)).map(({id,offer,caster}) => ({
    id, label:caster.move.label, actorName:caster.name, available:caster.available,
    chakraCost:caster.cost, detail:offer.detail
  }));
}

function surveyResult(technique, tier, rank) {
  const cover = tier === 'strong' || tier === 'success';
  if (technique === 'chakra-pulse-scan') return {cover, text:cover
    ? rank === 'D'
      ? 'The pulse finds no active chakra nearby. The scout marks a covered approach along the sheltered bank.'
      : 'The pulse catches a signature near the open approach. The scout marks a covered route from the bank.'
    : tier === 'partial'
      ? 'Faint traces break up near the stream. The squad cannot verify a covered approach.'
      : 'The traces overlap at the bend. The scan yields no reliable approach.'};
  return {cover, text:cover
    ? 'The screened shinobi reach the sheltered bank and mark where the squad can take cover.'
    : tier === 'partial'
      ? 'Water and movement break the screen. The scout returns before marking a position.'
      : 'The veil falters in the reeds. The squad regroups on its original path.'};
}

function commitmentResult(tier) {
  const delay = {strong:20, success:10, partial:5, failed:0}[tier];
  return {delay, armed:delay>0, text:delay
    ? `The illusion is ready at the bend. If the squad commits now, Nao loses ${delay} gauge points on her opening turn.`
    : 'The landmarks remain too distinct. The illusion will give the squad no opening advantage.'};
}

export function resolveHerbRouteTechnique(run, id) {
  const mission = run.missions?.activeMission;
  const state = mission?.herb;
  const slot = activeOpportunity(state);
  const option = slot && optionsAt(run, mission, slot).find(choice => choice.id === id);
  if (!option?.caster.available) return {ok:false, run, reason:option
    ? `${option.caster.name} needs ${option.caster.cost} Chakra and must be conscious.`
    : 'This field technique is no longer available.'};

  const {offer,caster} = option;
  const seed = `${mission.id}|v180-silverleaf|${slot}|${offer.id}|${caster.id}`;
  const resistance = slot === 'commit' ? herbEnemy(state.rank).stats : null;
  const groupSize = Math.min(3,state.actors.filter(actor => actor.hp>0).length);
  const groupPenalty = offer.id === 'concealment-veil-squad' ? (groupSize-1)*4 : 0;
  const difficulty = resistance ? .55 * resistance.Resolve + .45 * resistance.Perception : offer.difficulty+groupPenalty;
  const {result:tier} = checkFieldTechnique(offer.id, caster, seed, difficulty);
  const {text,...effects} = slot === 'survey' ? surveyResult(offer.id, tier, state.rank) : commitmentResult(tier);
  const action = slot === 'commit' ? 'prepares' : 'uses';
  const narrative = `${caster.name} ${action} ${caster.move.label}. ${text}`;
  const entry = {id:offer.id, label:caster.move.label, actorId:caster.id, actorName:caster.name,
    chakraCost:caster.cost, tier, ...effects, text:narrative};
  const nextState = {
    ...state, step:state.step+1, cover:state.cover || !!effects.cover,
    actors:state.actors.map(actor => {
      if (actor.id !== caster.id) return actor;
      const chakra = actor.chakra-caster.cost;
      return {...actor, chakra, chakraRatio:chakra / Math.max(1, actor.maxChakra)};
    }),
    fieldTechniques:{...state.fieldTechniques, [slot]:entry}, log:[...state.log,narrative],
    ...(state.stage === 'route' ? {routeMap:{...state.routeMap, investigation:narrative}} : {})
  };
  const updated = {...run, missions:{...run.missions, activeMission:{...mission, herb:nextState}}};
  return {ok:true, run:recordFieldTechniqueUse(updated, caster, `${seed}|practice`), outcome:entry};
}
