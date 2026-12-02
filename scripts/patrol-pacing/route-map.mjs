import {catContract} from '../../src/catMission.js';
import {herbContract} from '../../src/herbMission.js';
import {createMissionRoute} from '../../src/missionRoute.js';

// Structural availability, not a player simulation. Consider every legal
// path through each packed (v45) route map.
const size = 1024;
const seeds = Array.from({length:size}, (_,i) => 'pacing-map-' + String(i).padStart(4, '0'));
const ranges = (nodes, where) => {
  const byId = new Map(nodes.map(n => [n.id,n]));
  const saved = new Map();
  const visit = n => {
    if (saved.has(n.id)) return saved.get(n.id);
    const count = where(n) ? 1 : 0;
    const next = n.next.map(id => visit(byId.get(id)));
    const out = next.length
      ? [count + Math.min(...next.map(p => p[0])),count + Math.max(...next.map(p => p[1]))]
      : [count,count];
    saved.set(n.id,out);
    return out;
  };
  const all = nodes.filter(n => n.stage === 1).map(visit);
  return [Math.min(...all.map(p => p[0])),Math.max(...all.map(p => p[1]))];
};
const orderedRestStory = nodes => {
  const byId = new Map(nodes.map(n => [n.id,n]));
  const cache = new Map();
  const visit = (n,pastRest) => {
    const key = n.id+':'+pastRest;
    if (cache.has(key)) return cache.get(key);
    const can = Boolean(pastRest && n.event === 'relationship' ||
      n.next.some(id => visit(byId.get(id),pastRest || n.event === 'rest')));
    cache.set(key,can);
    return can;
  };
  return nodes.filter(n => n.stage===1).some(n => visit(n,false));
};
const audit = (kind, contract) => {
  const values = {
    total:size, anyStoryPath:0, everyPathHasStory:0, anyPathWithTwo:0, earlyStoryPath:0,
    lateStoryPath:0, restBeforeStoryPath:0, forcedZeroStory:0, maxFrequency:{},
  };
  for (const seed of seeds) {
    const run = {seed,missions:{history:[]}};
    const {nodes} = createMissionRoute(contract(run).id,kind,{treasure:true,fundamentals:true});
    const story = n => n.event === 'relationship';
    const [minimum,maximum] = ranges(nodes,story);
    values.anyStoryPath += Number(maximum>0);
    values.everyPathHasStory += Number(minimum>0);
    values.anyPathWithTwo += Number(maximum>=2);
    values.earlyStoryPath += Number(ranges(nodes,n => story(n)&&n.stage<6)[1]>0);
    values.lateStoryPath += Number(ranges(nodes,n => story(n)&&n.stage>6)[1]>0);
    values.restBeforeStoryPath += Number(orderedRestStory(nodes));
    values.forcedZeroStory += Number(maximum===0);
    values.maxFrequency[maximum] = (values.maxFrequency[maximum] ?? 0) + 1;
  }
  return values;
};
process.stdout.write(JSON.stringify({cat:audit('cat',catContract),herb:audit('herb',herbContract)},null,2)+'\n');
