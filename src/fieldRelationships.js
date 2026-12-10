import {rngFromSeed} from './generator.js';
import {fieldLearners} from './fieldPractice.js';
import {routeFieldState} from './routeFieldState.js';
import {relationshipEdge,applyFieldRelationshipEvent,ensureRelationshipState} from './relationships.js';
import {campaignFighterUnavailable} from './hospitalCare.js';
import {fieldCreditAttribution} from './fieldCreditNotes.js';
import {currentCampaignDay} from './campaignCalendar.js';
import {trailKnotDrillId,trailKnotPartners} from './trailKnotDrills.js';
import {fieldPackHandoffCandidates,resolveFieldPackHandoff} from './fieldPackHandoff.js';
import {commitRouteCallback,readLastConnectedCallback,readRouteCallback} from './sharedRouteIncident.js';

const JONIN = 'player-jonin';
const GOAL_KEY = 'ambition';

function fieldParticipants(run) {
 return fieldLearners(run).filter(person => !campaignFighterUnavailable(
  person.id === JONIN ? run.jonin : run.squad.find(member => member.id === person.id)
 ));
}
export const relationshipMembers = run => fieldParticipants(run).filter(person => person.id !== JONIN);
const trait=(run,id)=>{const s=id===JONIN?run.jonin:run.squad.find(s=>s.id===id);return s?.hidden?.coreTrait||s?.coreTrait||s?.visible?.coreTrait;};
const includesMentor = moment => moment?.fromId === JONIN || moment?.towardId === JONIN;

function savedGoal(student) {
 return typeof student?.hidden?.goal === 'string' ? student.hidden.goal.trim() : '';
}

function ambitionCast(run, available) {
 const mentor = available.find(person => person.id === JONIN);
 const students = mentor ? available.filter(person => {
  const student = run.squad.find(member => member.id === person.id);
  const goal = savedGoal(student);
  const known = student?.development?.discoveries?.[GOAL_KEY];
  const heard = known?.status === 'Confirmed' && [known, ...(known.previous || [])].some(
   entry => entry.read === goal && (!entry.towardId || entry.towardId === mentor.id)
  );
  return goal && (!student.rank || student.rank === 'Genin') && !heard;
 }) : [];
 return {mentor, students};
}

export function patrolAmbitionOfferedAt(run) {
 const mission = run.missions?.activeMission;
 const route = routeFieldState(run)?.routeMap;
 if (!route || !mission) return null;
 if (route.ambitionOfferedAt) return route.ambitionOfferedAt;
 const visited = route.visited || [];
 // Older in-flight patrols did not store an offer marker. Recover it when
 // the current scene or a saved relationship memory still proves the offer.
 if (route.moment?.kind === 'ambition') {
  const recorded = [route.active, ...visited].find(id => id && route.moment.id === mission.id + ':' + id);
  if (recorded) return recorded;
 }
 const ambitionMemories = new Set(Object.values(run.relationships?.edges || {}).flatMap(edge =>
  (edge.memories || []).filter(memory => memory.trigger === 'ambition').map(memory => memory.id)));
 return visited.find(id => ambitionMemories.has(mission.id + ':' + id + ':resolved')) || null;
}

export function hasFieldMomentPair(run, nodeId) {
 const available = fieldParticipants(run);
 return available.filter(person => person.id !== JONIN).length >= 2 ||
  pendingContestDrills(run, contestPartners(run)).length > 0 ||
  unofferedCreditNotes(run, mapCheckPartners(run, available)).length > 0 ||
  (!patrolAmbitionOfferedAt(run) && ambitionCast(run, available).students.length > 0) ||
  unofferedDisagreements(run, available).length > 0 ||
  Boolean(unofferedPackHandoff(run)) || Boolean(readRouteCallback(run,nodeId));
}

function unofferedPackHandoff(run) {
 const route = routeFieldState(run)?.routeMap;
 return route && !route.packHandoffOffered && !route.packHandoff
  ? fieldPackHandoffCandidates(run)[0] : null;
}

function packHandoffMoment(run, nodeId, offer) {
 const text = offer.helperId === JONIN
  ? 'You see ' + offer.carrierName + ' shift their pack again. “I have room for the rations if you want a lighter pack.”'
  : offer.carrierId === JONIN
  ? offer.helperName + ' notices you readjust your pack. “I can carry the rations for a stretch, if you want.”'
  : offer.helperName + ' notices ' + offer.carrierName + ' readjust their pack. “I have room for the rations. Want me to take them for a stretch?”';
 return {
  id:run.missions.activeMission.id + ':' + nodeId, kind:'handoff', offer, text,
  fromId:offer.helperId, fromName:offer.helperName, towardId:offer.carrierId, towardName:offer.carrierName,
  context:offer.carrierName + ' has ' + offer.carrierFatigue + ' fatigue and is carrying two chakra rations.'
 };
}

function callbackPermissions(witnesses, available, fromId, towardId) {
 return {
  canJoin:witnesses.some(actor => actor.id === JONIN),
  canInvite:available.some(actor => actor.id !== fromId && actor.id !== towardId),
 };
}

function callbackMoment(run, nodeId, {source,authored,witnesses,available}) {
 const pool = [...witnesses];
 const draw = rngFromSeed(source.missionId + ':callback:' + nodeId);
 const from = pool.splice(Math.floor(draw()*pool.length),1)[0];
 const toward = pool[Math.floor(draw()*pool.length)];
 const quiet = trait(run,toward.id) === 'Reserved';
 const speaker = from.id === JONIN ? 'You quietly call it ' : from.name + ' quietly calls it ';
 const reaction = toward.id === JONIN ? 'You recognize the reference.'
  : toward.name + (quiet ? ' hides a grin behind one hand.' : ' catches the reference and laughs.');
 return {
  id:source.missionId + ':' + nodeId, kind:'banter', sourceIncidentId:source.id,
  sourceLabel:'Recovery · Day ' + source.day + ' · Stage ' + source.stage + ' · ' + authored.title,
  sourceIncident:authored.text, text:speaker + '“' + authored.punchline + '.” ' + reaction,
  fromId:from.id, fromName:from.name, towardId:toward.id, towardName:toward.name,
  ...callbackPermissions(witnesses,available,from.id,toward.id),
 };
}

function ambitionMoment(run, nodeId, speaker, mentor) {
 const student = run.squad.find(member => member.id === speaker.id);
 const goal = savedGoal(student);
 // Generated goals are infinitive phrases written in third person on the character sheet.
 const spoken = goal.replace(/\btheir family\b/g, 'my family').replace(/\bthey belong\b/g, 'I belong').replace('than an older sibling', 'than my older sibling').replace(/\bJonin\b/g, 'Jōnin');
 const infinitive = /^(earn|protect|become|invent|travel|join|lead|prove|simply become)\b/.test(spoken);
 const text = infinitive
  ? '“I want to ' + spoken.replace(/^simply become /, 'become ').replace(/[.!?]+$/, '') + ',” ' + speaker.name + ' tells ' + mentor.name + '.'
  : speaker.name + ' shares a personal goal with ' + mentor.name + '. “' + spoken.charAt(0).toUpperCase() + spoken.slice(1) + (/[.!?]$/.test(spoken) ? '' : '.') + '”';
 return {
  id: run.missions.activeMission.id + ':' + nodeId, kind: 'ambition',
  fromId: speaker.id, fromName: speaker.name, towardId: mentor.id, towardName: mentor.name, goal,
  context: 'During a break in the patrol, ' + speaker.name + ' speaks quietly enough for only ' + mentor.name + ' to hear.',
  text
 };
}

function earlierDisagreement(source, mission, day) {
 if (!source.id || source.type !== 'field-disagreement' || source.positive !== false) return false;
 const departureDay = mission.acceptedDay ?? day;
 if (source.day > departureDay) return false;
 // Old field memories used the complete mission ID followed by the stage, lane and resolution.
 const missionId = source.missionId || /^(.+):\d+:\d+:resolved$/.exec(source.id)?.[1];
 if (missionId) return missionId !== mission.id;
 return Number.isInteger(source.day) && source.day > 0 && source.day < departureDay;
}

function availableGenin(run, members) {
 return new Map(members.filter(person => {
  const owner = run.squad.find(student => student.id === person.id);
  return owner && (!owner.rank || owner.rank === 'Genin');
 }).map(person => [person.id, person]));
}

function pendingCreditNotes(run, partners) {
 const notes = run.relationships?.fieldCreditNotes;
 if (!Array.isArray(notes)) return [];
 return notes.filter(note => {
  if (!note?.id || !note.missionId || !Number.isInteger(note.day) || note.day < 1 ||
   note.day > currentCampaignDay(run) || note.response || note.fromId === note.towardId ||
   !partners.has(note.fromId) || !partners.has(note.towardId) ||
   !Array.isArray(note.creditedIds) || note.creditedIds.length !== 1 || note.creditedIds[0] !== note.towardId ||
   !note.fromContribution || !note.towardContribution || !note.writtenText || !Array.isArray(note.findings)) return false;
  const cast = new Set([note.fromId, note.towardId]);
  return note.findings.every(finding => cast.has(finding?.actorId) && finding.action && finding.text) &&
   new Set(note.findings.map(finding => finding.actorId)).size === cast.size &&
   new Set(note.findings.map(finding => finding.action)).size === note.findings.length;
 });
}

function unofferedCreditNotes(run, partners) {
 const offered = routeFieldState(run)?.routeMap?.offeredCreditNotes || [];
 return pendingCreditNotes(run, partners).filter(note => !offered.includes(note.id));
}

function creditAccount(note) {
 return [note.fromContribution, note.towardContribution, note.writtenText].join(' ');
}

function creditMoment(run, nodeId, partners, note) {
 const from = partners.get(note.fromId), toward = partners.get(note.towardId);
 const sourceLabel = [note.mission, 'Day ' + note.day, ...(includesMentor(note) ? ['Stage 6'] : [])].join(' · ');
 const sourceIncident = creditAccount(note);
 const text = from.id === JONIN
  ? 'You open the field note beside ' + toward.name + '. Your finding is there, but the note gives ' + toward.name + ' sole credit.'
  : from.name + ' puts a finger on the field note. “That was my finding. Where’s my name?” ' +
   (toward.id === JONIN ? 'You read the entry again.' : toward.name + ' reads the entry again.');
 return {
  id:run.missions.activeMission.id + ':' + nodeId, kind:'credit', sourceNoteId:note.id,
  fromId:from.id, fromName:from.name, towardId:toward.id, towardName:toward.name,
  sourceLabel, sourceIncident, sourceContributions:[note.fromContribution, note.towardContribution],
  sourceByline:note.writtenText, context:sourceLabel + ' — ' + sourceIncident,
  text
 };
}

const contestPartners = run => new Map(trailKnotPartners(run).map(person => [person.id, person]));

function pendingContestDrills(run, partners) {
 const mission = run.missions?.activeMission;
 const route = routeFieldState(run)?.routeMap;
 const drills = run.relationships?.trailKnotDrills;
 if (!mission || !Array.isArray(drills)) return [];
 return drills.filter(drill => {
  if (drill?.task !== 'trail-knots' || drill.response || !drill.nodeId || drill.missionId !== mission.id ||
   drill.id !== trailKnotDrillId(drill.missionId, drill.nodeId) ||
   !Number.isInteger(drill.day) || drill.day < 1 || drill.day > currentCampaignDay(run)) return false;
  const from = partners.get(drill.fromId), toward = partners.get(drill.towardId);
  if (!from || !toward || from.id === toward.id || from.fatigue + 1 > 100 || toward.fatigue + 1 > 100) return false;
  return route?.visited?.includes(drill.nodeId) &&
   route.nodes?.some(node => node.id === drill.nodeId && node.stage === drill.stage && node.event === 'rest');
 });
}

function contestMoment(run, nodeId, partners, drill) {
 const from = partners.get(drill.fromId), toward = partners.get(drill.towardId);
 const sourceLabel = drill.mission + ' · Day ' + drill.day + ' · Stage ' + drill.stage;
 const sourceIncident = from.name + ' and ' + toward.name + ' each tied the three marked knots at the sheltered clearing.';
 const text = from.id === JONIN
  ? 'You hold out a length of cord to ' + toward.name + '. “Want another run? Three knots, same marks.” ' +
   toward.name + ' takes the cord. “Only if we pull on every knot this time.”'
  : toward.id === JONIN
  ? from.name + ' holds out a length of cord to you. “Think I can beat your time? Same three knots, same marks.”'
  : from.name + ' offers ' + toward.name + ' a length of cord. “Three knots again? Same length, same marks.” ' +
   toward.name + ' turns the cord over. “Only if each knot holds when we pull.”';
 return {
  id:run.missions.activeMission.id + ':' + nodeId, kind:'contest', sourceDrillId:drill.id,
  fromId:from.id, fromName:from.name, towardId:toward.id, towardName:toward.name,
  sourceLabel, sourceIncident, context:sourceLabel + ' — ' + sourceIncident,
  text
 };
}

function mapCheckPartners(run, available) {
 const partners = availableGenin(run, available);
 const mentor = available.find(person => person.id === JONIN);
 if (mentor) partners.set(mentor.id, mentor);
 return partners;
}

function reconciliationSources(run, available) {
 const partners = mapCheckPartners(run, available);
 if (partners.size < 2) return [];
 const {edges} = ensureRelationshipState(run).relationships;
 return Object.values(edges).flatMap(edge => {
  const from = partners.get(edge.fromId), toward = partners.get(edge.towardId);
  if (!from || !toward || from.id === toward.id) return [];
  return (edge.openDisagreements || []).filter(source => earlierDisagreement(source, run.missions.activeMission, run.day))
   .map(source => ({from, toward, source}));
 });
}

function unofferedDisagreements(run, available) {
 const offered = routeFieldState(run)?.routeMap?.offeredDisagreements || [];
 return reconciliationSources(run, available).filter(({source}) => !offered.includes(source.id));
}

function reconciliationMoment(run, nodeId, {from, toward, source}) {
 const day = source.day ? 'Day ' + source.day : '';
 const origin = [source.mission, day].filter(Boolean).join(' · ') || 'Earlier on patrol';
 const previous = !source.incident && (run.missions.history || []).find(report => {
  const old = report.routeMap?.moment;
  return old?.kind === 'disagreement' && old.id + ':resolved' === source.id &&
   old.fromId === from.id && old.towardId === toward.id;
 })?.routeMap.moment.text;
 const incident = source.incident || previous || source.note || 'The two left a disagreement unresolved.';
 const wary = ['Proud','Reserved'].includes(trait(run, toward.id));
 return {
  id:run.missions.activeMission.id + ':' + nodeId, kind:'reconciliation', sourceMemoryId:source.id,
  sourceLabel:origin, sourceIncident:incident,
  fromId:from.id, fromName:from.name, towardId:toward.id, towardName:toward.name,
  context:origin + ' — ' + incident,
  text:from.name + ' unfolds the route map. “Can we start this check again?” ' +
   (wary ? toward.name + ' keeps a finger on the map and considers the offer.' : toward.name + ' pauses to hear them out.')
 };
}

export function createFieldMoment(run,nodeId){
 const available = fieldParticipants(run);
 const members = available.filter(person => person.id !== JONIN);
 const peers = availableGenin(run, members);
 const drillPartners = contestPartners(run);
 const freshDrill = pendingContestDrills(run, drillPartners).at(-1);
 if (freshDrill) {
  const lastCallback = readLastConnectedCallback(run, nodeId, freshDrill.stage);
  return lastCallback ? callbackMoment(run,nodeId,lastCallback) : contestMoment(run,nodeId,drillPartners,freshDrill);
 }
 const sources = unofferedDisagreements(run, available);
 if (sources.length) {
  const draw = rngFromSeed(run.missions.activeMission.id + ':reconciliation:' + nodeId);
  return reconciliationMoment(run, nodeId, sources[Math.floor(draw() * sources.length)]);
 }
 const creditPartners = mapCheckPartners(run, available);
 const nextNote = unofferedCreditNotes(run, creditPartners)[0];
 if (nextNote) return creditMoment(run, nodeId, creditPartners, nextNote);
 const offer = unofferedPackHandoff(run);
 if (offer) return packHandoffMoment(run, nodeId, offer);
 const callback = readRouteCallback(run,nodeId);
 if (callback) return callbackMoment(run,nodeId,callback);
 const {mentor, students} = ambitionCast(run, available);
 const familyRoll = rngFromSeed(run.missions.activeMission.id + ':mentor-ambition:' + nodeId);
 if (!patrolAmbitionOfferedAt(run) && students.length && (members.length < 2 || familyRoll() < .25)) {
  const speaker = students[Math.floor(familyRoll() * students.length)];
  return ambitionMoment(run, nodeId, speaker, mentor);
 }
 if(members.length<2)return null;
 const random=rngFromSeed(run.missions.activeMission.id+':relationships:'+nodeId);
 const a=members.splice(Math.floor(random()*members.length),1)[0],b=members[Math.floor(random()*members.length)];
 const edge=relationshipEdge(run,a.id,b.id),competitive=['Competitive','Proud','Ambitious'].includes(trait(run,a.id));
 const roll=random(),kind=edge.friction>=45||competitive&&roll<.45?'disagreement':'help';
 if (kind !== 'disagreement' && mentor && peers.size) {
  const draw = rngFromSeed(run.missions.activeMission.id + ':mentor-handoff:' + nodeId);
  if (draw() < .2) {
   const student = Array.from(peers.values())[Math.floor(draw() * peers.size)];
   const [from, toward] = draw() < .5 ? [student, mentor] : [mentor, student];
   return {
    id:run.missions.activeMission.id + ':' + nodeId, kind:'disagreement',
    fromId:from.id, fromName:from.name, towardId:toward.id, towardName:toward.name,
    text:from.name + ' stops at the fork. “I thought you were checking the trail mark.” ' +
     toward.name + ' looks back at the sign. “I thought you were.” Neither had called out the handoff.'
   };
  }
 }
 const disagreements = [
  `${a.name} wanted to double-check a faded route mark. ${b.name} thought the first reading was clear. Neither likes being rushed.`,
  `${a.name} asks why ${b.name} called the supply count before the last pack was checked. They disagree about whose count the squad heard.`,
  `${a.name} thought ${b.name} had taken the handoff at the trail marker. Each had waited for the other to call the next turn.`
 ];
 const text=kind==='disagreement'?disagreements[Math.floor(random()*disagreements.length)]:`${b.name} notices a strap coming loose on ${a.name}’s pack and stops to secure it before anything falls out.`;
 return {id:run.missions.activeMission.id+':'+nodeId,fromId:a.id,towardId:b.id,fromName:a.name,towardName:b.name,kind,text};
}
export const RELATIONSHIP_CHOICES=[{id:'guide',title:'Offer guidance',detail:'Hear both sides and suggest a way forward. They may not be receptive.'},{id:'natural',title:'Let them work it out',detail:'Give the pair room to respond naturally. Existing tension can deepen.'},{id:'space',title:'Refocus on the mission',detail:'End the exchange without forcing a resolution. No relationship change.'}];
const LOOSE_STRAP_CHOICES = [
 {id:'guide', title:'Show a sturdier knot', detail:'Suggest a firmer way to tie off the strap.'},
 {id:'natural', title:'Let them finish', detail:'Give the helper a moment to secure the pack.'},
 {id:'space', title:'Call the squad onward', detail:'Keep moving once the strap is secure. No relationship change.'}
];
const AMBITION_CHOICES = [
 {id:'listen', title:'Hear them out', detail:'Let the student decide how much of the story to tell.'},
 {id:'support', title:'Offer a little support', detail:'Ask what kind of help the student would welcome.'},
 {id:'advice', title:'Offer qualified advice', detail:'Draw on your experience leading a squad and suggest one small step.'},
 {id:'privacy', title:'Respect their privacy', detail:'Let the student leave it there. No relationship change.'}
];
const RECONCILIATION_CHOICES = [
 {id:'space', title:'Give them space', detail:'Let the two decide whether they are ready to talk.'},
 {id:'mediate', title:'Mediate the handoff', detail:'Have each name one thing they would do differently.'},
 {id:'cooperate', title:'Start with the shared task', detail:'Give each person a part of the route-map check.'},
 {id:'separate', title:'Give them separate duties', detail:'Leave the disagreement for another day.'}
];
const CREDIT_CHOICES = [
 {id:'both', title:'Recognize both contributions', detail:'Correct the field note and name both contributors.'},
 {id:'explain', title:'Ask for the full account', detail:'Ask the credited squadmate to explain what each person did.'},
 {id:'pass', title:'Let the moment pass', detail:'Hear the objection and leave the field note as written.'}
];
const MENTOR_CREDIT_CHOICES = [
 {id:'both', title:'Correct the field note', detail:'Add your name beside your student’s and credit both findings.'},
 {id:'explain', title:'Ask for their account', detail:'Ask your student to say how each finding helped. Leave the written attribution as it is.'},
 {id:'pass', title:'Let the note stand', detail:'Leave your student’s name as the only one on the note and move on.'}
];
const STUDENT_CREDIT_CHOICES = [
 {id:'both', title:'Add their name to the note', detail:'Correct the written record to credit your student’s finding alongside your own.'},
 {id:'explain', title:'Acknowledge the finding aloud', detail:'Name what your student did and leave the written attribution as it is.'},
 {id:'pass', title:'Leave the note as written', detail:'Keep the original attribution and return to the patrol.'}
];
const CONTEST_CHOICES = [
 {id:'match', title:'Allow a friendly round', detail:'Agree on the rules and run one attempt. Each gains 1 fatigue.'},
 {id:'team', title:'Try it together', detail:'Trade turns and work toward one clean finish. Each gains 1 fatigue.'},
 {id:'decline', title:'Decline the round', detail:'Save the squad’s energy for the next leg.'}
];
export function relationshipChoicesFor(moment) {
 if (moment?.kind === 'help') return LOOSE_STRAP_CHOICES;
 if (moment?.kind === 'banter' && moment.sourceIncidentId) {
  const mentor = includesMentor(moment);
  return [
   {id:'pair', title:mentor ? 'Keep it between you' : 'Let them enjoy it', detail:'Give the joke a moment of its own.'},
   ...(moment.canJoin ? [{id:'join', title:mentor ? 'Trade another line' : 'Join the joke',
    detail:mentor ? 'Answer the callback in kind.' : 'Add a line to the story you saw together.'}] : []),
   ...(moment.canInvite ? [{id:'invite', title:'Bring the squad in',
    detail:'Give the others the context before sharing.'}] : [])
  ];
 }
 if (moment?.kind === 'handoff') return [
  {id:'accept', title:'Accept the offer', detail:'Move both chakra rations into the helper’s ordinary pack.'},
  {id:'share', title:'Split the load', detail:'Move one ration and leave one with the carrier.'},
  {id:'ask', title:moment.towardId === JONIN ? 'Take a moment to decide' : 'Let the carrier decide',
   detail:'Give the carrier room to hand over one ration or keep both.'},
  {id:'keep', title:'Keep the packs as they are', detail:'Pause to adjust the straps. No items move.'}
 ];
 if (moment?.kind === 'contest') return includesMentor(moment) ? [
  {id:'match', title:moment.fromId === JONIN ? 'Start a friendly race' : 'Take the challenge',
   detail:'Race to finish three knots that hold. Each gains 1 fatigue.'},
  ...CONTEST_CHOICES.slice(1)
 ] : CONTEST_CHOICES;
 if (moment?.kind === 'credit') {
  if (moment.fromId === JONIN) return MENTOR_CREDIT_CHOICES;
  if (moment.towardId === JONIN) return STUDENT_CREDIT_CHOICES;
  return CREDIT_CHOICES;
 }
 if (includesMentor(moment)) {
  if (moment.kind === 'disagreement') return [
   {id:'guide', title:'Hear their side', detail:'Ask what your student understood before agreeing on the next handoff.'},
   {id:'natural', title:'Hold your ground', detail:'Stand by your reading of the handoff. The disagreement will stay open.'},
   {id:'space', title:'Move on for now', detail:'Check the sign and keep the patrol moving.'}
  ];
  if (moment.kind === 'reconciliation') {
   const studentFirst = moment.towardId === JONIN;
   return [
    {id:'space', title:studentFirst ? 'Hear them out' : 'Give them time',
     detail:studentFirst ? 'Listen to what your student wants to say about the map check.' : 'Let your student decide whether to take up the conversation.'},
    {id:'mediate', title:'Talk through the handoff', detail:'Share what each of you understood and agree on the next call.'},
    {id:'cooperate', title:'Check the map together', detail:'Read the route marks and landmarks together before moving on.'},
    {id:'separate', title:'Leave it for another day', detail:'Take separate tasks and leave the earlier disagreement open.'}
   ];
  }
 }
 if (moment?.kind === 'reconciliation') return RECONCILIATION_CHOICES;
 return moment?.kind === 'ambition' ? AMBITION_CHOICES : RELATIONSHIP_CHOICES;
}

function momentResult(run, next, moment, text) {
 const {fromId, towardId, fromName, towardName} = moment;
 const before = [relationshipEdge(run, fromId, towardId), relationshipEdge(run, towardId, fromId)];
 const rows = [];
 for (const edge of before) {
  const after = relationshipEdge(next, edge.fromId, edge.towardId);
  const changes = ['trust','respect','rivalry','friction','familiarity']
   .filter(key => after[key] !== edge[key]).map(key => `${key} ${edge[key]} → ${after[key]}`);
  if (changes.length) {
   const direction = edge.fromId === fromId ? fromName + ' toward ' + towardName : towardName + ' toward ' + fromName;
   rows.push(direction + ': ' + changes.join(' · '));
  }
 }
 return {ok:true, run:next, outcome:{text, rows:rows.length ? rows : ['No relationship values changed.']}};
}

function applyMoment(run, moment, type, text, positive = true) {
 const {fromId, towardId, fromName, towardName} = moment;
 const seeds = type ? [{id: moment.id + ':resolved', type, positive, intensity: 1,
  fromId, towardId, fromName, towardName, trigger: moment.kind, note: text,
  ...(type === 'field-disagreement' && {missionId:run.missions.activeMission.id,
   ...(moment.kind === 'disagreement' && {incident:moment.text})})}] : [];
 return momentResult(run, applyFieldRelationshipEvent(structuredClone(run), seeds), moment, text);
}

const adviceForGoal = new Map([
 ['earn recognition in Dawn', 'Name one job in the village you want people to be able to count on you for.'],
 ['protect their family', 'Ask your family what would make them feel safer. Their answer might surprise you.'],
 ['become a Jonin', 'How would you brief our next patrol? Start with what everyone needs to know before we leave.'],
 ['invent a personal technique', 'Write down the problem you want it to solve before you think about hand signs.'],
 ['travel beyond the northern valleys', 'Pick one pass on your map. What would you want to know before taking a squad through it?'],
 ['become stronger than an older sibling', 'Pick one thing you could do better next week. Your own last attempt gives you a fair comparison.'],
 ['join the medical corps', 'Ask someone at the village clinic what they wish they had learned first.'],
 ['lead a squad someday', 'Think about today’s briefing. Which instruction would you have given first, and why?'],
 ['prove they belong in Dawn', 'Think of a village job you would still want to do even if nobody saw you do it.'],
 ['simply become dependable', 'Choose one promise you can keep on an ordinary day. That is where people start to trust you.']
]);

function resolveReconciliation(run, moment, mode) {
 const match = reconciliationSources(run, fieldParticipants(run)).find(({from, toward, source}) =>
  from.id === moment.fromId && toward.id === moment.towardId && source.id === moment.sourceMemoryId);
 if (!match) return {ok:false, run, reason:'This pair can no longer revisit that disagreement.'};
 const {from, toward, source} = match, a = from.name, b = toward.name;
 // The player's decision to hear their student out takes precedence over the mentor's own trait.
 const wary = toward.id !== JONIN && ['Proud','Reserved'].includes(trait(run, toward.id));
 const steps = source.steps || [];
 const text = {
  space:wary ? b + ' asks for more time. ' + a + ' folds the map and lets the matter rest.' :
   b + ' accepts the invitation to check the map together. They leave the earlier disagreement open.',
  mediate:source.trigger === 'credit'
   ? a + ' explains why the missing name mattered. ' + b + ' acknowledges their part. They agree to check both names before filing the next note. This particular disagreement is settled.'
   : a + ' explains what they meant that day. ' + b + ' explains what they heard. They agree to repeat the next handoff aloud. This particular disagreement is settled.',
  cooperate:a + ' reads the route marks while ' + b + ' checks the landmarks. They finish the map check together. The earlier disagreement is still open.',
  separate:a + ' checks the route while ' + b + ' takes the supply tally. They have room to work separately today.'
 }[mode];
 const next = structuredClone(run);
 if (mode === 'separate' || (mode === 'space' && wary)) return momentResult(run, next, moment, text);
 if (steps.includes(mode)) return momentResult(run, next, moment,
  mode === 'space' ? 'The pair appreciates the time. Neither has more to say about the disagreement today.' :
   'The pair finishes another map check together. They already know they can share this task. The disagreement is still open.');

 function seed(first, second, type, repairFriction) {
  return {id:moment.id + ':reconciliation:' + first.id, type, repairFriction, trigger:'Reconciliation',
   fromId:first.id, fromName:first.name, towardId:second.id, towardName:second.name,
   note:text, sourceMemoryId:source.id, missionId:run.missions.activeMission.id};
 }
 const seeds = mode === 'mediate' ? [seed(from,toward,'professional-respect',2), seed(toward,from,'field-reconciliation',1)] :
  mode === 'cooperate' ? [seed(from,toward,'shared-responsibility',1)] : [seed(toward,from,'field-reconciliation',1)];
 const repaired = applyFieldRelationshipEvent(next, seeds);
 // Only this incident is settled by mediation. A shared task or accepted invitation is one incremental step.
 const edge = repaired.relationships.edges[from.id + '=>' + toward.id];
 edge.openDisagreements = mode === 'mediate' ? edge.openDisagreements.filter(entry => entry.id !== source.id) :
  edge.openDisagreements.map(entry => entry.id === source.id ? {...entry, steps:[...steps, mode]} : entry);
 return momentResult(run, repaired, moment, text);
}

function resolveCredit(run, moment, mode) {
 const partners = mapCheckPartners(run, fieldParticipants(run));
 const note = pendingCreditNotes(run, partners).find(entry =>
  entry.id === moment.sourceNoteId && entry.fromId === moment.fromId && entry.towardId === moment.towardId);
 if (!note) return {ok:false, run, reason:'This pair can no longer discuss that field note.'};
 const from = partners.get(note.fromId), toward = partners.get(note.towardId);
 const offended = mode === 'pass' && from.id !== JONIN && trait(run, from.id) === 'Proud';
 const corrected = mode === 'both' ? fieldCreditAttribution(note, [from.name, toward.name]) : null;
 const originalPatrol = note.mission !== run.missions.activeMission.title || note.day !== currentCampaignDay(run)
  ? note.mission + ', Day ' + note.day + '. ' : '';
 const outcomeText = {
  both:toward.name + ' adds ' + from.name + '’s missing contribution to the record. ' + corrected,
  explain:toward.name + ' gives the full account aloud. ' + note.fromContribution + ' ' +
   note.towardContribution + ' ' + from.name + ' hears their part acknowledged. The written note still carries one name.',
  pass:offended ? from.name + ' folds the field note and hands it back to ' + toward.name + ' without a word. The missing credit still stings.' :
   from.name + ' rejoins the patrol. The note still credits only ' + toward.name + '.'
 };
 if (from.id === JONIN) {
  outcomeText.both = 'You add your name alongside ' + toward.name + '’s and record what each of you found.';
  outcomeText.pass = 'You let ' + toward.name + '’s name stand alone on the field note and call the squad forward.';
 }
 if (toward.id === JONIN) {
  outcomeText.both = 'You add ' + from.name + '’s name beside your own and record what each of you found.';
  outcomeText.explain = 'You read both findings aloud. ' + note.fromContribution + ' ' +
   note.towardContribution + ' The written note still carries your name alone.';
  outcomeText.pass = offended ? 'You leave the note as written. ' + from.name +
   ' hands it back without a word. The missing credit still stings.' : 'You leave the note as written and the squad moves on.';
 }
 const text = outcomeText[mode];
 const seeds = mode === 'pass' && !offended ? [] : [{
  id:moment.id + ':resolved', type:offended ? 'field-disagreement' : 'professional-respect', positive:!offended,
  repairFriction:mode === 'both' ? 2 : 0, fromId:from.id, fromName:from.name,
  towardId:toward.id, towardName:toward.name, trigger:'credit', note:text,
  missionId:run.missions.activeMission.id, sourceMemoryId:note.id,
  ...(offended && {incident:originalPatrol + creditAccount(note)})
 }];
 const next = applyFieldRelationshipEvent(structuredClone(run), seeds);
 next.relationships.fieldCreditNotes = next.relationships.fieldCreditNotes.map(entry => entry.id === note.id
  ? {...entry, response:mode, ...(corrected && {originalWrittenText:entry.writtenText,
    writtenText:corrected, creditedIds:[from.id, toward.id]})} : entry);
 return momentResult(run, next, moment, text);
}

function resolveContest(run, moment, mode) {
 const partners = contestPartners(run);
 const drill = pendingContestDrills(run, partners).find(entry => entry.id === moment.sourceDrillId &&
  entry.fromId === moment.fromId && entry.towardId === moment.towardId);
 if (!drill) return {ok:false, run, reason:'This pair can no longer repeat the saved trail-knot drill.'};
 const from = partners.get(drill.fromId), toward = partners.get(drill.towardId);
 const wary = ['Cautious','Reserved'].includes(trait(run, toward.id));
 const line = {
  match:toward.name + ' agrees to the rules. Both sets of knots hold when pulled. ' + from.name +
   ' finished a breath ahead and asks to see how ' + toward.name + ' made that last loop.',
  team:(wary ? toward.name + ' checks the marks before they begin. ' : toward.name + ' starts the count. ') +
   from.name + ' ties the first knot and hands the cord over. They trade turns until all three hold.',
  decline:from.name + ' coils the cord. “Another day?” ' + toward.name + ' nods and takes a place on the trail.'
 };
 if (from.id === JONIN) {
  line.match = toward.name + ' agrees to the rules. Your last knot holds a breath before theirs. You ask them to show you how they made that last loop.';
  line.team = toward.name + ' checks the marks. You tie the first knot and pass the cord back. You take turns until all three knots hold.';
  line.decline = 'You coil the cord. “Let’s save it for another day.” ' + toward.name + ' nods and returns to the trail.';
 } else if (toward.id === JONIN) {
  line.match = 'You agree to the rules. Both sets of knots hold, and ' + from.name + ' finishes a breath ahead. They ask you to show them that last loop.';
  line.team = 'You call the count. ' + from.name + ' ties the first knot and hands you the cord. You take turns until all three knots hold.';
  line.decline = 'You suggest saving the rematch for another day. ' + from.name + ' coils the cord and returns to the trail.';
 }
 const text = line[mode];
 const practice = mode !== 'decline';
 const [first, second] = mode === 'match' ? [toward, from] : [from, toward];
 const seeds = practice ? [{
  id:drill.id + ':round', type:mode === 'match' ? 'rivalry-inspiration' : 'shared-responsibility',
  fromId:first.id, fromName:first.name, towardId:second.id, towardName:second.name,
  trigger:'Friendly contest', note:text, sourceMemoryId:drill.id, missionId:run.missions.activeMission.id
 }] : [];
 const next = applyFieldRelationshipEvent(structuredClone(run), seeds);
 next.relationships.trailKnotDrills = next.relationships.trailKnotDrills.map(entry =>
  entry.id === drill.id ? {...entry, response:mode} : entry);
 const result = momentResult(run, next, moment, text);
 if (practice) {
  // Field actors may still share the deployment snapshot with the campaign roster before a reload.
  for (const actor of [from, toward]) {
   const fatigue = actor.fatigue + 1;
   result.outcome.rows.push(actor.name + ' · Fatigue ' + actor.fatigue + ' → ' + fatigue);
   if (actor.id === JONIN) next.jonin = {...next.jonin, fatigue};
   else next.squad = next.squad.map(owner => owner.id === actor.id
    ? {...owner, development:{...owner.development, fatigue}} : owner);
  }
 }
 return result;
}

function resolveAmbition(run, moment, mode) {
 const {mentor, students} = ambitionCast(run, fieldParticipants(run));
 const speaker = students.find(person => person.id === moment.fromId);
 const student = run.squad.find(member => member.id === moment.fromId);
 if (!speaker || mentor?.id !== moment.towardId || savedGoal(student) !== moment.goal)
  return {ok:false, run, reason:'This ambition conversation is no longer available.'};

 const a = speaker.name, b = mentor.name;
 const quiet = ['Cautious','Reserved'].includes(trait(run, speaker.id));
 const responses = {
  listen: ['mentor-confidence', b + ' waits through the pause. ' + a + ' goes on to explain why the goal matters. It feels easier to talk to their teacher.'],
  support: ['professional-respect', b + ' asks, “What would help?” ' + (quiet ?
   a + ' asks to talk privately again after the mission. ' + b + ' agrees.' :
   a + ' asks for feedback on a practice attempt. ' + b + ' lets the student choose what to show.')],
  advice: ['mentor-confidence', b + ' says, “' + (adviceForGoal.get(moment.goal) || 'What is one small part of that goal you could work on this week?') + '” ' + a + ' considers the suggestion.'],
  privacy: [null, b + ' lets the subject rest. ' + a + ' can decide when to bring it up again.']
 };
 const [type, text] = responses[mode];
 const result = applyMoment(run, moment, type, text);
 // Update the campaign record, preserving the original deployed actor snapshot.
 result.run.squad = result.run.squad.map(owner => {
  if (owner.id !== speaker.id) return owner;
  const discovery = {label:'Personal ambition', status:'Confirmed', read:moment.goal, response:mode, towardId:moment.towardId};
  const prior = owner.development?.discoveries?.[GOAL_KEY];
  if (prior?.status === 'Confirmed') {
   discovery.previous = [...(prior.previous || []), {read:prior.read, response:prior.response, towardId:prior.towardId || JONIN}];
  }
  return {...owner, development:{...owner.development, discoveries:{...owner.development?.discoveries, [GOAL_KEY]:discovery}}};
 });
 return result;
}

function resolvePackHandoff(run, moment, mode) {
 const route = routeFieldState(run)?.routeMap;
 const node = route?.nodes.find(entry => entry.id === route.active);
 if (!node || route.packHandoff || !moment.offer ||
  moment.fromId !== moment.offer.helperId || moment.towardId !== moment.offer.carrierId) {
  return {ok:false,run,reason:'This pack handoff is no longer available.'};
 }
 const resolved = resolveFieldPackHandoff(run, moment.offer, mode);
 if (!resolved.ok) return resolved;
 const {transfer, text, relationshipType} = resolved;
 const seeds = relationshipType ? [{
  id:moment.id + ':resolved', type:relationshipType, trigger:'Pack handoff', note:text,
  fromId:transfer.carrierId, fromName:transfer.carrierName, towardId:transfer.helperId, towardName:transfer.helperName,
  missionId:run.missions.activeMission.id
 }] : [];
 const next = applyFieldRelationshipEvent(resolved.run, seeds);
 const packHandoff = {...transfer, response:mode, nodeId:node.id, stage:node.stage};
 routeFieldState(next).routeMap.packHandoff = packHandoff;
 const result = momentResult(run, next, moment, text);
 result.outcome.packHandoff = {...packHandoff};
 return result;
}

function resolveWitnessedBanter(run,moment,mode) {
 const nodeId = routeFieldState(run)?.routeMap?.active;
 const callback = readRouteCallback(run,nodeId,true);
 const from = callback?.witnesses.find(actor => actor.id === moment.fromId);
 const toward = callback?.witnesses.find(actor => actor.id === moment.towardId);
 const bad = reason => ({ok:false,run,reason});
 if (callback?.source.id !== moment.sourceIncidentId || !from || !toward || from.id === toward.id)
  return bad('Both witnesses need to be here to share the joke.');
 const {canJoin,canInvite} = callbackPermissions(callback.witnesses,callback.available,from.id,toward.id);
 const mentor = callback.witnesses.find(actor => actor.id === JONIN);
 const student = from.id === JONIN ? toward : from;
 let a = from, b = toward, type = 'routine-cohesion', text;
 if (mode === 'pair') text = 'The two share a quiet laugh before catching up with the patrol.';
 if (mode === 'join') {
  if (!canJoin) return bad('The Jōnin is no longer here to join the joke.');
  [a,b] = [student,mentor];
  type = 'mentor-trust';
  text = includesMentor(moment)
   ? 'You trade another line with ' + student.name + ' and let them have the last word.'
   : 'You ask whether the incident belongs in the report. ' + from.name + ' laughs, and ' + toward.name + ' lets the silence do the rest.';
 }
 if (mode === 'invite') {
  if (!canInvite) return bad('There is no other available squadmate to bring into the story.');
  if (trait(run,toward.id) === 'Reserved') {
   type = null;
   text = toward.id === JONIN ? 'You ask to keep the story between the two of you. The patrol moves on.'
    : toward.name + ' asks to keep the story between them. The squad lets it rest.';
  } else text = (from.id === JONIN ? 'You explain' : from.name + ' explains') +
   ' what happened at the clearing so nobody is left guessing. The joke makes one more trip around the squad.';
 }
 const seeds = type ? [{
  id:callback.source.id + ':retold', type, trigger:'Inside joke', note:text, sourceMemoryId:callback.source.id,
  fromId:a.id, fromName:a.name, towardId:b.id, towardName:b.name, missionId:callback.source.missionId
 }] : [];
 const cloned = structuredClone(run);
 const next = seeds.length ? applyFieldRelationshipEvent(cloned,seeds) : cloned;
 const receipt = commitRouteCallback(next,nodeId,mode);
 if (!receipt) return bad('This callback has already been recorded.');
 const result = momentResult(run,next,mode === 'join' ?
  {...moment,fromId:a.id,fromName:a.name,towardId:b.id,towardName:b.name} : moment,text);
 result.outcome.callback = receipt;
 return result;
}

export function resolveFieldMoment(run,choice){
 const moment=routeFieldState(run)?.routeMap?.moment;
 if(!moment||!relationshipChoicesFor(moment).some(c=>c.id===choice.mode))return {ok:false,run,reason:'Choose a response to this squad moment.'};
 if(moment.kind==='ambition')return resolveAmbition(run,moment,choice.mode);
 if(moment.kind==='contest')return resolveContest(run,moment,choice.mode);
 if(moment.kind==='credit')return resolveCredit(run,moment,choice.mode);
 if(moment.kind==='handoff')return resolvePackHandoff(run,moment,choice.mode);
 if(moment.kind==='banter'&&moment.sourceIncidentId)return resolveWitnessedBanter(run,moment,choice.mode);
 if(moment.kind==='reconciliation')return resolveReconciliation(run,moment,choice.mode);
 if (moment.kind === 'disagreement' && includesMentor(moment)) {
  const partners = mapCheckPartners(run, fieldParticipants(run));
  const {fromId, towardId, fromName, towardName} = moment;
  if (fromId === towardId || !partners.has(fromId) || !partners.has(towardId))
   return {ok:false, run, reason:'These participants are no longer available.'};
  const student = fromId === JONIN ? towardName : fromName;
  const mentor = fromId === JONIN ? fromName : towardName;
  if (choice.mode === 'space') return applyMoment(run, moment, null,
   mentor + ' checks the sign with ' + student + ' and calls the squad forward.');
  if (choice.mode === 'guide') return applyMoment(run, moment, 'professional-respect',
   student + ' explains where the signal was lost. ' + mentor + ' listens. They agree to call out the next handoff.');
  return applyMoment(run, moment, 'field-disagreement',
   mentor + ' stands by the original instruction. ' + student + ' remembers it differently. ' +
   fromName + ' leaves the conversation frustrated with ' + towardName + '.', false);
 }
 const members=relationshipMembers(run);if(![moment.fromId,moment.towardId].every(id=>members.some(a=>a.id===id)))return {ok:false,run,reason:'These participants are no longer available.'};
 const {fromId:a,towardId:b}=moment,edge=relationshipEdge(run,a,b);
 const competitive=['Competitive','Proud','Ambitious'].includes(trait(run,a)),reserved=['Reserved','Independent'].includes(trait(run,a));
 const mentor=relationshipEdge(run,a,'player-jonin');
 const chance=Math.max(.1,Math.min(.9,.6+(mentor.trust-50)*.004-edge.friction*.004+(trait(run,a)==='Patient'?.1:0)-(reserved?.12:0)));
 const roll=rngFromSeed(moment.id+':response')();
 if (moment.kind === 'help') {
  const {fromName:wearer,towardName:helper} = moment;
  if (choice.mode === 'space') return applyMoment(run, moment, null,
   helper + ' cinches the strap, then you call the squad onward. No relationship change.');
  if (choice.mode === 'natural') return applyMoment(run, moment, 'protective-trust',
   helper + ' finishes fastening the strap. ' + wearer + ' thanks ' + helper +
   ' for catching it before anything fell out. It is a small reason to rely on them next time.');
  if (roll < chance) return applyMoment(run, moment, 'professional-respect',
   wearer + ' holds the strap steady while ' + helper + ' tries the sturdier knot. ' +
   wearer + ' checks the fit and acknowledges the careful work.');
  return applyMoment(run, moment, null,
   helper + ' cinches the strap with their usual knot. ' + wearer +
   ' gives it a tug and decides it will hold. They move on without changing it. No relationship change.');
 }
 let type=null,positive=true,text;
 if(choice.mode==='space')text=`The squad moves on. ${moment.fromName} and ${moment.towardName} leave the conversation unfinished. No relationship change.`;
 else if(choice.mode==='guide'){
  if(roll<chance){type='professional-respect';text=`${moment.fromName} listens to your suggestion and acknowledges ${moment.towardName}’s part in the task. The exchange ends more respectfully.`;}
  else text=`${moment.fromName} hears you out but does not take the suggestion on board. ${edge.friction>=45?'The earlier tension is still unresolved.':mentor.trust<45?'Your advice has not yet earned their confidence.':'They would rather settle this in their own way.'} No relationship change.`;
 }else if(moment.kind==='banter'&&edge.friction<45){type='routine-cohesion';text=`The joke keeps going for a few steps. ${moment.fromName} and ${moment.towardName} now have something to laugh about together.`;}
 else if(competitive&&edge.trust>=45){type='rivalry-inspiration';text=`${moment.fromName} challenges ${moment.towardName} to do better on the next task. There is an edge to it, but also respect.`;}
 else if(roll<.35||trait(run,a)==='Patient'){type='professional-respect';text=`${moment.fromName} lets ${moment.towardName} finish explaining. They still disagree, but understand the decision better.`;}
 else {type='field-disagreement';positive=false;text=`Neither backs down. ${moment.fromName} carries more resentment toward ${moment.towardName} into the next part of the mission.`;}
 return applyMoment(run,moment,type,text,positive);
}
