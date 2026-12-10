import review from './samples.js';

const cast = {
  sumi:{name:'Sumi Aven', short:'Sumi', art:'nobu'},
  yuzu:{name:'Yuzu Kaji', short:'Yuzu', art:'kiko'}
};
const moments = {
  banter:{title:'An inside joke', expression:'happy', alt:'Sumi gives a mock-formal briefing. Yuzu covers her mouth as she laughs.'},
  help:{title:'A helping hand', expression:'neutral', alt:'Yuzu fixes the loose strap on Sumi’s pack at a bend in the trail.'},
  disagreement:{title:'Sharp words', expression:'focused', alt:'Sumi questions Yuzu, who stands her ground with her arms folded.'}
};
const screen = document.querySelector('#screen');
const select = document.querySelector('#sample');
const status = document.querySelector('#status');
const params = new URLSearchParams(location.search);
let design = ['a','b','c'].includes(params.get('concept')) ? params.get('concept') : 'a';
let sample = Object.hasOwn(moments,params.get('sample')) ? params.get('sample') : 'banter';
let answer = null;
let draft = null;
let perspective = 'sumi';

function choices() {
  return '<div class="options" role="group" aria-label="Responses">'+review.choices.map(c=>{
    const pressed = design==='b' ? ' aria-pressed="'+(draft===c.id)+'"' : '';
    return '<button class="option" data-choice="'+c.id+'"'+pressed+'><span class="opt-copy"><strong>'+c.title+'</strong><small>'+c.detail+'</small></span><span class="choose-mark" aria-hidden="true">'+(design==='b'?(draft===c.id?'✓':'◇'):'→')+'</span></button>';
  }).join('')+'</div>';
}
function receipt() {
  const result=review.samples[sample].outcomes[answer];
  const directions=result.changes.map(d=>{
    const changes=d.stats.map(m=>'<li><span>'+m.key+'</span><b>'+m.before+' → '+m.after+'</b></li>').join('');
    return '<section class="delta"><h4>'+cast[d.from].short+' toward '+cast[d.to].short+'</h4><ul>'+changes+'</ul></section>';
  }).join('');
  return '<div class="receipt"><p class="kick">Your response</p><h2 tabindex="-1" id="result-title">'+review.choices.find(c=>c.id===answer).title+'</h2><p class="reaction">'+result.text+'</p>'+directions+'<button class="replay" data-replay>Try another response <span aria-hidden="true">↺</span></button></div>';
}
function portrait(id) {
  return '<img class="face" alt="" src="./art/'+cast[id].art+'-'+moments[sample].expression+'.webp">';
}
function who(id) {
  return '<figcaption><b>'+cast[id].name+'</b><small>Genin</small></figcaption>';
}
function scene() {
  const m=moments[sample], text=review.samples[sample].text;
  return '<article class="cinematic"><div class="scene-head"><span class="kick">Squad moment</span><h1>Between Squadmates</h1></div>'+
    '<figure class="still"><img src="./art/'+sample+'.webp" alt="'+m.alt+'"><figcaption><span>'+cast.sumi.name+'</span><span>'+cast.yuzu.name+'</span></figcaption></figure>'+
    '<div class="under"><section class="exchange"><div class="kick">On the trail</div><h2>'+m.title+'</h2><p>'+text+'</p></section><section class="decision">'+
    (answer?receipt():'<div class="kick">Jōnin response</div><h2>How do you respond?</h2>'+choices())+'</section></div></article>';
}
function journal() {
  const pair=Object.keys(cast).map(id=>'<figure class="clip">'+portrait(id)+who(id)+'</figure>').join('');
  return '<article class="journal"><section class="sheet entry"><div class="kick">Field journal · Squad moment</div><h1>Between <br>Squadmates</h1>'+
    '<div class="clippings" aria-label="Squadmates">'+pair+'</div><h2>'+moments[sample].title+'</h2><p class="journal-note">'+review.samples[sample].text+'</p></section>'+
    '<section class="sheet response-page">'+(answer?receipt():'<div class="kick">Jōnin’s field notes</div><h2>Choose a response</h2>'+choices()+
    '<button class="record" data-record '+(!draft?'disabled':'')+'>Record response <span aria-hidden="true">→</span></button>')+'</section></article>';
}
function thread() {
  const read=review.samples[sample].reads.find(e=>e.from===perspective);
  const faces=Object.keys(cast).map(id=>'<button class="cameo" data-person="'+id+'" aria-pressed="'+(id===perspective)+'" aria-label="Read '+cast[id].name+'’s perspective">'+
    '<span class="portrait-rim">'+portrait(id)+'</span><strong>'+cast[id].name+'</strong><small>'+(id===perspective?'Viewing perspective':'View perspective')+'</small></button>').join('');
  return '<article class="thread"><header class="thread-head"><div class="kick">Squad relationship</div><h1>Between Squadmates</h1></header><div class="thread-grid">'+
    '<section class="weave"><div class="duo">'+faces+'</div><div class="perspective"><div class="kick">Before the exchange</div><h3>'+cast[read.from].short+' toward '+cast[read.to].short+'</h3><p>'+read.overall+'</p><dl><div><dt>Trust</dt><dd>'+read.trust+'</dd></div><div><dt>Friction</dt><dd>'+read.friction+'</dd></div></dl></div></section>'+
    '<section class="intervene"><div class="kick">On the trail</div><h2>'+moments[sample].title+'</h2><p class="thread-event">'+review.samples[sample].text+'</p>'+
    (answer?receipt():'<h3>Your response</h3>'+choices())+'</section></div></article>';
}
function draw() {
  document.body.dataset.design=design;
  for(const b of document.querySelectorAll('[data-design]')) if(b instanceof HTMLButtonElement) b.setAttribute('aria-pressed',String(b.dataset.design===design));
  select.value=sample;
  screen.innerHTML=design==='a'?scene():design==='b'?journal():thread();
  const url=new URL(location.href);
  url.searchParams.set('concept',design); url.searchParams.set('sample',sample);
  history.replaceState(null,'',url);
}
function finish(id) {
  answer=id; draft=null; draw();
  document.querySelector('#result-title').focus({preventScroll:false});
  status.textContent='Response recorded. '+review.samples[sample].outcomes[id].text;
}
document.querySelector('nav').addEventListener('click',e=>{
  const b=e.target.closest('[data-design]');if(!b)return;
  design=b.dataset.design;draft=null;draw();
});
select.addEventListener('change',()=>{sample=select.value;answer=null;draft=null;perspective='sumi';draw();status.textContent=moments[sample].title;});
screen.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||e.detail>1)return;
  if(b.dataset.choice && !answer) {
    if(design!=='b') return finish(b.dataset.choice);
    draft=b.dataset.choice;draw();screen.querySelector('[data-choice="'+draft+'"]').focus({preventScroll:true});
  } else if(b.hasAttribute('data-record')&&draft&&!answer) finish(draft);
  else if(b.hasAttribute('data-replay')) {answer=null;draft=null;draw();screen.querySelector('[data-choice]').focus({preventScroll:false});status.textContent='Choose another response.';}
  else if(b.dataset.person) {perspective=b.dataset.person;draw();screen.querySelector('[data-person="'+perspective+'"]').focus({preventScroll:true});status.textContent=document.querySelector('.perspective').innerText;}
});
draw();
