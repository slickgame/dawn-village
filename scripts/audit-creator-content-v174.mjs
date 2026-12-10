import { readFileSync, writeFileSync } from 'node:fs';
import './audit-creator-content-v173.mjs';

const docs = new URL('../docs/', import.meta.url);
const previous = readFileSync(new URL('creator-content-checklist-v173.md', docs), 'utf8');
const milestone = readFileSync(new URL('queued-fusions-v174.md', docs), 'utf8');
writeFileSync(
  new URL('creator-content-checklist-v174.md', docs),
  '# Jōnin creator content completion checklist — v174\n\n' +
    milestone.replace(/^# .*\n\n/, '') +
    '\n## Retained checklist and release history\n\n' + previous.slice(previous.indexOf('\n') + 1).trimStart(),
);
