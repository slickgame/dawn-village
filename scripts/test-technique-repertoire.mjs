import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  defaultTechniqueFavorites, readTechniqueFavorites, shortTechniqueReason, techniqueRepertoirePage,
  techniqueTargetReadout, toggleTechniqueFavorite, writeTechniqueFavorites
} from '../src/techniqueRepertoire.js';

const rows = Array.from({length: 15}, (_, index) => ({
  id: 't' + index, tab: index % 2 ? 'Taijutsu' : 'Ninjutsu', disabled: index % 3 === 0
}));

test('full repertoire shows six ordered records and paginates by discipline', () => {
  const browse = (discipline, page) => techniqueRepertoirePage(rows, { view: 'full', discipline, page });
  assert.equal(browse(null, 0).rows.length, 6);
  assert.deepEqual(browse(null, 1).rows.map(a => a.id), ['t6','t7','t8','t9','t10','t11']);
  assert.equal(browse(null, 99).pageIndex, 2);
  assert.deepEqual(browse('Ninjutsu', 1).rows.map(a => a.id), ['t12','t14']);
  assert.equal(browse('Taijutsu', 0).total, 7);
  assert.equal(browse('Ninjutsu', 0).rows[0].disabled, true, 'unavailable records stay in position');
});

test('favorites follow pin order with no lockout or forced replacements', () => {
  const ids = ['t14','t0','not-currently-equipped'];
  const page = (favoriteIds) => techniqueRepertoirePage(rows,{favoriteIds});
  assert.deepEqual(page(ids).rows.map(a => a.id), ['t14','t0']);
  assert.deepEqual(page([]).rows, []);
  assert.deepEqual(toggleTechniqueFavorite(ids,'t0'), ['t14','not-currently-equipped']);
  assert.deepEqual(toggleTechniqueFavorite(ids,'t1'), [...ids,'t1']);
  assert.deepEqual(defaultTechniqueFavorites([{id:'t0'}, {id:'wind-blade'}, {id:'straight-punch'}]), ['straight-punch','wind-blade','t0']);
});

test('preference isolation distinguishes actors, campaigns, and an intentionally empty list', () => {
  const values = new Map();
  const storage = { getItem: key => values.get(key), setItem: (key,value) => values.set(key,value) };
  writeTechniqueFavorites(storage,'campaign-1','ren',[]);
  writeTechniqueFavorites(storage,'campaign-1','aya',['first']);
  writeTechniqueFavorites(storage,null,'ren',['preview-only']);
  assert.deepEqual(readTechniqueFavorites(storage,'campaign-1','ren'),[]);
  assert.deepEqual(readTechniqueFavorites(storage,'campaign-1','aya'),['first']);
  assert.equal(readTechniqueFavorites(storage,'campaign-2','ren'),null);
  assert.equal(values.size,2);
});

test('visible range labels distinguish area aim, adjacency and support targets', () => {
  assert.deepEqual(techniqueTargetReadout({targetType:'enemy',formula:'taijutsu'}),{label:'Range',value:'1 tile',kind:'adjacent'});
  assert.equal(techniqueTargetReadout({targetType:'enemy',chartedArea:true,chartedRange:4}).label,'Aim range');
  assert.equal(techniqueTargetReadout({targetType:'ally'}).value,'Ally');
  assert.equal(shortTechniqueReason('This technique’s formation rules are not yet mapped to this battlefield.'),'Not supported on this map');
});
