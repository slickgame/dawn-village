// Original 96-unit cel-art motifs. The icon study supplies the palette and frame.
const color = name => name === 'none' ? name : `var(--${name})`;
const stroke = (d, fill, width = 3.2, ink = 'ink') =>
  `<path d="${d}" fill="${color(fill)}" stroke="${color(ink)}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const plane = (d, fill) => `<path d="${d}" fill="${color(fill)}" stroke="none"/>`;
const cut = (d, ink = 'ink', width = 1.8) =>
  `<path class="icon-detail" d="${d}" fill="none" stroke="${color(ink)}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const knot = `
  ${stroke('M46 31C37 29 31 21 27 19C34 17 40 17 49 26C54 21 61 18 66 20C64 25 58 30 52 32L56 41L49 38L43 42Z','paper')}
  ${cut('M45 28L51 30L54 26','darkwarm')}
`;

const kunai = `
  ${stroke('M45 22L43 57Q43 61 39 64L48 69L57 64Q53 61 53 57L51 22Z','navy')}
  ${stroke('M43 21Q42 17 42 15C42 8 54 8 54 15Q54 19 52 22Z','metal',2.5)}
  ${plane('M45 16Q44 13 48 12Q51 13 50 16Z','ink')}
  ${cut('M45 30L52 33M44 39L52 42M44 48L52 51','paper',2.8)}
  ${stroke('M39 61L48 57L57 61L61 67L48 91L35 67Z','metal')}
  ${plane('M48 59L56 62L59 67L48 88L48 67Z','shade')}
  ${cut('M40 64L48 61L52 63M40 69L46 78','light',2)}
`;

export const fieldMotifs = Object.freeze({
  rest: `
    ${stroke('M21 70L36 62L62 65L75 73L70 81L28 81Z','earth')}
    ${stroke('M30 71L66 66L72 74L39 79Z','darkwarm',2.5)}
    ${stroke('M39 65L66 73L62 80L31 75Z','warm',2.5)}
    ${stroke('M29 66C24 53 32 43 39 35C35 48 43 48 44 39C48 29 48 24 52 14C58 27 70 34 66 51C71 48 74 44 76 41C78 56 72 66 62 71C53 77 38 76 29 66Z','warm')}
    ${plane('M33 62C30 57 33 52 38 45C36 57 44 57 47 48C51 42 53 36 54 32C58 43 65 46 63 59C68 56 70 54 72 52C69 65 61 70 52 71C43 72 37 68 33 62Z','red')}
    ${plane('M42 63C42 58 46 55 50 49C51 57 60 59 58 65C57 70 46 71 42 63Z','paper')}
    ${stroke('M18 71L26 67L35 72L34 79L28 83L17 81L14 76Z','metal',2.6)}
    ${stroke('M63 75L72 69L83 73L83 79L77 83L65 82Z','metal',2.6)}
    ${stroke('M38 78L47 73L59 75L65 80L61 85L39 85L34 82Z','metal',2.6)}
    ${cut('M19 74L24 72L27 74M44 78L51 77L55 79M65 77L73 74L76 75','light')}
  `,
  supplies: `
    ${stroke('M32 35Q25 32 25 27Q25 24 32 22L39 25L47 19L56 25L65 22Q71 25 67 30L61 37C68 44 77 55 79 66Q79 79 68 82Q55 86 38 84Q18 82 17 73C16 60 25 45 32 35Z','teal')}
    ${plane('M56 35Q69 41 76 59Q81 71 73 77Q66 83 48 82C60 77 60 70 57 61Q56 57 50 54Z','shade')}
    ${stroke('M33 35Q47 39 62 35L66 42Q48 47 30 42Z','warm',2.6)}
    ${knot}
    ${stroke('M35 54Q49 49 62 54L59 69L49 74L37 69Z','paper',2.5)}
    ${plane('M60 56L58 67L49 72L52 62Z','darkwarm')}
    ${cut('M27 64Q27 54 34 49M39 77Q47 79 53 77M43 56L51 55','light',2)}
  `,
  herbSupplies: `
    ${stroke('M19 53Q24 33 31 26Q35 24 38 29Q32 38 31 46M64 48Q65 34 70 24Q74 20 77 27Q74 41 75 52','earth')}
    ${stroke('M46 52Q33 50 25 38Q32 34 38 37Q34 24 38 17Q45 19 48 30Q52 25 57 23Q61 33 54 44L55 54Z','green')}
    ${plane('M41 22Q50 32 48 46L55 46L55 53L45 49Z','shade')}
    ${stroke('M54 50Q57 32 66 29Q70 37 66 47Q73 40 79 41Q78 51 64 54Z','teal',2.6)}
    ${stroke('M15 48Q48 41 81 49L76 72Q75 78 67 81H29Q21 80 19 74Z','warm')}
    ${plane('M64 50L78 51L73 74Q71 80 63 79H48L59 69Z','darkwarm')}
    ${stroke('M14 47Q46 43 82 47L82 55Q48 59 15 55Z','earth',2.7)}
    ${cut('M22 63L74 63M25 72L71 72M32 57L35 65L31 72L37 79M48 58L51 65L48 72L51 79M65 57L65 64L62 72L63 78','ink',2.3)}
    ${cut('M20 49Q49 47 77 49M47 46L43 29','light')}
  `,
  chest: `
    ${stroke('M16 45Q16 26 33 24L65 20Q80 22 84 41L82 68L65 81L19 78Z','earth')}
    ${stroke('M17 45Q17 29 33 25L64 22Q75 24 77 38L65 48L17 51Z','warm')}
    ${plane('M65 48L82 40L81 67L64 79Z','shade')}
    ${plane('M20 53L64 52L63 78L21 75Z','darkwarm')}
    ${stroke('M21 44L65 43L82 35L83 44L65 54L18 55Z','metal',2.8)}
    ${stroke('M17 67L65 69L81 58L81 68L65 80L19 77Z','metal',2.7)}
    ${stroke('M40 46L55 45L55 62L48 66L40 62Z','paper',2.7)}
    ${plane('M47 52H50V57L51 59H46L47 56Z','ink')}
    ${cut('M24 39Q27 31 35 30L56 28M23 70L29 70M70 70L77 65','light',2)}
  `,
  key: `
    <g transform="rotate(-42 49 48)">
      ${stroke('M45 40V79H52L57 76H64L64 69H56V65H64V58H54V40Q66 35 66 23C66 12 58 8 49 8S32 14 32 24Q32 37 45 40Z','warm')}
      ${plane('M52 39Q64 34 64 23Q64 16 61 13Q67 28 53 37L51 73L47 77L54 76L57 73H62V70H54V64H62V60H53Z','darkwarm')}
      ${stroke('M41 24Q41 16 49 16Q57 16 57 23Q57 27 52 31L49 32L46 31Q41 28 41 24Z','navy',2.8)}
      ${cut('M37 22Q39 15 47 13M46 44L47 68','light',2.2)}
    </g>
  `,
  training: `
    <g transform="rotate(15 48 49)">
      ${stroke('M43 25L38 17Q38 11 45 11H53Q59 11 59 17L53 25Z','warm',2.9)}
      ${plane('M44 16H53L51 21H46Z','ink')}
      ${stroke('M48 23C66 23 76 35 76 51C76 68 64 80 48 80C31 80 19 68 19 51C19 35 31 23 48 23Z','metal')}
      ${plane('M26 69Q46 80 62 68Q71 59 74 47Q77 65 61 76Q40 85 26 69Z','shade')}
      ${stroke('M47 31C60 31 68 38 68 51Q67 70 47 72Q27 72 27 51C27 40 35 31 47 31Z','navy',2.8)}
      ${stroke('M55 37L53 55L37 65L41 46Z','paper',2.3)}
      ${plane('M55 37L53 55L41 46Z','red')}
      ${cut('M48 35V38M63 51H66M48 66V69M29 51H32M34 28Q39 26 46 26','light',1.9)}
    </g>
  `,
  'field-event': `
    <g transform="rotate(-16 48 49)">
      ${stroke('M20 31H68L76 44L73 55L66 59H29L18 67L17 59L21 54L16 47Z','paper')}
      ${plane('M18 43L67 43L73 49L66 57H29L19 63L21 56Z','darkwarm')}
      ${stroke('M22 29Q14 28 13 35Q11 41 14 48Q16 54 21 54Q26 55 26 45Q24 34 22 29Z','warm',2.8)}
      ${stroke('M70 30Q78 29 82 34Q87 42 82 51Q77 59 71 56Q67 54 69 48Q71 40 68 34Z','warm',2.8)}
      ${plane('M14 43Q17 47 21 46L23 47Q23 51 20 51Q15 50 14 43ZM75 37Q80 34 81 42Q81 47 76 49L77 44Z','shade')}
      ${stroke('M44 31L52 31L55 56H47Z','navy',2.4)}
      ${stroke('M47 48L53 46L57 51L56 58L51 62L45 59L43 54Z','red',2.4)}
      ${cut('M28 35H41M56 35H66M48 53L52 52L53 56','light',2)}
    </g>
    ${stroke('M73 25L75 18L78 22L83 23L77 27L76 31Z','paper',2.1)}
    ${cut('M24 70L19 75M67 73L72 73','warm',2.3)}
  `,
  skirmish: `
    ${stroke('M14 64L30 58L27 52L41 49L40 41L79 28L74 37L82 37L71 47L78 47L63 61L66 68L26 76L34 69Z','red',2.7)}
    ${plane('M26 71L51 59L62 52L57 63L65 67L36 73Z','shade')}
    <g transform="translate(48 48) rotate(43) scale(.88) translate(-48 -48)">${kunai}</g>
    <g transform="translate(48 48) rotate(-43) scale(.88) translate(-48 -48)">${kunai}</g>
    ${cut('M20 32L25 35M18 39L25 40M69 20L70 26M76 24L74 28','paper',2)}
  `,
  bypass: `
    ${stroke('M16 31L34 24L53 31L69 25L81 34L76 74L60 67L43 75L26 68L14 73Z','paper')}
    ${plane('M34 27L50 33L43 72L26 66Z','darkwarm')}
    ${plane('M69 27L78 34L74 70L60 65Z','warm')}
    ${cut('M35 29L27 63M51 33L44 69M68 30L61 62','earth',1.7)}
    ${stroke('M23 57Q33 51 39 53Q45 58 51 51L68 41','none',3,'teal')}
    ${stroke('M68 36L74 41L68 47L62 41Z','red',2.3)}
    ${cut('M19 36L27 33M72 59L70 65M36 47L36 50','light',2)}
  `,
});
