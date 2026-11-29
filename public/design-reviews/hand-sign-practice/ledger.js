export function renderLedger(ctx) {
  return `${ctx.header()}<main class="ledger-workspace"><section class="ledger-scene"><div class="scene-frame brass">${ctx.scene()}</div><div class="scene-note">${ctx.notes()}</div></section><section class="ledger-panel brass"><header class="ledger-heading"><p class="kicker">Hand-sign practice</p><h2>Find your rhythm</h2></header>${ctx.drills()}${ctx.participants()}${ctx.forecast()}</section></main>${ctx.footer()}`;
}
