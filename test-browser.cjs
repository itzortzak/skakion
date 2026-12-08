const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1','--directory','dist'],{stdio:'ignore'});
(async()=>{let browser;
try{
  for(let i=0;i<50;i++){try{if((await fetch('http://127.0.0.1:8765/')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
  browser=await chromium.launch({headless:true});
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const click=s=>page.locator('[data-square="'+s+'"]').click();
  await page.goto('http://127.0.0.1:8765/');
  assert.equal(await page.locator('.square').count(),64);
  await click('e2');assert.equal(await page.locator('.target').count(),2);
  await page.selectOption('#mode','advanced');assert.equal(await page.locator('.target,.capture').count(),0);
  await page.selectOption('#opponent','cpu');await page.selectOption('#difficulty','1');
  await click('e2');await click('e4');
  await page.waitForFunction(()=>document.querySelector('#engineStatus').textContent.includes('ενεργό')&&document.querySelector('#status').textContent.includes('λευκά'),{},{timeout:30000});
  assert.equal(await page.locator('#history span').count(),3);
  assert.equal(await page.locator('.target,.capture').count(),0);
  await page.locator('#undo').click();
  assert.ok((await page.locator('#history').textContent()).includes('Δεν έχουν γίνει κινήσεις'));
  await page.selectOption('#difficulty','5');await click('d2');await click('d4');
  await page.locator('#undo').click();
  await page.waitForTimeout(1800);
  assert.ok((await page.locator('#history').textContent()).includes('Δεν έχουν γίνει κινήσεις'));
  assert.deepEqual(errors,[]);
  console.log('PASS: Chromium, real Stockfish WASM response, assistance off, undo and stale search cancellation');
}finally{if(browser)await browser.close();server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
