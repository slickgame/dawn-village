import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { routeIconA2Hero } from '../src/routeIconA2Hero.js';
import { routeIconA2Support } from '../src/routeIconA2Support.js';
import { routeIconA2Checkpoint } from '../src/routeIconA2Checkpoint.js';
import { ROUTE_A2_ART_KEYS } from '../src/routeWaypointIcons.js';

const motifs = { ...routeIconA2Hero, ...routeIconA2Support, ...routeIconA2Checkpoint };
const palette = Object.freeze({
  ink:'#171725', metal:'#a4b1b7', paper:'#ecd0a4', warm:'#e59a56',
  darkwarm:'#86504d', skin:'#f0ad83', earth:'#9e7850', teal:'#78b7b7',
  navy:'#62728e', red:'#b35349', green:'#a1a86d', light:'#fff0cc',
  shade:'#524353', cool:'#60627c',
});

const root = new URL('../public/images/field-dispatch/nodes/a2/',import.meta.url);
const check = process.argv.includes('--check');
const missing = ROUTE_A2_ART_KEYS.filter(id => !Object.hasOwn(motifs,id));
const stray = Object.keys(motifs).filter(id => !ROUTE_A2_ART_KEYS.includes(id));
if (missing.length || stray.length) throw new Error(`A2 catalogue mismatch (missing: ${missing}; unexpected: ${stray})`);
if (check && readdirSync(root).filter(file=>file.endsWith('.svg')).length !== ROUTE_A2_ART_KEYS.length) {
  throw new Error('Unexpected extra files in the A2 catalogue');
}
if (!check) mkdirSync(root,{recursive:true});

for (const [id,fragment] of Object.entries(motifs)) {
  // Compile the cel palette so each standalone SVG paints the same way in
  // map medallions, archived stops, legacy panels, and compact legends.
  const art = fragment.trim().replace(/var\(--([a-z]+)(?:\s*,\s*([^)]*))?\)/g,(_,token,fallback) => {
    const paint = palette[token] || fallback;
    if (!paint) throw new Error(`${id}: unknown paint ${token}`);
    return paint;
  });
  if (/var\(--/.test(art)) throw new Error(`${id}: unresolved cel palette`);
  const file = new URL(`${id}.svg`,root);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">\n  ${art}\n</svg>\n`;
  if (check) {
    if (readFileSync(file,'utf8') !== svg) throw new Error(`Stale A2 render for ${id}`);
  } else writeFileSync(file,svg);
}
console.log(`${check ? 'Verified' : 'Wrote'} ${Object.keys(motifs).length} A2 route icon files`);
