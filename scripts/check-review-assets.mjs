import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {GENIN_ASSETS,getGeninPortrait} from '../src/geninAssets.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const required=new Set(Object.keys(GENIN_ASSETS).map(id=>'public'+getGeninPortrait(id)));
required.add('Jonin/Player_Jonin_Game_Ready_Assets/portraits/jonin_portrait_neutral.png');
function scan(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())scan(file);else if(/\.[jt]sx?$/.test(file)){const source=fs.readFileSync(file,'utf8');for(const match of source.matchAll(/['"]([^'"\n]+\.(?:png|webp|jpe?g))['"]/g)){const url=match[1];if(url.includes('*'))continue;if(url.startsWith('../')||url.startsWith('./'))required.add(path.relative(root,path.resolve(path.dirname(file),url)));else if(url.startsWith('/images/')||url.startsWith('/assets/'))required.add('public'+url);}}}}
scan(path.join(root,'src'));
const problems=[];
for(const file of required){const absolute=path.join(root,file);if(!fs.existsSync(absolute)){problems.push({file,reason:'missing'});continue;}const fd=fs.openSync(absolute,'r'),head=Buffer.alloc(128);const bytes=fs.readSync(fd,head,0,head.length,0);fs.closeSync(fd);
if(head.toString('utf8',0,bytes).startsWith('version https://git-lfs.github.com/spec/v1'))problems.push({file,reason:'Git LFS pointer, image data not downloaded'});
else if(!((file.endsWith('.png')&&head.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))||(/\.jpe?g$/.test(file)&&head[0]===255&&head[1]===216)||(file.endsWith('.webp')&&head.toString('ascii',0,4)==='RIFF'&&head.toString('ascii',8,12)==='WEBP')))problems.push({file,reason:'invalid image signature'});
}
fs.mkdirSync(path.join(root,'docs/visual-review-v36'),{recursive:true});
fs.writeFileSync(path.join(root,'docs/visual-review-v36/artwork-check.json'),JSON.stringify({checked:required.size,problems},null,2)+'\n');
if(problems.length){console.error(`${problems.length} of ${required.size} required images are unavailable. Run git lfs pull in an authenticated checkout.`);for(const p of problems.slice(0,20))console.error(`${p.reason}: ${p.file}`);process.exitCode=1;}else console.log(`${required.size} referenced images contain image data, including all nine roster portraits and the Jōnin portrait.`);
