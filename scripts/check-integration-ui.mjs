import assert from 'node:assert/strict';
import React from 'react';
import {renderToString} from 'react-dom/server';
import {createServer} from 'vite';
import {generateSquad} from '../src/generator.js';
import {ensureIntegratedRun} from '../src/trainingIntegration.js';
const values=new Map();
globalThis.localStorage={getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,value),removeItem:key=>values.delete(key)};
globalThis.window={matchMedia:()=>({matches:false}),innerWidth:1280};
const server=await createServer({server:{middlewareMode:true,watch:null},appType:'custom'});
try {
 const {HomeHub,TrainingPlanScreen}=await server.ssrLoadModule('/src/M2Hub.jsx');
 const {default:CombatSandbox}=await server.ssrLoadModule('/src/CombatSandbox.jsx');
 const {getJoninBattleAsset,getJoninPortrait}=await server.ssrLoadModule('/src/joninAssets.js');
 const run=ensureIntegratedRun({seed:'ui-integration',day:1,trainingBlock:0,squadNumber:28,jonin:{name:'Sensei Test',primary:'Ninjutsu',secondary:'Taijutsu',affinity:'Wind',priorities:{},specialty:'Ninja Tools'},squad:generateSquad('ui-integration')});
 const noop=()=>{};
 const hub=renderToString(React.createElement(HomeHub,{run,onTraining:noop,onSquad:noop,onBattlePreview:noop,onTitle:noop,onNavigate:{missions:noop,bingo:noop,relationships:noop,equipment:noop}}));
 for(const label of ['COMMAND MENU','Training','Bingo Book','Mission Board','Equipment'])assert.ok(hub.includes(label),label);
 assert.ok(!hub.includes('disabled=""'),'All integrated hub entries must be reachable');
 const planner=renderToString(React.createElement(TrainingPlanScreen,{run,onBack:noop,onComplete:noop}));
 assert.ok(planner.includes('training-main-shell') || planner.includes('training_main_shell'));
 const combat=renderToString(React.createElement(CombatSandbox,{run,onClose:noop}));
 assert.ok(combat.includes('m6-jonin-character-img'));
 assert.ok(combat.includes('jonin_battle_rear_idle.png'));
 assert.ok(combat.includes('m4-animated'));
 assert.equal(getJoninBattleAsset('rear','hitHeavy'),getJoninBattleAsset('rear','hitLight'));
 assert.ok(getJoninPortrait().includes('jonin_portrait_neutral'));
 console.log('Hub navigation, five-day planner, animated combat, and Jonin assets render together.');
} finally {await server.close();}
