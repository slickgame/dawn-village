import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const directory = fileURLToPath(new URL('../public/images/equipment/', import.meta.url));

// Exact opaque pre-cutout assets. Updating one removes its legacy exception.
const legacy = new Map([
  ['chest.webp', 'a3a9d7c6ea1cb97455812b5952ce05b19db34b90'],
  ['tile-accessory.webp', '371e55de442382d2050a6f69a0eb434f7a6f132e'],
  ['tile-body.webp', '3228bd2ae86067df809847ff92982ea3f636f1f3'],
  ['tile-chain-sickle.webp', '158eccf0daf5508adb8888746506c5e06ebacf1f'],
  ['tile-chakra-blades.webp', '49968865867dc4b5f63670830a8dce76f3f808a7'],
  ['tile-cloak.webp', 'c695a6379cf2ed9cb998ce8d83f5c4213bcba1ee'],
  ['tile-cord.webp', '5ce1b63022cec5a1a76d3bc24e41eab4a9ca145c'],
  ['tile-feet.webp', '5aba7497fddf5b0cceac2cba6c60383ee6b48fc7'],
  ['tile-gloves.webp', '1578cd51e22591a215a479e2ee9e34e3381d8a75'],
  ['tile-hands.webp', '7a03876f0277f2aaff5233255c3e99c2cbc818de'],
  ['tile-head.webp', '189c8a86b9bd19d11d52c42e3bb2f8a4983e303b'],
  ['tile-hood.webp', '75747c6a60f71c40ef922920677024ce5c00a808'],
  ['tile-staff.webp', 'd85abd71697c2f4c713ef5d0bdb6c2802f91c0f3'],
  ['tile-war-fan.webp', '2c396ffae2f24e73f97771db3a631d7f8456aa62'],
  ['tile-weapon.webp', 'e2d6f5c0f9df145b2c178be3f8fadba76659bbd6'],
]);

function* files(path) {
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    const child = join(path, entry.name);
    if (entry.isDirectory()) yield* files(child);
    else if (entry.isFile() && /\.(avif|bmp|gif|jpe?g|png|webp)$/i.test(entry.name)) yield child;
  }
}

function* chunks(data, offset, littleEndian) {
  while (offset + 8 <= data.length) {
    const size = littleEndian ? data.readUInt32LE(offset + 4) : data.readUInt32BE(offset);
    const start = offset + 8;
    const end = start + size;
    if (littleEndian ? end > data.length : end + 4 > data.length) return;
    const nameOffset = offset + (littleEndian ? 0 : 4);
    yield [data.toString('ascii', nameOffset, nameOffset + 4), data.subarray(start, end)];
    offset = end + (littleEndian ? size % 2 : 4);
  }
}

function carriesAlpha(data) {
  if (data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP') {
    for (const [name, bytes] of chunks(data, 12, true)) {
      if (name === 'ALPH' && bytes.length) return true;
      // In a lossless WebP, bit 28 of the packed image header indicates alpha.
      if (name === 'VP8L' && bytes[0] === 0x2f && (bytes[4] & 0x10)) return true;
    }
  } else if (data.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) {
    for (const [name, bytes] of chunks(data, 8, false)) {
      if (name === 'IHDR' && [4, 6].includes(bytes[9])) return true;
      if (name === 'tRNS' && bytes.length) return true;
    }
  }
  return false;
}

test('Trail Boots has alpha and new equipment art encodes transparency', () => {
  const boots = join(directory, 'tile-boots.webp');
  assert.ok(carriesAlpha(readFileSync(boots)), 'Trail Boots must be a transparent WebP.');
  const opaque = [];
  for (const file of files(directory)) {
    const data = readFileSync(file);
    const hash = createHash('sha1').update('blob ' + data.length + '\0').update(data).digest('hex');
    const name = relative(directory, file);
    if (legacy.get(name) !== hash && !carriesAlpha(data)) opaque.push(name);
  }
  assert.deepEqual(opaque, [], 'Export these equipment sprites as alpha WebP or PNG.');
});
