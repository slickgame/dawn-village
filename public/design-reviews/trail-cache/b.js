const entryCopy = {
  chest: 'A faded mark on the lid reads “For passing shinobi.”',
  key: 'A loose key rests among the abandoned training supplies.',
};

function leftPage(v) {
  return `<section class="qb-leaf qb-entry" aria-labelledby="qb-title">
    <div class="qb-folio-line"><span>Medicinal Herb Gathering</span><span>Stage ${v.stage} / 12</span></div>
    <header class="qb-heading"><h1 id="qb-title">${v.title}</h1></header>
    <figure class="qb-plate">
      <div class="qb-illustration" data-object="${v.s.stop}">
        <div class="qb-landscape" aria-hidden="true"></div>
        <img class="qb-specimen" src="${v.art}" alt="${v.objectLabel}" draggable="false">
      </div>
      <figcaption><span>${v.objectLabel}</span><small>Training ground</small></figcaption>
    </figure>
    <p class="qb-observation">${entryCopy[v.s.stop]}</p>
  </section>`;
}

function rightPage(v) {
  const packing = v.s.phase === 'packing';
  const result = v.s.phase === 'result';
  const roleTitle = packing ? 'Choose a carrier' : v.s.stop === 'chest' ? 'Choose an opener' : 'Choose a finder';
  const sealLabel = result ? 'Filed' : packing ? 'Open' : v.s.tier;
  return `<section class="qb-leaf qb-register" aria-label="Squad field ledger">
    <header class="qb-register-title"><h2>Squad field ledger</h2><span class="qb-seal" aria-hidden="true">${sealLabel}</span></header>
    <section class="qb-keys" aria-label="Shared key ring"><h3>Shared key ring</h3>${v.ring}</section>
    ${packing ? `<section class="qb-contents" aria-label="Chest contents">${v.pack}</section>` : ''}
    ${result ? `<section class="qb-record"><h3>Field record</h3>${v.receipt}</section>` : `<section class="qb-assignment"><h3>${roleTitle}</h3>${v.people}</section>`}
    <footer class="qb-signoff">${v.details}${v.actions}</footer>
  </section>`;
}

export function render(v) {
  return `<article class="cache-b" data-phase="${v.s.phase}" aria-label="Quartermaster’s Ledger">
    <div class="qb-book">${leftPage(v)}${rightPage(v)}</div>
  </article>`;
}
