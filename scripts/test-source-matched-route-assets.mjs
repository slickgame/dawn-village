import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import test from 'node:test';
import { ROUTE_A2_ART_KEYS } from '../src/routeWaypointIcons.js';

const directory = new URL('../public/images/field-dispatch/nodes/a2-source/',import.meta.url);
const keys = ROUTE_A2_ART_KEYS.filter(id=>id!=='elite');

function losslessDimensions(riff) {
  assert.equal(riff.toString('ascii',0,4),'RIFF');
  assert.equal(riff.toString('ascii',8,12),'WEBP');
  for(let i=12;i+8<=riff.length;) {
    const size = riff.readUInt32LE(i+4);
    if(riff.toString('ascii',i,i+4)==='VP8L') {
      assert.equal(riff[i+8],0x2f);
      const bits=riff.readUInt32LE(i+9);
      return {width:(bits&0x3fff)+1,height:((bits>>>14)&0x3fff)+1,alpha:Boolean(bits&0x10000000)};
    }
    i+=8+size+(size%2);
  }
  assert.fail('Expected a lossless VP8L image');
}

test('the opt-in set contains exactly 23 distinct lossless transparent square sprites', () => {
  assert.deepEqual(readdirSync(directory).sort(),keys.map(id=>id+'.webp').sort());
  const files=keys.map(id=>readFileSync(new URL(id+'.webp',directory)));
  for(const data of files) {
    const {width,height,alpha}=losslessDimensions(data);
    assert.equal(width,height);
    assert.ok(width>=256 && width<=768,width);
    assert.equal(alpha,true);
  }
  assert.equal(new Set(files.map(data=>createHash('sha256').update(data).digest('hex'))).size,23);
});
