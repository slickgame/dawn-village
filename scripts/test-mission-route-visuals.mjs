import assert from 'node:assert/strict';
import test from 'node:test';
import { getRouteVisuals, getVisualEdgeState, getVisualExitIds } from '../src/missionRouteVisuals.js';

const point = (id, state, next, statusLabel) => ({ id, state, next, statusLabel });

function chart() {
  return [
    { id:1, nodes:[point('a','reached',['c','d']), point('b','blocked',['e'],'Not taken')] },
    { id:2, nodes:[point('c','blocked',['f'],'Recovery · Locked'), point('d','available',['g']),
      point('e','blocked',['h'],'Travel · Unreachable')] },
    { id:3, nodes:[point('f','ahead',['i']), point('g','ahead',['i']), point('h','ahead',['i'])] },
    { id:4, nodes:[point('i','ahead',[])] },
  ];
}

test('a chosen fork mutes skipped stops and cuts off only disconnected later lanes', () => {
  const stages = chart();
  const original = structuredClone(stages);
  const visuals = getRouteVisuals(stages, 2);
  assert.deepEqual(Object.fromEntries(visuals.states), {
    a:'taken', b:'skipped', c:'locked', d:'available', e:'locked',
    f:'locked', g:'upcoming', h:'locked', i:'upcoming',
  });
  assert.deepEqual([...visuals.cutOff], ['f','h']);
  assert.deepEqual(stages, original, 'presenting the chart does not mutate the saved graph');
});

test('preview and taken edges are based on actual viable exits', () => {
  const stages = chart();
  const visuals = getRouteVisuals(stages, 2);
  assert.deepEqual(getVisualExitIds(visuals, stages[0].nodes[0]), []);
  assert.deepEqual(getVisualExitIds(visuals, stages[1].nodes[0]), []);
  assert.deepEqual(getVisualExitIds(visuals, stages[1].nodes[1]), ['g']);
  assert.deepEqual(getVisualExitIds(visuals, stages[2].nodes[1]), ['i']);
  for (const [from,to,state] of [['a','c','closed'],['a','d','available'],['b','e','closed'],
    ['d','g','exit'],['g','i','future']]) {
    assert.equal(getVisualEdgeState(visuals, from, to, 'd', new Set(['g'])), state);
  }

  stages[1].nodes[1].state = 'current';
  const afterCommit = getRouteVisuals(stages, 2);
  assert.equal(afterCommit.states.get('d'), 'current');
  assert.equal(afterCommit.states.get('e'), 'skipped');
  assert.equal(getVisualEdgeState(afterCommit, 'a', 'd'), 'reached');
});

test('a departure with no known live frontier does not gray out later lanes', () => {
  const stages = chart().map(row => ({ ...row, nodes:row.nodes.map(node => ({ ...node,
    state:'ahead', statusLabel:undefined,
  })) }));
  const visuals = getRouteVisuals(stages, 1);
  assert.deepEqual([...visuals.cutOff], []);
  assert.ok([...visuals.states.values()].every(state => state === 'upcoming'));
});
