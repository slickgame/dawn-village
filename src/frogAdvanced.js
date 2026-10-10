const base={handSigns:0,tags:['Summon','Ranged'],pose:'cast'};
export const ADVANCED_SUMMON_ACTIONS={
 'SUM-003':[
  {...base,id:'numako-water-spray',label:'Water Spray',category:'Ninjutsu',type:'Ninjutsu',formula:'ninjutsu',element:'Water',cost:3,cooldown:1,targetType:'enemy',basePower:6,accuracyBase:84,bandTargets:true,maxTargets:2,area:true,description:'Select up to2 enemies in one band. Power6/Accuracy84; landed targets become Wet. Costs3 of Numako’s Chakra; CD1. No Push.'},
  {...base,id:'numako-oil-slick',label:'Oil Slick',category:'Tactics',type:'Tactics',formula:'support',effect:'oil-slick',cost:4,cooldown:0,targetType:'self',basePower:0,accuracyBase:100,description:'Choose either side and one formation band: Oil Slick for2 Numako turns. Voluntary shifts into/out add10 recovery. First damaging Fire technique landing on occupants gains15% final Fire damage against those occupants, then consumes the slick. Symmetric; no automatic Burn.'},
  {...base,id:'numako-tongue-bump',label:'Tongue Bump',category:'Taijutsu',type:'Taijutsu',formula:'taijutsu',pose:'attack',cost:0,cooldown:0,targetType:'enemy',basePower:5,accuracyBase:82,description:'Ranged Power5/Accuracy82 fallback. No status rider.'}
 ]
};
