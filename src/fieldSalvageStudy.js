// Only the disposable route preview imports this study. Never use these
// fixed samples as campaign drops or as weights for the victory roll.
import {fieldSalvageScene} from './fieldSalvage.js';

export const fieldSalvageStudy = {
  a:{label:'Field Pair',
    cat:{'first-aid-kit':1,'smoke-bomb':1},
    herb:{'stabilizing-salve':1,'field-medicine':1}},
  b:{label:'Stocked Kit',
    cat:{'first-aid-kit':1,'chakra-ration':2},
    herb:{'stabilizing-salve':1,'concentrated-ration':2}},
  c:{label:'Quick Recovery',
    cat:{'smoke-bomb':1},
    herb:{'field-medicine':1}},
};

// Substitute the already-pending physical victory find in the sample.
// Preserve its identity and leave all other rewards and mission state alone.
export function applyFieldSalvageStudy(run,contract,caseId) {
  if (!Object.hasOwn(fieldSalvageStudy,caseId) || !['cat','herb'].includes(contract)) return run;
  const mission=run.missions?.activeMission, state=mission?.[contract], original=state?.pendingFinds?.[0];
  if (!fieldSalvageScene(mission,original) || !Object.values(original.items||{}).some(n=>n>0)) return run;
  const study=fieldSalvageStudy[caseId], items={...study[contract]};
  const label=caseId.toUpperCase()+' · '+study.label;
  const find={...original,items,label,salvagePlaytest:label};
  const loot=state.loot.map(receipt=>receipt.id===find.id&&receipt.status==='pending'
    ? {...receipt,label:label+' (awaiting collection)',offeredItems:{...items}} : receipt);
  return {...run,missions:{...run.missions,activeMission:{...mission,[contract]:{
    ...state,pendingFinds:[find,...state.pendingFinds.slice(1)],loot,
  }}}};
}
