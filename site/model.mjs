export const N=1,E=2,S=4,W=8;
const directions=[{bit:N,other:S,dr:-1,dc:0},{bit:E,other:W,dr:0,dc:1},
  {bit:S,other:N,dr:1,dc:0},{bit:W,other:E,dr:0,dc:-1}];
export const SIZE=4,COUNT=16,HISTORY_LIMIT=128;

export function rotate(mask) {
  if (!Number.isInteger(mask)||mask<0||mask>15) throw new RangeError('Invalid port mask.');
  return ((mask<<1)&15)|(mask>>3);
}

export function adjacent(index,bit) {
  if (!Number.isInteger(index)||index<0||index>=COUNT) throw new RangeError('Invalid tile index.');
  const d=directions.find(x=>x.bit===bit);
  if(!d) throw new RangeError('Invalid direction.');
  const r=Math.floor(index/SIZE)+d.dr,c=index%SIZE+d.dc;
  return r<0||r>=SIZE||c<0||c>=SIZE?-1:r*SIZE+c;
}

export function inspect(masks,root) {
  if(!Array.isArray(masks)||masks.length!==COUNT||
      !masks.every(v=>Number.isInteger(v)&&v>=0&&v<=15)||
      !Number.isInteger(root)||root<0||root>=COUNT||masks[root]===0) {
    throw new TypeError('Invalid root plate.');
  }
  const neighbors=Array.from({length:COUNT},()=>[]);
  const open=Array(COUNT).fill(0);
  let active=0,matched=0,dangling=0;
  masks.forEach((mask,i)=>{
    if(!mask)return;
    active++;
    for(const d of directions) {
      if(!(mask&d.bit))continue;
      const j=adjacent(i,d.bit);
      if(j>=0&&(masks[j]&d.other)) {
        neighbors[i].push(j);
        if(i<j)matched++;
      } else {
        open[i]|=d.bit;
        dangling++;
      }
    }
  });
  const reached=new Set([root]),queue=[root];
  while(queue.length) {
    const i=queue.shift();
    for(const j of neighbors[i]) {
      if(!reached.has(j)) {
        reached.add(j);
        queue.push(j);
      }
    }
  }
  return {active,matched,dangling,reached:[...reached].sort((a,b)=>a-b),open,
    won:dangling===0&&reached.size===active};
}

export function buildLevel(spec) {
  if(!spec||typeof spec.id!=='string'||typeof spec.name!=='string'||
      !Array.isArray(spec.blocked)||!Array.isArray(spec.edges)||!Array.isArray(spec.turns)||
      spec.turns.length!==COUNT||!Number.isInteger(spec.root)||spec.root<0||spec.root>=COUNT||
      !spec.blocked.every(i=>Number.isInteger(i)&&i>=0&&i<COUNT)||
      new Set(spec.blocked).size!==spec.blocked.length||spec.blocked.includes(spec.root)) {
    throw new TypeError('Invalid plate definition.');
  }
  const solved=Array(COUNT).fill(0);
  for(const edge of spec.edges) {
    if(!Array.isArray(edge)||edge.length!==2)throw new TypeError('Invalid root edge.');
    const [a,b]=edge;
    if(!Number.isInteger(a)||a<0||a>=COUNT||!Number.isInteger(b)||b<0||b>=COUNT||
        spec.blocked.includes(a)||spec.blocked.includes(b))throw new TypeError('Invalid root edge.');
    const d=directions.find(x=>adjacent(a,x.bit)===b);
    if(!d||(solved[a]&d.bit))throw new TypeError('Duplicate or nonadjacent edge.');
    solved[a]|=d.bit;
    solved[b]|=d.other;
  }
  const stones=solved.flatMap((mask,i)=>mask===0?[i]:[]);
  if(stones.length!==spec.blocked.length||stones.some(i=>!spec.blocked.includes(i))||!inspect(solved,spec.root).won) {
    throw new TypeError('Disconnected intended plate.');
  }
  const initial=solved.map((mask,i)=>{
    let turns=spec.turns[i];
    if(!Number.isInteger(turns)||turns<0||turns>3||((i===spec.root||!mask)&&turns!==0)) {
      throw new TypeError('Invalid scramble.');
    }
    while(turns--)mask=rotate(mask);
    return mask;
  });
  if(inspect(initial,spec.root).won)throw new TypeError('Plate must start unsolved.');
  return {id:spec.id,name:spec.name,root:spec.root,solved,initial};
}

export function catalogue(raw) {
  if(!raw||raw.kind!=='original-fictional-plates'||!Array.isArray(raw.levels)||raw.levels.length!==3) {
    throw new TypeError('Invalid plate catalogue.');
  }
  const result=raw.levels.map(buildLevel);
  if(new Set(result.map(x=>x.id)).size!==3)throw new TypeError('Duplicate plate.');
  return result;
}

export function start(level) {
  return {level,masks:level.initial.slice(),moves:0,past:[]};
}

export function turn(state,index) {
  if(!Number.isInteger(index)||index<0||index>=COUNT)throw new RangeError('Invalid tile index.');
  if(index===state.level.root||!state.masks[index]||inspect(state.masks,state.level.root).won)return state;
  const next=rotate(state.masks[index]);
  if(next===state.masks[index])return state;
  const masks=state.masks.slice();
  masks[index]=next;
  return {...state,masks,moves:state.moves+1,past:[...state.past,state.masks.slice()].slice(-HISTORY_LIMIT)};
}

export function undo(state) {
  if(!state.past.length)return state;
  return {...state,masks:state.past.at(-1).slice(),moves:state.moves-1,past:state.past.slice(0,-1)};
}

export function nextFocus(state,index,key,ctrl=false) {
  const selectable=i=>state.masks[i]!==0&&i!==state.level.root;
  if(!selectable(index))throw new RangeError('Not a movable tile.');
  if(ctrl&&key==='Home')return state.masks.findIndex((_,i)=>selectable(i));
  if(ctrl&&key==='End')return state.masks.findLastIndex((_,i)=>selectable(i));
  if(key==='Home'||key==='End') {
    const row=Math.floor(index/SIZE)*SIZE;
    const list=Array.from({length:SIZE},(_,i)=>row+i).filter(selectable);
    return key==='Home'?list[0]:list.at(-1);
  }
  const bit={ArrowUp:N,ArrowRight:E,ArrowDown:S,ArrowLeft:W}[key];
  if(!bit)return index;
  let cursor=adjacent(index,bit);
  while(cursor>=0) {
    if(selectable(cursor))return cursor;
    cursor=adjacent(cursor,bit);
  }
  return index;
}
