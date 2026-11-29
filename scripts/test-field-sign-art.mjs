import assert from 'node:assert/strict';
import {test} from 'node:test';
import {fieldSignArtFor} from '../src/fieldSignArt.js';
import {PROTOTYPE_VISUAL_ORDER} from '../src/geninAssets.js';

test('all nine saved Genin appearances resolve corrected hand art independently of display names',()=>{
 assert.equal(PROTOTYPE_VISUAL_ORDER.length,9);
 for(const artId of PROTOTYPE_VISUAL_ORDER){
  const student={id:'chosen-student',name:'Unrelated Generated Name',visualProfile:{artSetId:artId}};
  const result=fieldSignArtFor({squad:[student]},student.id);
  assert.equal(result.artId,artId);
  assert.equal(result.pose,`/images/hand-sign-practice/v247/poses/${artId}.webp`);
  assert.ok(result.portrait?.startsWith('/assets/genin/'));
  assert.deepEqual(result.sources,[result.pose,result.portrait]);
  assert.deepEqual(fieldSignArtFor({squad:[{...student,name:'Another Generated Name'}]},student.id),result,'renaming a character cannot change their appearance');
 }
});

test('Jōnin uses the corrected Jōnin pose and the existing neutral portrait fallback',()=>{
 const result=fieldSignArtFor({squad:[]},'player-jonin');
 assert.equal(result.artId,'jonin');
 assert.equal(result.pose,'/images/hand-sign-practice/v247/poses/jonin.webp');
 assert.match(result.portrait,/jonin_portrait_neutral(?:-[A-Za-z0-9_]+)?\.png$/);
 assert.deepEqual(result.sources,[result.pose,result.portrait]);
});

test('legacy saved library keys retain the matching appearance and portrait fallback',()=>{
 const run={squad:[{id:'legacy-student',name:'A Different Name',visualProfile:{libraryAssetId:'nobu'}}]};
 const result=fieldSignArtFor(run,'legacy-student');
 assert.equal(result.artId,'nobu');assert.match(result.pose,/\/poses\/nobu\.webp$/);
 assert.match(result.portrait,/Nobu.*nobu_portrait_neutral\.png$/);
});

test('unknown appearances never borrow another character pose from their name',()=>{
 const result=fieldSignArtFor({squad:[{id:'unknown-student',name:'Nobu',visualProfile:{artSetId:'unregistered-art'}}]},'unknown-student');
 assert.equal(result.pose,null);assert.deepEqual(result.sources,[]);
 assert.deepEqual(fieldSignArtFor({squad:[]},'not-deployed').sources,[]);
});
