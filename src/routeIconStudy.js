// The icon study is loaded only by the preview. It must not become the
// registry used by saves, missions, or the live route map.
import { trainingMotifs } from './routeIconMotifsTraining.js';
import { fieldMotifs } from './routeIconMotifsField.js';
import { routeWaypointArt } from './routeWaypointIcons.js';

const waypoint = name => `/images/field-dispatch/nodes/${name}.webp`;
const cel = name => `/images/mission-debrief/cel-icons/${name}.webp`;
const study = (id, label, group, current) => Object.freeze({ id,label,group,current });
export const ROUTE_ICON_STUDY = Object.freeze([
  study('hands','Hand signs','Training',waypoint('hands')),
  study('teach','Squad instruction','Training',waypoint('instruction-mentor-student')),
  study('element','Nature practice','Training',waypoint('nature')),
  study('spar','Paired sparring','Training',waypoint('spar')),
  study('control','Chakra control','Training',waypoint('chakra-water-step')),
  study('throwing','Throwing practice','Training',waypoint('throwing')),
  study('training','Scouting drill','Training',cel('compass')),
  study('field-event','Field Event','Field stops',cel('scroll')),
  study('rest','Recovery','Field stops',waypoint('recovery-resting-hearth')),
  study('relationship','Squad moment','Field stops',waypoint('squad')),
  study('aid','First aid','Field stops',waypoint('first-aid')),
  study('skirmish','Skirmish','Field stops','/images/field-dispatch/nodes/skirmish-crossed-kunai.svg'),
  study('supplies','Search for supplies','Supplies & records',waypoint('supplies')),
  study('herbSupplies','Gatherer’s shelter','Supplies & records',waypoint('supplies')),
  study('chest','Treasure chest','Supplies & records',waypoint('loot')),
  study('key','Loose key','Supplies & records',waypoint('key')),
  study('bypass','Travel record','Supplies & records',cel('map')),
  study('checkpoint','Mission checkpoint','Checkpoints',cel('gate')),
  study('finale','Return checkpoint','Checkpoints',cel('gate')),
  study('catSurvey','Cat clues','Checkpoints',waypoint('cat-survey')),
  study('catFinale','Find the Calico','Checkpoints',waypoint('cat-finale')),
  study('herbSurvey','Silverleaf survey','Checkpoints',waypoint('survey')),
  study('herbFinale','Silverleaf harvest','Checkpoints',waypoint('harvest')),
]);
const byId = new Map(ROUTE_ICON_STUDY.map(row => [row.id,row]));

const checkpointMotifs = {
  checkpoint: `
    <path d="M13 78q17-8 32-2l13-2 21 7-28 4z" fill="var(--shade)" opacity=".64"/>
    <path d="M41 15q5-4 12-1l4 6-1 59-13 4-5-4z" fill="var(--earth)" stroke="var(--ink)" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="m49 17 4 2-2 60-7 2 1-57z" fill="var(--darkwarm)"/>
    <path d="m19 27 40-8 19 8-10 17-51 7-5-12z" fill="var(--metal)" stroke="var(--ink)" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="m15 39 57-9-5 12-48 7z" fill="var(--navy)"/>
    <path d="m21 35 34-7" fill="none" stroke="var(--light)" stroke-width="2" stroke-linecap="round" class="icon-detail"/>
    <path d="m41 55 31-4 8 10-12 12-36 4-11-9z" fill="var(--warm)" stroke="var(--ink)" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="m28 70 48-10-8 10-34 5z" fill="var(--darkwarm)"/>
    <circle cx="46" cy="40" r="3" fill="var(--ink)"/><circle cx="48" cy="65" r="3" fill="var(--ink)"/>`,
  finale: `
    <path d="M12 79h72l-5 7H17z" fill="var(--shade)"/>
    <path d="m18 43 15-1-2 39-13 1zm46-1 14 1 2 39-14-1z" fill="var(--earth)" stroke="var(--ink)" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="m26 48 6 1-3 30-5 2zm42 0 6 2 4 29-6 1z" fill="var(--darkwarm)"/>
    <path d="M14 41q15-9 18-21b17 2 31-4 31-4q8 16 22 23l-7 9q-26 3-63 2L9 46z" fill="var(--navy)" stroke="var(--ink)" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M16 43q31 2 62-4l-3 6-57 3z" fill="var(--teal)"/>
    <path d="M34 20q18 0 27-4l4 4q-18 5-34 4z" fill="var(--metal)"/>
    <path d="M31 35q4-5 6-10m5 9 6-10m5 9 5-11m6 11-4-12" fill="none" stroke="var(--ink)" stroke-width="1.9" stroke-linecap="round" class="icon-detail"/>
    <path d="M44 48h11l1 12-6 7-7-6z" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.4"/>
    <path d="m46 56 7-2-3 7z" fill="var(--warm)"/>`,
  catSurvey: `
    <path d="M16 22q20 2 39-4l10 8 5 41-18 2-15 9-23-4-3-8z" fill="var(--paper)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>
    <path d="M36 26v39l-6 11-14-3-3-7 6-37z" fill="var(--warm)" opacity=".56"/>
    <path d="m18 46 11-8m-11 18 12-7m-7 17 9-5" fill="none" stroke="var(--earth)" stroke-width="2.3" stroke-linecap="round" class="icon-detail"/>
    <path d="m59 61 8-7 18 18q5 7-3 11l-7-1z" fill="var(--earth)" stroke="var(--ink)" stroke-width="3.2"/>
    <circle cx="53" cy="43" r="23" fill="var(--navy)" stroke="var(--ink)" stroke-width="3.3"/>
    <circle cx="53" cy="43" r="18" fill="var(--light)" stroke="var(--metal)" stroke-width="2.3"/>
    <path d="M47 53q-7-4 0-10 6-7 12-1 9 6 2 11-4-3-8 0z" fill="var(--ink)"/>
    <ellipse cx="43" cy="39" rx="3.2" ry="4.5" transform="rotate(-24 43 39)" fill="var(--ink)"/>
    <ellipse cx="51" cy="33" rx="3" ry="4.5" fill="var(--ink)"/>
    <ellipse cx="59" cy="35" rx="3" ry="4.3" transform="rotate(19 59 35)" fill="var(--ink)"/>
    <path d="m39 32 7-6m20 41 8 7" fill="none" stroke="var(--paper)" stroke-width="2.3" stroke-linecap="round" class="icon-detail"/>`,
  catFinale: `
    <path d="M17 70q0 15 16 14 19 0 18-10 0-4-6-5" fill="none" stroke="var(--ink)" stroke-width="13" stroke-linecap="round"/>
    <path d="M17 70q0 15 16 14 19 0 18-10 0-4-6-5" fill="none" stroke="var(--darkwarm)" stroke-width="8" stroke-linecap="round"/>
    <path d="M39 72q-6-10-1-23L32 19q-1-4 3-3l16 11 12-1 14-12q4-4 4 2l-3 25q5 10-1 23-3 7-11 7l5 10-22 3z" fill="var(--paper)" stroke="var(--ink)" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="m35 19 16 12 7 13-13 10-7-10zm43-3-3 27-9 4-4-14z" fill="var(--warm)"/>
    <path d="M38 58q8 9 24 10l-1 12-12 2-9-11zm35-27 5 10-2 13-7-3z" fill="var(--shade)"/>
    <path d="m42 45 8 2m11 3 8-2m-15 5 3 3 3-3m-3 3-2 4" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="m34 52-5-1m6 6-6 2m43-6 5-1" fill="none" stroke="var(--ink)" stroke-width="1.5" stroke-linecap="round" class="icon-detail"/>
    <path d="M55 68q7 3 16-3" fill="none" stroke="var(--red)" stroke-width="3" stroke-linecap="round"/>`,
  herbSurvey: `
    <path d="M19 63 14 24q-1-4 4-4l40-6 15 8 9 52-10 8-53 3z" fill="var(--paper)" stroke="var(--ink)" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="m63 19 8 5 9 50-8 6-50 3-1-9 47-3z" fill="var(--darkwarm)"/>
    <path d="M23 28 55 23m-29 50 28-3" fill="none" stroke="var(--earth)" stroke-width="2.3" stroke-linecap="round" class="icon-detail"/>
    <path d="M34 61q-12-33 29-28-5 31-29 28z" fill="var(--green)" stroke="var(--ink)" stroke-width="2.9" stroke-linejoin="round"/>
    <path d="M61 36q-6 26-25 24l10-12z" fill="var(--teal)"/>
    <path d="m30 65 24-21m-13 11 11 1m-7-5 1-6" fill="none" stroke="var(--light)" stroke-width="2.2" stroke-linecap="round"/>
    <path d="m66 62 11-10 9 8-12 10z" fill="var(--red)" stroke="var(--ink)" stroke-width="2.1"/>`,
  herbFinale: `
    <path d="M42 84q5-25 25-51M57 85Q49 55 31 28M51 84q6-35 0-62" fill="none" stroke="var(--ink)" stroke-width="8" stroke-linecap="round"/>
    <path d="M42 84q5-25 25-51M57 85Q49 55 31 28M51 84q6-35 0-62" fill="none" stroke="var(--earth)" stroke-width="4" stroke-linecap="round"/>
    <path d="M45 53Q19 49 15 19q26-1 30 34zm7-13q-15-17-1-31 16 19 1 31zm6 18q-1-33 25-37 3 26-25 37z" fill="var(--green)" stroke="var(--ink)" stroke-width="3.1" stroke-linejoin="round"/>
    <path d="M17 23q17 9 25 28-21-5-25-28zm34-11q11 18 1 24l-3-13zm30 13q-3 23-21 30l9-13z" fill="var(--teal)"/>
    <path d="m24 29 15 17m12-27 1 9m21 6-12 18" fill="none" stroke="var(--light)" stroke-width="2.1" stroke-linecap="round" class="icon-detail"/>
    <path d="m25 60 14-5 11 9 11-5 13 13-10 6-13-9q-1 11-9 12l-8-4 8-10z" fill="var(--red)" stroke="var(--ink)" stroke-width="2.9" stroke-linejoin="round"/>
    <path d="m42 65 10 1-7 8" fill="none" stroke="var(--paper)" stroke-width="2" stroke-linecap="round"/>`,
};

const motifs = {...trainingMotifs,...fieldMotifs,...checkpointMotifs};
const palette = {
  props:{ink:'#171a24',metal:'#91a0a3',paper:'#ead2a5',warm:'#d99753',darkwarm:'#8e503d',skin:'#eeb484',
    earth:'#91643e',teal:'#69aab0',navy:'#2d4864',red:'#b95043',green:'#9aa065',light:'#fff0cb',shade:'#51424a'},
  ink:{ink:'#252628',metal:'#302f2a',paper:'#c5a87b',warm:'#34302b',darkwarm:'#62513f',skin:'#473d31',
    earth:'#4b4035',teal:'#4f513e',navy:'#2c2c29',red:'#934232',green:'#454435',light:'#eed5a6',shade:'#7f664a'},
  action:{ink:'#101420',metal:'#afc5d0',paper:'#f5dc9e',warm:'#f1a13d',darkwarm:'#a34c35',skin:'#f7bc74',
    earth:'#ab6337',teal:'#56b9df',navy:'#263b69',red:'#da513b',green:'#a4b570',light:'#fff3c4',shade:'#313050'}
};
const seal = `<path d="m13 21 8-9 13 2 9-5 13 3 11-1 14 9 4 11-2 9 5 14-4 12-5 14-15 3-14 6-12-4-15-4-12-10-4-17 3-12z" fill="#d5b684" stroke="#5c4538" stroke-width="2.5" stroke-linejoin="round"/><path d="M18 30q0-9 11-12m47 51q-3 9-12 10" fill="none" stroke="#b65a43" stroke-opacity=".88" stroke-width="2.6" stroke-linecap="round"/><path d="m20 25 5 1-4 2m51 47 5-2-2-4" fill="none" stroke="#8c543d" stroke-width="1.2"/>`;
const marks = `<path d="m5 50 31-29-17 6 15-11-24 16 9-1zm57 28 29-27-16 7 16-1-13 10 1-4zm-50-7 10-11-3 8zm63-51 12-8-5 9z" fill="#365e9b" opacity=".82"/><path d="m29 82 21-10-11 10zm48-46 13-12-4 9-2-1z" fill="#e5a64e" opacity=".84"/>`;
const cache = new Map();
const aliases = {'encounter':'field-event', direct:'bypass', skip:'bypass', travel:'bypass', move:'bypass', midpoint:'checkpoint'};

export function routeIconStudyArt(id, style = 'props') {
  const key = Object.hasOwn(aliases,id) ? aliases[id] : id;
  if (style === 'a2' || style === 'source') return routeWaypointArt(key, { treatment: style }) || cel('gate');
  if (style === 'current' || !Object.hasOwn(palette,style) || !Object.hasOwn(motifs,key)) {
    return byId.get(key)?.current || cel('gate');
  }
  const identity = style + ':' + key;
  if (!cache.has(identity)) {
    const values = Object.entries(palette[style]).map(([name,color])=>`--${name}:${color};`).join('');
    const back = style === 'ink' ? seal : style === 'action' ? marks : '';
    const transform = style === 'ink' ? 'translate(5 5) scale(.9)' : style === 'action' ? 'rotate(-7 48 48)' : '';
    const detail = style === 'ink' ? '.icon-detail{display:none}' : '';
    const mark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <style>:root{${values}}${detail}</style>${back}<g transform="${transform}">${motifs[key]}</g></svg>`;
    cache.set(identity,`data:image/svg+xml;charset=UTF-8,${encodeURIComponent(mark)}`);
  }
  return cache.get(identity);
}
