const groups = ['open', 'archive'];
const reconciliationTypes = new Set(['professional-respect', 'shared-responsibility', 'field-reconciliation']);

// Point only to rows the Story Ledger already displays. Match saved IDs and
// cast, never titles/dates or the direction currently selected in the matrix.
export function storyTargetForMemory(ledger, memory) {
  if (!ledger || !memory?.id || !memory.fromId || !memory.towardId || memory.fromId === memory.towardId || memory.isReport) {
    return null;
  }
  function find(id, kind, allowReverse = false) {
    if (!id) return null;
    for (const group of groups) {
      const record = ledger[group]?.find(row => row.id === id && row.kind === kind && (
        (row.fromId === memory.fromId && row.towardId === memory.towardId) ||
        (allowReverse && row.fromId === memory.towardId && row.towardId === memory.fromId)
      ));
      if (record) return { group, id: record.id, title: record.title };
    }
    return null;
  }

  // Offended credit, as well as an ordinary disagreement, can write a new
  // disagreement record. Prefer that exact outcome over the older credit note.
  if (memory.type === 'field-disagreement' && memory.positive === false) {
    const disagreement = find(memory.id, 'disagreement');
    if (disagreement) return disagreement;
  }
  if (memory.encounterKind === 'reconciliation' && reconciliationTypes.has(memory.type)) {
    return find(memory.sourceMemoryId, 'disagreement', true);
  }
  if (memory.encounterKind === 'credit') return find(memory.sourceMemoryId, 'credit');
  return null;
}
