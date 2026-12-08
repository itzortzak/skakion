const fs=require('node:fs');const vm=require('node:vm');const assert=require('node:assert/strict');
const engine=fs.readFileSync('chess-rules.js','utf8'),data=fs.readFileSync('lessons.js','utf8');
vm.runInNewContext(engine+'\n'+data+`
assert.equal(LESSONS.length,22);assert.equal(GROUPS.length,8);assert.equal(new Set(LESSONS.map(l=>l.id)).size,LESSONS.length);
for(let group=1;group<=8;group++)assert.ok(LESSONS.some(l=>l.group===group));
for(const l of LESSONS){
  assert.equal(Number(!!l.squares)+Number(!!l.line)+Number(!!l.quiz),1,l.id);
  let s=parseFen(l.fen==='start'?START:l.fen),h=[s];
  assert.ok(!checked(s,-s.t),l.id+' opposite king in check');
  if(l.squares)for(const [coord] of l.squares)assert.ok(/^[a-h][1-8]$/.test(coord)&&on(index(coord)),l.id);
  if(l.line){for(const [k] of l.line){assert.ok(!gameStatus(h).done,l.id+' premature ending');const m=legal(s).find(x=>key(x)===k);assert.ok(m,l.id+' illegal '+k);s=apply(s,m);h.push(s);}
    if(l.goal==='mate'||l.final==='Ματ')assert.ok(checked(s)&&!legal(s).length,l.id+' not mate');
    if(l.id==='fork'){assert.ok(attacked(s,index('a8'),1));assert.ok(attacked(s,index('e8'),1));}
  }
  if(l.quiz){assert.ok(l.quiz.answer>=0&&l.quiz.answer<l.quiz.options.length,l.id);assert.ok(gameStatus(h).done&&gameStatus(h).text.includes(l.quiz.status),l.id);}
}
console.log('PASS: 22 lessons, 8 groups, legal FENs and move sequences, terminal quizzes and tactical fork');
`,{assert,console});
new vm.Script(fs.readFileSync('academy.js','utf8'));console.log('PASS: academy JS syntax');
