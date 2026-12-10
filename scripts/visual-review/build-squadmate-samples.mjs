import {writeFileSync} from 'node:fs';
import {createFieldMoment, RELATIONSHIP_CHOICES, resolveFieldMoment} from '../../src/fieldRelationships.js';
import {ensureRelationshipState, relationshipEdge, relationshipRead} from '../../src/relationships.js';

const squad = [
  {id:'sumi', name:'Sumi Aven', art:'nobu', hidden:{coreTrait:'Cautious'}},
  {id:'yuzu', name:'Yuzu Kaji', art:'kiko', hidden:{coreTrait:'Reserved'}}
];
const metrics = ['trust','respect','rivalry','friction','familiarity'];
const directions = [[squad[0],squad[1]],[squad[1],squad[0]]];

function sampleRun(kind, seed) {
  const herb = {actors:squad.map(p=>({id:p.id,name:p.name,hp:100})),routeMap:{}};
  const run = ensureRelationshipState({day:3,squad,jonin:{name:'Rin'},
    missions:{activeMission:{id:'squadmate-review-'+seed,title:'Medicinal Herb Gathering',herb}}});
  if (kind === 'disagreement') run.relationships.edges['sumi=>yuzu'].friction = 48;
  return run;
}

function findSample(kind) {
  for (let seed=0; seed<200; seed++) {
    const run=sampleRun(kind,seed);
    const moment=createFieldMoment(run,'4:1');
    if (moment.kind!==kind || moment.fromId!=='sumi') continue;
    run.missions.activeMission.herb.routeMap.moment=moment;
    const outcomes={};
    for (const choice of RELATIONSHIP_CHOICES) {
      const result=resolveFieldMoment(run,{mode:choice.id});
      if (!result.ok) throw Error(result.reason);
      const changes=[];
      for (const [a,b] of directions) {
        const before=relationshipEdge(run,a.id,b.id), after=relationshipEdge(result.run,a.id,b.id);
        const stats=metrics.filter(k=>before[k]!==after[k]).map(key=>({key,before:before[key],after:after[key]}));
        if (stats.length) changes.push({from:a.id,to:b.id,stats});
      }
      outcomes[choice.id]={text:result.outcome.text,changes};
    }
    if (kind==='disagreement' && (!outcomes.natural.changes.some(d=>d.stats.some(s=>s.key==='friction'&&s.after>s.before)) || outcomes.guide.changes.length)) continue;
    if (kind==='help' && !outcomes.guide.changes.length) continue;
    const reads=directions.map(([a,b])=>{
      const edge=relationshipEdge(run,a.id,b.id);
      const read=relationshipRead(edge);
      return {from:a.id,to:b.id,overall:read.overall,trust:read.trust,friction:read.friction};
    });
    return {text:moment.text,reads,outcomes};
  }
  throw Error('A representative squad moment could not be found for '+kind);
}

const samples=Object.fromEntries(['banter','help','disagreement'].map(kind=>[kind,findSample(kind)]));
const data={choices:RELATIONSHIP_CHOICES,samples};
writeFileSync(new URL('../../public/design-reviews/squadmates/samples.js',import.meta.url),
  '// Generated from the campaign field relationship resolver. See scripts/visual-review/build-squadmate-samples.mjs.\nexport default '+JSON.stringify(data,null,2)+';\n');
