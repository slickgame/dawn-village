// Preserve a bounded visual review set when Actions artifact storage is full.
// Only named screenshots and the review result are emitted; no environment data.
import fs from 'node:fs';
const dir='docs/visual-review-'+'v86'+'/'+(process.env.SUMMON_REVIEW_GROUP||'all');
for(const name of ['checks.json','failure.json','progress.json'])if(fs.existsSync(`${dir}/${name}`))console.log('SUMMON_REVIEW_RESULT '+fs.readFileSync(`${dir}/${name}`,'utf8'));
const names=['pull-shift','snare','coil'].flatMap(move=>[1440,768,390].map(width=>`${move}-${width}-preview.jpg`));
names.push('rescue-1440-preview.jpg','rescue-outcome.jpg','clone-1440-details.jpg','protect-1440-details.jpg','advance-strike-1440-preview.jpg','pull-delay-outcome.jpg','snare-outcome.jpg','protect-outcome.jpg','pull-delay-impact.jpg','snare-impact.jpg','protect-impact.jpg');
for(const name of names){const file=`${dir}/${name}`;if(!fs.existsSync(file))continue;
 const data=fs.readFileSync(file).toString('base64');console.log(`SUMMON_IMAGE_BEGIN ${name}`);
 for(let i=0;i<data.length;i+=4096)console.log('SUMMON_IMAGE_DATA '+data.slice(i,i+4096));
 console.log(`SUMMON_IMAGE_END ${name}`);
}

for(const name of fs.existsSync(dir)?fs.readdirSync(dir).filter(n=>n.endsWith('-motion.json')):[])console.log('SUMMON_MOTION_RESULT '+fs.readFileSync(`${dir}/${name}`,'utf8'));
