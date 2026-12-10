import assert from 'node:assert/strict';
import test from 'node:test';
import {fieldPathStages} from '../src/missionPathGraph.js';

const native = {
  fieldState: {
    currentNodeIndex: 0,
    nodes: [
      {id:'departure',label:'Dawn South Gate',resolved:false},
      {id:'flood',label:'Flood Markers',scenario:{id:'reed-flood-markers',
        baseline:{label:'Follow the high bank'},utility:[{tag:'scouting',label:'Scout the flood markers'}]}},
      {id:'objective',type:'objective',label:'Reed Footbridge'},
      {id:'return',label:'Map Room'},
    ],
  }
};

test('fixed gate leads to the declared flood approaches, which appear as noncommittable future nodes', () => {
  const graph = fieldPathStages({mission:native,choices:[{id:'chart',label:'Take the old chart',available:true}]});
  assert.equal(graph[0].nodes.length,1);
  assert.deepEqual(graph[0].nodes[0].next,['stop:flood']);
  assert.equal(graph[0].nodes[0].state,'current');
  assert.deepEqual(graph[2].nodes.map(({label,selectable,state,next})=>[label,selectable,state,next]),[
    ['Follow the high bank',false,'ahead',['stop:objective']],['Scout the flood markers',false,'ahead',['stop:objective']],
  ]);
});

test('native current branches retain distinct true and locked action ids and do not award a roadside item', () => {
  const mission=structuredClone(native);
  mission.fieldState.currentNodeIndex=1;
  mission.fieldState.nodes[0].resolved=true;
  const choices=[
    {id:'reed-flood-markers-baseline',label:'Follow the high bank',available:true},
    {id:'reed-flood-markers-scouting-0',label:'Scout the flood markers',available:false,unavailableReason:'No scout'},
    {id:'v16-cache-collect',label:'Recover a pouch',available:true},
  ];
  const before=structuredClone(mission);
  const graph=fieldPathStages({mission,choices,currentOnly:true});
  assert.deepEqual(graph.map(s=>s.id),['stop:flood','stop:flood:choices','stop:objective']);
  assert.equal(graph[0].nodes[0].state,'current');
  assert.deepEqual(graph[1].nodes.map(({choiceId,state,selectable})=>[choiceId,state,selectable]),[
    ['reed-flood-markers-baseline','available',true],['reed-flood-markers-scouting-0','blocked',true],
  ]);
  assert.equal(graph[1].nodes[1].hint,'No scout');
  assert.deepEqual(mission,before);
});

test('saved route retains the branch actually taken and objective result label, not unchosen alternatives', () => {
  const mission=structuredClone(native);
  mission.fieldState.currentNodeIndex=3;
  mission.fieldState.nodes[0].resolved=true;
  mission.fieldState.nodes[1].resolved=true;
  mission.fieldState.nodes[1].outcome={choiceId:'reed-flood-markers-baseline',label:'Follow the high bank'};
  mission.fieldState.nodes[2].resolved=true;
  mission.fieldState.nodes[2].outcome={choiceId:'reed-crossing-chart-baseline',label:'Pack the chart'};
  mission.objectiveState={resolved:true,choiceId:'m41b-objective-reed-detour',choiceLabel:'Mark a temporary detour'};
  const graph=fieldPathStages({mission});
  assert.deepEqual(graph.find(s=>s.id==='stop:flood:choices').nodes.map(n=>[n.label,n.state]),[['Follow the high bank','reached']]);
  assert.deepEqual(graph.find(s=>s.id==='stop:objective:choices').nodes.map(n=>[n.choiceId,n.label,n.state]),[['m41b-objective-reed-detour','Mark a temporary detour','reached']]);
  assert.equal(graph.at(-1).nodes[0].state,'current');
});
