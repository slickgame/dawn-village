import { readFileSync, writeFileSync } from 'node:fs';
import './audit-creator-content-v172.mjs';

const docs = new URL('../docs/', import.meta.url);
const previous = readFileSync(new URL('creator-content-checklist-v172.md', docs), 'utf8');
const milestone = readFileSync(new URL('terrain-followups-v173.md', docs), 'utf8');
const historical = previous.slice(previous.indexOf('\n') + 1).trimStart();
writeFileSync(
  new URL('creator-content-checklist-v173.md', docs),
  '# Jōnin creator content completion checklist — v173\n\n' +
    'Thunder Current and Mudslide Shift are playable. This milestone supersedes their earlier staged entries.\n\n' +
    milestone.replace(/^# .*\n\n/, '') +
    '\n## Retained source checklist and release history\n\n' + historical,
);
