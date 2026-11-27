function unique(list = []) {
  return [...new Set(list.filter(Boolean))];
}

function enemyKey(enemy) {
  if (!enemy) return null;
  if (enemy.templateId) return enemy.templateId;
  if (enemy.enemyKey) return enemy.enemyKey;
  if (enemy.id) return String(enemy.id).replace(/-\d+$/, '');
  return String(enemy.name || 'unknown-enemy').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function strongestEntries(record = {}, count = 3) {
  return Object.entries(record)
    .sort((a, b) => Number(b[1] || 0) - Number(a[1] || 0))
    .slice(0, count)
    .map(([label]) => label);
}

export function ensureBingoBookState(run) {
  if (!run) return run;
  return {
    ...run,
    bingoBook: {
      version: 1,
      entries: { ...(run.bingoBook?.entries || {}) }
    }
  };
}

export function createEnemyAnalysisSnapshot(enemy, context = {}) {
  const key = enemyKey(enemy);
  if (!key) return null;

  const combatActions = (enemy.actions || [])
    .filter(action => action?.menu !== 'Tactics')
    .map(action => action.label);

  return {
    key,
    name: enemy.name || 'Unknown Enemy',
    role: enemy.role || 'Unknown',
    affinity: enemy.affinity || null,
    strongestAttributes: strongestEntries(enemy.stats, 3),
    strongestDisciplines: strongestEntries(enemy.disciplines, 2),
    techniques: unique(combatActions),
    equipment: unique(enemy.equipment || []),
    analyzedCount: 1,
    firstAnalyzedDay: context.day ?? null,
    lastAnalyzedDay: context.day ?? null,
    source: context.source || 'Field Analysis'
  };
}

export function recordBingoBookAnalysis(runInput, snapshot) {
  const run = ensureBingoBookState(runInput);
  if (!run || !snapshot?.key) return run;
  const previous = run.bingoBook.entries[snapshot.key] || null;
  const merged = {
    ...(previous || {}),
    ...snapshot,
    analyzedCount: (previous?.analyzedCount || 0) + 1,
    firstAnalyzedDay: previous?.firstAnalyzedDay ?? snapshot.firstAnalyzedDay ?? null,
    techniques: unique([...(previous?.techniques || []), ...(snapshot.techniques || [])]),
    equipment: unique([...(previous?.equipment || []), ...(snapshot.equipment || [])])
  };

  return {
    ...run,
    bingoBook: {
      ...run.bingoBook,
      entries: {
        ...run.bingoBook.entries,
        [snapshot.key]: merged
      }
    }
  };
}

export function bingoEntryFor(runOrBook, enemyOrKey) {
  const key = typeof enemyOrKey === 'string' ? enemyOrKey : enemyKey(enemyOrKey);
  if (!key) return null;
  const entries = runOrBook?.bingoBook?.entries || runOrBook?.entries || {};
  return entries[key] || null;
}

export function bingoBookRows(runOrBook) {
  const entries = runOrBook?.bingoBook?.entries || runOrBook?.entries || {};
  return Object.values(entries).sort((a, b) => String(a.name).localeCompare(String(b.name)));
}

export function applyBingoKnowledgeToBattle(state, runOrBook) {
  if (!state) return state;
  return {
    ...state,
    combatants: state.combatants.map(actor => {
      if (actor.side !== 'enemy') return actor;
      // Preserve this fighter’s actual field scan when restoring a checkpoint.
      const entry = actor.analyzedBy?.length && actor.bingoEntry ? actor.bingoEntry : bingoEntryFor(runOrBook, actor);
      if (!entry) return actor;
      return {
        ...actor,
        bingoKnown: true,
        affinityKnown: !!entry.affinity,
        bingoEntry: entry
      };
    })
  };
}

export function enemyKnowledgeSummary(entry) {
  if (!entry) return null;
  const strengths = entry.strongestAttributes?.length ? entry.strongestAttributes.join(', ') : 'Unknown';
  const disciplines = entry.strongestDisciplines?.length ? entry.strongestDisciplines.join(', ') : 'Unknown';
  return `${entry.role || 'Unknown role'} · ${entry.affinity || 'Unknown affinity'} · Strengths: ${strengths} · Disciplines: ${disciplines}`;
}
