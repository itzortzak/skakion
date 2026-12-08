const fs=require('node:fs');const vm=require('node:vm');const assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/index.html','utf8');const engine=fs.readFileSync(__dirname+'/chess-rules.js','utf8');const ctx=vm.createContext({assert,console});vm.runInContext(engine+`
function perft(s,d){if(!d)return 1;return legal(s).reduce((n,m)=>n+perft(apply(s,m),d-1),0);}
function find(s,k){const m=legal(s).find(x=>key(x)===k);assert.ok(m,k);return m;}
function sequence(keys,s=parseFen(START)){const h=[s];for(const k of keys){s=apply(s,find(s,k));h.push(s);}return h;}
assert.equal(perft(parseFen(START),1),20);assert.equal(perft(parseFen(START),2),400);assert.equal(perft(parseFen(START),3),8902);assert.equal(perft(parseFen(START),4),197281);
const kiwi=parseFen('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1');assert.equal(perft(kiwi,1),48);assert.equal(perft(kiwi,2),2039);assert.equal(perft(kiwi,3),97862);
for(const bad of ['8/8/8/8/8/8/4k3/4K3 w - - -1 1','8/8/8/8/8/8/4k3/4K3 w - - 0 0','8/8/8/8/8/8/4k3/4K3 w - - 0','8/8/8/8/8/8/4k3/22K3 w - - 0 1'])assert.throws(()=>parseFen(bad));
let s=parseFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');s=apply(s,find(s,'e1g1'));assert.equal(s.b[index('f1')],'R');assert.equal(s.c&3,0);
s=sequence(['e2e4','a7a6','e4e5','d7d5','e5d6']).at(-1);assert.equal(s.b[index('d5')],'.');assert.equal(s.b[index('d6')],'P');
s=parseFen('4k3/P7/8/8/8/8/8/4K3 w - - 0 1');assert.equal(legal(s).filter(m=>sq(m[0])==='a7').length,4);assert.equal(apply(s,find(s,'a7a8n')).b[index('a8')],'N');
assert.ok(gameStatus(sequence(['f2f3','e7e5','g2g4','d8h4'])).done);assert.ok(gameStatus([parseFen('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')]).text.includes('πατ'));
let h=sequence(['g1f3','g8f6','f3g1','f6g8','g1f3','g8f6','f3g1','f6g8']);assert.equal(gameStatus(h).claim,'τριπλή επανάληψη');assert.ok(gameStatus([parseFen('4k3/8/8/8/8/8/8/4K3 w - - 0 1')]).done);
const pinEp=parseFen('k3r3/8/8/3pP3/8/8/8/4K3 w - d6 0 2');assert.ok(!legal(pinEp).some(m=>m[3]==='ep'));assert.equal(positionKey(pinEp),positionKey({...pinEp,ep:-1}));
const freeEp=parseFen('k7/8/8/3pP3/8/8/8/4K3 w - d6 0 2');assert.notEqual(positionKey(freeEp),positionKey({...freeEp,ep:-1}));
const castleThroughCheck=parseFen('4kr2/8/8/8/8/8/8/R3K2R w KQ - 0 1');assert.ok(!legal(castleThroughCheck).some(m=>key(m)==='e1g1'));assert.ok(legal(castleThroughCheck).some(m=>key(m)==='e1c1'));
assert.equal(gameStatus([parseFen('4k3/8/8/8/8/8/8/R3K3 w - - 100 51')]).claim,'κανόνας 50 κινήσεων');
assert.ok(gameStatus([parseFen('4k3/8/8/8/8/8/8/R3K3 w - - 150 76')]).done);
const mate75=parseFen('7k/6Q1/6K1/8/8/8/8/8 b - - 150 76');assert.ok(gameStatus([mate75]).text.startsWith('Ματ'));
const almost=sequence(['g1f3','g8f6','f3g1','f6g8','g1f3','g8f6','f3g1']);assert.equal(intendedDrawReason(almost,'f6g8'),'τριπλή επανάληψη');assert.equal(intendedDrawReason(almost,'f6e4'),'');assert.equal(almost.length,8);
const fifty= [parseFen('4k3/8/8/8/8/8/4P3/R3K3 w - - 99 50')];assert.equal(intendedDrawReason(fifty,'a1a2'),'κανόνας 50 κινήσεων');assert.equal(intendedDrawReason(fifty,'e2e4'),'');assert.equal(intendedDrawReason(fifty,'a1a8q'),'');
const five=sequence(Array.from({length:4},()=>['g1f3','g8f6','f3g1','f6g8']).flat());assert.ok(gameStatus(five).text.includes('πενταπλή'));
s=sequence(['e2e4']).at(-1);assert.ok(legal(s).some(m=>key(m)===key(computerMove(s))));console.log('PASS: perft initial and Kiwipete, castle, en passant, promotion, mate, stalemate, repetition, insufficient material, computer move');
`,ctx);for(const match of html.matchAll(/<script(?: [^>]*)?>([\s\S]*?)<\/script>/g))new vm.Script(match[1]);console.log('PASS: JS syntax');
