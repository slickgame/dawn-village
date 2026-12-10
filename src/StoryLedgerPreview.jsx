import React, { useMemo } from 'react';
import SquadBonds from './SquadBonds.jsx';
import { generateSquad } from './generator.js';
import { ensurePrototypeVisuals } from './geninAssets.js';
import { ensureRelationshipState } from './relationships.js';

// An opt-in display of two recorded scout reports from the Day 3 visual review.
// It is deliberately isolated from the active campaign and does not touch saves.
function reviewDayThree() {
  const seed = 'rotation-campaign-83';
  const base = ensurePrototypeVisuals({
    seed, day:3, squadNumber:1, jonin:{name:'Kaede'}, squad:generateSquad(seed)
  });
  const cast = [['Naori Kade','kaori','Kaori'], ['Mina Sol','ren','Ren'], ['Orin Rasen','kohana','Kohana']];
  const run = ensureRelationshipState({...base, squad:base.squad.map((student, index) => {
    const [name, artSetId, assetFolder] = cast[index];
    return {...student, name, visualProfile:{...student.visualProfile, libraryAssetId:artSetId, artSetId, assetFolder}};
  })});
  const [naori, mina] = run.squad;
  const missionId = `cat-v18-${seed}`;
  const mission = 'Missing Cat Recovery';
  const dispute = {
    id:`${missionId}:1:1:resolved`, type:'field-disagreement', trigger:'disagreement', positive:false,
    note:'Neither backs down. Mina Sol carries more resentment toward Naori Kade into the next part of the mission.',
    incident:'Mina Sol wanted to double-check a faded route mark. Naori Kade thought the first reading was clear. Neither likes being rushed.',
    day:1, missionId, mission, fromId:mina.id, towardId:naori.id
  };
  const key = `${mina.id}=>${naori.id}`;
  const edge = run.relationships.edges[key];
  const note = {
    id:`${missionId}:field-credit:6:0`, day:1, missionId, mission, heading:'Calico search',
    fromId:naori.id, fromName:naori.name, towardId:mina.id, towardName:mina.name,
    fromContribution:'Naori Kade got the shopkeeper’s account of the sighting.',
    towardContribution:'Mina Sol traced the cat’s pawprints.',
    findings:[
      {action:'witness', actorId:naori.id, text:'Naori Kade records a reliable clue. “She slipped behind the fish shop and disappeared through a shutter.”'},
      {action:'prints', actorId:mina.id, text:'Mina Sol records a reliable clue. Dry fish scales cling to the pawprints near a dark doorway.'}
    ],
    creditedIds:[mina.id], writtenText:'Calico search · All verified findings credited to Mina Sol.'
  };
  return {...run, relationships:{ ...run.relationships, fieldCreditNotes:[note], edges:{...run.relationships.edges,
    [key]:{...edge, memories:[...(edge.memories || []), dispute], openDisagreements:[dispute]}
  }}};
}

export default function StoryLedgerPreview() {
  const run = useMemo(reviewDayThree, []);
  return <SquadBonds run={run} initialView="stories" onClose={() => window.location.assign(import.meta.env.BASE_URL)}/>;
}
