import {naoStory} from './naoStory.js';
export function travelDestinations(run) {
 const nao = naoStory(run);
 if (nao?.residence === 'Dawn') return [];
 if (!nao) return [];
 return [{id:'nao-camp', name:"Nao’s Camp", contact:nao,
   description:nao.stance==='Wary'?'Your last meeting ended in a fight. Her brother still needs help.':'A place to follow up on Nao and her brother.',
   available:!run?.missions?.activeMission,
   reason:run?.missions?.activeMission?'Finish or withdraw from your current assignment first.':''}];
}
