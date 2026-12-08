const fs=require('node:fs');const vm=require('node:vm');const assert=require('node:assert/strict');const {Chess}=require('chess.js');
const src=['chess-rules.js','lessons.js','puzzles-data.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n');
vm.runInNewContext(src+`
let seed=20261208,positions=0,movesChecked=0;
const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n);};
function compare(s,c,label,allSAN=false){
 const ours=legal(s),theirs=c.moves({verbose:true}),byKey=new Map(theirs.map(m=>[m.from+m.to+(m.promotion||''),m]));
 assert.deepEqual(ours.map(key).sort(),[...byKey.keys()].sort(),label);
 assert.equal(checked(s),c.isCheck(),label+' check');positions++;movesChecked+=ours.length;
 if(allSAN)for(const m of ours)assert.equal(san(s,m),byKey.get(key(m)).san,label+' SAN '+key(m));
 return ours;
}
for(const l of LESSONS){const f=l.fen==='start'?START:l.fen;let s=parseFen(f),c=new Chess(f);compare(s,c,l.id,true);for(const [k] of l.line||[]){const m=legal(s).find(m=>key(m)===k);assert.ok(m,l.id);c.move({from:k.slice(0,2),to:k.slice(2,4),promotion:k[4]});s=apply(s,m);compare(s,c,l.id+' '+k,true);}}
let treeNodes=0;
function referenceTree(s,c,tree,attacker,label){
 treeNodes++;
 const keys=Object.keys(tree),moves=c.moves({verbose:true}),mk=m=>m.from+m.to+(m.promotion||'');
 assert.deepEqual(legal(s).map(key).sort(),Array.from(moves,mk).sort(),label);
 if(!keys.length){assert.ok(c.isCheckmate()&&s.t!==attacker,label+' terminal mate');return;}
 if(s.t!==attacker)assert.deepEqual(keys.slice().sort(),Array.from(moves,mk).sort(),label+' all defences');
 for(const k of keys){assert.ok(moves.some(m=>mk(m)===k),label+' '+k);const m=legal(s).find(x=>key(x)===k);c.move({from:k.slice(0,2),to:k.slice(2,4),promotion:k[4]});referenceTree(apply(s,m),c,tree[k],attacker,label+' '+k);c.undo();}
}
for(const p of PUZZLES){const s=parseFen(p.fen),c=new Chess(p.fen);compare(s,c,p.id,true);for(const k of p.solutions)assert.ok(c.moves({verbose:true}).some(m=>m.from+m.to+(m.promotion||'')===k),p.id+' '+k);if(p.kind==='mate')referenceTree(s,c,p.tree,s.t,p.id);}
for(let i=0;i<64;i++){let s=parseFen(START),c=new Chess();for(let ply=0;ply<100;ply++){const moves=compare(s,c,'game '+i+' ply '+ply);if(!moves.length||c.isInsufficientMaterial())break;const m=moves[random(moves.length)],k=key(m);const expected=san(s,m),actual=c.move({from:k.slice(0,2),to:k.slice(2,4),promotion:k[4]});assert.equal(actual.san,expected);s=apply(s,m);}}
console.log('PASS independent chess.js: '+positions+' positions, '+movesChecked+' legal-move comparisons, SAN, 22 lessons and 300 puzzles, '+treeNodes+' forced-mate tree nodes');
`,{assert,console,Chess});
