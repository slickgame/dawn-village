import {roster, encounters, getEncounter} from './model.js';
import {renderView, renderSentryChapter, renderSentryStory} from './views.js';
import {renderCastPortrait} from './cast-art.js';

const byId = new Map(roster.map(person => [person.id, person]));
const campaignArt = [
  {id:'disagreement', label:'A Sharp Reply', kindLabel:'Disagreement', text:(a,b)=>
    a.name+' questions the last trail-marker handoff. '+b.name+' remembers the call differently.'},
  {id:'strap', label:'A Hand Without Asking · Loose strap', title:'A Hand Without Asking', kindLabel:'Practical help', text:(a,b)=>
    b.name+' notices a strap coming loose on '+a.name+'’s pack and stops to secure it before anything falls out.'}
];
const byKind = new Map([...encounters, ...campaignArt].map(type => [type.id, type]));
const genin = roster.filter(person => person.id !== 'jonin');
const conceptNav = document.querySelector('nav[aria-label="Desktop concept"]');
const params = new URLSearchParams(location.search);
const screen = document.querySelector('#screen');
const dialog = document.querySelector('#pair-dialog');
const select = document.querySelector('#encounter');
const trailKnots = document.querySelector('#trail-knots');
trailKnots.checked = params.get('drill') === 'trail-knots';
const pairButton = document.querySelector('#choose-pair');
const status = document.querySelector('#status');

let design = ['a', 'b', 'c'].includes(params.get('concept')) ? params.get('concept') : 'a';
let kind = byKind.has(params.get('encounter')) ? params.get('encounter') : 'banter';
let first = byId.has(params.get('from')) ? params.get('from') : 'nobu';
let second = byId.has(params.get('to')) ? params.get('to') : 'kiko';
function cast() {
  return kind === 'strap' ? genin : roster;
}
function ensurePair() {
  const available = cast();
  if (!available.some(person => person.id === first)) first = available.find(person => person.id !== second).id;
  if (first === second || !available.some(person => person.id === second)) second = available.find(person => person.id !== first).id;
}
ensurePair();
let reading = first;
let chosen = null;
let resultId = null;
let editing = null;
let role = 'from';

for (const [groupLabel, entries] of [['Encounter catalogue', encounters], ['Campaign paintings', campaignArt]]) {
  const group = document.createElement('optgroup');
  group.label = groupLabel;
  for (const type of entries) group.append(new Option(type.label, type.id));
  select.append(group);
}
function roleNames() {
  return kind === 'strap' ? ['Pack wearer','Helper'] : ['Initiator','Respondent'];
}

function draw() {
  const type = byKind.get(kind);
  const a = byId.get(first), b = byId.get(second);
  const artOnly = campaignArt.includes(type);
  let showDrill = false;
  if (artOnly) {
    const story = {actors:[a,b], kind, title:type.title || type.label, kindLabel:type.kindLabel, text:type.text(a,b)};
    screen.innerHTML = '<article class="sm-design sm-slate sm-campaign-painting">'+
      renderSentryChapter(story)+renderSentryStory(story)+'</article>';
  } else {
    const data = getEncounter(first, second, kind, trailKnots.checked ? 'trail-knots' : undefined);
    showDrill = data.hasAlternateDrill;
    let outcome = null;
    if (resultId) {
      const saved = data.outcomes[resultId];
      outcome = {
        ...saved, title: data.choices.find(c => c.id === resultId).title,
        changes: saved.changes.map(row => ({
          ...row, label: byId.get(row.from).short + ' toward ' + byId.get(row.to).short
        }))
      };
    }
    screen.innerHTML = renderView(design, {
      actors: [a,b], title: data.title, kind, sceneKind: data.sceneKind, kindLabel: type.label,
      text: data.text, context: data.context, choices: data.choices, reads: data.reads,
      perspective: reading, selected: chosen, outcome
    });
  }
  conceptNav.hidden = artOnly;
  conceptNav.querySelectorAll('[data-design]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.design === design));
  });
  select.value = kind;
  document.querySelector('#practice-setting').hidden = !showDrill;
  const [firstRole, secondRole] = roleNames();
  document.querySelector('#pair-label').textContent = a.name + ' → ' + b.name;
  pairButton.setAttribute('aria-label','Change pair. '+firstRole+' '+a.name+', '+secondRole+' '+b.name);
  const url = new URL(location.href);
  for (const [key, value] of Object.entries({concept:design, from:first, to:second, encounter:kind})) {
    url.searchParams.set(key, value);
  }
  if (showDrill && trailKnots.checked) url.searchParams.set('drill','trail-knots');
  else url.searchParams.delete('drill');
  history.replaceState(null, '', url);
}

function reset() {
  chosen = null;
  resultId = null;
  reading = first;
  draw();
}

function record(id) {
  if (!getEncounter(first, second, kind).outcomes[id] || resultId) return;
  resultId = id;
  chosen = null;
  draw();
  document.querySelector('#result-title').focus();
  status.textContent = 'Showing the sample outcome.';
}

document.querySelector('nav').addEventListener('click', event => {
  const button = event.target.closest('[data-design]');
  if (!button) return;
  design = button.dataset.design;
  chosen = null;
  draw();
});
select.addEventListener('change', () => {
  kind = select.value;
  ensurePair();
  reset();
});
trailKnots.addEventListener('change', reset);
document.querySelector('#swap').addEventListener('click', () => {
  [first, second] = [second, first];
  reset();
  status.textContent = roleNames()[0]+' is now '+byId.get(first).name+'.';
});

screen.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || event.detail > 1) return;
  if (button.dataset.choice && !resultId) {
    if (design !== 'b') return record(button.dataset.choice);
    chosen = button.dataset.choice;
    draw();
    screen.querySelector('[data-choice="'+chosen+'"]').focus({preventScroll:true});
  } else if (button.hasAttribute('data-confirm') && chosen) {
    record(chosen);
  } else if (button.hasAttribute('data-replay')) {
    reset();
    screen.querySelector('[data-choice]').focus();
  } else if (button.dataset.perspective) {
    reading = button.dataset.perspective;
    draw();
    screen.querySelector('[data-perspective="'+reading+'"]').focus({preventScroll:true});
    status.textContent = byId.get(reading).name+'’s perspective selected.';
  }
});

function fillPicker() {
  const roles = document.querySelector('#roles');
  const people = document.querySelector('#people');
  roles.replaceChildren();
  people.replaceChildren();
  const [firstRole, secondRole] = roleNames();
  for (const [slot, label] of [['from',firstRole], ['to',secondRole]]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.role = slot;
    button.setAttribute('aria-pressed', String(slot === role));
    const caption = document.createElement('small');
    caption.textContent = label;
    const name = document.createElement('b');
    name.textContent = byId.get(editing[slot]).name;
    button.append(caption, name);
    roles.append(button);
  }
  for (const person of cast()) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.actor = person.id;
    const selected = person.id === editing[role];
    button.setAttribute('aria-pressed', String(selected));
    const other = role === 'from' ? 'to' : 'from';
    button.disabled = person.id === editing[other];
    button.setAttribute('aria-label', person.name+', '+person.rank+(button.disabled?', assigned to the other role':''));
    const art = document.createElement('span');
    art.className = 'picker-portrait';
    art.innerHTML = renderCastPortrait(person, 'ambition');
    const labels = document.createElement('span');
    const name = document.createElement('strong');
    name.textContent = person.name;
    const rank = document.createElement('small');
    rank.textContent = person.rank;
    labels.append(name, rank);
    button.append(art, labels);
    people.append(button);
  }
}
pairButton.addEventListener('click', () => {
  editing = {from:first, to:second};
  role = 'from';
  fillPicker();
  dialog.showModal();
  dialog.querySelector('[data-role="from"]').focus();
});
dialog.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.role) {
    role = button.dataset.role;
    fillPicker();
    dialog.querySelector('[data-role="'+role+'"]').focus();
  } else if (button.dataset.actor && !button.disabled) {
    editing[role] = button.dataset.actor;
    fillPicker();
    dialog.querySelector('[data-actor="'+editing[role]+'"]').focus({preventScroll:true});
  } else if (button.id === 'apply-pair') {
    first = editing.from;
    second = editing.to;
    dialog.close();
    reset();
    status.textContent = pairButton.getAttribute('aria-label');
  } else if (button.id === 'close-pair' || button.id === 'cancel-pair') {
    dialog.close();
  }
});
dialog.addEventListener('close', () => {
  editing = null;
  pairButton.focus({preventScroll:true});
});
draw();
