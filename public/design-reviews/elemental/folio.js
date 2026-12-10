/** Concept B: an illustrated field guide, separate from the live game. */
export function folio(ctx) {
  const {element, phase, info, art, ui, safe} = ctx;
  const completed = phase !== 'preview';
  const skipped = phase === 'skipped';
  const pageTitle = skipped ? 'Field notes closed' : completed ? 'Development recorded' : 'Choose your practice';
  const pageIntro = skipped ? 'The squad moves on with no practice costs or gains.'
    : completed ? 'The completed exercise and its actual changes.'
      : 'One focused exercise before the squad moves on.';
  return `<section class="b-field-guide" aria-label="Shinobi Field Guide" style="--b-book:url('${safe(art.folio)}');--b-picture-frame:url('${safe(art.frame)}')">
    <section class="b-left-page" aria-labelledby="b-field-title">
      <header class="b-guide-title"><span class="b-kicker">Shinobi field guide</span>
        <h2 id="b-field-title">The ${safe(element.toLowerCase())} chapter</h2>
        <span class="b-page-number">Field practice</span>
      </header>
      <figure class="b-field-picture">
        <img src="${safe(art.scene)}" alt="${safe(element)} exercise beside Silverleaf Stream" draggable="false">
        <figcaption><span class="b-kicker">${safe(element)} nature</span><strong>${safe(info.title)}</strong></figcaption>
      </figure>
      <section class="b-shinobi-record" aria-label="Shinobi record">
        <div class="b-person-heading"><span class="b-kicker">Practicing shinobi</span><span class="b-affinity"><img src="${safe(art.icon)}" alt="" draggable="false">${safe(element)} affinity</span></div>
        ${ui.participantPicker()}
      </section>
      <div class="b-affinity-index" aria-label="Nature chapter index">${ui.natureTabs()}</div>
    </section>
    <section class="b-right-page" aria-labelledby="b-practice-title">
      <header class="b-practice-heading"><div class="b-page-label"><span class="b-kicker">Exercise record</span><span class="b-record-mark">${skipped ? 'Skipped' : completed ? 'Recorded' : 'Before → after'}</span></div>
        <h2 id="b-practice-title">${pageTitle}</h2><p>${pageIntro}</p>
      </header>
      <div class="b-exercise-list">${ui.modes()}</div>
      <div class="b-technique-select">${ui.techniquePicker()}</div>
      <section class="b-development-record" aria-label="Development and costs">${ui.forecast()}</section>
    </section>
  </section>`;
}
