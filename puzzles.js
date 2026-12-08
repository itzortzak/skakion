'use strict';
const $=id=>document.getElementById(id);
const glyph={K:'♚',Q:'♛',R:'♜',B:'♝',N:'♞',P:'♟︎',k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟︎','.':''};
const names={p:'Πιόνι',n:'Ίππος',b:'Αξιωματικός',r:'Πύργος',q:'Βασίλισσα',k:'Βασιλιάς'};
const squares=new Map(),solved=new Set(Object.entries(readProgress().puzzles).filter(([,r])=>r.solves>0).map(([id])=>id));
let assisted=false;
let pool=[],puzzle=null,s=null,tree=null,selected=-1,marks=[],pending=null,done=false,errors=Object.values(readProgress().puzzles).reduce((n,r)=>n+r.errors,0),hints=Object.values(readProgress().puzzles).reduce((n,r)=>n+r.hints,0),played=[];
function init(){$('review').checked=new URLSearchParams(location.search).get('review')==='1';$('assistance').checked=readProgress().settings.puzzleHelp;storageNotice();
  const all=document.createElement('option');all.value='';all.textContent='Όλες';$('group').append(all);
  for(const [id,title] of PUZZLE_GROUPS){const o=document.createElement('option');o.value=id;o.textContent=title;$('group').append(o);}
  for(let j=0;j<64;j++){const i=(j>>3)*16+(j&7),b=document.createElement('button');b.type='button';b.dataset.square=sq(i);b.addEventListener('click',()=>choose(i));b.addEventListener('keydown',e=>{const d={ArrowUp:-16,ArrowDown:16,ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();if(on(i+d))squares.get(i+d).focus();}});const p=document.createElement('span');p.className='piece';p.setAttribute('aria-hidden','true');b.append(p);if((i&7)===0){const r=document.createElement('span');r.className='coord rank';r.textContent=8-(i>>4);r.setAttribute('aria-hidden','true');b.append(r);}if((i>>4)===7){const f=document.createElement('span');f.className='coord file';f.textContent=sq(i)[0];f.setAttribute('aria-hidden','true');b.append(f);}$('board').append(b);squares.set(i,b);}
  $('review').onchange=filter;$('group').onchange=filter;$('level').onchange=filter;$('puzzle').onchange=()=>load(pool.find(p=>p.id===$('puzzle').value));
  $('restart').onclick=()=>load(puzzle);$('next').onclick=()=>load(pool[(pool.indexOf(puzzle)+1)%pool.length]);$('random').onclick=()=>{const others=pool.filter(p=>p!==puzzle&&!solved.has(p.id)),choices=others.length?others:pool.filter(p=>p!==puzzle);load(choices[Math.floor(Math.random()*choices.length)]||puzzle);};
  $('hint').onclick=hint;$('assistance').onchange=()=>{if($('assistance').checked)assisted=true;updateProgress(d=>d.settings.puzzleHelp=$('assistance').checked);marks=[];render();storageNotice();};$('cancelPromotion').onclick=()=>$('promotion').close();$('promotion').addEventListener('close',()=>{pending=null;});filter();
}
function filter(){
  const records=readProgress().puzzles;pool=PUZZLES.filter(p=>(!$('review').checked||(records[p.id]?.errors||0)>0)&&(!$('group').value||p.group===$('group').value)&&(!$('level').value||p.level===Number($('level').value)));
  $('puzzle').replaceChildren();for(const p of pool){const o=document.createElement('option');o.value=p.id;o.textContent=PUZZLE_GROUPS.find(g=>g[0]===p.group)[1]+' · '+p.id.split('-').at(-1);$('puzzle').append(o);}
  $('pool').textContent=pool.length+' διαθέσιμοι γρίφοι';load(pool[0]||null);
}
function feedback(msg,kind=''){$('feedback').textContent=msg;$('feedback').className='feedback '+kind;}
function load(p){
  if($('promotion').open)$('promotion').close();pending=null;puzzle=p;s=p?parseFen(p.fen):null;tree=p?.tree||null;selected=-1;marks=[];done=false;played=[];assisted=$('assistance').checked;if(p)track('puzzles',p.id,'attempts');storageNotice();
  if(p)$('puzzle').value=p.id;
  $('topic').textContent=p?PUZZLE_GROUPS.find(g=>g[0]===p.group)[1]+' · Επίπεδο '+p.level:'';
  $('task').textContent=p?p.task:'Δεν υπάρχουν γρίφοι με αυτά τα φίλτρα. Άλλαξε θεματική ή δυσκολία.';
  $('explanation').hidden=true;$('explanation').textContent='';feedback('');render();
}
function render(){
  const allowed=s&&!done&&$('assistance').checked&&selected>=0?legal(s).filter(m=>m[0]===selected):[];
  for(const [i,b] of squares){const p=s?s.b[i]:'.',m=allowed.find(x=>x[1]===i),cap=m&&(p!=='.'||m[3]==='ep'),mark=marks.includes(i);b.className='square '+(((i>>4)+(i&7))%2?'dark':'light')+(selected===i?' selected':'')+(mark?' mark':'')+(m?(cap?' capture':' target'):'');b.setAttribute('aria-label',sq(i)+(p==='.'?', κενό':', '+(side(p)===1?'λευκό ':'μαύρο ')+names[p.toLowerCase()])+(m?', νόμιμη κίνηση':'')+(mark?', υπόδειξη':''));b.setAttribute('aria-pressed',String(selected===i));b.disabled=!s;const el=b.firstChild;el.className='piece '+(side(p)===1?'white':'black');el.textContent=glyph[p];}
  $('status').textContent=!s?'Κανένας διαθέσιμος γρίφος':done?'Ο γρίφος λύθηκε':(s.t===1?'Παίζουν τα λευκά':'Παίζουν τα μαύρα')+(checked(s)?' · Σαχ':'');
  $('line').textContent=played.length?'Κινήσεις: '+played.join(' · '):'';
  $('hint').disabled=!s||done||!$('assistance').checked;$('restart').disabled=!s;$('next').disabled=!s||pool.length<2;$('random').disabled=!s||pool.length<2;
  $('solved').textContent=solved.size;$('errors').textContent=errors;$('hints').textContent=hints;
}
function currentSolutions(){return puzzle.kind==='mate'?Object.keys(tree):puzzleSolutions(puzzle,s);}
function hint(){if(!s||done||!$('assistance').checked)return;const k=currentSolutions()[0];if(!k)return;hints++;assisted=true;track('puzzles',puzzle.id,'hints');storageNotice();marks=[index(k.slice(0,2)),index(k.slice(2,4))];feedback('Δοκίμασε '+k.slice(0,2)+' → '+k.slice(2,4)+(k[4]?' · '+names[k[4]]:'')+'.');render();}
function fail(msg){errors++;track('puzzles',puzzle.id,'errors');storageNotice();feedback(msg,'retry');render();}
function finish(){done=true;selected=-1;marks=[];solved.add(puzzle.id);track('puzzles',puzzle.id,'solves',!assisted);storageNotice();$('explanation').textContent=puzzle.explanation;$('explanation').hidden=false;feedback('Σωστά! Ο γρίφος λύθηκε.','success');render();}
function choose(i){if(!s||done||pending)return;marks=[];if(side(s.b[i])===s.t){selected=selected===i?-1:i;render();return;}if(selected<0){feedback('Επίλεξε πρώτα δικό σου κομμάτι.','retry');return;}
  const choices=legal(s).filter(m=>m[0]===selected&&m[1]===i);
  if(!choices.length){fail('Η κίνηση δεν είναι νόμιμη σε αυτή τη θέση.');return;}
  if(choices.length===1){attempt(choices[0]);return;}
  pending=choices;const box=$('promotionChoices');box.replaceChildren();for(const m of choices){const b=document.createElement('button');b.type='button';b.className='control';b.textContent=names[m[2]];b.onclick=()=>{pending=null;$('promotion').close();attempt(m);};box.append(b);}$('promotion').showModal();
}
function play(m){played.push(s.full+(s.t===1?'. ':'... ')+san(s,m));s=apply(s,m);selected=-1;marks=[];}
function attempt(m){
 if(!s||done)return;const k=key(m);
 if(!currentSolutions().includes(k)){fail('Η κίνηση είναι νόμιμη, αλλά δεν επιτυγχάνει τον στόχο του γρίφου. Δοκίμασε ξανά.');return;}
 play(m);
 if(puzzle.kind!=='mate'){finish();return;}
 tree=tree[k];if(!Object.keys(tree).length){finish();return;}
 const reply=defenceMove(tree),r=legal(s).find(x=>key(x)===reply);
 if(!r)throw Error('Invalid verified defence');
 play(r);tree=tree[reply];feedback('Σωστή κίνηση. Ο αντίπαλος απάντησε· συνέχισε.','success');render();
}
init();
