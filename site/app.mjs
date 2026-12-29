import {catalogue,start,turn,undo,inspect,nextFocus,N,E,S,W} from './model.mjs?v=0eb01be26160';
const $=id=>document.getElementById(id);
const ns='http://www.w3.org/2000/svg';
let levels=[],state,focused=1,tiles=[],busy=false;
const dirs=[
  {bit:N,name:'north',d:'M50 50Q45 25 50 0',x:50,y:8},
  {bit:E,name:'east',d:'M50 50Q75 45 100 50',x:92,y:50},
  {bit:S,name:'south',d:'M50 50Q55 75 50 100',x:50,y:92},
  {bit:W,name:'west',d:'M50 50Q25 55 0 50',x:8,y:50}
];

function svg(tag,attrs,parent) {
  const el=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));
  parent.append(el);
  return el;
}

function draw(index,mask,open,reached) {
  const tile=tiles[index];
  tile.replaceChildren();
  const art=svg('svg',{viewBox:'0 0 100 100','aria-hidden':'true'},tile);
  if(!mask) {
    svg('path',{d:'M21 33L43 17 75 29 83 63 58 79 27 69Z',fill:'#83939b',stroke:'#c3c5a9','stroke-width':2},art);
    svg('path',{d:'M31 41l30 25M41 33l27 22',stroke:'#4a6371','stroke-width':3},art);
    return;
  }
  const color=reached?'#20645f':'#263e50';
  for(const d of dirs) {
    if(mask&d.bit) {
      svg('path',{d:d.d,fill:'none',stroke:'#f3e4ba','stroke-width':13,'stroke-linecap':'round'},art);
      svg('path',{d:d.d,fill:'none',stroke:color,'stroke-width':8,'stroke-linecap':'round','data-port':d.name},art);
      if(open&d.bit)svg('circle',{cx:d.x,cy:d.y,r:5.5,fill:'#a34b2d',stroke:'#f3e4ba','stroke-width':1.5,'data-open':d.name},art);
    }
  }
  svg('circle',{cx:50,cy:50,r:8,fill:color,stroke:'#f3e4ba','stroke-width':2},art);
  if(index===state.level.root) {
    svg('path',{d:'M50 40Q33 23 27 32Q34 48 50 48Q68 48 75 31Q64 24 50 40Z',fill:'#f3e4ba',stroke:color,'stroke-width':2},art);
  }
}

function render(message) {
  const result=inspect(state.masks,state.level.root);
  $('reached').textContent=result.reached.length+'/'+result.active;
  $('matched').textContent=String(result.matched);
  $('dangling').textContent=String(result.dangling);
  $('moves').textContent=String(state.moves);
  $('win').hidden=!result.won;
  $('undo').disabled=!state.past.length;
  $('title').textContent=state.level.name;
  $('status').textContent=message||(result.won?'Every path belongs to the seed.':'Connect the remaining branches and close every open end.');
  for(let i=0;i<16;i++) {
    const mask=state.masks[i],tile=tiles[i],reached=result.reached.includes(i);
    const root=i===state.level.root;
    tile.className='tile'+(!mask?' stone':reached?' reached':'')+(root?' seed':'');
    tile.dataset.mask=String(mask);
    tile.dataset.reached=String(reached);
    tile.dataset.open=String(result.open[i]);
    const coordinate='Row '+(Math.floor(i/4)+1)+' column '+(i%4+1);
    const ports=dirs.filter(d=>mask&d.bit).map(d=>d.name).join(', ');
    const label=!mask?coordinate+', stone':coordinate+(root?', fixed seed':', movable root')+', ports '+ports+', '+(reached?'seed reached':'not reached')+', '+dirs.filter(d=>result.open[i]&d.bit).length+' open ends';
    tile.setAttribute('aria-label',label);
    if(tile.tagName==='BUTTON') {
      tile.disabled=result.won;
      tile.tabIndex=!result.won&&i===focused?0:-1;
    }
    draw(i,mask,result.open[i],reached);
  }
}

function activate(i) {
  const prior=state;
  state=turn(state,i);
  focused=i;
  const result=inspect(state.masks,state.level.root);
  render(prior===state?'A four-sided plate has the same ports after turning.':undefined);
  if(result.won)$('undo').focus();
}

function makeBoard() {
  $('board').replaceChildren();
  tiles=[];
  for(let i=0;i<16;i++) {
    const movable=state.masks[i]&&i!==state.level.root;
    const el=document.createElement(movable?'button':'div');
    if(movable) {
      el.type='button';
      el.addEventListener('click',()=>activate(i));
      el.addEventListener('focus',()=>{
        focused=i;
        tiles.forEach((t,j)=>{if(t.tagName==='BUTTON'&&!t.disabled)t.tabIndex=j===i?0:-1});
      });
      el.addEventListener('keydown',event=>{
        if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
        event.preventDefault();
        const next=nextFocus(state,i,event.key,event.ctrlKey);
        tiles[next].focus();
      });
    } else el.setAttribute('role','img');
    el.dataset.index=String(i);
    $('board').append(el);
    tiles.push(el);
  }
  focused=state.masks.findIndex((m,i)=>m&&i!==state.level.root);
  render();
}

function choose(level) {
  state=start(level);
  $('level').value=level.id;
  makeBoard();
}

async function load() {
  if(busy)return;
  busy=true;
  $('workspace').hidden=true;
  $('level').disabled=true;
  $('retry').hidden=true;
  $('load').textContent='Unfolding the root catalogue…';
  try {
    const response=await fetch('./catalogue.json?v=b23bc1e9a515');
    if(!response.ok)throw new Error('Catalogue unavailable.');
    levels=catalogue(await response.json());
    $('level').replaceChildren();
    for(const level of levels) {
      const option=document.createElement('option');
      option.value=level.id;
      option.textContent=level.name;
      $('level').append(option);
    }
    choose(levels[0]);
    $('level').disabled=false;
    $('workspace').hidden=false;
    $('load').textContent='Three original puzzles loaded. Seed and stones are fixed.';
  } catch {
    $('load').textContent='The local root catalogue could not be opened. Retry to play.';
    $('retry').hidden=false;
  } finally {busy=false}
}
$('level').addEventListener('change',()=>choose(levels.find(x=>x.id===$('level').value)));
$('undo').addEventListener('click',()=>{state=undo(state);render('Previous turn restored.');});
$('reset').addEventListener('click',()=>{choose(state.level);$('status').textContent='Original plate restored.';});
$('retry').addEventListener('click',load);
load();
