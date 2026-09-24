import test from 'node:test';
import assert from 'node:assert/strict';
import {travelDestinations} from '../src/travel.js';
test('camp is discovered from saved contact, without modifying progress',()=>{assert.deepEqual(travelDestinations({}),[]);const run={missionContacts:{nao:{stance:'Wary',brotherTreatment:'No dose verified'}}};const before=JSON.stringify(run),[d]=travelDestinations(run);assert.equal(d.id,'nao-camp');assert.equal(d.available,true);assert.match(d.description,/fight/);assert.equal(JSON.stringify(run),before);assert.deepEqual(travelDestinations(JSON.parse(before)),[d]);});
test('active assignments block access and cooperative contacts retain treatment',()=>{const run={missions:{activeMission:{id:'active'}},missionContacts:{nao:{stance:'Cooperative',brotherTreatment:'Partial dose delivered'}}};const [d]=travelDestinations(run);assert.equal(d.available,false);assert.equal(d.contact.brotherTreatment,'Partial dose delivered');});
