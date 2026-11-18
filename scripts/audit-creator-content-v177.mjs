import { readFileSync, writeFileSync } from 'node:fs';
import './generate-canonical-creator-audit-v177.mjs';

const docs = new URL('../docs/', import.meta.url);
const previous = readFileSync(new URL('creator-content-checklist-v176.md', docs), 'utf8');
const milestone = readFileSync(new URL('mind-medicine-creator-v177.md', docs), 'utf8');
writeFileSync(
  new URL('creator-content-checklist-v177.md', docs),
  '# Jōnin creator content completion checklist — v177\n\n' +
    milestone.replace(/^# .*\n\n/, '') +
    '\nSee [the current canonical audit](./canonical-creator-audit-v177.md) for the full 223-row ledger. It supersedes duplicate and historical status entries below.\n' +
    '\n## Retained checklist and release history\n\n' + previous.slice(previous.indexOf('\n') + 1).trimStart(),
);
