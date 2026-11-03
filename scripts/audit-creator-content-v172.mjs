import './audit-creator-content-v171.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
const old=readFileSync(new URL('../docs/creator-content-checklist-v171.md',import.meta.url),'utf8');
const notes=readFileSync(new URL('../docs/thunder-fallback-v172.md',import.meta.url),'utf8');
writeFileSync(new URL('../docs/creator-content-checklist-v172.md',import.meta.url),old.replace('checklist — v171','checklist — v172')+'\n## Current v172 update (supersedes older Thunder adapter status)\n\n'+notes);
console.log('Generated v172 complete checklist; retained all earlier source rows.');
