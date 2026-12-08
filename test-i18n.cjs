const fs=require('node:fs');const vm=require('node:vm');const assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8');
const core=read('appearance.js').split('applyAppearance();\ndocument.addEventListener')[0];
const src=['i18n-en.js','i18n-lessons.js','lessons.js','puzzles-data.js'].map(read).join('\n')+'\n'+core;
vm.runInNewContext(src+`
const greek=/[\u0370-\u03ff]/;
assert.equal(ui.lang,'en');assert.equal(ui.theme,'dark');
for(const l of LESSONS)for(const text of [l.title,l.theory,...(l.line||l.squares||[]).map(x=>x[1]),...(l.quiz?[l.quiz.question,...l.quiz.options]:[])])assert.ok(!greek.test(tr(text)),text);
for(const p of PUZZLES)for(const text of [p.task,p.explanation])assert.ok(!greek.test(tr(text)),text);
for(const g of GROUPS)assert.ok(!greek.test(tr(g)),g);
for(const g of PUZZLE_GROUPS)assert.ok(!greek.test(tr(g[1])),g[1]);
assert.equal(tr('Ματ — νίκη των λευκών.'),'Checkmate — White wins.');
assert.equal(tr('e2, λευκό Πιόνι, νόμιμη κίνηση'),'e2, white Pawn, legal move');
assert.equal(tr('Σωστά! '+LESSONS[15].theory).startsWith('Correct!'),true);
ui.lang='el';assert.equal(tr('Πιόνι'),'Πιόνι');
console.log('PASS: English content for all 22 lessons and all 300 puzzles; Greek unchanged; appearance defaults and dynamic messages');
`,{assert,console,localStorage:{getItem:()=>JSON.stringify({lang:'en',theme:'dark'})}});
for(const p of ['index.html','academy.html','puzzles.html','progress.html']){
 const html=read(p);for(const asset of ['theme.css','logo.svg','i18n-en.js','i18n-lessons.js','appearance.js'])assert.ok(fs.existsSync(asset));
 assert.ok(html.includes('appearance.js')&&html.includes('theme.css')&&html.includes('icon.svg'));
}
new vm.Script(read('appearance.js'));
