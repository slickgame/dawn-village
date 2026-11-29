/** Rainfall Folio is a review concept; every choice and number is supplied by the shared preview. */
export function renderFolio(ctx) {
  const book = ctx.asset('/images/field-dispatch/stop-folio/book.webp');
  return `${ctx.header()}
    <main class="folio-book" aria-label="Rainfall Folio" style="--folio-book:url('${book}')">
      <section class="folio-page folio-left" aria-labelledby="folio-drill-title">
        <header class="folio-page-title"><span class="folio-kicker">Field guide · Hand signs</span><h2 id="folio-drill-title">Choose a rhythm</h2><small>Rainfall practice notes</small></header>
        <section class="folio-drills" aria-label="Choose a drill">${ctx.drills()}</section>
        <section class="folio-participants" aria-label="Practice participants">${ctx.participants()}</section>
      </section>
      <section class="folio-page folio-right" aria-label="Field scene and practice forecast">
        <section class="folio-scene" aria-label="Sheltered hand-sign practice">${ctx.scene({paired:ctx.exercise === 'pair'})}</section>
        <section class="folio-forecast" aria-label="Practice forecast">${ctx.forecast()}</section>
        <aside class="folio-notes" aria-label="Field notes">${ctx.notes()}</aside>
      </section>
    </main>
    ${ctx.footer()}`;
}
