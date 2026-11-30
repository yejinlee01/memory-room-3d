import assert from 'node:assert/strict';
import { move } from './src/navigation.js';

const targets=[
  {name:'이불 동굴',x:-9,z:2.7,y:0,r:1.2},
  {name:'침대 언덕',x:-9.6,z:-4.2,y:2.55,r:1.5},
  {name:'창가 전망대',x:0,z:-7.5,y:1.58,r:1.4},
  {name:'책상 숲',x:7.8,z:-2.7,y:3.25,r:1.5},
  {name:'책상 아래 아지트',x:8.3,z:-2.6,y:0,r:1.5},
  {name:'천 터널',x:9.9,z:5.4,y:0,r:1.4},
  {name:'서랍 아카이브',x:10.8,z:-.8,y:0,r:1.4},
];
const step=.22,start={x:-1,y:0,z:8},key=p=>`${Math.round(p.x/step)},${Math.round(p.z/step)},${Math.round(p.y*10)}`;
const queue=[start],seen=new Set([key(start)]),found=new Set();let index=0;
while(index<queue.length&&found.size<targets.length){
  const p=queue[index++];
  for(const t of targets)if(Math.hypot(p.x-t.x,p.z-t.z)<t.r&&Math.abs(p.y-t.y)<.45)found.add(t.name);
  for(const [dx,dz] of [[step,0],[-step,0],[0,step],[0,-step]]){
    const n=move(p,dx,dz);if(Math.abs(n.x-p.x)+Math.abs(n.z-p.z)<.1)continue;
    const id=key(n);if(!seen.has(id)){seen.add(id);queue.push(n);}
  }
}
assert.deepEqual([...found].sort(),targets.map(t=>t.name).sort(),`Unreachable zones after ${queue.length} reachable positions`);
console.log(`Reachable: ${[...found].join(', ')} (${queue.length} positions checked)`);
