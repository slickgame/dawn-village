import {cocoonEligible} from './sanctuarySlug.js';
import { isSummonSupport, supportPlan } from './summonSupport.js';
import { isCCommand, cCommand, cTargetable } from './summonCCommands.js';
import { isPhysicalSummonControl, previewPhysicalSummonControl } from './summonPhysicalControl.js';
import { previewSummonControl, C_RANK_CONTROL_RULES } from './summonControl.js';
import { formationPlanForAction } from './formation.js';

export function summonMenuActions(actor, actions) {
  return actor?.kind === 'summon' ? actions.map(a => ({ ...a, menu: 'Fight', tab: 'Summon' })) : actions;
}
export function summonTargetReason(state, actor, actionId, target) {
  const support=actor?.actions?.find(a=>a.id===actionId);
  if(support?.effect==='sanctuary-ward')return null;
  if(support?.effect==='sanctuary-cocoon')return cocoonEligible(actor,target)?null:'Requires a living 0-HP ally not previously cocooned this encounter.';
  if(isSummonSupport(support)&&!supportPlan(actor,target,support,state))return 'Requires an eligible conscious ally, correct band, and an open movement path where needed.';
  if(isSummonSupport(support))return null;
  if (!isCCommand(actor, actionId)) return null;
  if (!target) return 'Choose a target.';
  if (isPhysicalSummonControl(actor, actionId)) {
    const p = previewPhysicalSummonControl(state, actor.id, actionId, target.id);
    return p.legal ? null : p.reason;
  }
  const action = cCommand(actor, actionId);
  if (action.effect === 'summon-control') {
    const p = previewSummonControl(state, actor.id, actionId, target.id);
    return p.legal ? null : p.reason;
  }
  if (!cTargetable(target) || target.side === actor.side) return 'Choose a conscious, visible enemy.';
  const p = formationPlanForAction(state, actor, action, target);
  return p.legal ? null : p.reason;
}
export const chanceText = value => `${Number(Number(value).toFixed(2))}%`;
export function chanceRows(preview) {
  if (!preview) return [];
  if (preview.applicationChance != null) return [
    { label: 'Application after delivery', value: chanceText(preview.applicationChance) },
    { label: 'Overall application', value: chanceText(preview.overallApplicationChance) }
  ];
  if (preview.action?.effect === 'summon-control' && !preview.followUpTargetId) return [];
  return preview.hitChance == null ? [] : [{ label: preview.followUpTargetId ? 'Strike hit chance' : 'Hit chance', value: chanceText(preview.hitChance) }];
}

export function summonRange(command) {
  return C_RANK_CONTROL_RULES[command?.id]?.range || (command?.tags?.includes('Contact') ? 'Contact' : command?.tags?.includes('Ranged') ? 'Ranged' : command?.tags?.includes('Reach') ? 'Reach' : command?.targetType === 'self' ? 'Self' : 'Ally');
}

