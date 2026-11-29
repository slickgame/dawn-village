export function render(v) {
  const {s, title, stage, ring, art, objectLabel, people, details, pack, receipt, actions} = v;
  const isChest = s.stop === 'chest';
  const isResult = s.phase === 'result';
  const packing = s.phase === 'packing';
  const opened = isChest && (packing || (isResult && s.receipt?.status !== 'left-chest'));
  const sampleArt = opened ? '/images/map-objects/chest-open.webp' : art;
  const sampleLabel = opened ? 'Opened ' + objectLabel : objectLabel;
  const assignment = packing ? 'Choose a carrier' : isChest ? 'Choose an opener' : 'Choose a finder';

  return `<article class="kt" data-phase="${s.phase}" data-stop="${s.stop}">
    <header class="kt-heading">
      <div><p class="kt-kicker"><span aria-hidden="true">◆</span> Field route <i aria-hidden="true"></i> Stage ${stage} of 12</p>
        <h1>${title}</h1></div>
      <span class="kt-heading-line" aria-hidden="true"></span>
    </header>
    <div class="kt-case">
      <section class="kt-ring-band" aria-label="Shared key ring">
        <div class="kt-ring-title"><span class="kt-loop" aria-hidden="true"></span><div><h2>Shared key ring</h2><small>Inspect a key</small></div></div>
        <div class="kt-sockets">${ring}<div class="kt-inspection">${v.inspection || ''}</div></div>
      </section>
      <div class="kt-inset">
        <figure class="kt-exhibit">
          <div class="kt-display"><span class="kt-dial" aria-hidden="true"></span>
            <img class="kt-object" src="${sampleArt}" alt="${sampleLabel}" draggable="false"></div>
          <figcaption><span aria-hidden="true"></span><strong>${sampleLabel}</strong><span aria-hidden="true"></span></figcaption>
        </figure>
        <section class="kt-order" aria-label="${isResult ? 'Stop result' : assignment}">
          ${isResult ? `${receipt}<div class="kt-balance">${details}</div>` : `
            <header class="kt-order-head"><span class="kt-order-mark" aria-hidden="true"></span><h2>${assignment}</h2></header>
            <div class="kt-detail">${details}</div>
            ${people}
            ${packing ? pack : ''}
          `}
          ${actions}
        </section>
      </div>
    </div>
  </article>`;
}
