const portraits = '/images/field-first-aid/a2/';
const scenes = '/design-reviews/squadmates/art/';
const art = '/design-reviews/squadmates-combat/cast-art/';

// The game stores appearance IDs independently of squad names.
const genin = new Set(['kaori', 'kiko', 'kohana', 'minori', 'nobu', 'ren', 'sade', 'sora', 'toma']);
const setting = {
  banter: { place: 'the autumn route', image: art+'banter-setting.webp', expressions: ['confident','happy'], still: scenes+'banter.webp', action: 'gestures as the other squadmate laughs' },
  contest: { place: 'the training ground', image: art+'contest-setting.webp', expressions: ['confident','confident'] },
  trailKnot: { place: 'the training ground with two separate practice cords', image: art+'contest-setting.webp', expressions: ['confident','confident'], still: art+'contest-nobu-kiko.webp', action: 'glances at the other squadmate as they each check a loop in their own cord', prop: art+'contest-trail-cords.webp' },
  disagreement: { place: 'the practice clearing', image: '/images/squad-instruction/silverleaf-practice-clearing.webp', expressions: ['angry','neutral'], still: scenes+'disagreement.webp', action: 'holds out a hand as the other squadmate listens with crossed arms' },
  credit: { place: 'the writing counter in the trail shelter', image: '/images/hand-sign-practice/v247/rain-shelter.webp', expressions: ['angry','neutral'], still: art+'credit-nobu-kiko.webp', action: 'points to an earlier finding while the other squadmate holds a brush above the field note', prop: art+'credit-field-note.webp' },
  help: { place: 'the creekside shelter', image: portraits+'silverleaf-medic-shelter.webp', expressions: ['neutral','happy'] },
  ambition: { place: 'the trail overlook', image: art+'ambition-setting.webp', expressions: ['confident','neutral'] },
  reconciliation: { place: 'the lantern bridge, checking a route map together', image: art+'reconciliation-setting.webp', expressions: ['neutral','neutral'], still: art+'reconciliation-nobu-kiko.webp', action: 'holds out a route map while the other squadmate points to a bend in the river', prop: art+'reconciliation-map.webp' }
};

function appearance(person) {
  if (person.id === 'jonin' || person.art === 'rin') return 'rin';
  return genin.has(person.art) ? person.art : person.id;
}
function escapeLabel(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);
}

export function renderCastPortrait(person, kind = 'help', role = 'from') {
  const key = appearance(person);
  if (key !== 'rin' && !genin.has(key)) return '';
  const mood = (setting[kind] || setting.help).expressions[role === 'to' ? 1 : 0];
  const src = key === 'rin' || mood === 'neutral' ? portraits+key+'-neutral.webp' : art+key+'-'+mood+'.webp';
  return '<img class="cast-face" src="'+src+'" alt="" draggable="false">';
}

export function renderPairScene(from, to, kind = 'help') {
  const scene = setting[kind] || setting.help;
  const speaker = appearance(from);
  if (kind === 'ambition' && appearance(to) === 'rin' && genin.has(speaker)) {
    const description = escapeLabel(from.name+' talking quietly with '+to.name+' at the trail overlook.');
    return '<div class="cast-pair-scene cast-pair-feature" role="img" aria-label="'+description+'">'+
      '<img class="cast-still" src="'+art+'ambition-'+speaker+'-rin.webp" alt="" draggable="false"></div>';
  }
  // Each painted exchange depicts this specific pair in this order.
  if (scene.still && appearance(from) === 'nobu' && appearance(to) === 'kiko') {
    const description = escapeLabel(from.name+' and '+to.name+'. '+from.short+' '+scene.action+'.');
    return '<div class="cast-pair-scene cast-pair-feature" role="img" aria-label="'+description+'">'+
      '<img class="cast-still" src="'+scene.still+'" alt="" draggable="false"></div>';
  }
  const title = escapeLabel(from.name+' and '+to.name+' at '+scene.place);
  return '<div class="cast-pair-scene cast-pair-stage" role="img" aria-label="'+title+'">'+
    '<img class="cast-setting" src="'+scene.image+'" alt="" draggable="false">'+
    '<span class="cast-actor cast-first">'+renderCastPortrait(from, kind)+'</span>'+
    '<span class="cast-actor cast-last">'+renderCastPortrait(to, kind, 'to')+'</span>'+
    (scene.prop ? '<img class="cast-task-prop" src="'+scene.prop+'" alt="" draggable="false">' : '')+'</div>';
}
