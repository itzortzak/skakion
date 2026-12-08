'use strict';
const $=id=>document.getElementById(id);
function totals(items,records){return items.reduce((a,item)=>{const r=records[item.id];if(r){a.attempts+=r.attempts;a.solves+=r.solves;a.errors+=r.errors;a.hints+=r.hints;a.independent+=r.independent;if(r.solves)a.unique++;}return a;},{unique:0,attempts:0,solves:0,errors:0,hints:0,independent:0});}
const pct=(n,d)=>d?Math.round(n/d*100)+'%':'—';
function node(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
function bar(parent,title,items,records){const t=totals(items,records),row=node('div',undefined,'barRow'),p=node('p');p.append(node('span',title),node('strong',t.unique+' / '+items.length));const prog=node('progress');prog.value=t.unique;prog.max=items.length;prog.setAttribute('aria-label',title);row.append(p,prog,node('p','Επιτυχία: '+pct(t.solves,t.attempts)+' · Λάθη: '+t.errors+' · Υποδείξεις: '+t.hints,'help'));parent.append(row);}
function render(){
 const d=readProgress(),l=totals(LESSONS,d.lessons),p=totals(PUZZLES,d.puzzles),a=d.archive;
 const summary=$('summary');summary.replaceChildren();
 for(const [title,value] of [['Μαθήματα',l.unique+' / '+LESSONS.length],['Γρίφοι',p.unique+' / '+PUZZLES.length],['Επιτυχία προσπαθειών',pct(l.solves+p.solves,l.attempts+p.attempts)],['Αυτόνομες λύσεις',String(l.independent+p.independent)],['Λάθη',String(l.errors+p.errors)],['Υποδείξεις',String(l.hints+p.hints)]]){
 const el=node('div',undefined,'metric');el.append(node('span',title),node('strong',value));summary.append(el);}
 $('lessonStats').replaceChildren();GROUPS.forEach((g,i)=>bar($('lessonStats'),g,LESSONS.filter(x=>x.group===i+1),d.lessons));
 $('puzzleStats').replaceChildren();PUZZLE_GROUPS.forEach(([g,title])=>bar($('puzzleStats'),title,PUZZLES.filter(x=>x.group===g),d.puzzles));
 $('achievements').replaceChildren();
 for(const [title,desc,earned] of [['Πρώτα βήματα','Ολοκλήρωσε ένα μάθημα.',l.unique>=1],['Μαθητής της Ακαδημίας','Ολοκλήρωσε και τα 22 μαθήματα.',l.unique===LESSONS.length],['Πρώτη λύση','Λύσε έναν γρίφο.',p.unique>=1],['Τακτικός σκακιστής','Λύσε 50 διαφορετικούς γρίφους.',p.unique>=50],['Μελετητής του ματ','Λύσε 10 διαφορετικούς γρίφους ματ.',totals(PUZZLES.filter(x=>x.kind==='mate'),d.puzzles).unique>=10],['Αυτόνομος παίκτης','Λύσε 10 δραστηριότητες χωρίς εκπαιδευτική υποστήριξη.',l.independent+p.independent>=10],['Ολοκληρωμένη παρτίδα','Ολοκλήρωσε μια παρτίδα.',a.length>=1],['Όλη η τράπεζα','Λύσε και τους 300 γρίφους.',p.unique===PUZZLES.length]]){
 const el=node('div',undefined,'achievement'+(earned?' earned':''));el.append(node('strong',title),node('span',desc,'help'),node('p',earned?'Κατακτήθηκε':'Σε εκκρεμότητα'));$('achievements').append(el);}
 $('archive').replaceChildren();
 if(!a.length)$('archive').append(node('p','Δεν υπάρχουν ολοκληρωμένες παρτίδες.','help'));
 for(const g of a){const row=node('div',undefined,'archiveRow'),text=node('span',g.date+' · '+(g.opponent==='cpu'?'Υπολογιστής':'2 παίκτες')+' · '+gameResult(replayGame(g.moves).h,g.claim));const b=node('button','PGN','control');b.onclick=()=>downloadText('skakion-'+g.id+'.pgn',pgn(g),'application/x-chess-pgn');row.append(text,b);$('archive').append(row);}
 storageNotice();
}
$('backup').onclick=()=>downloadText('skakion-backup.json',JSON.stringify(readProgress(),null,2),'application/json');
$('import').onclick=async()=>{const f=$('file').files[0];if(!f){$('importStatus').textContent='Επίλεξε αρχείο JSON.';return;}if(f.size>2*1024*1024){$('importStatus').textContent='Το αρχείο υπερβαίνει τα 2 MB.';return;}
 try{const imported=validateProgress(JSON.parse(await f.text()));if(!confirm(tr('Η εισαγωγή θα αντικαταστήσει την τρέχουσα πρόοδο και τις παρτίδες. Συνέχεια;')))return;storageAvailable=true;const ok=writeProgress(imported);$('importStatus').textContent=ok?'Η εισαγωγή ολοκληρώθηκε.':'Η εισαγωγή έγινε μόνο προσωρινά: δεν επιτρέπεται η τοπική αποθήκευση.';render();}catch(e){$('importStatus').textContent='Το αντίγραφο απορρίφθηκε. Τα υπάρχοντα δεδομένα δεν άλλαξαν.';}};
$('erase').onclick=()=>{if(!confirm(tr('Να διαγραφούν όλες οι τοπικές παρτίδες και η εκπαιδευτική πρόοδος;')))return;storageAvailable=true;const ok=writeProgress(emptyProgress());$('importStatus').textContent=ok?'Η τοπική πρόοδος διαγράφηκε.':'Η μόνιμη διαγραφή δεν επιβεβαιώθηκε.';render();};
window.addEventListener('storage',e=>{if(e.key===STORE_KEY){storageAvailable=true;render();}});
render();
