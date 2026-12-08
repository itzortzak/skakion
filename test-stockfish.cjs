const assert=require('node:assert/strict');
const fs=require('node:fs');const vm=require('node:vm');
let worker,timeout,errors=[],results=[];
class FakeWorker {
  constructor(url){this.url=url;this.sent=[];this.terminated=false;worker=this;}
  postMessage(command){this.sent.push(command);}
  terminate(){this.terminated=true;}
  emit(data){this.onmessage({data});}
}
const ctx=vm.createContext({Worker:FakeWorker,URL,document:{baseURI:'https://example.test/skakion/'},setTimeout:f=>{timeout=f;return 1;},clearTimeout:()=>{},queueMicrotask});
vm.runInContext(fs.readFileSync('stockfish-client.js','utf8'),ctx);
const request=(moves,level)=>ctx.requestStockfish(moves,level,x=>results.push(x),x=>errors.push(x));
for(let level=1;level<=5;level++){
  request(['e2e4'],level);
  assert.equal(worker.url.href,'https://example.test/skakion/engine/stockfish-19-lite-single.js');
  assert.deepEqual(worker.sent,['uci']);
  worker.emit('id name Stockfish\nuciok');
  assert.equal(worker.sent[1],'setoption name Skill Level value '+[0,4,9,15,20][level-1]);
  assert.equal(worker.sent.at(-1),'isready');
  worker.emit('readyok');
  assert.equal(worker.sent.at(-2),'position startpos moves e2e4');
  assert.equal(worker.sent.at(-1),'go movetime '+[150,250,450,750,1200][level-1]);
  worker.emit('info depth 5\nbestmove e7e5 ponder g1f3');
  assert.equal(results.at(-1),'e7e5');assert.ok(worker.terminated);
}
let n=results.length;let cancel=request([],3);cancel();worker.emit('uciok');worker.emit('bestmove e2e4');assert.equal(results.length,n);assert.ok(worker.terminated);
request([],1);timeout();assert.equal(errors.at(-1),'timeout');assert.ok(worker.terminated);
request([],1);worker.emit('uciok');worker.emit('readyok');worker.emit('bestmove (none)');assert.equal(errors.at(-1),'invalid bestmove');assert.ok(worker.terminated);
console.log('PASS: five UCI levels, handshake, history, cancellation, timeout, invalid bestmove');
