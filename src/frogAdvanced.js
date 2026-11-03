import {KAGEO_ACTIONS,GENTO_ACTIONS} from './dogAdvanced.js';
import {GAKU_ACTIONS,TETSU_ACTIONS} from './monkeyAdvanced.js';
import {SANCTUARY_ACTIONS} from './sanctuarySlug.js';
import {NURI_ACTIONS,KANNA_SUPPORT_ACTIONS} from './colonySlug.js';
import {RENGA_ACTIONS} from './renga.js';
import {MORO_ACTIONS} from './snakeAdvanced.js';
const base={handSigns:0,tags:['Summon','Ranged'],pose:'cast'};
export const ADVANCED_SUMMON_ACTIONS={
 'SUM-003':[
  {...base,id:'numako-water-spray',label:'Water Spray',category:'Ninjutsu',type:'Ninjutsu',formula:'ninjutsu',element:'Water',cost:3,cooldown:1,targetType:'enemy',basePower:6,accuracyBase:84,bandTargets:true,maxTargets:2,area:true,description:'Select up to2 enemies in one band. Power6/Accuracy84; landed targets become Wet. Costs3 of Numako’s Chakra; CD1. No Push.'},
  {...base,id:'numako-oil-slick',label:'Oil Slick',category:'Tactics',type:'Tactics',formula:'support',effect:'oil-slick',cost:4,cooldown:0,targetType:'self',basePower:0,accuracyBase:100,description:'Choose either side and one formation band: Oil Slick for2 Numako turns. Voluntary shifts into/out add10 recovery. First damaging Fire technique landing on occupants gains15% final Fire damage against those occupants, then consumes the slick. Symmetric; no automatic Burn.'},
  {...base,id:'numako-tongue-bump',label:'Tongue Bump',category:'Taijutsu',type:'Taijutsu',formula:'taijutsu',pose:'attack',cost:0,cooldown:0,targetType:'enemy',basePower:5,accuracyBase:82,description:'Ranged Power5/Accuracy82 fallback. No status rider.'}
 ]
};

ADVANCED_SUMMON_ACTIONS['SUM-004']=[
 {...base,id:'buntao-transport',label:'Great Leap Transport',category:'Tactics',type:'Tactics',formula:'support',effect:'frog-transport',cost:3,cooldown:1,targetType:'self',basePower:0,accuracyBase:100,description:'Move Buntao and up to2 selected willing conscious allies in his band to another allied band. Costs3 of his Chakra,CD1;no Formation Shift recovery. Bind,blocked boundaries and hazards still apply.'},
 {...base,id:'buntao-landing-crash',label:'Landing Crash',category:'Taijutsu',type:'Taijutsu',formula:'taijutsu',pose:'attack',cost:5,cooldown:2,targetType:'enemy',basePower:20,accuracyBase:76,bandTargets:true,bandGeometryOnly:true,frontmostBandOnly:true,maxTargets:2,area:true,landingCrash:true,fanPush:true,blockedPushDelay:10,description:'Leap to Front without Formation Shift recovery,then attack up to2 selected enemies in their frontmost occupied band. Power20/Accuracy76;landed Push one band Back,Delay10 if blocked. Costs5 of Buntao’s Chakra,CD2. Already Front is legal.'},
 {...base,id:'buntao-body-slam',label:'Heavy Body Slam',category:'Taijutsu',type:'Taijutsu',formula:'taijutsu',pose:'attack',cost:0,cooldown:0,targetType:'enemy',basePower:18,accuracyBase:80,landedDelay:10,tags:['Summon','Contact'],description:'Contact Power18/Accuracy80. Landed hit causes Delay10. No forced movement;normal Front screening.'}
];

ADVANCED_SUMMON_ACTIONS['SUM-009']=MORO_ACTIONS;

ADVANCED_SUMMON_ACTIONS['SUM-010']=RENGA_ACTIONS;

ADVANCED_SUMMON_ACTIONS['SUM-014']=NURI_ACTIONS;

ADVANCED_SUMMON_ACTIONS['SUM-015']=[...KANNA_SUPPORT_ACTIONS,...SANCTUARY_ACTIONS];
ADVANCED_SUMMON_ACTIONS['SUM-019']=GAKU_ACTIONS;
ADVANCED_SUMMON_ACTIONS['SUM-020']=TETSU_ACTIONS;
ADVANCED_SUMMON_ACTIONS['SUM-024']=KAGEO_ACTIONS;
ADVANCED_SUMMON_ACTIONS['SUM-025']=GENTO_ACTIONS;
