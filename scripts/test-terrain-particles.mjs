import {test} from 'node:test';
import assert from 'node:assert/strict';
import {terrainParticles} from '../src/terrainParticles.js';
test('terrain particles spread in two dimensions with independent lifetimes and paths',()=>{
 for(const [terrain,kind] of [['Open Road','dust'],['Woodland','leaves'],['Deep Forest','mist'],['Riverland','water'],['Wetlands','mist'],['Rocky Hills','dust']]){
  const particles=terrainParticles(terrain,kind);
  const range=key=>Math.max(...particles.map(p=>parseFloat(p[key])))-Math.min(...particles.map(p=>parseFloat(p[key])));
  assert.ok(range('--x')>30,terrain+' horizontal spread');
  assert.ok(range('--y')>(kind==='water'?12:30),terrain+' vertical spread');
  assert.ok(new Set(particles.map(p=>p['--duration'])).size>3);
  assert.ok(new Set(particles.map(p=>p['--delay'])).size>3);
  assert.ok(range('--dy')>70);
  assert.deepEqual(terrainParticles(terrain,kind),particles,'Unrelated rerenders must not jump particle positions');
 }
});
