// Vercel can compile Git LFS pointer text as an image URL. Fail with an actionable
// message instead of publishing a playable shell full of broken art.
import {readdirSync,openSync,readSync,closeSync} from 'node:fs';
import {join,relative,resolve} from 'node:path';
const root=resolve(process.argv[2]||'.');
const skipped=new Set(['node_modules','dist','coverage']);
const pointers=[];
function scan(directory){
 for(const entry of readdirSync(directory,{withFileTypes:true})){
  if(entry.name.startsWith('.')||skipped.has(entry.name))continue;
  const path=join(directory,entry.name);
  if(entry.isDirectory())scan(path);
  else if(entry.isFile()&&/\.(png|webp|jpe?g)$/i.test(entry.name)){
   const file=openSync(path,'r');const header=Buffer.alloc(80);let size;
   try{size=readSync(file,header,0,header.length,0);}finally{closeSync(file);}
   if(header.subarray(0,size).toString().startsWith('version https://git-lfs.github.com/spec/v1'))pointers.push(relative(root,path));
  }
 }
}
scan(root);
if(pointers.length){
 console.error(`Cannot deploy: ${pointers.length} art files are still Git LFS pointers. Enable Git LFS in Vercel Project Settings → Git, then redeploy.`);
 console.error(pointers.slice(0,8).join('\n'));
 process.exitCode=1;
}else console.log('No unresolved Git LFS image pointers found. Vite will check required imports next.');
