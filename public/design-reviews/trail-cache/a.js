import {SQUAD} from './model.js';

function scene({s, title, stage, art, objectLabel}) {
  const isChest = s.stop === 'chest';
  const open = isChest && (s.phase === 'packing' || (s.phase === 'result' && s.receipt?.status !== 'left-chest'));
  const collectedKey = !isChest && s.phase === 'result' && s.receipt?.status !== 'left-key';
  const exhibit = collectedKey ? '' : `<img class="wayside-object" src="${open ? '/images/map-objects/chest-open.webp' : art}"
    alt="${open ? 'Open ' + objectLabel : objectLabel}" draggable="false">`;
  return `<figure class="wayside-scene" data-find="${s.stop}" data-phase="${s.phase}">
    <span class="wayside-location"><i aria-hidden="true">◇</i> Training grounds</span>
    ${exhibit}
    <figcaption>
      <p class="wayside-eyebrow">Field route <span aria-hidden="true">◆</span> Stage ${stage} of 12</p>
      <h1>${title}</h1>
      <p class="wayside-inscription">${isChest ? '“For passing shinobi.”' : collectedKey ? 'The key travels with the squad.' : 'A loose key among abandoned training supplies.'}</p>
    </figcaption>
  </figure>`;
}

function assignmentHeading(s) {
  if (s.phase === 'packing') return 'Choose a carrier';
  return s.stop === 'key' ? 'Choose a finder' : 'Choose an opener';
}

function receipt(v) {
  const record = v.s.receipt;
  const ids = new Set([record.actorId, record.carrierId]);
  const portraits = SQUAD.filter(member => ids.has(member.id)).map(member =>
    `<img src="${member.portrait}" alt="" width="62" height="68">`).join('');
  return `<div class="wayside-receipt">${v.receipt}${portraits ? `<div class="wayside-witnesses" aria-hidden="true">${portraits}</div>` : ''}</div>`;
}

export function render(v) {
  const {s} = v;
  const result = s.phase === 'result';
  const packing = s.phase === 'packing';
  const heading = result ? 'Field record' : packing ? 'Inside the cache' : v.objectLabel;
  const topic = result ? 'Stop completed' : packing ? 'Opened chest' : s.stop === 'chest' ? 'Locked cache' : 'Loose key';
  return `<article class="wayside" aria-label="Wayside Cache">
    ${scene(v)}
    <section class="wayside-ledger" aria-label="Field decision">
      <header class="wayside-heading">
        <p class="wayside-eyebrow">${topic}</p>
        <h2>${heading}</h2>
        ${v.details}
      </header>
      <div class="wayside-ring">
        <h3>Shared key ring</h3>
        ${v.ring}
      </div>
      ${packing ? `<div class="wayside-contents" aria-label="Chest contents">${v.pack}</div>` : ''}
      ${result
        ? receipt(v)
        : `<div class="wayside-assignment"><h3>${assignmentHeading(s)}</h3>${v.people}</div>`}
      <footer class="wayside-actions">${v.actions}</footer>
    </section>
  </article>`;
}
