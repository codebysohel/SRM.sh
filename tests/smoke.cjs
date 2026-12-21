// Run after python build.py. Requires Playwright and a Chromium browser.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'../dist'),prefix='/srmlab/';
const types={'.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.html':'text/html; charset=utf-8','.wasm':'application/wasm','.jpeg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const name=path.resolve(root,decodeURIComponent(url.pathname.slice(prefix.length))+(url.pathname.endsWith('/')?'index.html':''));
 if(!url.pathname.startsWith(prefix)||!name.startsWith(root+path.sep)||!fs.existsSync(name)||!fs.statSync(name).isFile()){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',types[path.extname(name)]||'application/octet-stream');fs.createReadStream(name).pipe(res);
});
async function test(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+prefix;
 const b=await chromium.launch({channel:process.env.PW_CHANNEL||undefined,args:['--enable-unsafe-swiftshader']});
 const errors=[];
 try{
 const p=await b.newPage({viewport:{width:1366,height:800}});
 p.setDefaultTimeout(18000);
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 const snap=async name=>{
   await p.waitForTimeout(480);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' has overflow');
   await p.screenshot({path:'checks/'+name+'.png'});
 };
 await p.goto(base);
 await snap('menu');assert.equal(await p.locator('h1').textContent(),'SRM.sh');
 await p.click('#radio');
 await p.waitForFunction(()=>document.querySelector('#model').textContent.includes('MiniLM'));
 await p.fill('#question','How can I move my vehicle?');await p.press('#question','Enter');
 await p.waitForFunction(()=>document.querySelector('#messages').innerText.includes('lane per tap'));
 await snap('relay');await p.keyboard.press('Escape');
 await p.click('#how');await p.click('#accept');
 await p.click('#start');
 const answers=['7450','2-33','BCEA'];
 for(let i=0;i<3;i++){
   await p.waitForSelector('#road.ready');
   await p.keyboard.press(i%2?'ArrowLeft':'ArrowRight');
   await p.waitForTimeout(700);await snap('road-'+i);

   await p.waitForSelector('#answer');
   if(i===0){
    await snap('task');
    await p.fill('#answer','0');await p.press('#answer','Enter');
    assert.match(await p.innerText('#feedback'),/rejected/);
    await p.click('#help');
    const clock=await p.innerText('time');
    await p.waitForTimeout(1100);assert.equal(clock,await p.innerText('time'));await p.click('#closeChat');
   }
   await p.fill('#answer',answers[i]);await p.press('#answer','Enter');
   if(i<2){await p.waitForSelector('#feedback.good');await p.click('#task > .primary')}
 }
 await p.waitForSelector('#finish a');await p.waitForTimeout(750);await snap('finish');assert(await p.locator('#finish img').evaluate(el=>el.naturalWidth>0));
 assert.match(await p.innerText('#finish p'),/([1-9]\d*)\/9/);
 await p.waitForURL(base+'portfolio/');
 await p.waitForSelector('#home .intro');assert.equal(await p.locator('.brand').innerText(),'Portfolio Report');
 await p.click('header a[href$="library.html"]');
 await p.fill('#filter','kubernetes');
 await p.locator('.library a:visible').first().click();assert(p.url().startsWith(base+'portfolio/archive/'));
 await p.click('.brand');await p.waitForURL(base+'portfolio/');
 await p.setViewportSize({width:360,height:740});
 await p.emulateMedia({reducedMotion:'reduce'});await p.goto(base);await snap('mobile');
 await p.click('#start');await snap('mobile-task');
 for(const [n,flag] of answers.entries()){
  await p.fill('#answer',flag);await p.click('#submit button');
  if(n<2)await p.click('#task > .primary');
 }
 await p.waitForSelector('#finish a');await snap('mobile-finish');
 await p.waitForURL(base+'portfolio/');
 assert.deepEqual(errors,[]);console.log('Passed full and reduced motion, AI, steering, hints, pause, flags, mobile and project URL handoff');
 } finally{await b.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
