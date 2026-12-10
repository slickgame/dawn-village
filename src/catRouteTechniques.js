import {catKey,CAT_TYPE} from './catMission.js';
import {CAT_LOCATIONS} from './catSearch.js';
import {checkFieldTechnique,fieldTechniqueCasters,recordFieldTechniqueUse} from './routeTechniques.js';

const pulse = {
  id:'chakra-pulse-scan',
  title:'Scan the market’s quiet edges',
  detail:'Spend one investigation attempt to read a signature away from the crowd.'
};
const flicker = {
  id:'body-flicker',
  title:'Reach the sheltered ridge',
  detail:'Cross an intact ledge in 5 minutes. A secure basket position helps the next gentle reach.'
};

const scanClues = {
  roof:'One moving signature holds above the street, away from the shade and the foot traffic.',
  drain:'A moving signature lingers under the footbridge, near the shaded irrigation channel.',
  store:'A moving signature lingers behind a closed shutter, away from the water and street traffic.'
};

function catTechniqueOpportunity(run) {
  const mission = run.missions?.activeMission;
  const cat = mission?.cat;
  const plan = cat?.searchPlan;
  if (mission?.engine !== CAT_TYPE || !plan || cat.pendingFinds?.length) return null;

  const route = cat.routeMap;
  if (cat.stage === 'route' && !route?.outcome &&
      route?.nodes.some(node=>node.id === route.active && node.event === 'midpoint') &&
      plan.visited.length < 3 && !plan.visited.includes(pulse.id)) return pulse;

  if (cat.stage === 'recovery' && !cat.mutation && plan.found && plan.chosen === 'roof' &&
      !cat.position && !cat.used?.includes('reach') && !cat.used?.includes(flicker.id)) return flicker;

  return null;
}

export function catRouteTechniqueKey(run) {
  const mission = run.missions?.activeMission;
  return mission?.cat ? `${mission.id}|${mission.cat.routeMap?.active || ''}|${catKey(mission.cat)}` : null;
}

export function catRouteTechniqueChoices(run) {
  const opportunity = catTechniqueOpportunity(run);
  if (!opportunity) return [];
  const {actors} = run.missions.activeMission.cat;
  return fieldTechniqueCasters(run,opportunity.id,actors).map(caster=>({...opportunity,caster}));
}

export function resolveCatRouteTechnique(run, id, casterId, expectedKey) {
  const bad = reason=>({ok:false,run,reason});
  if (expectedKey !== catRouteTechniqueKey(run)) return bad('This Cat route decision has already changed.');
  const choice = catRouteTechniqueChoices(run).find(row=>row.id === id && row.caster.id === casterId);
  if (!choice?.caster.available) return bad('Choose a conscious ninja who knows the technique and has enough Chakra.');

  const mission = run.missions.activeMission;
  const cat = structuredClone(mission.cat);
  const {caster} = choice;
  const scan = id === pulse.id;
  const difficulty = scan ? mission.rank === 'C' ? 63 : 56 : 45;
  const seed = `${mission.id}|cat-field-v180|${cat.routeMap?.active || cat.stage}|${id}|${casterId}`;
  const check = checkFieldTechnique(id,caster,seed,difficulty);
  const succeeded = check.result === 'success' || check.result === 'strong';
  let effect;
  if (scan) {
    const plan = cat.searchPlan;
    const location = CAT_LOCATIONS.find(place=>place.id === plan.location);
    plan.visited.push(id);
    if (succeeded && location) {
      effect = scanClues[location.id];
      plan.clues.push({source:caster.move.label,text:location.facts.join(', '),narrative:effect});
    } else {
      effect = check.result === 'partial'
        ? 'A faint trace fades into the market traffic before the squad can place it. No reliable clue.'
        : 'Passing signatures overlap across the lanes. No reliable clue.';
    }
  } else {
    cat.minutes += 5;
    if (succeeded) {
      cat.position = true;
      effect = 'The caster crosses the intact ledge and sets down the basket along the stable ridge. The next gentle reach has better footing.';
    } else {
      effect = 'The caster slows at the end of the covered ledge and keeps the basket back. The squad still has its usual recovery approaches.';
    }
  }

  cat.actors.find(actor=>actor.id === casterId).chakra -= caster.cost;
  const text = `${caster.name} uses ${caster.move.label}. ${effect}`;
  if (scan) cat.routeMap.investigation = text;
  cat.used = [...(cat.used || []),id];
  cat.step++;
  cat.log.push({action:id,actorId:casterId,technique:caster.move.label,chakraSpent:caster.cost,check,text});
  const next = {...run,missions:{...run.missions,activeMission:{...mission,cat}}};
  return {ok:true,run:recordFieldTechniqueUse(next,caster,`${seed}|practice`)};
}
