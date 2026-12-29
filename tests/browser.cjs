const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../site');
const prefix='/rootway-puzzle-lab/';
const files=new Set(fs.readdirSync(root));
const mime={'.html':'text/html','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.txt':'text/plain','.xml':'application/xml'};
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  let name=url.pathname.startsWith(prefix)?url.pathname.slice(prefix.length):'';
  if(url.pathname===prefix)name='index.html';
  const ok=files.has(name);
  if(!ok)name='404.html';
  res.writeHead(ok?200:404,{'Content-Type':mime[path.extname(name)]||'text/plain'});
  res.end(fs.readFileSync(path.join(root,name)));
});

async function receipt(page,reached,join,open,moves) {
  for(const [selector,value] of [['#reached',reached+'/13'],['#matched',join],['#dangling',open],['#moves',moves]]) {
    assert.equal(await page.locator(selector).textContent(),String(value),selector);
  }
  assert.equal(await page.locator('#board .tile[data-reached="true"]').count(),reached);
  assert.equal(await page.locator('#board [data-open]:not(.tile)').count(),open);
}

function tile(page,i) {
  return page.locator('#board .tile[data-index="'+i+'"]');
}

async function mask(page,i,value) {
  assert.equal(await tile(page,i).getAttribute('data-mask'),String(value));
  const names=['north','east','south','west'].filter((_,j)=>value&(1<<j));
  assert.deepEqual(await tile(page,i).locator('[data-port]').evaluateAll(nodes=>nodes.map(n=>n.dataset.port)),names);
}

async function playSequence(page,seq,touch=false) {
  for(const i of seq) {
    if(touch)await tile(page,i).tap();
    else await tile(page,i).click();
  }
}

async function won(page,joins,moves) {
  await receipt(page,13,joins,0,moves);
  assert.equal(await page.locator('#win').isVisible(),true);
  assert.equal(await page.locator('#board button:disabled').count(),12);
  assert.equal(await page.locator('#undo').isEnabled(),true);
  assert.equal(await page.locator('#undo').evaluate(el=>el===document.activeElement),true);
  // Native disabled click cannot add another move.
  await page.locator('#board button').first().evaluate(el=>el.click());
  await receipt(page,13,joins,0,moves);
}

async function journey(browser,url,width,motion) {
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:motion,hasTouch:width<=390});
  const page=await context.newPage(),errors=[],outside=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!r.url().startsWith(url))outside.push(r.url())});
  await page.goto(url);
  await page.locator('#workspace').waitFor({state:'visible'});
  assert.equal(await page.locator('#board .tile').count(),16);
  assert.equal(await page.locator('#board button').count(),12);
  assert.equal(await page.locator('#board .stone').count(),3);
  assert.equal(await page.locator('#board .seed').count(),1);
  assert.equal(await page.locator('#board button[tabindex="0"]').count(),1);
  await receipt(page,7,8,8,0);
  await mask(page,1,13);
  await mask(page,0,6);
  assert.equal(await tile(page,0).evaluate(el=>el.tagName),'DIV');
  assert.equal(await tile(page,3).evaluate(el=>el.tagName),'DIV');
  await tile(page,1).focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await tile(page,2).evaluate(el=>el===document.activeElement),true);
  await page.keyboard.press('ArrowRight');
  assert.equal(await tile(page,2).evaluate(el=>el===document.activeElement),true);
  await page.keyboard.press('Home');
  assert.equal(await tile(page,1).evaluate(el=>el===document.activeElement),true);
  await page.keyboard.press('Space');
  await mask(page,1,11);
  await receipt(page,3,7,10,1);
  await page.keyboard.press('Enter');
  await mask(page,1,7);
  await receipt(page,2,7,10,2);
  await page.keyboard.press('Control+End');
  assert.equal(await tile(page,15).evaluate(el=>el===document.activeElement),true);
  await page.keyboard.press('Control+Home');
  assert.equal(await tile(page,1).evaluate(el=>el===document.activeElement),true);
  await playSequence(page,[1,2,6,6,6,10,11,11,15],width<=390);
  await won(page,12,11);
  await page.locator('#undo').click();
  await receipt(page,12,11,2,10);
  await mask(page,15,8);
  assert.equal(await page.locator('#win').isVisible(),false);
  await page.locator('#reset').click();
  await receipt(page,7,8,8,0);
  assert.equal(await page.locator('#undo').isDisabled(),true);
  await page.locator('#level').selectOption('tangle');
  await receipt(page,3,3,22,0);
  await playSequence(page,[1,2,2,2,4,4,5,5,5,7,8,11,13,14,15,15]);
  await won(page,14,16);
  await page.locator('#level').selectOption('canopy');
  await receipt(page,5,7,16,0);
  await mask(page,10,15);
  await tile(page,10).click();
  await receipt(page,5,7,16,0);
  assert.equal(await page.locator('#status').textContent(),'A four-sided plate has the same ports after turning.');
  await playSequence(page,[1,1,1,3,4,4,4,6,7,7,8,8,9,9,9,11,11,11,12,12,14]);
  await won(page,15,21);
  await page.locator('#undo').click();
  assert.equal(await page.locator('#win').isVisible(),false);
  await page.locator('#reset').click();
  await receipt(page,5,7,16,0);
  const dimensions=await page.evaluate(()=>({
    width:document.documentElement.scrollWidth,viewport:innerWidth,
    offenders:[...document.querySelectorAll('body *')].filter(el=>el.getBoundingClientRect().right>innerWidth+1).map(el=>el.tagName).slice(0,8)
  }));
  assert.ok(dimensions.width<=dimensions.viewport,JSON.stringify(dimensions));
  assert.equal(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),motion==='reduce');
  assert.deepEqual(errors,[]);
  assert.deepEqual(outside,[]);
  await context.close();
  console.log('Passed',width,motion);
}

(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+prefix;
  let browser;
  try {
    assert.ok(process.env.CHROMIUM_PATH,'Existing Chrome executable required');
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
    for(const width of [1280,768,390,320]) {
      for(const motion of ['no-preference','reduce'])await journey(browser,url,width,motion);
    }
    const page=await browser.newPage();
    await page.route('**/catalogue.json*',route=>route.fulfill({status:200,contentType:'application/json',body:'{"kind":"bad"}'}));
    await page.goto(url);
    await page.locator('#retry').waitFor({state:'visible'});
    assert.equal(await page.locator('#workspace').isVisible(),false);
    assert.equal(await page.locator('#level').isDisabled(),true);
    await page.unroute('**/catalogue.json*');
    await page.locator('#retry').click();
    await page.locator('#workspace').waitFor({state:'visible'});
    await receipt(page,7,8,8,0);
    const response=await page.goto(url+'unknown');
    assert.equal(response.status(),404);
    assert.equal(await page.locator('h1').textContent(),'Lost root.');
    await page.close();
  } finally {
    if(browser)await browser.close();
    server.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
