// Local deterministic variation: never consumes the combat engine's RNG.
function sample(key) {
  let value = 2166136261;
  for (const character of key) value = Math.imul(value ^ character.charCodeAt(0), 16777619);
  value ^= value >>> 16;
  value = Math.imul(value, 0x7feb352d);
  value ^= value >>> 15;
  return (value >>> 0) / 4294967296;
}

export function terrainParticles(terrain, kind) {
  const count = kind === 'mist' ? 5 : kind === 'water' ? 12 : 20;
  return Array.from({length: count}, (_, index) => {
    const pick = (channel, min, max) => min + sample(`${terrain}:${index}:${channel}`) * (max - min);
    const duration = kind === 'mist' ? pick('duration', 19, 37) : pick('duration', 7, 18);
    return {
      '--x': `${pick('x', 3, 94).toFixed(2)}%`,
      '--y': `${pick('y', kind === 'water' ? 53 : 6, 93).toFixed(2)}%`,
      '--size': `${pick('size', 5, 13).toFixed(2)}px`,
      '--duration': `${duration.toFixed(2)}s`,
      '--delay': `${(-pick('phase', 0, duration)).toFixed(2)}s`,
      '--dx': `${pick('dx', 65, 290).toFixed(2)}px`,
      '--dy': `${pick('dy', -105, 140).toFixed(2)}px`,
      '--bend': `${pick('bend', -50, 55).toFixed(2)}px`,
      '--spin': `${pick('spin', -220, 260).toFixed(2)}deg`,
      '--alpha': pick('alpha', .35, .8).toFixed(2),
      '--patch': `${pick('patch', 5, 17).toFixed(2)}%`
    };
  });
}
