const assert=require('node:assert/strict');
const {chromium,firefox,webkit}=require('playwright');
const {spawn}=require('node:child_process');
const fs=require('node:fs');
const server=spawn('python3',['-m','http.server','8766','--bind','127.0.0.1'],{stdio:'ignore'});
const base='http://127.0.0.1:8766/dist/';
(async()=>{
try{
 for(let i=0;i<60;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 const manifest=JSON.parse(fs.readFileSync('dist/manifest.webmanifest','utf8'));
 assert.equal(manifest.display,'standalone');assert.equal(manifest.scope,'./');
 for(const n of [192,512]){const data=fs.readFileSync('dist/icon-'+n+'.png');assert.equal(data.readUInt32BE(16),n);assert.equal(data.readUInt32BE(20),n);}
 for(const [name,type] of Object.entries({chromium,firefox,webkit})){
 const browser=await type.launch({headless:true});try{
 const context=await browser.newContext({viewport:{width:320,height:740}}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(base);
 await page.waitForSelector('#boardInstructions');
 assert.equal(await page.locator('.square').count(),64);
 assert.equal(await page.locator('.square[tabindex="0"]').count(),1);
 await page.keyboard.press('Tab');assert.equal(await page.locator(':focus').getAttribute('class'),'skip-link');
 await page.keyboard.press('Enter');assert.equal(await page.locator(':focus').getAttribute('id'),'mainContent');
 await page.locator('[data-square="e2"]').focus();await page.keyboard.press('Enter');await page.keyboard.press('ArrowUp');await page.keyboard.press('ArrowUp');await page.keyboard.press('Space');
 assert.ok((await page.locator('#history').textContent()).includes('e4'));
 await page.keyboard.press('Tab');assert.equal(await page.locator(':focus').getAttribute('id'),'undo');
 await page.selectOption('#mode','advanced');await page.locator('[data-square="e7"]').click();assert.equal(await page.locator('.target,.capture').count(),0);
 for(const width of [320,390,768,1024,1440]){
 await page.setViewportSize({width,height:900});
 for(const theme of ['modern','classic','marble','dark']){
 await page.selectOption('#ui-theme',theme);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' overflow '+width+' '+theme);
 assert.ok(await page.locator('.square').first().evaluate(e=>e.getBoundingClientRect().width>=24),name+' small square');
 }}
 await page.getByRole('link',{name:'Ακαδημία Σκακιού',exact:true}).click();
 await page.selectOption('#lesson',{label:'Προαγωγή'});await page.locator('[data-square="a7"]').click();await page.locator('[data-square="a8"]').click();
 assert.equal(await page.locator('#promotion').getAttribute('aria-labelledby'),'promotionTitle');
 await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.querySelector('#promotion').open&&pending===null);assert.equal(await page.locator('#promotion').evaluate(e=>e.open),false);
 await page.locator('[data-square="a8"]').click();await page.getByRole('button',{name:'Βασίλισσα',exact:true}).click();assert.ok((await page.locator('#feedback').textContent()).includes('Ολοκλήρωσες'));
 await page.getByRole('link',{name:'Γρίφοι',exact:true}).click();await page.waitForFunction(()=>document.querySelectorAll('#puzzle option').length===300);assert.equal(await page.locator('#puzzle option').count(),300);
 await page.getByRole('link',{name:'Η πρόοδός μου',exact:true}).click();await page.waitForFunction(()=>document.querySelector('#summary')?.textContent.includes('1 / 22'));assert.ok((await page.locator('#summary').textContent()).includes('1 / 22'));
 assert.deepEqual(errors,[]);
 console.log('PASS '+name+': keyboard, dialog, 4 themes, 5 viewport sizes, pages and saved progress');
 if(name==='chromium'){
 // axe checks with all palettes and both language variants.
 await page.setViewportSize({width:390,height:844});
 for(const lang of ['el','en']){
 if(lang==='en'){page.once('dialog',d=>d.accept());await page.selectOption('#ui-language','en');await page.waitForFunction(()=>document.documentElement.lang==='en');}
 for(const path of ['index.html','academy.html','puzzles.html','progress.html']){
 await page.goto(base+path);await page.waitForSelector('#ui-theme');
 for(const theme of ['modern','classic','marble','dark']){
 await page.selectOption('#ui-theme',theme);
 await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
 const result=await page.evaluate(async()=>await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}));
 assert.deepEqual(result.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),[],lang+' '+path+' '+theme);
 }}
 }
 console.log('PASS axe: 32 page-language-theme combinations');
 await page.goto(base+'index.html');await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:30000});
 const cache=await page.evaluate(async()=>{const keys=(await caches.keys()).filter(k=>k.startsWith('skakion-v'));return {keys,files:(await(await caches.open(keys[0])).keys()).map(r=>r.url)};});
 assert.equal(cache.keys.length,1);assert.ok(cache.files.some(s=>s.endsWith('.wasm')));assert.ok(!cache.keys[0].includes('__BUILD_HASH__'));
 // Save game settings, then use actual cached WASM in an offline context.
 await page.selectOption('#opponent','cpu');await page.selectOption('#difficulty','1');
 await context.setOffline(true);
 await page.reload();await page.locator('[data-square="e2"]').click();await page.locator('[data-square="e4"]').click();
 await page.waitForFunction(()=>document.querySelector('#engineStatus').textContent.includes('active')&&document.querySelector('#status').textContent.includes('White to move'),{},{timeout:30000});
 for(const path of ['academy.html','puzzles.html?review=1','progress.html','index.html']){await page.goto(base+path);await page.waitForSelector('#ui-theme');}
 assert.ok((await page.locator('#history').textContent()).includes('e4'));
 await context.setOffline(false);console.log('PASS PWA: subpath, complete cache, offline navigation and actual offline Stockfish');
 }
 }finally{await browser.close();}
 }
}finally{server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
