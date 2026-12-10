import {renderCastPortrait, renderPairScene} from './cast-art.js';

const archive = '/images/ui/seal-archive/';
const seal = '/images/ui/sensory-seal/';
const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[character]);
const stampImages = [archive+'read-stamp.webp', seal+'maker-stamp.webp', seal+'cast-stamp.webp'];

function label(text) {
  return '<div class="sm-label">'+escape(text)+'</div>';
}
function context(vm) {
  if (vm.sourceLabel && vm.sourceIncident) {
    const splitNote = vm.sourceContributions?.length && vm.sourceByline;
    if (vm.mentorCredit && splitNote) {
      return '<section class="sm-context sm-recalled sm-credit-record" aria-label="Investigation record">'+
        '<div class="sm-recalled-source">'+escape(vm.sourceLabel)+'</div>'+
        '<ul role="list" class="sm-credit-findings">'+vm.sourceContributions.map(finding=>'<li>'+escape(finding)+'</li>').join('')+'</ul>'+
        '<p class="sm-field-byline"><strong>Original attribution</strong><span>'+escape(vm.sourceByline)+'</span></p></section>';
    }
    return '<p class="sm-context sm-recalled"><span class="sm-recalled-source">'+escape(vm.sourceLabel)+'</span>'+
      '<span>'+escape(splitNote ? vm.sourceContributions.join(' ') : vm.sourceIncident)+'</span>'+
      (splitNote ? '<span class="sm-field-byline">'+escape(vm.sourceByline)+'</span>' : '')+'</p>';
  }
  if (!vm.context || vm.context === vm.text) return '';
  return '<p class="sm-context">'+escape(vm.context)+'</p>';
}
function names(actors) {
  return actors.map(person=>escape(person.short || person.name)).join(' <i aria-hidden="true">·</i> ');
}
function scene(vm) {
  const [from,to] = vm.actors;
  const description = vm.sceneAlt || from.name+' and '+to.name;
  return '<figure class="sm-scene" aria-label="'+escape(description)+'">'+
    (vm.scene ? '<img class="sm-still" src="'+escape(vm.scene)+'" alt="">' : renderPairScene(from,to,vm.sceneKind || vm.kind))+
    '</figure>';
}
function title(vm, tag='h2') {
  return label(vm.kindLabel)+'<'+tag+' class="sm-incident-title">'+escape(vm.title)+'</'+tag+'>';
}
function portrait(person, vm, interactive=false) {
  const content = '<span class="sm-ring">'+renderCastPortrait(person,vm.kind,person.id===vm.actors[0].id?'from':'to')+'</span>'+
    '<span class="sm-name"><strong>'+escape(person.name)+'</strong><small>'+escape(person.rank)+'</small></span>';
  if (!interactive) return '<span class="sm-identity">'+content+'</span>';
  const selected = person.id === (vm.perspective || vm.actors[0].id);
  return '<button type="button" class="sm-identity sm-select-person" data-perspective="'+escape(person.id)+'" aria-pressed="'+selected+
    '" aria-label="View '+escape(person.name)+'’s perspective">'+content+'</button>';
}

function choices(vm, layout) {
  const staged = layout==='slate';
  const list = vm.choices.map((choice,i)=>{
    const pressed = staged?' aria-pressed="'+(vm.selected===choice.id)+'"':'';
    const sealMark = '<img src="'+stampImages[i % stampImages.length]+'" alt="" class="sm-response-mark">';
    return '<button type="button" class="sm-choice" data-choice="'+escape(choice.id)+'"'+pressed+'>'+
      (layout==='scroll'?sealMark:'')+
      '<span class="sm-action-copy"><strong>'+escape(choice.title)+'</strong><small>'+escape(choice.detail)+'</small></span>'+
      '<span class="sm-choice-tail" aria-hidden="true">'+(staged?(vm.selected===choice.id?'◆':'◇'):'→')+'</span></button>';
  }).join('');
  const record = staged ? '<button type="button" class="sm-primary sm-confirm" data-confirm'+
    (vm.selected?'':' disabled')+'>Confirm response <i aria-hidden="true">→</i></button>' : '';
  return '<section class="sm-decision" aria-label="Respond to the encounter"><h2 class="sm-decision-heading">Your response</h2>'+
    '<div class="sm-options">'+list+'</div>'+record+'</section>';
}

function result(vm) {
  const r = vm.outcome;
  const changes = (r.changes || []).map(group=>{
    const direction = group.label || [
      vm.actors.find(a=>a.id===group.from)?.short || group.from,
      vm.actors.find(a=>a.id===group.to)?.short || group.to
    ].join(' toward ');
    const rows = group.stats.map(s=>'<span class="sm-delta"><span>'+escape(s.key)+'</span> <b>'+escape(s.before)+' → '+escape(s.after)+'</b></span>').join('');
    return '<div class="sm-delta-group"><h4>'+escape(direction)+'</h4>'+rows+'</div>';
  }).join('');
  const field = (r.field||[]).length ? '<div class="sm-field-effects"><h4>Field effects</h4><ul>'+r.field.map(line=>'<li>'+escape(line)+'</li>').join('')+'</ul></div>' : '';
  return '<section class="sm-result" aria-label="Sample outcome">'+label('Sample outcome')+
    '<h2 tabindex="-1" id="result-title">'+escape(r.title)+'</h2><p class="sm-reaction">'+escape(r.text)+'</p>'+
    (changes?'<div class="sm-delta-list">'+changes+'</div>':'<p class="sm-relationship-steady">Relationship stays the same.</p>')+field+
    '<button type="button" data-replay class="sm-primary">Try another response <i aria-hidden="true">↺</i></button></section>';
}

function chapter(vm) {
  return '<header class="sm-chapter"><div>'+label('Field route · Squad moment')+'<h1>Between Squadmates</h1></div>'+
    (vm.stage?'<span class="sm-chapter-name">Stage '+escape(vm.stage)+' of 12</span>':'')+'</header>';
}

function fieldFolio(vm) {
  return '<article class="sm-design sm-folio">'+chapter(vm)+
    '<div class="sm-book"><section class="sm-leaf sm-leaf-story"><div class="sm-book-names">'+names(vm.actors)+'</div>'+
    '<div class="sm-print">'+scene(vm)+'</div><div class="sm-print-caption">'+title(vm)+
    context(vm)+'<p class="sm-body">'+escape(vm.text)+'</p></div></section>'+
    '<section class="sm-leaf sm-leaf-choice">'+
    (vm.outcome?result(vm):choices(vm,'folio'))+'</section></div></article>';
}

export function renderSentryChapter(vm) {
  return '<header class="sm-chapter sm-sentry-heading"><div class="sm-sentry-heading-inner">'+
    '<img class="sm-sentry-crest" src="'+archive+'ally-maker.webp" alt="">'+
    '<div>'+label('Field route · Squad moment')+'<h1>Between <em>Squadmates</em></h1></div></div>'+
    (vm.stage?'<span class="sm-chapter-name">Stage '+escape(vm.stage)+' of 12</span>':'')+'</header>';
}

export function renderSentryStory(vm) {
  // Keep narration in roman type and set only the speaker’s words in italic.
  const exchange = escape(vm.text).replace(/“([^”]+)”/g, '<em>“$1”</em>');
  return '<section class="sm-observation" aria-label="Encounter scene"><div class="sm-observe-art">'+scene(vm)+'</div>'+
    '<div class="sm-observe-story"><div class="sm-story-type">'+label(vm.kindLabel)+'</div>'+
    '<h2 class="sm-incident-title">'+escape(vm.title)+'</h2>'+context(vm)+'<p class="sm-body">'+exchange+'</p></div>'+
    '<div class="sm-team" role="group" aria-label="Participants">'+vm.actors.map(a=>portrait(a,vm)).join('')+'</div></section>';
}

function sentrySlate(vm) {
  return '<article class="sm-design sm-slate">'+renderSentryChapter(vm)+
    '<div class="sm-slate-grid">'+renderSentryStory(vm)+
    '<aside class="sm-command-panel">'+(vm.outcome?result(vm):choices(vm,'slate'))+'</aside></div></article>';
}

function perspective(vm) {
  if (!vm.reads?.length) return '<div class="sm-perspective">'+title(vm)+'</div>';
  const read = vm.reads.find(v=>v.from===(vm.perspective||vm.actors[0].id)) || vm.reads[0];
  const from = vm.actors.find(a=>a.id===read.from), to = vm.actors.find(a=>a.id===read.to);
  if (!from || !to) return '<div class="sm-perspective">'+title(vm)+'</div>';
  const facts = [['Trust',read.trust],['Friction',read.friction]].filter(([,v])=>v!==undefined && v!==null && v!=='');
  return '<div class="sm-perspective">'+label('Before the exchange')+'<h3>'+escape(from.short || from.name)+' toward '+escape(to.short || to.name)+'</h3>'+
    (read.overall?'<p>'+escape(read.overall)+'</p>':'')+
    (facts.length?'<div class="sm-bands">'+facts.map(([k,v])=>'<span>'+escape(k)+' · '+escape(v)+'</span>').join('')+'</div>':'')+'</div>';
}
function vermilionScroll(vm) {
  const [first,second] = vm.actors;
  return '<article class="sm-design sm-scroll">'+chapter(vm)+
    '<div class="sm-scroll-hero"><section class="sm-scroll-paint">'+scene(vm)+'</section>'+
    '<section class="sm-scroll-story">'+title(vm)+context(vm)+'<p class="sm-body">'+escape(vm.text)+'</p></section></div>'+
    '<section class="sm-scroll-base" aria-label="Relationship perspectives"><div class="sm-scroll-rail">'+
    portrait(first,vm,!!vm.reads?.length)+perspective(vm)+portrait(second,vm,!!vm.reads?.length)+'</div>'+
    (vm.outcome?result(vm):choices(vm,'scroll'))+'</section></article>';
}

export function renderView(design, vm) {
  return (design==='c'?vermilionScroll:design==='b'?sentrySlate:fieldFolio)(vm);
}
