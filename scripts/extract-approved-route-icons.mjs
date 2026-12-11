import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Coordinate-only extraction from the approved 1536×1024 art board. The
// source RGB channels are copied verbatim, never redrawn or resampled.
// Only the backdrop alpha, border/label exclusions, and transparent
// padding differ from the corresponding pixels on the approved sheet.
const [source, reportFile] = process.argv.slice(2);
if (!source) throw new Error('Pass the approved A2 image path and optionally a QA report path.');
const output = fileURLToPath(new URL('../public/images/field-dispatch/nodes/a2-source/', import.meta.url));
const W = 1536, H = 1024;
const navy = [15.5, 26.5, 41.5];
const cuts = [
  { id:'hands', box:[38,141,471,537], exclude:[151,495,354,535] },
  { id:'spar', box:[511,174,1022,494] },
  { id:'field-event', box:[1047,183,1521,495] },
  { id:'rest', box:[33,559,478,949] },
  { id:'skirmish', box:[553,565,1000,948] },
  { id:'supplies', box:[1074,559,1496,949] },
];
function magick(args, input) {
  const result = spawnSync('magick', args, {input, maxBuffer:24_000_000});
  if (result.error || result.status !== 0) throw result.error || new Error(result.stderr.toString());
  return result.stdout;
}
const inputFile = resolve(source);
assertSize(magick(['identify','-format','%wx%h',inputFile]).toString(), `${W}x${H}`);
const rgba = magick([inputFile,'-depth','8','rgba:-']);
assertSize(rgba.length,W * H * 4);
mkdirSync(output,{recursive:true});

function assertSize(actual, expected) {
  if (actual !== expected) throw new Error(`Expected ${expected}, got ${actual}`);
}
const sourceAt = (x,y) => (y*W+x)*4;
const backdropDistance = from => Math.max(...navy.map((base,i) => Math.abs(rgba[from+i]-base)));
const keyAlpha = from => {
  const distance = backdropDistance(from);
  return distance <= 3 ? 0 : Math.min(255,Math.round((distance-3)*51));
};
const metrics = [];
for (const {id,box,exclude} of cuts) {
  const [left,top,right,bottom] = box;
  const cols = right-left, rows = bottom-top;
  const alpha = new Uint8Array(cols * rows);
  for (let y=top;y<bottom;y++) for (let x=left;x<right;x++) {
    if (exclude && x>=exclude[0] && x<exclude[2] && y>=exclude[1] && y<exclude[3]) continue;
    alpha[(y-top)*cols+x-left] = keyAlpha(sourceAt(x,y));
  }
  // Keep all drawing components, including separate fists and little flame
  // tongues. Isolated single-digit compression specks are just backdrop.
  const seen = new Uint8Array(alpha.length);
  for (let i=0;i<alpha.length;i++) {
    if (!alpha[i] || seen[i]) continue;
    const queue=[i]; seen[i]=1;
    let body=false;
    for (let j=0;j<queue.length;j++) {
      const p=queue[j], x=p%cols, y=Math.floor(p/cols);
      body ||= backdropDistance(sourceAt(x+left,y+top)) > 20;
      for (let dy=-1;dy<=1;dy++) for (let dx=-1;dx<=1;dx++) {
        const nx=x+dx,ny=y+dy, n=ny*cols+nx;
        if (nx<0 || nx>=cols || ny<0 || ny>=rows || !alpha[n] || seen[n]) continue;
        seen[n]=1; queue.push(n);
      }
    }
    if (!body || queue.length < 14) for (const pos of queue) alpha[pos]=0;
  }
  let minX=cols,minY=rows,maxX=-1,maxY=-1;
  for (let i=0;i<alpha.length;i++) {
    if (!alpha[i]) continue;
    const x=i%cols,y=Math.floor(i/cols);
    minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
  }
  const width=maxX-minX+1, height=maxY-minY+1;
  if (width<150 || height<100) throw new Error(`Empty or partial cut for ${id}`);
  const size=Math.ceil(Math.max(width,height)/.887);
  const padX=Math.floor((size-width)/2),padY=Math.floor((size-height)/2);
  const data=Buffer.alloc(size*size*4);
  let kept=0;
  for (let y=0;y<height;y++) for (let x=0;x<width;x++) {
    const a=alpha[(y+minY)*cols+x+minX];
    if (!a) continue;
    const from=sourceAt(left+minX+x,top+minY+y), into=((y+padY)*size+x+padX)*4;
    rgba.copy(data,into,from,from+3);
    data[into+3]=a; kept++;
  }
  const location=`${output}${id}.webp`;
  magick(['-size',`${size}x${size}`,'-depth','8','rgba:-','-define','webp:lossless=true','-quality','100',location],data);
  const decoded=magick([location,'-depth','8','rgba:-']);
  assertSize(decoded.length,data.length);
  let verified=0;
  for (let y=0;y<size;y++) for (let x=0;x<size;x++) {
    const i=(y*size+x)*4;
    if (decoded[i+3]!==data[i+3]) throw new Error(`${id}: alpha changed when saving`);
    if (!decoded[i+3]) continue;
    const p=sourceAt(left+minX+x-padX,top+minY+y-padY);
    if (!decoded.subarray(i,i+3).equals(rgba.subarray(p,p+3))) throw new Error(`${id}: source RGB changed`);
    verified++;
  }
  assertSize(kept,verified);
  metrics.push({id,sourceStart:[left+minX,top+minY],pad:[padX,padY],extent:[width,height],size,verified});
}
if (reportFile) writeFileSync(reportFile, JSON.stringify({
  sourceSha256:createHash('sha256').update(readFileSync(inputFile)).digest('hex'), sourceSize:[W,H], icons:metrics,
},null,2)+'\n');
console.log(`Verified ${metrics.reduce((n,row)=>n+row.verified,0)} unchanged foreground RGB pixels across ${metrics.length} direct cutouts.`);
