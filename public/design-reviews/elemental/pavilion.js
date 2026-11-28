const modeNames = {nature:'Nature control', known:'Known technique', learn:'New technique'};

/** A scene-first workspace with direct squad selection and a separate receipt. */
export function pavilion(ctx) {
  const {actor, element, mode, phase, info, art, safe, ui} = ctx;
  const recorded = phase !== 'preview';
  const phaseTitle = phase === 'skipped' ? 'Practice skipped'
    : recorded ? 'Development recorded' : 'Development forecast';
  return `<div class="pavilion-c-workspace" aria-label="Practice Pavilion">
    <aside class="pavilion-c-roster brass" aria-labelledby="pavilion-c-roster-title">
      <header class="pavilion-c-rail-head">
        <span class="kicker">Deployed cell</span>
        <h2 id="pavilion-c-roster-title">Choose a shinobi</h2>
        <p>Follow their natural affinity.</p>
      </header>
      <div class="pavilion-c-roster-list">${ui.roster()}</div>
      <div class="pavilion-c-field-mark" aria-hidden="true"><img src="${safe(art.icon)}" alt=""><span>${safe(element)} nature</span></div>
    </aside>
    <section class="pavilion-c-field" aria-label="Practice clearing and exercises">
      <section class="pavilion-c-affinities" aria-label="Chakra nature selection">
        <div class="pavilion-c-section-label"><span class="kicker">Chakra nature</span><span class="pavilion-c-small-note">${safe(element)} selected</span></div>
        ${ui.natureTabs()}
      </section>
      <div class="pavilion-c-scene-wrap">
        ${ui.scene({character:true, className:'pavilion-c-scene'})}
        <div class="pavilion-c-actor-caption"><span>${ui.portrait(actor)}</span><div><span class="kicker">Practicing shinobi</span><strong>${safe(actor.name)}</strong><small>${safe(actor.rank || 'Shinobi')} · ${safe(element)} affinity</small></div></div>
      </div>
      <section class="pavilion-c-exercises" aria-labelledby="pavilion-c-exercise-title">
        <div class="pavilion-c-section-label"><h2 id="pavilion-c-exercise-title">Choose an exercise</h2><span class="pavilion-c-small-note">One field opportunity</span></div>
        ${ui.modes()}
        ${ui.techniquePicker()}
      </section>
    </section>
    <aside class="pavilion-c-ledger brass" aria-labelledby="pavilion-c-ledger-title">
      <header class="pavilion-c-ledger-head"><span class="kicker">${recorded ? 'Field report' : 'Before commitment'}</span><h2 id="pavilion-c-ledger-title">${phaseTitle}</h2></header>
      <div class="pavilion-c-intent"><img src="${safe(art.icon)}" alt=""><div><span class="kicker">${safe(modeNames[mode] || 'Field practice')}</span><strong>${safe(mode === 'nature' ? info.title : mode === 'learn' ? info.technique : 'Refine a known jutsu')}</strong></div></div>
      <div class="pavilion-c-forecast">${ui.forecast()}</div>
      <div class="pavilion-c-ledger-flourish" aria-hidden="true"></div>
    </aside>
  </div>`;
}
