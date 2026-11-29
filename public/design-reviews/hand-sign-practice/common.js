import {renderLedger} from './ledger.js';
import {renderFolio} from './folio.js';
import {renderPavilion} from './pavilion.js';

const BASE = 'https://dawn-village-playtest.vercel.app';
const root = document.getElementById('hands-review');
const fixture = await fetch('./review-fixture.json').then(response => {
  if (!response.ok) throw new Error('The review sample could not load.');
  return response.json();
});
const variants = {
  a:{className:'ledger',name:'Seal Ledger',render:renderLedger},
  b:{className:'folio',name:'Rainfall Folio',render:renderFolio},
  c:{className:'pavilion',name:'Rain Pavilion',render:renderPavilion},
};
const params = new URLSearchParams(location.search);
const state = {...fixture.default,concept:variants[params.get('concept')] ? params.get('concept') : 'a'};
const asset = path => path.startsWith('./') || path.startsWith('https:') ? path : BASE + path;
const escape = text => String(text ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const amount = value => Number(value.toFixed(2));
const range = (low, high) => low === high ? `${amount(low)}` : `${amount(low)}–${amount(high)}`;
const currentActor = id => fixture.actors.find(actor => actor.id === id);
const selectedActors = () => [currentActor(state.actorId), ...(state.exercise === 'pair' ? [currentActor(state.partnerId)] : [])].filter(Boolean);
const preview = () => fixture.previews[state.exercise][state.exercise === 'pair' ? `${state.actorId}|${state.partnerId}` : state.actorId];
const glyphs = {
  check:'m5 12 4 4 10-10',arrow:'M4 12h15m-6-6 6 6-6 6',crest:'M3 20h18M7 15 3 9m9 4V3m5 12 4-6',
  compass:'M12 2v2m0 16v2m8-10h2M2 12h2M16 8l-2 6-6 2 2-6zM12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16z',
  flag:'M5 21V4c4-4 8 4 14 1v10c-6 3-10-4-14-1',book:'M3 4h7l2 2 2-2h7v14h-7l-2 2-2-2H3zM12 6v14',
};
const glyph = name => `<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${glyphs[name]}"/></svg>`;
const portrait = actor => `<span class="participant-portrait"><img src="${asset(actor.portrait)}" alt=""/><img class="portrait-ring" src="${asset('/images/ui/seal-archive/jade-ring.webp')}" alt=""/></span>`;
const drillIcon = exercise => `<img class="drill-art" src="${exercise === 'steady' ? asset('/images/element-development/sentry-v246/practice-refine-v3.webp') : `./assets/practice-${exercise}.webp`}" alt=""/>`;

function header() {
  const m = fixture.mission;
  return `<header class="review-header"><div class="top-row"><div class="brand">${glyph('crest')}Village in the Dawn<i></i>Day ${m.day}</div><nav class="concept-tabs" aria-label="Desktop concepts">${Object.entries(variants).map(([key,variant]) => `<button type="button" data-concept="${key}" ${state.concept === key ? 'aria-current="page"' : ''}><b>${key.toUpperCase()}</b> · ${variant.name}</button>`).join('')}</nav></div>
    <div class="title-row"><span class="rank"><b>${escape(m.rank)}</b><small>Rank</small></span><div class="screen-title"><p class="kicker">Hand-sign development · ${escape(m.title)}</p><h1>Between the Drops</h1></div><div class="destination plate">${glyph('flag')}<span><b>${escape(m.location)}</b><small>Expected return Day ${m.expectedReturn}</small></span></div></div>
    <div class="route-rail"><span>${glyph('compass')}Field route</span><ol aria-label="Twelve-stage field route">${Array.from({length:m.stages},(_,i)=>i+1).map(stage => `<li class="${stage < m.stage ? 'visited' : ''}" ${stage === m.stage ? 'aria-current="step"' : ''}><span>${stage}</span>${stage < m.stage ? glyph('check') : ''}</li>`).join('')}</ol><span class="route-phase">${glyph('book')}Practice setup</span><span class="stage-read"><b>Stage ${m.stage} / ${m.stages}</b><small>${m.completedBefore} stops completed</small></span></div></header>`;
}

function scene({paired = state.exercise === 'pair'} = {}) {
  const actors = selectedActors();
  return `<figure class="practice-scene ${paired ? 'is-paired' : ''}"><img class="scene-background" src="./assets/rain-shelter.webp" alt="Rain falling beyond a quiet forest shelter."/>
    ${actors.map((actor,i) => `<img class="scene-character ${i ? 'partner' : ''}" src="${asset(`/images/squad-instruction/field-signs/${actor.artId}.webp`)}" alt="${escape(actor.name)} practicing a hand seal."/>`).join('')}
    <span class="scene-place plate">${glyph('compass')}A passing shower</span><figcaption class="scene-caption"><p class="kicker">A moment beneath the eaves</p><h2>${escape(fixture.exercises[state.exercise].title)}</h2><p>${state.exercise === 'pair' ? 'Take turns setting a rhythm both shinobi can follow.' : state.exercise === 'push' ? 'Try a faster sequence without losing its shape.' : 'Slow the difficult transitions. Let precision become instinct.'}</p></figcaption></figure>`;
}

function drills() {
  return `<div class="drill-grid" aria-label="Choose a hand-sign exercise">${Object.entries(fixture.exercises).map(([key,spec]) => `<button type="button" class="drill-card" data-exercise="${key}" aria-pressed="${state.exercise === key}">${drillIcon(key)}<span class="drill-copy"><b>${escape(spec.title)}</b><small>${key === 'steady' ? 'A controlled solo sequence' : key === 'push' ? 'Faster pace · variable progress' : 'Shared rhythm · possible rapport'}</small><span class="drill-forecast">+${range(...spec.gain)} speed <i>·</i> +${range(...spec.fatigue)} fatigue${key === 'pair' ? ' each' : ''}</span></span>${state.exercise === key ? `<span class="drill-selected">${glyph('check')}</span>` : ''}</button>`).join('')}</div>`;
}

function participants() {
  return `<section class="participants"><div class="participants-heading"><p class="kicker">${state.exercise === 'pair' ? 'Choose two different shinobi' : 'Practicing shinobi'}</p><small>${fixture.candidates[state.exercise].length} eligible</small></div><div class="participant-slots">${selectedActors().map((actor,i) => `<label class="participant-slot" data-slot="${i}">${portrait(actor)}<span class="participant-copy"><b>${escape(actor.name)}</b><small>${escape(actor.rank)} · ${amount(actor.handSigns)} hand-sign speed</small></span><select aria-label="${i ? 'Practice partner' : 'Practicing shinobi'}" data-participant="${i ? 'partnerId' : 'actorId'}">${fixture.actors.filter(person => fixture.candidates[state.exercise].includes(person.id) && person.id !== (i ? state.actorId : state.exercise === 'pair' ? state.partnerId : null)).map(person => `<option value="${person.id}" ${actor.id === person.id ? 'selected' : ''}>${escape(person.name)} · ${escape(person.rank)}</option>`).join('')}</select></label>`).join('')}</div></section>`;
}

function forecast() {
  const p = preview();
  return `<section class="practice-forecast" aria-label="Actual practice forecast"><div class="forecast-heading"><p class="kicker">Before → after practice</p><h2>Expected development</h2></div>${p.participants.map(person => `<div class="forecast-person"><div class="forecast-name"><b>${escape(person.name)}</b><small>${state.exercise === 'push' ? 'Possible range' : state.exercise === 'pair' ? 'Each participant' : 'Permanent progress'}</small></div><dl class="forecast-metrics"><div class="metric-speed" data-metric="speed"><dt>Hand-sign speed</dt><dd><span>${amount(person.before)}</span><i>→</i><b>${range(person.afterMin,person.after)}</b><small>+${range(person.afterMin-person.before,person.after-person.before)}</small></dd></div><div class="metric-fatigue" data-metric="fatigue"><dt>Fatigue</dt><dd><span>${amount(person.fatigueBefore)}</span><i>→</i><b>${range(person.fatigueBefore+person.fatigueMin,person.fatigueBefore+person.fatigue)}</b><small>+${range(person.fatigueMin,person.fatigue)}</small></dd></div></dl></div>`).join('')}<div class="no-chakra">${glyph('check')}Chakra unchanged <span>No chakra cost</span></div></section>`;
}

function notes() {
  return `<div class="practice-note"><span class="note-mark">${glyph('book')}</span><p>${state.exercise === 'push' ? 'Rushing can bring less progress and more fatigue. The result is recorded once after practice.' : state.exercise === 'pair' ? 'Rapport may improve when personalities and past interactions support it. A bond is not guaranteed.' : 'A short, controlled sequence builds permanent hand-sign speed. This stop permits one practice decision.'}</p></div>`;
}

function footer() {
  const p = preview(), spec=fixture.exercises[state.exercise];
  return `<footer class="review-footer"><div class="footer-summary">${drillIcon(state.exercise)}<span><small class="kicker">Practice forecast</small><b>${selectedActors().map(actor=>escape(actor.name)).join(' + ')} · +${range(...spec.gain)} speed · +${range(...spec.fatigue)} fatigue${state.exercise === 'pair' ? ' each' : ''}</b><small>Chakra unchanged</small></span></div><div class="footer-actions"><button class="secondary plate" type="button" data-action="skip">Continue onward<small>Skip without gains or costs</small></button><button class="primary brush" type="button" data-action="practice">Begin practice ${glyph('arrow')}</button></div></footer>`;
}

function render() {
  const variant=variants[state.concept];
  root.className=`hands-review variant-${variant.className}`;
  root.dataset.exercise=state.exercise;
  root.innerHTML=variant.render({fixture,exercise:state.exercise,asset,header,footer,scene,drills,participants,forecast,notes});
  root.querySelectorAll('[data-concept]').forEach(button=>button.addEventListener('click',()=>{
    state.concept=button.dataset.concept;
    const next=new URL(location.href);next.searchParams.set('concept',state.concept);history.replaceState({},'',next);
    render();
  }));
  root.querySelectorAll('[data-exercise]').forEach(button=>button.addEventListener('click',()=>{
    state.exercise=button.dataset.exercise;
    if(state.exercise==='pair' && state.actorId===state.partnerId)state.partnerId=fixture.candidates.pair.find(id=>id!==state.actorId);
    render();
  }));
  root.querySelectorAll('select[data-participant]').forEach(select=>select.addEventListener('change',()=>{state[select.dataset.participant]=select.value;render();}));
  root.querySelectorAll('[data-action]').forEach(button=>button.addEventListener('click',()=>{
    const notice=document.createElement('dialog');notice.className='review-notice';
    notice.innerHTML='<p class="kicker">Desktop concept review</p><h2>Review only</h2><p>These choices preview the real exercise forecasts. Your campaign has not changed.</p><form method="dialog"><button class="plate">Back to concept</button></form>';
    root.append(notice);notice.showModal();notice.addEventListener('close',()=>notice.remove());
  }));
}
render();
