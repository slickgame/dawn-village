import { readFileSync, writeFileSync } from 'node:fs';
import {
  CONTRACTS, CREATION_RULES, CREATOR_CATALOGUE, FUNDAMENTALS, WEAPONS,
  attributeCost, accessChannel, creatorErrors, finalizeCreator, freshCreator, includedIds, techniqueSpent,
} from '../src/joninCreation.js';
import { AFFINITIES, ATTRIBUTES, DISCIPLINES, SPECIALTIES } from '../src/gameData.js';
import { TECHNIQUE_LIBRARY, buildJoninCombatProfile, techniqueById } from '../src/techniques.js';

const read = name => new URL(name, import.meta.url);
const snapshot = JSON.parse(readFileSync(read('../docs/source-ninjutsu-v178.json'), 'utf8'));
const mindMedicine = JSON.parse(readFileSync(read('../docs/source-mind-medicine-v177.json'), 'utf8'));
const foundations = JSON.parse(readFileSync(read('../docs/source-creator-v175.json'), 'utf8'));
const matrix = snapshot.tabs?.['Starting Eligibility Matrix'];
const physical = JSON.parse(readFileSync(read('../docs/source-physical-v176.json'), 'utf8'));
const selected = foundations.tabs?.['Moves selected'] || [];
const requiredHeaders = [
  'Move ID', 'Name', 'Category', 'Element', 'Rank', 'Classification',
  'Jonin Creation', 'TP Cost', 'Access Rule', 'Restriction / Notes',
];
if (!Array.isArray(matrix) || !matrix.length || requiredHeaders.some(header => !matrix[0].includes(header))) {
  throw new Error('The source snapshot must include the complete Starting Eligibility Matrix and its original headers.');
}

function records([headers, ...rows]) {
  return rows.filter(row => row[0]).map(row => Object.fromEntries(headers.map((header, index) => [header, row[index] ?? ''])));
}
const workbook = records(matrix);
const moves = new Map([...records(selected), ...records(physical.tabs['Moves selected']), ...records(mindMedicine.tabs['Moves selected']), ...records(snapshot.tabs['Moves selected'])].map(row => [row['Move ID'], row]));
const acceptable = new Set(['Free', 'Yes', 'Conditional']);
const laterOnly = workbook.filter(row => row['Jonin Creation'] === 'No');
const candidates = workbook.filter(row => acceptable.has(row['Jonin Creation']));
if (new Set(workbook.map(row => row['Move ID'])).size !== workbook.length || candidates.length + laterOnly.length !== workbook.length) {
  throw new Error('Each source ID must appear once and have an explicit workbook creation access value.');
}

function uniqueById(records) {
  return [...new Map(records.filter(Boolean).map(record => [record.id, record])).values()];
}
const universalIds = new Set(FUNDAMENTALS);
const defaultDraft = { ...freshCreator(), name: 'Catalogue audit' };
const defaultProfile = buildJoninCombatProfile(finalizeCreator(defaultDraft));
const equipmentFoundations = defaultProfile.actions.filter(action => action.id === 'kunai-throw');
const basics = uniqueById([...FUNDAMENTALS.map(techniqueById), ...equipmentFoundations]);
const basicIds = new Set(basics.map(row => row.id));
const catalogue = uniqueById([...CREATOR_CATALOGUE, ...basics]);
const creatorById = new Map(catalogue.map(technique => [technique.id, technique]));
const allRuntime = uniqueById([...Object.values(TECHNIQUE_LIBRARY), ...catalogue]);
const sourceKeys = technique => [technique.sourceId, technique.summonId, ...(technique.sourceAliases || [])].filter(Boolean);
const nameKey = name => String(name || '')
  .replace(/^(Fire|Water|Earth|Wind|Lightning) Release:\s*/i, '')
  .toLowerCase().replace(/[^a-z0-9]/g, '');
const hasName = (row, technique) => nameKey(row.Name) === nameKey(technique.label);

// Only named, inspectable overlaps are recorded here. They stay candidates
// even when a familiar name makes the alternatives look interchangeable.
const reviewCandidates = new Map([
  ['NIN-001', ['transformation', 'The academy command uses the shorter label.']],
  ['NIN-003', ['substitution', 'The academy command uses the shorter label.']],
  ['TAI-001', ['straight-punch', 'The shipped zero-Chakra fundamental is Straight Punch.']],
]);

const familyFor = technique => technique.summonId ? 'Summoning'
  : /^FUU-/.test(technique.sourceId || '') ? 'Sealing'
    : technique.category;
function familyFits(row, technique) {
  const sourceFamily = row.Category.replace('Medical Ninjutsu', 'Medical');
  const family = familyFor(technique);
  if (sourceFamily === 'Ninjutsu') return ['Ninjutsu', 'Sensory Arts'].includes(family) || basicIds.has(technique.id);
  if (sourceFamily === 'Bukijutsu') return family === 'Weapon Arts' || family === 'Ninja Tools';
  if (['Fuinjutsu', 'Fūinjutsu'].includes(sourceFamily)) return family === 'Sealing' || family === 'Sealing Arts';
  if (row['Move ID'].startsWith('PLN-')) return true;
  return family === sourceFamily || basicIds.has(technique.id);
}
function elementFits(row, technique) {
  return !AFFINITIES.includes(row.Element) || row.Element === technique.element || row.Element === technique.requiredAffinity;
}

const buildCache = new Map();
const weaponNames = Object.keys(WEAPONS);
function* possibleDrafts(technique) {
  const attributes = { ...defaultDraft.attributes };
  const raised = ATTRIBUTES.filter(name => Number(technique['minimumCreator' + name] || 0) > attributes[name]);
  for (const name of raised) attributes[name] = technique['minimumCreator' + name];
  let excess = ATTRIBUTES.reduce((total, name) => total + attributeCost(attributes[name]), 0) - CREATION_RULES.budget;
  for (const name of ATTRIBUTES.filter(name => !raised.includes(name))) {
    const reduced = Math.min(Math.max(0, excess), attributes[name] - Math.max(CREATION_RULES.baseline, technique['minimumCreator' + name] || 0));
    attributes[name] -= reduced;
    excess -= reduced;
  }
  const affinities = AFFINITIES.includes(technique.requiredAffinity) ? [technique.requiredAffinity]
    : AFFINITIES.includes(technique.element) ? [technique.element] : AFFINITIES;
  for (const primary of DISCIPLINES) {
    for (const secondary of DISCIPLINES.filter(name => name !== primary)) {
      for (const specialty of SPECIALTIES) {
        for (const affinity of affinities) {
          const base = { ...defaultDraft, attributes, primary, secondary, specialty, affinity,
            ...(technique.requiresAnatomy ? { anatomyTraining: true } : {}), contractSpecies: technique.contract || CONTRACTS[0] };
          if (!accessChannel(base, technique) && !includedIds(base).includes(technique.id)) continue;
          if (specialty !== 'Ninja Tools') {
            yield base;
            continue;
          }
          const firstSlots = technique.requiredPriority ? [technique.requiredPriority] : weaponNames;
          for (const first of firstSlots) {
            yield { ...base, priorityWeapons: [first] };
            for (const second of weaponNames.filter(name => name !== first)) yield { ...base, priorityWeapons: [first, second] };
          }
        }
      }
    }
  }
}

function combine(left, right) {
  return left.flatMap(a => right.map(b => [...new Set([...a, ...b])]));
}

function purchasePaths(build, id, ancestors = new Set()) {
  if (includedIds(build).includes(id)) return [[]];
  const technique = creatorById.get(id);
  if (!technique || ancestors.has(id) || !accessChannel(build, technique) || technique.unavailableReason || technique.later) return [];
  const nextAncestors = new Set([...ancestors, id]);
  let paths = [[]];
  const required = [...(technique.requires ? [technique.requires] : []), ...(technique.requiresAll || [])];
  for (const requirement of required) paths = combine(paths, purchasePaths(build, requirement, nextAncestors));
  if (technique.requiresAny?.length) {
    paths = combine(paths, technique.requiresAny.flatMap(requirement => purchasePaths(build, requirement, nextAncestors)));
  }
  if (technique.requiresWindTechnique) {
    const windMoves = catalogue.filter(entry => entry.element === 'Wind' && entry.basePower > 0 && entry.id !== id);
    paths = combine(paths, windMoves.flatMap(entry => purchasePaths(build, entry.id, nextAncestors)));
  }
  return paths.map(path => [...new Set([...path, id])])
    .filter(path => path.length <= CREATION_RULES.techniqueLimit && techniqueSpent({ selectedTechniqueIds: path }) <= CREATION_RULES.techniqueBudget);
}

function raisedAttributes(draft) {
  return ATTRIBUTES.filter(key => draft.attributes[key] > 80).map(key => key + ' ' + draft.attributes[key]);
}

function buildEvidence(technique) {
  if (!technique || technique.unavailableReason || technique.later || technique.rank === 'S') return null;
  if (buildCache.has(technique.id)) return buildCache.get(technique.id);
  let evidence = null;
  if (basicIds.has(technique.id)) {
    if (defaultProfile.actions.some(action => action.id === technique.id)) {
      evidence = { spend: 0, count: 0, context: universalIds.has(technique.id) ? 'universal curriculum' : 'equipped starting kunai pouch' };
    }
  } else {
    for (const base of possibleDrafts(technique)) {
      for (const path of purchasePaths(base, technique.id)) {
        const draft = { ...base, selectedTechniqueIds: path };
        if (creatorErrors(draft).length) continue;
        const finalized = finalizeCreator(draft);
        const handedOff = technique.summonId
          ? finalized.knownSummonIds.includes(technique.summonId)
          : finalized.knownTechniques.includes(techniqueById(technique.id)?.label);
        if (!handedOff) continue;
        if (!technique.summonId && technique.combatUsable !== false &&
            !buildJoninCombatProfile(finalized).actions.some(action => action.id === technique.id)) continue;
        evidence = {
          spend: techniqueSpent(draft), count: path.length, path,
          context: [draft.primary + '/' + draft.secondary, draft.specialty, draft.affinity,
            ...(draft.specialty === 'Ninja Tools' ? [draft.priorityWeapons.join('+')] : []),
            ...(technique.summonId ? [draft.contractSpecies] : []),
            ...(technique.requiresAnatomy ? ['Senbon anatomy training'] : []),
            ...raisedAttributes(draft),
          ].join(', '),
        };
        break;
      }
      if (evidence) break;
    }
  }
  buildCache.set(technique.id, evidence);
  return evidence;
}

function comparableMatch(row) {
  const id = row['Move ID'];
  const exact = catalogue.filter(technique => sourceKeys(technique).includes(id));
  if (exact.length === 1) return { kind: 'source', technique: exact[0] };
  if (exact.length > 1) return { kind: 'conflict', detail: 'Multiple available catalogue records claim the same source ID: ' + exact.map(item => item.id).join(', ') + '.' };
  const nameMatches = catalogue.filter(technique => hasName(row, technique) && familyFits(row, technique) && elementFits(row, technique));
  if (nameMatches.length === 1) return { kind: 'candidate', technique: nameMatches[0], detail: 'Matching label and family. Verify effect and access.' };
  if (nameMatches.length > 1) return { kind: 'conflict', detail: 'Multiple label candidates: ' + nameMatches.map(item => item.id).join(', ') + '.' };
  const review = reviewCandidates.get(id);
  if (review && creatorById.has(review[0])) return { kind: 'candidate', technique: creatorById.get(review[0]), detail: review[1] };
  const elsewhere = allRuntime.filter(technique => sourceKeys(technique).includes(id) ||
    (hasName(row, technique) && familyFits(row, technique) && elementFits(row, technique)));
  if (elsewhere.length) return { kind: 'access', detail: 'Runtime definition only: ' + elsewhere.map(item => item.id).join(', ') + '.' };
  return { kind: 'missing', detail: 'Check the move’s authored effect and predecessors for an alias before adding a new purchase.' };
}

const results = candidates.map(row => {
  const match = comparableMatch(row);
  const build = buildEvidence(match.technique);
  const detail = [];
  let gateMismatch = false;
  if (match.detail) detail.push(match.detail);
  if (match.technique) {
    const technique = match.technique;
    const accessValue = row['Jonin Creation'];
    const runtimeTp = basicIds.has(technique.id) ? 0 : technique.tp;
    if (row.Rank !== technique.rank) {
      gateMismatch = true;
      detail.push('Rank differs (' + row.Rank + ' source, ' + technique.rank + ' runtime).');
    }
    if (row['TP Cost'] !== '' && Number.isFinite(Number(row['TP Cost'])) && Number(row['TP Cost']) !== runtimeTp) {
      gateMismatch = true;
      detail.push('TP differs (' + row['TP Cost'] + ' source, ' + runtimeTp + ' runtime).');
    }
    if (match.kind === 'candidate' && technique.sourceId && technique.sourceId !== row['Move ID']) {
      detail.push('Current source ID: ' + technique.sourceId + '.');
    }
    if (accessValue === 'Free' && !build) detail.push('No default or sampled free build was verified.');
    if (!build && accessValue !== 'Free') detail.push(technique.unavailableReason || 'No legal tested starting build was found.');
    if (technique.combatUsable === false) detail.push('Field or preparation use. Verify in its own UI and mission flow.');
  }
  return { row, ...match, build, gateMismatch, detail: detail.join(' ') };
});

const kindLabels = {
  source: 'Exact source identity', candidate: 'Alias review', conflict: 'Conflicting matches',
  access: 'Runtime only', missing: 'No direct match',
};
const kindCounts = Object.fromEntries(Object.keys(kindLabels).map(kind => [kind, results.filter(result => result.kind === kind).length]));
const exactWithBuild = results.filter(result => result.kind === 'source' && result.build).length;
const matchIds = results.filter(result => result.technique).map(result => result.technique.id);
const claimed = new Map();
for (const result of results.filter(result => result.technique)) {
  const id = result.technique.id;
  claimed.set(id, [...(claimed.get(id) || []), result.row['Move ID']]);
}
const duplicateClaims = [...claimed].filter(([, ids]) => ids.length > 1);
const initialScope = new Set(['NIN-001', 'NIN-002', 'NIN-003', 'TAI-001', 'BUK-001', 'GEN-016', 'NIN-004', 'NIN-013', 'NIN-014']);
const within = results.filter(result => initialScope.has(result.row['Move ID']));
const foundationalWithBuild = within.filter(result => result.kind === 'source' && result.build).length;
const physicalScope = new Set(('TAI-002 TAI-004 TAI-005 TAI-007 TAI-008 TAI-010 TAI-011 TAI-012 TAI-013 TAI-014 TAI-015 TAI-016 TAI-017 TAI-018 TAI-020 TAI-021 BUK-002 BUK-003 BUK-004 BUK-005 BUK-011 BUK-013 BUK-014 BUK-101 BUK-102 BUK-103 BUK-110 BUK-112 BUK-210').split(' '));
const physicalRows = results.filter(result => physicalScope.has(result.row['Move ID']));
const physicalWithBuild = physicalRows.filter(result => result.kind === 'source' && result.build && !result.gateMismatch).length;
const mindMedicineScope = new Set([
  'GEN-007','GEN-010','GEN-011','GEN-012','GEN-013','GEN-014','GEN-017',
  'MED-001','MED-002','MED-003','MED-010','MED-011','MED-012','MED-014',
]);
const mindMedicineRows = results.filter(result => mindMedicineScope.has(result.row['Move ID']));
const mindMedicineWithBuild = mindMedicineRows.filter(result => result.kind === 'source' && result.build && !result.gateMismatch).length;
const ninjutsuScope = new Set([
  'NIN-010','NIN-011','NIN-017','NIN-019','NIN-102','NIN-110','NIN-202','NIN-210','NIN-211','NIN-214',
  'NIN-215','NIN-301','NIN-302','NIN-310','NIN-312','NIN-313','NIN-315','NIN-510','NIN-511','NIN-512',
]);
const ninjutsuRows = results.filter(result => ninjutsuScope.has(result.row['Move ID']));
const ninjutsuWithBuild = ninjutsuRows.filter(result => result.kind === 'source' && result.build && !result.gateMismatch).length;
const unsettled = results.filter(result => result.kind !== 'source' || !result.build || result.gateMismatch);
const totals = { sourceRows: workbook.length, eligible: candidates.length, excluded: laterOnly.length, ...kindCounts,
  uniqueRuntimeCandidates: new Set(matchIds).size, exactWithBuild, foundationalWithBuild, physicalWithBuild, mindMedicineWithBuild, ninjutsuWithBuild, unsettled: unsettled.length };
const md = value => String(value ?? '').replaceAll('|', '\\|').replace(/\s+/g, ' ').trim();
const code = value => value ? '`' + md(value) + '`' : '—';

function renderRow(result) {
  const { row, kind, technique, build, detail } = result;
  const source = row['Move ID'];
  const sourceMove = moves.get(source);
  const summary = detail || 'Verify effect, restrictions and persistence against the authored row.';
  const notes = sourceMove && kind === 'missing' ? sourceMove['Status / Effect'] + ' ' + summary : summary;
  return '| ' + [
    code(source), md(row.Name), md(row.Rank + ' / ' + row['Jonin Creation']),
    md(kindLabels[kind]), code(technique?.id),
    build ? md(build.spend + ' TP / ' + build.count + ' · ' + build.context +
      (initialScope.has(source) && build.path?.length ? ' · ' + build.path.join(' → ') : '')) : '—', md(notes),
  ].join(' | ') + ' |';
}

const missingGroups = new Map();
for (const { row } of unsettled) {
  const group = AFFINITIES.includes(row.Element) ? row.Element + ' Release' : row.Category;
  missingGroups.set(group, (missingGroups.get(group) || 0) + 1);
}
const links = snapshot.spreadsheetUrl + '#gid=1290879049';
const remaining = unsettled.length
  ? unsettled.length + ' source rows still need a source-identity or starting-access decision. ' +
    [...missingGroups].sort((a,b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([name, count]) => name + ' ' + count).join(', ') + '.'
  : 'Every creator-eligible source row has a unique starting identity at its stated rank and TP. Campaign effects and the fresh-save playthrough follow.';
const summary = [
  '# Canonical creator reconciliation — v178', '',
  'The live starting matrix captured on ' + snapshot.readDate + ' has **' + workbook.length + ' unique source IDs**. It marks **' +
    candidates.length + ' eligible for creation** (' + ['Free', 'Yes', 'Conditional'].map(value => candidates.filter(row => row['Jonin Creation'] === value).length + ' ' + value).join(', ') +
    ') and ' + laterOnly.length + ' excluded. These counts use the full matrix once. The older 116-row supplement used a narrower scope. [Starting Eligibility Matrix](' + links + ')', '',
  '| Creator-eligible rows | Count | Meaning |', '| --- | ---: | --- |',
  '| Exact source identity | ' + kindCounts.source + ' | The runtime declares the same source ID or summon ID. ' + exactWithBuild + ' have a verified legal starting build. |',
  '| Alias review | ' + kindCounts.candidate + ' | Matching label/family or a documented overlap. Keep the source row open until effects and access are compared. |',
  '| Conflicting matches | ' + kindCounts.conflict + ' | Multiple runtime options could claim the row. |',
  '| Runtime only | ' + kindCounts.access + ' | A definition exists outside the current creator catalogue and its free equipment foundations. |',
  '| No direct match | ' + kindCounts.missing + ' | No exact source identity or defensible named candidate was found. Compare behavior before creating anything new. |', '',
  'The named matches point to **' + totals.uniqueRuntimeCandidates + ' distinct runtime IDs**. An exact ID and a creator test demonstrate lookup, prerequisites and handoff. Effects, mission availability, saved state and UI still require their own checks.', '',
  '**Foundations and Body Flicker:** ' + foundationalWithBuild + '/' + within.length + ' rows have an exact source identity and legal starting build. Later Shadow Clone branches remain outside creation.', '',
  '**Taijutsu and Bukijutsu:** ' + physicalWithBuild + '/' + physicalScope.size + ' rows have an exact source identity and verified creator access at the listed rank and TP. See [the physical techniques crosswalk](./physical-creator-v176.md) for combat parity and tuning decisions.', '',
  '**Genjutsu and Medical Ninjutsu:** ' + mindMedicineWithBuild + '/' + mindMedicineScope.size + ' rows have an exact source identity and verified rank, TP and starting build. See [the Genjutsu and Medical crosswalk](./mind-medicine-creator-v177.md) for encounter mechanics and remaining integrations.', '',
  '**General and elemental Ninjutsu:** ' + ninjutsuWithBuild + '/' + ninjutsuScope.size + ' rows verify at the listed rank and TP. See [the Ninjutsu crosswalk](./ninjutsu-creator-v178.md) for the final batch and working tuning.', '',
  remaining, '',
  'Regenerate with `node scripts/generate-canonical-creator-audit-v178.mjs`. It reads the committed workbook snapshots, resolves source IDs and conservative alias candidates from the live catalogue, and runs each reported starting build through the creator’s own validation and finalization. No production state or workbook cells are changed.', '',
];
if (duplicateClaims.length) summary.push(
  'Potential double counts to reconcile: ' + duplicateClaims.map(([id, sourceIds]) => code(id) + ' (' + sourceIds.join(', ') + ')').join('; ') + '.', '',
);
const columns = ['| Source | Technique | Rank / access | Match | Runtime ID | Verified build | Follow-up |', '| --- | --- | --- | --- | --- | --- | --- |'];
const excluded = laterOnly.map(row => {
  const exact = catalogue.filter(technique => sourceKeys(technique).includes(row['Move ID']));
  const playable = exact.filter(technique => buildEvidence(technique));
  const overlappingNames = catalogue.filter(technique => hasName(row, technique) && familyFits(row, technique) && elementFits(row, technique));
  const overlap = overlappingNames.filter(technique => buildEvidence(technique)).map(technique => technique.id);
  const followup = playable.length
    ? 'Flag: same source ID is reachable at creation.'
    : exact.length ? 'Runtime definition is unavailable at creation.'
      : overlap.length ? 'Preserve workbook exclusion. Compare the separate playable label match: ' + overlap.join(', ') + '.'
        : 'Preserve workbook exclusion.';
  return '| ' + [code(row['Move ID']), md(row.Name), md(row.Classification), md(row['Restriction / Notes']), md(followup)].join(' | ') + ' |';
});
const report = [
  ...summary, '## Foundations and Body Flicker', '', ...columns, ...within.map(renderRow), '',
  '## Taijutsu and Bukijutsu batch', '', ...columns, ...physicalRows.map(renderRow), '',
  '## Genjutsu and Medical Ninjutsu batch', '', ...columns, ...mindMedicineRows.map(renderRow), '',
  '## Final Ninjutsu batch', '', ...columns, ...ninjutsuRows.map(renderRow), '',
  '## Other starting matrix rows', '', ...columns, ...results.filter(result => !initialScope.has(result.row['Move ID']) && !physicalScope.has(result.row['Move ID']) && !mindMedicineScope.has(result.row['Move ID']) && !ninjutsuScope.has(result.row['Move ID'])).map(renderRow), '',
  '## Excluded in the workbook', '',
  '| Source | Technique | Classification | Workbook note | Creator audit |', '| --- | --- | --- | --- | --- |', ...excluded, '',
];
writeFileSync(read('../docs/canonical-creator-audit-v178.md'), report.join('\n'));
console.log(JSON.stringify(totals));
