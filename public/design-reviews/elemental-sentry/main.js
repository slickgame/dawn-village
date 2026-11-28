const BASE = 'https://dawn-village-playtest.vercel.app';
const asset = path => path.startsWith('https://') || path.startsWith('./') ? path : BASE + path;
const natureIcons = Object.fromEntries(['Fire','Wind','Lightning','Earth','Water'].map(n => [n, './assets/element-'+n.toLowerCase()+'.webp']));
const practiceIcons = {nature:'./assets/practice-shape-wind.webp',known:'./assets/practice-refine-v3.webp',learn:'./assets/practice-learn.webp'};
const fixture = await fetch('./review-fixture.json').then(response => {
  if (!response.ok) throw new Error('The comparison sample could not load.');
  return response.json();
});
const safe = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const num = value => Number.isFinite(value) ? String(Number(value.toFixed(2))) : '—';
const delta = value => value > 0 ? '+' + num(value) : value < 0 ? '−' + num(-value) : '0';
const modes = ['nature','known','learn'];
const names = {b:'Sentry Ink · Refined'};
const params = new URLSearchParams(location.search);
const state = {
  concept: Object.hasOwn(names,params.get('concept')) ? params.get('concept') : 'b',
  actorId: fixture.actors.some(actor => actor.id === params.get('actor')) ? params.get('actor') : fixture.default.actorId,
  mode: modes.includes(params.get('mode')) ? params.get('mode') : fixture.default.mode,
  technique: '', phase:'preview', picker:false,
};
const root = document.getElementById('element-review');
const characterKeys = {'player-jonin':'jonin'};
for (const [index,actor] of fixture.actors.filter(actor => actor.id !== 'player-jonin').entries()) characterKeys[actor.id] = ['nobu','kiko','ren'][index];
const glyphs = {
  crest:'M3 20h18M7 15 3 9m9 4V3m5 12 4-6',
  compass:'M12 1.5v2m0 17v2m8.5-10.5h2m-21 0h2M16.2 7.7l-2.5 6-5.9 2.5 2.5-6z M12 3.3a8.7 8.7 0 1 1 0 17.4 8.7 8.7 0 0 1 0-17.4z',
  flag:'M5 21V4c4-4 8 4 14 1v10c-6 3-10-4-14-1',
  book:'M3 4h7l2 2 2-2h7v14h-7l-2 2-2-2H3zM12 6v14',
  arrow:'M4 12h15m-6-6 6 6-6 6',check:'m5 12 4 4 10-10',
};
const glyph = name => `<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${glyphs[name]}"/></svg>`;
function current() {
  const actor = fixture.actors.find(actor => actor.id === state.actorId) || fixture.actors[0];
  const element = actor.element;
  const choices = fixture.choices.filter(choice => choice.actorId === actor.id && choice.element === element);
  const valid = choices.filter(choice => choice.ok);
  if (!valid.some(choice => choice.mode === state.mode)) state.mode = valid[0]?.mode || 'nature';
  const selectedChoice = valid.find(choice => choice.mode === state.mode && (!state.technique || choice.technique === state.technique))
    || valid.find(choice => choice.mode === state.mode);
  const info = fixture.elements[element];
  return {actor,element,choices,selectedChoice,info};
}
function portrait(actor) {
  const source = actor.id === 'player-jonin' ? fixture.joninPortrait : actor.portrait;
  return `<span class="portrait"><img class="portrait-face" src="${safe(asset(source))}" alt="" draggable="false"><img class="portrait-ring" src="${asset('/images/ui/seal-archive/jade-ring.webp')}" alt="" draggable="false"></span>`;
}
function natureTabs() {
  const {element} = current();
  return `<div class="nature-tabs" role="group" aria-label="Choose an affinity">${Object.entries(fixture.elements).map(([nature,info]) => {
    const count = fixture.actors.filter(actor => actor.element === nature && fixture.choices.some(choice => choice.ok && choice.actorId === actor.id && choice.element === nature)).length;
    return `<button type="button" data-nature="${safe(nature)}" aria-pressed="${element === nature}" ${count ? '' : 'disabled'}><img src="${safe(asset(natureIcons[nature] || info.icon))}" alt=""><span><b>${safe(nature)}</b><small>${count ? count + ' eligible' : 'No matching affinity'}</small></span></button>`;
  }).join('')}</div>`;
}
function participantPicker() {
  const {actor,element} = current();
  return `<div class="participant-picker"><div class="participant-summary">${portrait(actor)}<span><small class="kicker">Practicing shinobi</small><b>${safe(actor.name)}</b><small>${safe(actor.rank)} · ${safe(element)} affinity</small></span><img class="participant-affinity" src="${asset(natureIcons[element] || fixture.elements[element].icon)}" alt=""></div>
    <label class="participant-change"><span>Choose shinobi</span><select data-participant aria-label="Choose a shinobi">${fixture.actors.map(person => `<option value="${safe(person.id)}" ${person.id === actor.id ? 'selected' : ''}>${safe(person.name)} · ${safe(person.element)}</option>`).join('')}</select></label></div>`;
}
function roster() {
  const {actor} = current();
  return `<div class="roster" role="group" aria-label="Practicing shinobi">${fixture.actors.map(person => `<button type="button" data-actor="${safe(person.id)}" aria-pressed="${person.id === actor.id}">${portrait(person)}<span><b>${safe(person.name)}</b><small>${safe(person.rank)} · ${safe(person.element)} affinity</small><small>${num(person.chakra)} chakra · ${num(person.fatigue)} fatigue</small></span>${person.id === actor.id ? glyph('check') : ''}</button>`).join('')}</div>`;
}
function techniqueIcon(choice) {
  const {element,info} = current();
  if (choice?.mode === 'nature') return asset(element === 'Wind' ? practiceIcons.nature : natureIcons[element]);
  if (choice?.mode === 'known') return asset(practiceIcons.known);
  if (choice?.mode === 'learn') return asset(practiceIcons.learn);
  const id = choice?.mode === 'learn' ? info.techniqueDefinition.id : choice?.technique?.toLowerCase().replace(/[^a-z0-9]+/g,'-');
  return id ? asset(`/images/creator/techniques/${id}-icon.webp`) : asset(natureIcons[element] || fixture.elements[element].icon);
}
function exerciseModes() {
  const {choices,info,element} = current();
  const labels = {nature:`Shape ${element.toLowerCase()} nature`,known:'Refine a known jutsu',learn:`Learn ${info.technique}`};
  const notes = {nature:'Permanent nature proficiency',known:'Technique XP and proficiency',learn:'Learning points toward 100%'};
  return `<div class="exercise-modes" role="group" aria-label="Choose an exercise">${modes.map(mode => {
    const legal = choices.find(choice => choice.mode === mode && choice.ok);
    const blocked = choices.find(choice => choice.mode === mode && !choice.ok);
    return `<button type="button" data-mode="${mode}" aria-pressed="${state.mode === mode}" ${legal ? '' : 'disabled'}><img src="${safe(techniqueIcon(legal || {mode}))}" alt=""><span><b>${safe(labels[mode])}</b><small>${safe(legal ? notes[mode] : blocked?.reason || 'No eligible exercise')}</small></span>${state.mode === mode ? glyph('check') : ''}</button>`;
  }).join('')}</div>`;
}
function techniquePicker() {
  if (state.mode !== 'known') return '';
  const {choices,selectedChoice} = current();
  const valid = choices.filter(choice => choice.ok && choice.mode === 'known');
  return valid.length > 1 ? `<label class="technique-picker"><span>Known technique</span><select data-technique aria-label="Choose a known technique">${valid.map(choice => `<option value="${safe(choice.technique)}" ${choice === selectedChoice ? 'selected' : ''}>${safe(choice.technique)}</option>`).join('')}</select></label>`
    : `<div class="technique-picker single-technique"><small class="kicker">Known technique</small><b>${safe(selectedChoice?.technique)}</b></div>`;
}
function forecast() {
  const {actor,element,selectedChoice,info} = current();
  if (!selectedChoice) return '<div class="forecast"><h2>No eligible practice</h2><p>Choose another shinobi or affinity.</p></div>';
  const skipped = state.phase === 'skipped';
  const result = state.phase === 'result';
  const p = result ? selectedChoice.result : selectedChoice.preview;
  const before = p.before;
  const after = skipped ? before : p.after;
  const chakraAfter = p.chakraBefore - (skipped ? 0 : p.chakra);
  const fatigueAfter = p.fatigueBefore + (skipped ? 0 : p.fatigue);
  const percent = state.mode !== 'nature' ? '%' : '';
  const labels = {nature:`${element} nature proficiency`,known:`${selectedChoice.technique} proficiency`,learn:`${info.technique} learning`};
  const note = skipped ? 'No development or resource costs applied.' : state.mode === 'nature' ? 'Permanent nature growth · normal cap 100.'
    : state.mode === 'known' ? 'This jutsu is already known. Practice XP and proficiency are separate.'
      : after >= 100 && result ? 'Technique learned and available for use.' : 'Usable at 100% learning. This practice continues the learning process.';
  const heading = skipped ? 'Practice skipped' : result ? 'Development recorded' : 'Expected development';
  const gain = skipped ? 'No change' : state.mode === 'known' ? `+${num(selectedChoice.practiceXp.gain)} technique XP` : `+${num(after - before)} ${state.mode === 'nature' ? 'nature proficiency' : 'learning points'}`;
  const metric = (key,label,a,b,max) => `<div class="cost-row" data-metric="${key}" data-before="${a}" data-after="${b}" role="group" aria-label="${safe(label)} ${num(a)} to ${num(b)}"><dt>${label}</dt><dd><span>${num(a)}</span><i aria-hidden="true">→</i><b>${num(b)}</b>${max ? `<small> / ${num(max)}</small>` : ''}<em>${delta(b-a)}</em></dd></div>`;
  return `<section class="forecast" aria-label="Practice forecast" aria-live="polite"><div class="forecast-head"><span class="kicker">${result ? 'Actual result' : skipped ? 'Skip receipt' : 'Before → after practice'}</span><h2>${heading}</h2></div>
    <div class="growth-label">${safe(labels[state.mode])}</div><div class="growth-values" data-metric="gain" data-before="${before}" data-after="${after}"><span>${num(before)}${percent}</span><i aria-hidden="true">→</i><b>${num(after)}${percent}</b><small>${safe(gain)}</small></div>
    <div class="growth-track" role="progressbar" aria-label="${safe(labels[state.mode])}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${after}"><span class="forecast-fill" style="width:${after}%"></span><span class="current-fill" style="width:${before}%"></span></div>
    <p class="growth-note">${safe(note)}</p><dl class="costs">${metric('chakra','Chakra',p.chakraBefore,chakraAfter,actor.maxChakra)}${metric('fatigue','Fatigue',p.fatigueBefore,fatigueAfter,100)}</dl>
    <p class="requirements">${glyph('check')}${state.mode === 'learn' ? `Control ${num(actor.control)} / ${fixture.balance.control} required` : `${safe(element)} affinity confirmed`}</p>
  </section>`;
}
function scene({character = false,className = ''} = {}) {
  const {actor,info,element} = current();
  return `<figure class="element-scene brass ${safe(className)}"><img class="scene-plate" src="${asset(info.scene)}" alt="${safe(info.exercise)}" draggable="false">${character ? `<img class="scene-character" src="${asset('/images/squad-instruction/field-signs/'+characterKeys[actor.id]+'.webp')}" alt="${safe(actor.name)} concentrating with a hand sign" draggable="false">` : ''}<span class="scene-place">${glyph('compass')} ${safe(fixture.mission.location)}</span><figcaption><span class="kicker">${safe(element)} nature exercise</span><h2>${safe(info.title)}</h2><p>${safe(info.exercise)}</p></figcaption></figure>`;
}
function context() {
  const c = current();
  return {...c,fixture,mode:state.mode,phase:state.phase,safe,art:{scene:asset(c.info.scene),icon:asset(natureIcons[c.element] || c.info.icon),character:asset('/images/squad-instruction/field-signs/'+characterKeys[c.actor.id]+'.webp'),folio:asset('/images/field-dispatch/stop-folio/book.webp'),frame:asset('/images/field-dispatch/stop-folio/picture-frame.webp'),ring:asset('/images/ui/seal-archive/jade-ring.webp'),cloud:asset('/images/ui/seal-archive/cloud-gold.webp')},ui:{scene,natureTabs,participantPicker,roster,modes:exerciseModes,techniquePicker,forecast,portrait}};
}
function affinityLedger(ctx) {
  return `<div class="affinity-layout"><div class="affinity-left">${ctx.ui.scene({character:true})}<section class="affinity-bench"><div class="section-label"><span class="kicker">Chakra nature</span><small>Match the shinobi’s affinity</small></div>${ctx.ui.natureTabs()}</section></div>
    <aside class="affinity-ledger brass"><div class="ledger-title"><span class="kicker">Field practice</span><h2>Choose your focus</h2></div>${ctx.ui.participantPicker()}${ctx.ui.modes()}${ctx.ui.techniquePicker()}${ctx.ui.forecast()}</aside></div>`;
}
function header(ctx) {
  const m = fixture.mission;
  const activeStage = state.phase === 'next' ? m.nextStage : m.stage;
  const label = state.phase === 'preview' ? 'Practice setup' : state.phase === 'next' ? 'Back on the route' : state.phase === 'skipped' ? 'Practice skipped' : 'Practice complete';
  return `<header class="review-header"><div class="top-row"><div class="brand">${glyph('crest')} Village in the Dawn <i></i> Day ${m.day}</div><nav aria-label="Design review"><a class="plate original-link" href="https://dawn-village-playtest.vercel.app/design-reviews/elemental-art/index.html?concept=b">Original</a>${Object.entries(names).map(([key,name])=>`<button type="button" data-concept="${key}" ${key===state.concept?'aria-current="page"':''}><b>${key.toUpperCase()}</b> ${name}</button>`).join('')}</nav></div>
    <div class="title-row"><div class="rank" aria-label="${safe(m.rank)} rank"><strong>${safe(m.rank)}</strong><small>Rank</small></div><div><p class="kicker">Elemental Development · ${safe(m.title)}</p><h1>${state.phase === 'preview' ? 'Shape your nature' : state.phase === 'next' ? 'Back on the field route' : state.phase === 'skipped' ? 'Practice skipped' : 'Practice complete'}</h1></div><div class="destination">${glyph('flag')}<span><b>${safe(m.location)}</b><small>Expected return Day ${m.expectedReturn}</small></span></div></div>
    <div class="route-rail"><span>${glyph('compass')} Field route</span><ol aria-label="Route stages">${Array.from({length:m.stages},(_,i)=>{const stage=i+1;const completed=i<m.completedBefore+(state.phase==='preview'?0:1);const status=stage===activeStage?'current':completed?'completed':'upcoming';return `<li data-stage="${stage}" data-status="${status}" aria-label="Stage ${stage} ${status}" ${stage===activeStage?'aria-current="step"':''} class="${completed?'visited':''}"><span class="route-number">${stage}</span>${status==='completed'?glyph('check'):''}</li>`}).join('')}</ol><span class="route-phase">${glyph(state.phase==='preview'?'book':'check')}${label}</span><span class="stage-read"><b>Stage ${activeStage} / ${m.stages}</b><small>${m.completedBefore+(state.phase==='preview'?0:1)} stops completed</small></span></div></header>`;
}
function footer(ctx) {
  const p = ctx.selectedChoice?.preview;
  const gain = state.mode === 'nature' ? `+${num(p.after-p.before)} nature proficiency` : state.mode === 'known' ? `+${num(ctx.selectedChoice.practiceXp.gain)} technique XP` : `+${num(p.after-p.before)} learning points`;
  const summary = state.phase === 'skipped' ? 'No chakra, fatigue, or progress changed.' : state.phase === 'preview' ? `${safe(ctx.actor.name)} · ${gain} · ${num(p.chakra)} chakra · +${num(p.fatigue)} fatigue` : `${safe(ctx.actor.name)} · ${gain} recorded`;
  return `<footer class="review-footer"><div class="footer-summary"><img src="${ctx.art.icon}" alt=""><span><small class="kicker">${state.phase==='preview'?'Practice forecast':state.phase==='skipped'?'Rest of the route awaits':'Field report'}</small><b>${summary}</b></span></div><div class="footer-actions">${state.phase==='preview'?'<button class="plate secondary" type="button" data-action="skip">Continue onward<small>Skip without gains or costs</small></button><button class="brush primary" type="button" data-action="confirm">Begin practice '+glyph('arrow')+'</button>':'<button class="plate secondary" type="button" data-action="reset">Reset sample</button><button class="brush primary" type="button" data-action="continue">Continue mission '+glyph('arrow')+'</button>'}</div></footer>`;
}
function draw(focus) {
  const ctx = context();
  root.dataset.concept=state.concept;root.dataset.phase=state.phase;root.style.setProperty('--review-scene',`url("${ctx.art.scene}")`);
  const render = affinityLedger;
  root.innerHTML = header(ctx)+`<main class="concept-body concept-a art-variant-${state.concept}" aria-label="${safe(names[state.concept])}">${state.phase==='next'?`<section class="next-scene brass"><img src="${ctx.art.scene}" alt=""><div><span class="kicker">Comparison example complete</span><h2>Ready for Stage ${fixture.mission.nextStage}</h2><p>The recorded decision returns the squad to the route.</p><button type="button" class="plate" data-action="reset">Try another exercise</button></div></section>`:render(ctx)}</main>`+footer(ctx);
  document.title=`Dawn Village — ${names[state.concept]}`;
  const url=new URL(location.href);url.searchParams.set('concept',state.concept);url.searchParams.set('actor',ctx.actor.id);url.searchParams.set('mode',state.mode);history.replaceState(null,'',url);
  if(focus)root.querySelector(focus)?.focus({preventScroll:true});
}
root.addEventListener('click',event=>{
  const button=event.target.closest('button');if(!button||button.disabled)return;
  if(button.dataset.concept){state.concept=button.dataset.concept;draw(`[data-concept="${state.concept}"]`);return;}
  if(button.dataset.nature){const actor=fixture.actors.find(actor=>actor.element===button.dataset.nature);if(actor){state.actorId=actor.id;state.mode='nature';state.technique='';state.phase='preview';}draw(`[data-nature="${button.dataset.nature}"]`);return;}
  if(button.dataset.actor){state.actorId=button.dataset.actor;state.technique='';state.phase='preview';draw(`[data-actor="${state.actorId}"]`);return;}
  if(button.dataset.mode){state.mode=button.dataset.mode;state.technique='';state.phase='preview';draw(`[data-mode="${state.mode}"]`);return;}
  const action=button.dataset.action;
  if(action==='confirm'&&state.phase==='preview')state.phase='result';
  if(action==='skip'&&state.phase==='preview')state.phase='skipped';
  if(action==='continue')state.phase='next';
  if(action==='reset')state.phase='preview';
  draw(action==='confirm'||action==='skip'?'[data-action="continue"]':action==='reset'?'[data-action="confirm"]':undefined);
});
root.addEventListener('change',event=>{if(event.target.matches('[data-participant]')){state.actorId=event.target.value;state.technique='';state.phase='preview';draw('[data-participant]');}else if(event.target.matches('[data-technique]')){state.technique=event.target.value;state.phase='preview';draw('[data-technique]');}});
draw();
