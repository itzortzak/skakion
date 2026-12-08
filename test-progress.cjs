const fs=require('node:fs');const vm=require('node:vm');const assert=require('node:assert/strict');
const map=new Map();const localStorage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};
const src=['chess-rules.js','progress-store.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n');
vm.runInNewContext(src+`
assert.equal(readProgress().version,1);
track('lessons','pawn','attempts');track('lessons','pawn','hints');track('lessons','pawn','solves',false);
track('puzzles','move-001','attempts');track('puzzles','move-001','errors');track('puzzles','move-001','solves',true);
assert.equal(readProgress().lessons.pawn.solves,1);assert.equal(readProgress().puzzles['move-001'].independent,1);
const base={id:'test-1',date:'2026-12-08',mode:'advanced',opponent:'local',difficulty:2,moves:['e2e4','e7e5'],claim:''};
saveGame(base);assert.equal(readProgress().game.moves.length,2);assert.equal(readProgress().archive.length,0);assert.ok(pgn(base).includes('1. e4 e5 *'));
const mate={...base,moves:['f2f3','e7e5','g2g4','d8h4']};saveGame(mate);assert.equal(readProgress().archive.length,1);assert.ok(pgn(mate).includes('Qh4# 0-1'));
saveGame(mate);assert.equal(readProgress().archive.length,1);saveGame(base);assert.equal(readProgress().archive.length,0);
const before=JSON.stringify(readProgress());const backup=JSON.parse(before);assert.equal(JSON.stringify(validateProgress(backup)),before);
assert.throws(()=>validateProgress({...backup,game:{...base,moves:['e2e5']}}));
assert.throws(()=>validateProgress({...backup,puzzles:{'move-999':{attempts:1,solves:1,errors:0,hints:0,independent:1}}}));
assert.throws(()=>validateProgress({...backup,lessons:{pawn:{attempts:0,solves:1,errors:0,hints:0,independent:0}}}));
assert.equal(JSON.stringify(readProgress()),before);console.log('PASS: local storage, progress records, legal replay, game archive, PGN, backup validation');
`,{assert,console,localStorage});
new vm.Script(fs.readFileSync('progress.js','utf8'));
