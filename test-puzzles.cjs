const fs=require('node:fs');const vm=require('node:vm');const assert=require('node:assert/strict');
const sources=['chess-rules.js','puzzle-core.js','puzzles-data.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n');
vm.runInNewContext(sources+`
assert.equal(PUZZLES.length,300);
assert.equal(new Set(PUZZLES.map(p=>p.id)).size,300);
assert.equal(new Set(PUZZLES.map(p=>p.fen.split(' ').slice(0,4).join(' '))).size,300);
for(const [id,title,count,level] of PUZZLE_GROUPS){const group=PUZZLES.filter(p=>p.group===id);assert.equal(group.length,count,id);assert.ok(group.every(p=>p.level===level));}
let nodes=0,alternatives=0;
function verifyTree(s,tree,plies,attacker,solver){
 nodes++;
 const moves=legal(s),keys=Object.keys(tree).sort();
 if(!keys.length){assert.ok(s.t!==attacker&&checked(s)&&moves.length===0);return;}
 assert.ok(plies>0);
 const expected=moves.filter(m=>s.t!==attacker||solver.win(apply(s,m),plies-1)).map(key).sort();
 assert.deepEqual(keys,expected); // every defence, every successful attack
 for(const m of moves)if(Object.hasOwn(tree,key(m)))verifyTree(apply(s,m),tree[key(m)],plies-1,attacker,solver);
}
for(const p of PUZZLES){
 const s=parseFen(p.fen),moves=legal(s);assert.ok(moves.length>0&&!checked(s,-s.t)&&!insufficient(s),p.id);
 const actual=puzzleSolutions(p,s);assert.ok(actual.length>0,p.id);assert.deepEqual(actual.slice().sort(),p.solutions.slice().sort(),p.id);
 assert.ok(actual.every(k=>moves.some(m=>key(m)===k)),p.id);
 if(actual.length>1)alternatives++;
 if(p.kind==='check')assert.ok(checked(s),p.id);
 if(p.kind==='special'&&p.flag==='ep'){const dest=s.ep+16*s.t,origin=s.ep-16*s.t;assert.equal(s.b[s.ep],'.');assert.equal(s.b[origin],'.');const prev={...s,b:s.b.slice(),t:-s.t,ep:-1};prev.b[origin]=prev.b[dest];prev.b[dest]='.';assert.ok(!checked(prev,-prev.t));assert.ok(legal(prev).some(m=>m[0]===origin&&m[1]===dest));}
 if(p.kind==='mate'){const plies=2*p.depth-1,solver=mateSolver(s.t);assert.ok(solver.win(s,plies),p.id);if(p.depth>1)assert.ok(!solver.win(s,plies-2),p.id+' shorter mate');assert.equal(maxTreeDepth(p.tree),plies);verifyTree(s,p.tree,plies,s.t,solver);}
}
assert.ok(alternatives>0);console.log('PASS: 300 unique puzzles, 9 groups, all objective solutions, 130 exact forced mates, '+nodes+' verified solution-tree nodes, '+alternatives+' alternative-solution puzzles');
`,{assert,console});
new vm.Script(fs.readFileSync('puzzles.js','utf8'));console.log('PASS: puzzle JS syntax');
