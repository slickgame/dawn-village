import {clearColonyMarkers} from './colonySlug.js';
// Stable public API: mission state/catalogue stay in the unchanged core;
// only the explicitly migrated C-rank actor command metadata is added here.
import * as core from './summoningCore.js';
import { upgradeCActor, upgradeCState } from './summonCCommands.js';
export * from './summoningCore.js';
export {ADVANCED_SUMMON_ACTIONS} from './frogAdvanced.js';
export { C_RANK_SUMMON_ACTIONS } from './summonCCommands.js';
export function summonActorFromState(...args) {
  return upgradeCActor(core.summonActorFromState(...args));
}
export function callSummonIntoBattle(...args) {
  const out = core.callSummonIntoBattle(...args);
  if (!out.ok) return out;
  const state = upgradeCState(['SUM-014','SUM-015'].includes(out.actor.summonId)?clearColonyMarkers(out.state,out.actor.id):out.state);
  if(out.actor.summonId==='SUM-025')state.combatants.find(a=>a.id===out.actor.id).packGuard=null;
  if(out.actor.summonId==='SUM-015')state.combatants.find(a=>a.id===out.actor.id).sanctuaryWard=null;
  return { ...out, state, actor: state.combatants.find(a => a.id === out.actor.id) };
}

