/** Rain Pavilion keeps the shelter in view while the lower bench holds the decision. */
export function renderPavilion(ctx) {
  const paired = ctx.paired ?? ctx.exercise === 'pair';
  return `${ctx.header()}
    <main class="pavilion-content" aria-label="Rain Pavilion practice workspace">
      <section class="pavilion-panorama" aria-label="Practice under the shelter">
        ${ctx.scene({paired})}
      </section>
      <div class="pavilion-workbench">
        <section class="pavilion-exercises" aria-labelledby="pavilion-exercise-title">
          <header class="pavilion-section-heading">
            <span class="kicker">A moment out of the rain</span>
            <h2 id="pavilion-exercise-title">Choose your rhythm</h2>
          </header>
          <div class="pavilion-drill-choices">${ctx.drills()}</div>
          <div class="pavilion-practice-notes">${ctx.notes()}</div>
        </section>
        <aside class="pavilion-slate" aria-label="Practice participants and forecast">
          <div class="pavilion-slate-people">${ctx.participants()}</div>
          <div class="pavilion-slate-forecast">${ctx.forecast()}</div>
        </aside>
      </div>
    </main>
    ${ctx.footer()}`;
}
