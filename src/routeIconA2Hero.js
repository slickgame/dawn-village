// Dawn Village A2 field-prop cels. Flat light/shadow planes and a shared ink
// edge preserve the silhouette when a route state suppresses the color.
const ink = 'var(--ink)';
const path = (d, fill, outline = true, width = 2.9) => `<path d="${d}" fill="${fill}"${outline ? ` stroke="${ink}" stroke-width="${width}" stroke-linejoin="round"` : ''}/>`;
const line = (d, width = 1.9) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

const skin = 'var(--skin)';
const skinShade = '#90565a';
const cuff = '#44445f';
const cuffShade = '#252943';
const stone = '#908997';
const stoneShade = '#414154';
const steelLight = '#acabbc';
const steel = '#72788c';
const steelShade = '#383b54';
const wrap = 'var(--paper)';
const wrapShade = '#8f807d';
const olive = '#918a55';
const oliveShade = '#434537';

const sparFist = `
  ${path('M6 61 14 53 27 43 43 59 40 67 21 82 13 76Z', wrap)}
  ${path('M13 76 29 60 38 58 42 65 21 82Z', wrapShade, false)}
  ${line('M14 53Q17 69 27 76M20 48Q23 64 34 70')}
  ${path('M27 43 32 29 40 21 49 22 61 27 61 32 65 35 65 40 62 44 62 48 57 53 52 54 47 61 41 63Q31 56 27 43Z', '#d98764')}
  ${path('M28 44 36 53 45 50 51 44 62 44 62 48 57 53 52 54 47 61 41 63Q31 56 28 44Z', '#8d4f4f', false)}
  ${line('M39 32 47 28 60 33M47 38 54 35 63 39M50 45 57 43 62 45M44 51 51 54', 1.7)}
`;

const kunai = `
  <path d="M48 7a11 11 0 1 0 0 22 11 11 0 0 0 0-22Zm0 5.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Z" fill="${steel}" fill-rule="evenodd" stroke="${ink}" stroke-width="2.5"/>
  <path d="M40 15a9 9 0 0 1 10-6l-1.7 3a6 6 0 0 0-5.4 4Z" fill="${steelLight}"/>
  ${path('M43 27Q48 25 53 27L54 53 49 57 42 53Z', wrap)}
  ${path('M51 27 53 27 54 53 49 57 48 54Z', wrapShade, false)}
  ${line('M43 33 53 36M43 40 53 43M43 47 53 50', 1.65)}
  ${path('M47 53 56 54 64 62 48 93 32 62 40 54Z', steel)}
  ${path('M48 55 64 62 48 93 48 63Z', steelShade, false)}
  ${path('M41 56 36 62 48 65 48 61Z', steelLight, false)}
  ${line('M48 65v25', 1.65)}
`;

export const routeIconA2Hero = Object.freeze({
  hands: `
    ${path('M7 79 13 70 23 66 35 71 47 85 40 89H8ZM89 79 83 70 73 66 60 72 49 85 56 89h32Z', cuff)}
    ${path('M9 84 23 72 31 71 39 79 36 89H8ZM59 85 62 77 74 69 88 82v7H59Z', cuffShade, false)}
    ${path('M70 76 61 68 51 64 47 58l1-15 4-9 1-12-2-9c-1-4 1-7 4-7 4 0 5 3 5 7l1 13 4 10 3 7 2 11 5 12Z', skin)}
    ${path('M68 51 66 61 73 71 70 76 61 68 51 64 47 58l1-12 7-4 2 15Z', skinShade, false)}
    ${path('M21 73l6-12 2-12 4-10 4-10 1-14c0-5 2-8 5-8 4 0 6 4 6 8l-1 14 2 9 8 12-6 12-12 6-11 10Z', skin)}
    ${path('m21 73 6-12 2-12 4-8 8 3-3 15 7 3-6 7-10 9Z', skinShade, false)}
    ${path('M29 45q5-7 13-9l7-2 7 3 10 7c4 4 0 9-4 7l-11-5-9 0-10 5c-4 2-7-3-3-6Z', skin, true, 2.5)}
    ${path('M32 52q6-6 15-7l6-1 7 4 5 4c3 4-1 8-5 6l-9-5-7 1-9 5c-4 2-7-3-3-7Z', skin, true, 2.4)}
    ${path('M37 57l9-4 6 0 7 5-4 4-6-2-8 3Z', '#c77e69', true, 2.2)}
    ${line('M43 15l-1 12M56 14l1 12', 1.45)}
  `,

  spar: `
    <defs><g id="a2-spar-fist">${sparFist}</g></defs>
    <use href="#a2-spar-fist" transform="translate(3 3) scale(.65 1)"/>
    <use href="#a2-spar-fist" transform="translate(94 1) scale(-.65 1)"/>
  `,

  'field-event': `
    ${path('M19 38 77 27 83 29 88 37 88 53 84 60 22 73 15 67 12 54 15 42Z', wrap)}
    ${path('M12 54 28 57 47 50 49 52 88 42 88 53 84 60 22 73 15 67Z', '#796f80', false)}
    ${path('M9 56c0-11 6-19 14-18 7 2 11 11 11 20 0 10-5 16-11 15-8-1-14-8-14-17Z', '#ae9e86')}
    ${path('M10 56c0-8 5-15 10-16-6 5-5 16-3 23l7 6c-7 3-14-4-14-13Z', '#615d67', false)}
    ${line('M18 45c7-6 13 7 11 15-1 7-8 7-9 0-1-5 1-7 3-5', 2.25)}
    ${path('M49 33l7-2 7 8 4 15 7 18-6-2-3 4-8-20-2-14Z', 'var(--red)', true, 2.5)}
    ${path('M61 54 66 51 67 68 68 79l-4-4-6 2Z', '#a34244', true, 2.15)}
    ${path('M54 52q-1-7 6-10c6-2 12 1 13 7 1 5-2 9-7 11-4 1-10-1-12-8Z', 'var(--red)', true, 2.5)}
    ${path('M58 51q0-4 4-6c4-1 8 1 8 5 0 3-2 6-6 6-3 0-6-1-6-5Z', '#74323d', false)}
    ${line('M80 35l7-2', 1.7)}
  `,

  rest: `
    ${path('M29 67Q21 58 23 49l13-17c-2 9-2 15 2 21 4-8 2-14 8-22 6-8 7-16 5-24 12 12 16 21 10 34 6 8 9 12 7 17 6-1 9-8 11-11 6 13 1 25-15 31H40Z', '#ef763a')}
    ${path('M36 68q-3-6 2-11l10-12 3-13 6 15-2 10 5 5 4-8c6 10 1 18-9 22l-16-1Z', '#f8cb64', false)}
    ${path('M26 62q-3-8 0-12l6-8-2 12 4 4 1 9-4 7Z', '#bd4737', false)}
    ${path('M10 76 17 66 34 62 44 69l3 11-11 7-18-2-8-5Z', stone)}
    ${path('M10 79l14-4 5-7 11-2 5 12-10 7-17-2Z', stoneShade, false)}
    ${path('M57 72l9-9 13 2 7 7 1 9-6 5H64l-9-6Z', stone)}
    ${path('M64 83l7-11 12-4 3 13-6 4Z', stoneShade, false)}
    ${path('M32 79 43 70l14-2 10 5 3 11-8 7H41l-11-6Z', stone)}
    ${path('M33 84 48 81l7-9 10 0 4 11-8 6H43Z', stoneShade, false)}
  `,

  skirmish: `
    <defs><g id="a2-crossed-kunai">${kunai}</g></defs>
    <use href="#a2-crossed-kunai" transform="rotate(39 48 49)"/>
    <use href="#a2-crossed-kunai" transform="rotate(-39 48 49)"/>
  `,

  supplies: `
    ${path('M39 31 25 20 31 13 40 13 51 9 63 11 73 17 64 28 59 31c9 7 13 12 18 23l8 14-2 13-11 7H26l-12-6-3-11 7-15c4-11 11-17 21-25Z', olive)}
    ${path('M26 20l14 9 6-1-4-11 8 10h6l8-12 8 2-11 13-11 4Z', oliveShade, false)}
    ${path('M11 70l11 5 7-5 4 11 15-7 8-8 1 10 14-6 8-12 5 11-2 12-11 6H27l-12-6Z', oliveShade, false)}
    ${path('M39 33q-13 13-16 34l2 18 9 3-1-20q0-20 12-34Zm15 0q13 13 19 34l-1 18-9 3 1-20q-3-20-15-34Z', '#817449', true, 2.1)}
    ${path('M20 60l15 2-1 9-15-1Zm42 2 15-2 1 10-15 1Z', '#bb9e63', true, 2.2)}
    ${path('M49 30 39 25q-11-1-9 5l8 4-9 8 6 2 12-10 6 11 6-3-5-8 10-2 0-5-8-2Z', wrap, true, 2.45)}
    ${path('M48 28q5-3 7 2 1 5-6 7-5-4-1-9Z', '#bf9b67', true, 2.1)}
    ${line('M40 15l4 10M55 23l5-9', 1.65)}
  `,
});
