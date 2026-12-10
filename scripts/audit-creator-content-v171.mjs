import './audit-creator-content-v170.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
const old=readFileSync(new URL('../docs/creator-content-checklist-v170.md',import.meta.url),'utf8');
const notes=readFileSync(new URL('../docs/mudslide-fallback-v171.md',import.meta.url),'utf8');
writeFileSync(new URL('../docs/creator-content-checklist-v171.md',import.meta.url),old.replace('checklist — v170','checklist — v171')+'\n## Current v171 update (supersedes older adapter status)\n\n'+notes);
console.log('Generated v171 complete checklist with all earlier source rows retained.');
