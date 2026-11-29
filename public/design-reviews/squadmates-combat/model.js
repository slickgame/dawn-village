import {memoryEffects} from './memory-effects.js';

// Names, traits and ambitions are fixture identities, never permanent properties of an appearance.
// First three from mission preparation's Day 3 sample. The other students were generated with
// field-pair-review seeds 0, 1, 2, 2, 3 and 8 respectively, then assigned their mission art sets.
const members = [
  ['nobu','Sumi Aven','Cautious','become a Jōnin'],
  ['kiko','Yuzu Kaji','Reserved','become stronger than an older sibling'],
  ['ren','Akira Ibara','Cautious','be someone the squad can depend on'],
  ['sade','Daichi Ibara','Curious','be someone the squad can depend on'],
  ['toma','Hana Hayashi','Reckless','be someone the squad can depend on'],
  ['kaori','Kenta Naru','Proud','protect their family'],
  ['minori','Misaki Dane','Curious','protect their family'],
  ['sora','Suiren Ren','Proud','prove they belong in Dawn'],
  ['kohana','Naori Hayashi','Proud','prove they belong in Dawn'],
  ['jonin','Rin','Patient','bring every student home ready to lead the next patrol']
];
export const roster = members.map(([id,name,trait,goal])=>({
  id,name,short:name.split(' ')[0],rank:id==='jonin'?'Jōnin':'Genin',art:id==='jonin'?'rin':id,trait,goal
}));
const byId = new Map(roster.map(person=>[person.id,person]));

export const encounters = [
  {id:'banter',title:'You Had to Be There',label:'Inside joke',requires:'A harmless incident both participants remember.'},
  {id:'contest',title:'Anything You Can Do',label:'Friendly contest',requires:'A safe practice task that both participants can perform.'},
  {id:'credit',title:'That Was My Idea',label:'Credit dispute',requires:'Two recorded contributions, with one still unacknowledged.'},
  {id:'help',title:'A Hand Without Asking',label:'Practical help',requires:'A fatigued carrier, a willing helper and room for the proposed load.'},
  {id:'ambition',title:'What I Am Working Toward',label:'Ambition',requires:'A previously established goal and a private moment to talk.'},
  {id:'reconciliation',title:'Can We Start Again?',label:'Reconciliation',requires:'Unresolved tension and a low-stakes task they can share.'}
];
const byKind = new Map(encounters.map(type=>[type.id,type]));
const metricKeys = ['trust','respect','rivalry','friction','familiarity'];

function edgeAtStart(a,b,type) {
  const rankTrust = b.id==='jonin'?32:a.id==='jonin'?34:28;
  const rankRespect = b.id==='jonin'?42:a.id==='jonin'?34:26;
  return {trust:rankTrust,respect:rankRespect,rivalry:a.id==='jonin'||b.id==='jonin'?0:10,
    friction:type==='reconciliation'?(a.id<b.id?49:55):type==='credit'?22:5,familiarity:10};
}

// These labels follow relationshipRead's bands. Rank and setup determine the sample edge,
// including the recorded strain required for reconciliation.
function read(a,b,type) {
  const edge=edgeAtStart(a,b,type);
  return {from:a.id,to:b.id,overall:edge.friction>=55?'Strained relationship':'Unproven teammates',
    trust:edge.trust<35?'Unproven':'Developing',
    friction:edge.friction<15?'Easy':edge.friction<30?'Minor':edge.friction<50?'Strained':'Volatile'};
}

function effect(from,to,memory,repair=0) {
  return {from,to,memory,repair};
}
function response(id,title,detail,text,effects=[],field=[]) {
  return {id,title,detail,text,effects,field};
}

function changedRows(effects,type) {
  const rows=new Map();
  function apply(a,b,deltas) {
    const key=a.id+'>'+b.id;
    const original=edgeAtStart(a,b,type);
    const current=rows.get(key) || {a,b,original,current:{...original}};
    for (const [stat,delta] of Object.entries(deltas)) current.current[stat]=Math.max(0,Math.min(100,current.current[stat]+delta));
    rows.set(key,current);
  }
  for (const {from,to,memory,repair} of effects) {
    if (memory) {
      const table=memoryEffects[memory];
      const trait=from.id==='jonin'?'Neutral':from.trait;
      const [forward,reverse]=table[trait] || table.Neutral;
      apply(from,to,forward);
      apply(to,from,reverse);
    }
    // Incremental repair is a proposed effect specific to these new encounters.
    if (repair) apply(from,to,{friction:-repair});
  }
  return Array.from(rows.values()).map(({a,b,original,current})=>({
    from:a.id,to:b.id,stats:metricKeys.filter(k=>current[k]!==original[k])
      .map(key=>({key,before:original[key],after:current[key]}))
  })).filter(row=>row.stats.length);
}

const callbacks = [
  ['a crow walked off with the blank route marker','the patrol’s new quartermaster'],
  ['a gust kept turning the map back to yesterday’s route','a map with a sense of nostalgia'],
  ['a goat planted itself squarely on the tally board','the head of the counting department'],
  ['the wind chime rang before anyone reached the checkpoint','a remarkably punctual patrol'],
  ['a paper seal stuck to the outside of the empty rice pot','a classified lunch'],
  ['the route flag kept pointing straight down at the flagpole','directions to our current location']
];

function banter(a,b,pairIndex) {
  const [incident,punchline]=callbacks[pairIndex%callbacks.length];
  const quiet=b.trait==='Reserved';
  const bothStudents=a.id!=='jonin' && b.id!=='jonin';
  const leader=a.id==='jonin'?a:b, student=a.id==='jonin'?b:a;
  return {
    context:'Earlier at the checkpoint, '+incident+'. Both saw it.',
    text:a.short+' calls it “'+punchline+'.” '+(quiet?b.short+' hides a grin behind one hand.':b.short+' catches the reference and starts laughing.'),
    responses:[
      response('pair',bothStudents?'Let them enjoy it':'Keep it between you',
        'Give the joke a moment of its own.',
        a.short+' repeats the line just quietly enough for '+b.short+' to hear. The two share a laugh before moving on.',
        [effect(a,b,'routine-cohesion')]),
      response('join',bothStudents?'Join the joke':'Trade another line',
        bothStudents?'Add a line to the harmless story.':'Answer the callback in kind.',
        bothStudents
          ?'Rin asks whether to put it in the mission report. '+a.short+' laughs at the deadpan delivery, and '+b.short+' lets the silence do the rest.'
          :leader.short+' lets '+student.short+' have the last line. It feels easier to talk as they walk.',
        bothStudents?[effect(a,byId.get('jonin'),'mentor-trust')]:[effect(student,leader,'mentor-trust')]),
      response('invite','Bring the squad in','Give the others the context before sharing.',
        quiet?b.short+' asks to keep the story between them. The request is respected.':
          b.short+' retells the incident so no one is left guessing. '+a.short+' gives the punchline back to '+b.short+'.',
        quiet?[]:[effect(a,b,'routine-cohesion')])
    ]
  };
}

const drills = [
  ['a trail-knot drill','tie the three marked knots','a clean finish','trailKnot'],
  ['a route-memory drill','recall the last four trail marks','an accurate route','contestMemory'],
  ['a packing drill','secure the practice rolls','a pack that stays balanced','contestPacking']
];
function contest(a,b,pairIndex,practice) {
  const sample = drills[pairIndex%drills.length];
  const [drill,task,finish,sceneKind] = practice === 'trail-knots' ? drills[0] : sample;
  const mentor=a.id==='jonin'||b.id==='jonin';
  const wary=b.trait==='Cautious'||b.trait==='Reserved';
  return {
    sceneKind, hasAlternateDrill:sample !== drills[0],
    context:'Both completed '+drill+' at the last stop and have time for one more round.',
    text:a.short+' offers a friendly contest to '+task+'. '+(mentor?'The Jōnin proposes the same starting conditions for both.':b.short+' asks what will count as '+finish+'.'),
    responses:[
      response('match',mentor?'Take the challenge':'Allow a friendly round','Agree on the rules and run one attempt.',
        b.short+' agrees once the rules are clear. '+a.short+' finishes a breath ahead, then asks to see '+b.short+'’s method.',
        [effect(b,a,'rivalry-inspiration')],[a.short+' · Fatigue 2 → 3',b.short+' · Fatigue 2 → 3']),
      response('team','Try it together','Trade turns and work toward one clean finish.',
        (wary?b.short+' takes a moment to check the setup. ':b.short+' starts the count. ')+a.short+' takes the first half and '+b.short+' completes the second without a mistake.',
        [effect(a,b,'shared-responsibility')],[a.short+' · Fatigue 2 → 3',b.short+' · Fatigue 2 → 3']),
      response('decline','Decline the round','Save the squad’s energy for the next leg.',
        a.short+' packs the practice gear away. '+b.short+' suggests saving the contest for a rest day.')
    ]
  };
}

function credit(a,b) {
  const involved=a.id==='jonin'||b.id==='jonin';
  const proud=a.trait==='Proud';
  return {
    context:a.short+' spotted the erased trail mark. '+b.short+' used it to find the safe bend. The field note credits only '+b.short+' for the route.',
    text:a.short+' points to the map. “That mark was how we found the turn.” '+(b.id==='jonin'?'Rin checks the field note and sees whose name was missed.':b.short+' looks up from the report.'),
    responses:[
      response('both',involved?'Correct the field note':'Recognize both contributions','Record who found the mark and who traced the route.',
        b.short+' names the two separate contributions aloud and updates the note. '+a.short+' can see the correction on the page.',
        [effect(a,b,'professional-respect',2)]),
      response('explain',b.id==='jonin'?'Explain the Jōnin’s account':'Ask for the full account','Give the person who received praise a chance to explain.',
        b.short+' walks through the turn and points to '+a.short+'’s original mark. '+a.short+' listens to the whole explanation.',
        [effect(a,b,'professional-respect')]),
      response('pass','Let the moment pass','Leave the field note as it stands.',
        proud?a.short+' folds the map without another word. The missing credit still stings.':
          a.short+' returns to the line. The contribution is still missing from the note, and the conversation stays unfinished.',
        proud?[effect(a,b,'field-disagreement')]:[])
    ]
  };
}

function help(a,b) {
  const offerCapacity=a.id==='jonin'?8:6;
  const carrierCapacity=b.id==='jonin'?8:6;
  const offerLoad=offerCapacity-2, carrierLoad=carrierCapacity;
  const wary=b.trait==='Proud'||b.trait==='Reserved';
  const moving=qty=>[
    a.short+' · '+offerLoad+' → '+(offerLoad+qty)+' of '+offerCapacity+' pack units',
    b.short+' · '+carrierLoad+' → '+(carrierLoad-qty)+' of '+carrierCapacity+' pack units'
  ];
  return {
    context:b.short+' has 6 fatigue and carries '+carrierLoad+' of '+carrierCapacity+' pack units, including two chakra rations. '+a.short+' has two free spaces.',
    text:a.short+' sees '+b.short+' readjust the full pack at the rise. “I can take the rations up this stretch.”',
    responses:[
      response('accept','Accept the offer','Move both rations into the helper’s ordinary pack.',
        b.short+' passes over both rations. '+a.short+' secures them and waits until '+b.short+' is ready to walk.',
        [effect(b,a,'protective-trust')],moving(2)),
      response('share','Split the load','Move one ration and leave one with its carrier.',
        b.short+' keeps one ration handy and passes the other to '+a.short+'. The pair sets out together.',
        [effect(b,a,'shared-responsibility')],moving(1)),
      response('ask',b.id==='jonin'?'Let Rin answer':'Let the carrier decide','Make space for a refusal.',
        wary?b.short+' keeps both rations and thanks '+a.short+' for asking first.':
          b.short+' chooses to hand over one ration. '+a.short+' accepts that answer without pressing for the other.',
        wary?[]:[effect(b,a,'protective-trust')],wary?[]:moving(1)),
      response('keep','Keep the packs as they are','Take a short pause before walking on.',
        a.short+' stays beside '+b.short+' while the straps are checked. Both rations stay in the original pack.')
    ]
  };
}

function ambition(a,b) {
  const cautious=a.trait==='Reserved'||a.trait==='Cautious';
  const mentor=a.id==='jonin'||b.id==='jonin';
  const goal=a.goal.replace('their family','my family').replace('they belong','I belong');
  return {
    context:a.short+' mentioned this goal in an earlier private conversation.',
    text:'“I still want to '+goal+',” '+a.short+' tells '+b.short+'. '+(a.id==='jonin'?'The student waits. It is unusual to hear what their teacher is working on.':'It is the first quiet moment the two have had since the pass.'),
    responses:[
      response('listen',mentor?'Hear them out':'Listen first','Let the speaker choose what to share.',
        a.short+' explains why this goal has stayed with them. '+b.short+' remembers the detail without promising an easy path.',
        [effect(a,b,mentor?'mentor-confidence':'protective-trust')]),
      response('support','Offer a little support','Ask what kind of support the speaker would welcome.',
        cautious?a.short+' asks '+b.short+' to check in privately after the next mission.':
          a.short+' asks '+b.short+' to watch one practice attempt next time. '+b.short+' agrees.',
        [effect(a,b,'professional-respect')]),
      response('advice',a.id==='jonin'?'Ask about the next step':'Offer qualified advice',
        a.id==='jonin'?'Ask how the goal shapes the Jōnin’s work.':'Draw on the Jōnin’s experience setting attainable training goals.',
        a.id==='jonin'?b.short+' asks how Rin measures progress. Rin describes one habit to assess on the next patrol.':
          'Rin suggests naming one small step to attempt next week. '+a.short+' considers the idea and keeps the choice of step.',
        a.id==='jonin'?[effect(b,a,'professional-respect')]:[effect(a,byId.get('jonin'),'mentor-confidence')]),
      response('privacy','Respect their privacy','Leave the subject with the speaker.',
        b.short+' lets the conversation rest. '+a.short+' can choose whether to bring it up again.')
    ]
  };
}

function reconciliation(a,b) {
  const proud=b.trait==='Proud'||b.trait==='Reserved';
  const involved=a.id==='jonin'||b.id==='jonin';
  return {
    context:'Yesterday’s watch handoff ended in an argument. Both are still tense and have been assigned the same map check today.',
    text:a.short+' holds out the map. “Can we start this check again?” '+(proud?b.short+' keeps a finger on the disputed mark.':b.short+' waits for the rest of the sentence.'),
    responses:[
      response('space',involved?'Ask what they need':'Give them space','Let both decide whether to restart the conversation.',
        proud?b.short+' asks for time before talking. '+a.short+' accepts the answer.':
          b.short+' agrees to try today’s check together. The older disagreement is still open.',
        proud?[]:[effect(b,a,null,1)]),
      response('mediate',involved?'Acknowledge your part':'Mediate the handoff',
        involved?'Let the Jōnin name their part and hear the student’s account.':'Invite each person to name one thing they would handle differently.',
        involved?'Rin names one instruction that was unclear. The student explains how it sounded at the time. Both agree on a clearer handoff.':
          a.short+' and '+b.short+' compare what each thought the order meant. They agree to repeat the next handoff aloud.',
        [effect(a,b,'professional-respect',2),effect(b,a,null,1)]),
      response('cooperate','Start with the shared task','Give each person a clear part of the map check.',
        a.short+' reads the marks while '+b.short+' checks the landmarks. Finishing one task together makes the next conversation easier.',
        [effect(a,b,'shared-responsibility',1)]),
      response('separate','Give them separate duties','Keep the route moving while the tension settles.',
        a.short+' checks the route and '+b.short+' takes the next tally. Neither has to reopen the argument today.')
    ]
  };
}

const scenes={banter,contest,credit,help,ambition,reconciliation};

// from is the initiator, to is the respondent. A relationship change can run in
// either direction, or toward the supervising Jōnin when they enter a student exchange.
export function getEncounter(fromId,toId,encounterId,practice) {
  const from=byId.get(fromId),to=byId.get(toId),definition=byKind.get(encounterId);
  if (!from||!to||from===to||!definition) throw new RangeError('Choose two different roster members and a listed encounter.');
  const pairIndex=roster.indexOf(from)*7+roster.indexOf(to)*3;
  const scene=scenes[encounterId](from,to,pairIndex,practice);
  const outcomes=Object.fromEntries(scene.responses.map(({id,text,effects,field})=>
    [id,{text,changes:changedRows(effects,encounterId),field}]));
  return {from,to,type:encounterId,sceneKind:scene.sceneKind || encounterId,hasAlternateDrill:!!scene.hasAlternateDrill,title:definition.title,text:scene.text,context:scene.context,
    reads:[read(from,to,encounterId),read(to,from,encounterId)],
    choices:scene.responses.map(({id,title,detail})=>({id,title,detail})),outcomes};
}
