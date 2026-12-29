import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {rotate,adjacent,inspect,catalogue,buildLevel,start,turn,undo,nextFocus,HISTORY_LIMIT} from '../site/model.mjs';
const read=name=>fs.readFileSync(new URL('../site/'+name,import.meta.url));
const raw=JSON.parse(read('catalogue.json'));
const levels=catalogue(raw);
const vectors=[[0,-1,1,4],[1,0,2,8],[0,1,4,1],[-1,0,8,2]];

function oracle(masks,root) {
  const pairs=[];
  const open=Array(16).fill(0);
  let dangling=0;
  for(let i=0;i<16;i++) {
    const x=i%4,y=Math.floor(i/4);
    for(const [dx,dy,bit,opposite] of vectors) {
      if(!(masks[i]&bit))continue;
      const xx=x+dx,yy=y+dy;
      if(xx<0||xx>3||yy<0||yy>3||!(masks[yy*4+xx]&opposite)) {
        open[i]+=bit;
        dangling++;
      } else if(i<yy*4+xx) pairs.push([i,yy*4+xx]);
    }
  }
  const connected=new Set([root]);
  for(let round=0;round<16;round++) {
    for(const [a,b] of pairs) {
      if(connected.has(a)||connected.has(b)) {
        connected.add(a);
        connected.add(b);
      }
    }
  }
  const active=masks.filter(Boolean).length;
  return {active,matched:pairs.length,dangling,reached:[...connected].sort((a,b)=>a-b),open,
    won:dangling===0&&connected.size===active};
}

test('all 16 masks and four clockwise orientations with independent port list',()=>{
  let cases=0;
  for(let mask=0;mask<16;mask++) {
    let actual=mask;
    for(let turns=0;turns<4;turns++) {
      const expected=[1,2,4,8].reduce((sum,bit,i)=>sum+(mask&bit?2**((i+turns)%4):0),0);
      assert.equal(actual,expected);
      actual=rotate(actual);
      cases++;
    }
    assert.equal(actual,mask);
  }
  assert.equal(cases,64);
});

test('all board boundaries and 5,760 adjacent two-mask edge cases',()=>{
  let cases=0;
  for(let i=0;i<16;i++) {
    for(const [dx,dy,bit] of vectors) {
      const x=i%4+dx,y=Math.floor(i/4)+dy;
      assert.equal(adjacent(i,bit),x<0||x>3||y<0||y>3?-1:y*4+x);
      if(x<0||x>3||y<0||y>3||i>=y*4+x)continue;
      const j=y*4+x;
      for(let a=1;a<16;a++) {
        for(let b=0;b<16;b++) {
          const masks=Array(16).fill(0);
          masks[i]=a;masks[j]=b;
          assert.deepEqual(inspect(masks,i),oracle(masks,i));
          cases++;
        }
      }
    }
  }
  assert.equal(cases,5760);
});

test('4,096 complete bounded arrangements against independent reach propagation',()=>{
  let seed=17;
  const next=()=>{
    seed=(seed*48271)%2147483647;
    return seed%16;
  };
  for(let trial=0;trial<4096;trial++) {
    const masks=Array.from({length:16},next);
    const root=trial%16;
    if(!masks[root])masks[root]=1;
    assert.deepEqual(inspect(masks,root),oracle(masks,root));
  }
});

test('closed disconnected cycle is not a solved plate; boundary/stone open ends count',()=>{
  const plate=[2,8,0,0,0,0,0,0,0,0,6,12,0,0,3,9];
  assert.deepEqual(inspect(plate,0),oracle(plate,0));
  const closed=inspect(plate,0);
  assert.equal(closed.dangling,0);
  assert.equal(closed.active,6);
  assert.deepEqual(closed.reached,[0,1]);
  assert.equal(closed.won,false);
  const single=[15,...Array(15).fill(0)];
  assert.equal(inspect(single,0).dangling,4);
});

test('three authored graphs, exact independent edge construction and full solutions',()=>{
  const sequences=[
    [1,1,1,2,6,6,6,10,11,11,15],
    [1,2,2,2,4,4,5,5,5,7,8,11,13,14,15,15],
    [1,1,1,3,4,4,4,6,7,7,8,8,9,9,9,11,11,11,12,12,14]
  ];
  const initials=[[7,8,8],[3,3,22],[5,7,16]];
  levels.forEach((level,index)=>{
    const spec=raw.levels[index];
    const edgeSet=new Set(spec.edges.map(([a,b])=>[a,b].sort((x,y)=>x-y).join(',')));
    const expected=Array.from({length:16},(_,i)=>vectors.reduce((sum,[dx,dy,bit])=>{
      const x=i%4+dx,y=Math.floor(i/4)+dy;
      return sum+(x>=0&&x<4&&y>=0&&y<4&&edgeSet.has([i,y*4+x].sort((a,b)=>a-b).join(','))?bit:0);
    },0));
    assert.deepEqual(level.solved,expected);
    let state=start(level);
    const first=inspect(state.masks,level.root);
    assert.deepEqual([first.reached.length,first.matched,first.dangling],initials[index]);
    assert.deepEqual(first,oracle(state.masks,level.root));
    for(const i of sequences[index]) {
      const old=state;
      state=turn(state,i);
      assert.equal(state.moves,old.moves+1);
      assert.deepEqual(inspect(state.masks,level.root),oracle(state.masks,level.root));
      assert.equal(state.masks.filter((v,j)=>v!==old.masks[j]).length,1);
    }
    const result=inspect(state.masks,level.root);
    assert.equal(result.won,true);
    assert.equal(result.active,13);
    assert.equal(result.dangling,0);
    assert.equal(result.matched,spec.edges.length);
    assert.deepEqual(state.masks,expected);
    assert.equal(turn(state,sequences[index][0]),state);
    state=undo(state);
    assert.equal(inspect(state.masks,level.root).won,false);
    assert.equal(state.moves,sequences[index].length-1);
  });
});

test('fixed root, stones, symmetric tile no-ops, reset and bounded history',()=>{
  let state=start(levels[0]);
  assert.equal(turn(state,0),state);
  assert.equal(turn(state,3),state);
  assert.equal(undo(state),state);
  for(let count=0;count<140;count++)state=turn(state,1);
  assert.equal(state.moves,140);
  assert.equal(state.past.length,HISTORY_LIMIT);
  for(let count=0;count<HISTORY_LIMIT;count++)state=undo(state);
  assert.equal(state.moves,12);
  assert.equal(state.past.length,0);
  assert.deepEqual(start(levels[0]).masks,levels[0].initial);
  const canopy=start(levels[2]);
  assert.equal(turn(canopy,10),canopy);
});

test('native focus directions skip fixed and stone cells; reject invalid definitions',()=>{
  const s=start(levels[0]);
  assert.equal(nextFocus(s,1,'ArrowRight'),2);
  assert.equal(nextFocus(s,2,'ArrowRight'),2);
  assert.equal(nextFocus(s,4,'ArrowDown'),4);
  assert.equal(nextFocus(s,4,'ArrowUp'),4);
  assert.equal(nextFocus(s,9,'End'),11);
  assert.equal(nextFocus(s,9,'Home'),9);
  assert.equal(nextFocus(s,9,'Home',true),1);
  assert.equal(nextFocus(s,9,'End',true),15);
  assert.throws(()=>nextFocus(s,0,'ArrowRight'));
  assert.throws(()=>rotate(16));
  assert.throws(()=>adjacent(-1,1));
  assert.throws(()=>turn(s,16));
  assert.throws(()=>catalogue({kind:'invalid'}));
  const bad=structuredClone(raw.levels[0]);
  bad.edges.push(bad.edges[0]);
  assert.throws(()=>buildLevel(bad));
  bad.edges.pop();bad.turns[0]=1;
  assert.throws(()=>buildLevel(bad));
});

test('exact canonical, restrictive CSP and content-derived references',()=>{
  const html=read('index.html').toString(),app=read('app.mjs').toString(),missing=read('404.html').toString();
  assert.deepEqual(Array.from(html.matchAll(/<link rel="canonical" href="([^"]+)">/g),m=>m[1]),['https://brajesh31-dev.github.io/rootway-puzzle-lab/']);
  assert.ok(html.includes("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'"));
  for(const [file,parent] of [['root-plate.svg',html],['style.css',html],['style.css',missing],['app.mjs',html],['model.mjs',app],['catalogue.json',app]]) {
    const hash=crypto.createHash('sha256').update(read(file)).digest('hex').slice(0,12);
    assert.ok(parent.includes(file+'?v='+hash),file);
  }
});
