// The shared 96-unit A2 field-prop artwork. Broad flat fills and clipped shadow
// planes carry the read at legend scale, rather than decorative rim lighting.
const color = value => value === 'cool' ? 'var(--cool, #50566b)'
  : value === 'none' || value.startsWith('#') ? value : `var(--${value})`;
const form = (d, fill, width = 3.15) =>
  `<path d="${d}" fill="${color(fill)}" stroke="var(--ink)" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const plane = (d, fill) => `<path d="${d}" fill="${color(fill)}"/>`;
const seam = (d, width = 2.45, stroke = 'ink') =>
  `<path d="${d}" fill="none" stroke="${color(stroke)}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

export const routeIconA2Support = Object.freeze({
  // The book spans the whole bottom of the motif. Keep figures big and simple.
  teach: `
    ${form('M13 67L17 52L24 45L32 43L43 48L49 56L55 68L50 77L15 77Z','green')}
    ${plane('M28 48L42 48L50 59L52 69L42 76L29 76L34 61Z','cool')}
    ${form('M24 28L28 20L42 20L47 27L46 37L39 48L29 46L24 40Z','skin')}
    ${plane('M36 25L45 26L45 37L39 46L33 46L37 38Z','darkwarm')}
    ${form('M19 32L18 20L24 14L30 16L31 9L37 15L45 13L51 19L49 29L43 33L38 27L31 29L26 26L27 34Z','navy')}
    ${plane('M18 24L25 22L36 22L39 25L25 28L20 30Z','metal')}
    ${form('M53 75L55 64L62 57L71 54L82 58L89 69L88 78L78 84L60 82Z','warm')}
    ${plane('M71 56L80 59L86 69L84 79L72 81L75 70Z','darkwarm')}
    ${form('M60 42L64 34L77 34L83 42L82 49L75 58L66 56L61 51Z','skin')}
    ${plane('M72 38L81 41L80 49L75 56L70 56L74 48Z','darkwarm')}
    ${form('M57 46L55 37L61 31L68 31L73 27L76 31L83 32L87 41L83 47L76 42L68 40L62 47Z','navy')}
    ${form('M16 66Q29 60 48 69Q65 60 80 65L77 83Q61 80 48 88Q32 80 20 83Z','paper')}
    ${plane('M49 71Q63 65 78 66L76 81Q62 80 49 86Z','warm')}
    ${seam('M48 71V84M26 70Q33 70 39 73M57 73Q62 70 70 70',1.9,'earth')}
  `,
  // An open blue wave and a curling flame read quite differently from a hearth.
  element: `
    ${form('M56 12L58 21L50 34L48 43L53 50L61 52L67 48L66 58L57 66L44 66L32 59L28 49L31 37L40 26L42 34L50 26Z','red')}
    ${plane('M48 32L43 47L46 54L55 57L61 56L57 63L45 63L36 56L35 47L40 39Z','warm')}
    ${form('M9 57L22 64L38 68L52 61L60 51L69 45L81 44L88 48L77 51L72 58L75 64L84 65L79 75L66 82L49 85L33 83L19 75Z','teal')}
    ${plane('M20 73L38 76L55 75L72 67L80 66L76 74L64 81L48 83L34 81Z','cool')}
    ${plane('M47 69L60 58L70 48L83 47L74 51L69 59L59 67Z','light')}
  `,
  relationship: `
    ${form('M61 41Q75 39 85 47Q94 55 88 67Q83 75 74 78L71 88L60 80Q44 80 37 71Q31 63 36 55Q40 47 61 41Z','teal')}
    ${plane('M40 66L55 73L71 73L85 63Q82 74 72 77L70 86L61 79Q46 77 40 66Z','cool')}
    ${seam('M53 56H76M53 62H69',2.65,'paper')}
    ${form('M35 13Q52 11 65 19Q77 27 72 39Q65 53 46 56L32 68L33 57Q17 55 9 43Q2 33 12 22Q20 15 35 13Z','paper')}
    ${plane('M11 39L29 48L51 48L68 39Q65 50 45 55L34 64L35 55Q17 53 11 39Z','warm')}
    ${seam('M23 30H55M23 37H47',2.55)}
  `,
  // A wrapped ankle and sole suspended over a broad, pale ripple.
  control: `
    ${form('M7 73Q10 64 31 62Q55 59 77 64Q89 67 90 73Q90 80 75 83Q55 88 29 84Q8 81 7 73Z','teal')}
    ${plane('M12 77Q35 84 62 81L87 75L78 81Q59 88 34 84Q17 83 12 77Z','cool')}
    ${seam('M17 73Q27 79 48 78Q72 77 81 72',3.8,'light')}
    ${form('M47 14L67 17L64 36L73 47L73 59L61 65L30 71L15 67L14 60L22 52L33 49L43 40Z','skin')}
    ${plane('M62 23L59 39L67 50L65 60L30 68L17 64L25 56L41 55L53 43Z','darkwarm')}
    ${form('M45 13L68 16L67 29L44 25ZM41 37L66 41L70 50L38 46ZM21 51L33 48L40 59L28 64Z','navy',2.55)}
    ${plane('M46 17L66 19L65 23L45 21ZM41 41L66 45L66 47L40 44Z','metal')}
    ${form('M15 62L28 65L61 60L72 54L74 61L65 68L28 74L15 70Z','earth',2.55)}
    ${plane('M27 69L64 64L71 60L64 67L29 73Z','cool')}
  `,
  aid: `
    ${form('M29 37L29 26L35 17L49 14L61 19L65 27L64 35L56 36L57 28L53 23L44 21L36 25L36 36Z','darkwarm')}
    ${form('M11 45L19 36L66 33L80 39L86 67L80 77L64 83L18 83L10 76Z','earth')}
    ${form('M10 46L18 38L68 34L77 44L80 72L72 78L19 82L11 75Z','paper')}
    ${plane('M12 66L58 62L77 55L78 71L71 77L19 81L13 75Z','cool')}
    ${form('M38 45L48 44L49 52L58 51L59 60L50 61L51 70L41 71L40 63L31 64L30 55L39 54Z','red',2.4)}
    ${plane('M41 64L50 61L50 69L42 70Z','darkwarm')}
    ${form('M18 39L25 38L28 79L21 80ZM65 35L72 39L75 75L68 78Z','earth',2.2)}
  `,
  throwing: `
    ${form('M18 32Q28 19 44 21L58 24Q75 31 77 49Q78 67 64 80Q52 89 37 86L25 81Q9 73 9 53Q9 42 18 32Z','earth')}
    ${form('M23 34Q34 24 47 29Q64 34 66 50Q68 64 57 76Q46 87 33 81Q18 76 16 62Q13 47 23 34Z','paper')}
    ${plane('M18 59L29 68L44 71L59 63L65 54Q65 67 56 75Q46 85 33 80Q21 76 18 59Z','warm')}
    ${form('M31 45Q39 37 49 44Q57 51 51 61Q45 70 36 66Q26 62 26 54Q26 48 31 45Z','red',2.55)}
    ${plane('M28 54L35 57L49 56L53 52Q52 64 43 66Q29 68 28 54Z','darkwarm')}
    ${form('M67 9L72 26L90 33L71 38L65 56L60 39L42 32L61 27Z','metal')}
    ${plane('M65 33L72 27L88 33L71 37L65 54Z','cool')}
    ${form('M61 32Q61 28 65 28Q69 28 69 32Q69 36 65 36Q61 36 61 32Z','navy',1.9)}
  `,
  herbSupplies: `
    ${form('M20 51L24 33L32 23L39 27L35 38L32 50M63 51L64 33L70 23L77 26L74 42L75 51','earth')}
    ${form('M44 53L31 47L23 38L35 36L37 18L45 24L50 34L57 23L61 29L58 46L54 53Z','green')}
    ${plane('M40 22L50 37L48 49L43 51L44 37Z','cool')}
    ${form('M57 52L62 36L68 30L71 38L68 45L79 39L80 46L69 54Z','teal',2.65)}
    ${form('M13 49L31 45L67 45L83 50L77 73L69 81L29 82L19 75Z','warm')}
    ${plane('M65 50L81 52L75 72L68 79L49 80L58 71Z','darkwarm')}
    ${form('M13 48Q46 42 84 48L82 56Q50 61 16 57Z','earth',2.55)}
    ${seam('M21 64L75 64M24 72L72 72M32 58L35 65L33 72L37 79M49 59L52 66L49 73L51 79M67 58L65 65L66 72L62 79',2.25)}
    ${plane('M18 50L45 46L72 48L47 50L20 53Z','light')}
  `,
  chest: `
    ${form('M12 45L15 32L28 23L65 18L79 22L88 35L85 69L67 82L17 79Z','earth')}
    ${form('M13 45L17 33L30 25L64 21L77 24L83 35L66 48L15 52Z','warm')}
    ${plane('M66 48L86 36L84 68L67 80L64 74Z','cool')}
    ${plane('M18 55L64 52L62 78L20 76Z','darkwarm')}
    ${form('M15 46L65 43L85 34L86 43L65 55L16 56Z','metal',2.65)}
    ${plane('M65 47L83 39L82 43L65 52Z','cool')}
    ${form('M15 68L65 69L84 58L83 68L66 81L18 78Z','metal',2.55)}
    ${form('M38 47L55 45L55 63L47 67L39 62Z','paper',2.55)}
    ${plane('M46 50L51 49L50 55L52 60L45 61L46 56Z','ink')}
  `,
  key: `
    <g transform="rotate(-42 48 48)">
      ${form('M43 38L37 36L32 29L32 18L39 10L48 7L57 9L65 15L68 25L63 34L55 40V56H65V64H57V70H64V78H55L50 85H43Z','warm')}
      ${plane('M52 38L63 31L66 24L64 18L58 13L63 24L56 33L50 36L49 79L44 82L49 83L54 77H62V71H55V63H63V58H53Z','darkwarm')}
      ${form('M40 22L44 17L51 15L57 19L59 25L54 30L48 32L42 29Z','navy',2.65)}
      ${plane('M36 18L41 12L48 10L54 10L46 13L39 16L36 25Z','paper')}
      ${plane('M45 43H48V72L45 76Z','paper')}
    </g>
  `,
  // The long, diagonally raised spyglass avoids a second ring icon beside the target.
  training: `
    ${form('M20 74L15 65L18 57L23 54L29 54L55 29L56 23L63 17L75 14L82 19L86 30L81 38L73 41L66 41L42 66L41 73L35 80L26 81Z','earth')}
    ${form('M25 55L57 25L69 38L38 68L31 64Z','paper',2.7)}
    ${plane('M31 62L64 31L68 37L38 66Z','cool')}
    ${form('M57 26L56 22L63 16L75 14L82 19L86 30L81 38L73 41L66 41L64 34Z','metal',2.65)}
    ${plane('M67 35L80 34L84 28L84 30L79 37L73 39L67 39Z','cool')}
    ${form('M63 21L71 17L78 20L82 28L76 34L69 33L64 29Z','navy',2.35)}
    ${plane('M66 22L71 20L76 21L70 24L68 28Z','teal')}
    ${form('M17 65L21 58L27 54L33 56L40 66L41 73L35 80L26 82L19 77Z','metal',2.55)}
    ${plane('M19 72L27 75L36 70L38 67L39 73L34 79L26 80L21 76Z','cool')}
  `,
  bypass: `
    ${form('M13 27L35 22L52 29L69 24L83 32L76 75L61 68L44 77L26 69L12 75Z','paper')}
    ${plane('M34 25L50 31L43 73L26 67Z','warm')}
    ${plane('M69 26L80 33L75 72L62 66Z','cool')}
    ${seam('M34 26L26 67M51 31L44 73M68 28L61 66',1.9,'earth')}
    ${seam('M21 55L31 49L40 53L47 57L56 49L64 45',3.2,'teal')}
    ${form('M67 36L76 44L66 51L60 44Z','red',2.45)}
  `,
  // Art reservation only. The big, enclosed frontal mask never reads as
  // a weapon, even with the distinguishing red accent completely removed.
  elite: `
    ${form('M11 28L21 24L29 15L48 8L67 15L75 24L85 28L82 44L83 55L73 69L64 75L61 84L48 89L35 84L32 75L23 69L13 55L14 44Z','navy')}
    ${form('M17 31L28 26L34 19L48 13L62 19L68 26L79 31L75 46L77 54L67 65L61 71L58 81L48 86L38 81L35 71L29 65L19 54L21 46Z','#bfc1cc')}
    ${plane('M48 16L60 21L66 28L76 32L72 44L74 53L64 63L58 69L55 80L48 83L43 81L48 68L56 59L58 45Z','cool')}
    ${plane('M22 33L32 28L37 21L47 17L44 28L37 33L29 45L22 51L23 44Z','#eff0ee')}
    ${form('M36 24L48 19L60 24L58 34L48 37L38 34Z','red',2.5)}
    ${plane('M47 22L57 25L56 33L48 35L46 30Z','darkwarm')}
    ${form('M23 43L41 40L43 45L39 52L28 51Z','ink',2.5)}
    ${form('M53 45L55 40L73 43L68 51L57 52Z','ink',2.5)}
    ${plane('M28 43L39 43L35 47L29 47ZM57 43L68 43L66 47L60 47Z','#eddfc5')}
    ${form('M42 44L48 37L54 44L57 54L53 60L43 60L39 54Z','#e3e3e4',2.55)}
    ${plane('M48 42L52 45L55 54L52 58H47L49 53Z','cool')}
    ${form('M29 58L41 62L48 66L55 62L67 58L60 70L57 80L48 84L39 80L36 70Z','#d5d6dc',2.65)}
    ${plane('M48 68L63 62L58 69L55 79L48 82L41 79Z','cool')}
    ${seam('M43 68L45 75M53 68L51 75',3.2)}
  `,
});
