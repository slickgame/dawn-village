const portraits = '/images/field-first-aid/a2/';
const original = '/design-reviews/squadmates/art/';
const art = '/design-reviews/squadmates-combat/cast-art/';
const ordered = '/design-reviews/squadmates-combat/ordered-art/';

// Campaign characters have generated names and stable appearance IDs.
const genin = new Set(['kaori', 'kiko', 'kohana', 'minori', 'nobu', 'ren', 'sade', 'sora', 'toma']);
const contest = {directory:'contest', action:'offers a friendly trail-knot challenge to', sumiYuzu:art+'contest-nobu-kiko.webp'};
const paintings = {
  banter: {directory:'banter', action:'shares a joke with', sumiYuzu:original+'banter.webp'},
  disagreement: {directory:'disagreement', action:'questions an earlier call in front of', sumiYuzu:original+'disagreement.webp'},
  help: {directory:'rations', action:'offers to carry rations for'},
  strap: {directory:'strap', action:'secures a loose pack strap for', sumiYuzu:original+'help.webp'},
  ambition: {directory:'ambition', action:'shares a personal ambition with'},
  credit: {directory:'credit', action:'raises a question about the field note with', sumiYuzu:art+'credit-nobu-kiko.webp'},
  reconciliation: {directory:'reconciliation', action:'asks to check the route map again with', sumiYuzu:art+'reconciliation-nobu-kiko.webp'},
  contest,
  trailKnot: contest,
  contestMemory: {directory:'contest-memory', action:'starts a trail-marker memory challenge with', initiators:['kiko','toma','sora']},
  contestPacking: {directory:'contest-packing', action:'offers to practice balancing the packs with', initiators:['ren','kaori','kohana']}
};

const expressions = {
  banter:['confident','happy'], contest:['confident','confident'], trailKnot:['confident','confident'],
  disagreement:['angry','neutral'], credit:['angry','neutral'], help:['neutral','happy'],
  ambition:['confident','neutral'], reconciliation:['neutral','neutral']
};

function appearance(person) {
  if (person.id === 'jonin' || person.id === 'player-jonin' || person.art === 'rin') return 'rin';
  return genin.has(person.art) ? person.art : person.id;
}
function escapeLabel(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);
}

export function renderCastPortrait(person, kind = 'help', role = 'from') {
  const key = appearance(person);
  if (key !== 'rin' && !genin.has(key)) return '';
  const mood = (expressions[kind] || expressions.help)[role === 'to' ? 1 : 0];
  const src = key === 'rin' || mood === 'neutral' ? portraits+key+'-neutral.webp' : art+key+'-'+mood+'.webp';
  return '<img class="cast-face" src="'+src+'" alt="" draggable="false">';
}

export function renderPairScene(from, to, kind = 'help') {
  const first = appearance(from), second = appearance(to);
  if (!Object.hasOwn(paintings, kind) || first === second ||
      !(first === 'rin' || genin.has(first)) || !(second === 'rin' || genin.has(second))) return '';
  if (kind === 'strap' && (first === 'rin' || second === 'rin')) return '';

  let painting = paintings[kind];
  if (painting.initiators && !painting.initiators.includes(first)) painting = contest;
  let src = ordered + painting.directory + '/' + first + '-' + second + '.webp';
  if (first === 'nobu' && second === 'kiko' && painting.sumiYuzu) src = painting.sumiYuzu;
  if (kind === 'ambition' && second === 'rin') src = art + 'ambition-' + first + '-rin.webp';

  // For a loose strap the second squadmate is the helper. For a ration transfer the first volunteers.
  const [actor, partner] = kind === 'strap' ? [to, from] : [from, to];
  const description = escapeLabel(actor.name + ' ' + painting.action + ' ' + partner.name + '.');
  return '<div class="cast-pair-scene cast-pair-feature cast-pair-ordered" role="img" aria-label="'+description+'">'+
    '<img class="cast-still" src="'+src+'" alt="" draggable="false"></div>';
}
