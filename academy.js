'use strict';
const $=id=>document.getElementById(id);
const glyph={K:'♚',Q:'♛',R:'♜',B:'♝',N:'♞',P:'♟︎',k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟︎','.':''};
const names={p:'Πιόνι',n:'Ίππος',b:'Αξιωματικός',r:'Πύργος',q:'Βασίλισσα',k:'Βασιλιάς'};
const squares=new Map(),completed=new Set(Object.entries(readProgress().lessons).filter(([,r])=>r.solves>0).map(([id])=>id));
let assisted=false;
let lessonNo=0,lesson=LESSONS[0],s,step=0,selected=-1,done=false,marks=[],pending=null,played=[];
function init(){$('assistance').checked=readProgress().settings.academyHelp;storageNotice();
  GROUPS.forEach((g,i)=>{const optgroup=document.createElement('optgroup');optgroup.label=(i+1)+'. '+g;LESSONS.forEach((l,n)=>{if(l.group!==i+1)return;const opt=document.createElement('option');opt.value=String(n);opt.textContent=l.title;optgroup.append(opt);});$('lesson').append(optgroup);});
  for(let j=0;j<64;j++){const i=(j>>3)*16+(j&7),b=document.createElement('button');b.type='button';b.dataset.square=sq(i);b.addEventListener('click',()=>choose(i));b.addEventListener('keydown',e=>{const d={ArrowUp:-16,ArrowDown:16,ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();if(on(i+d))squares.get(i+d).focus();}});const p=document.createElement('span');p.className='piece';p.setAttribute('aria-hidden','true');b.append(p);if((i&7)===0){const r=document.createElement('span');r.className='coord rank';r.textContent=8-(i>>4);r.setAttribute('aria-hidden','true');b.append(r);}if((i>>4)===7){const f=document.createElement('span');f.className='coord file';f.textContent=sq(i)[0];f.setAttribute('aria-hidden','true');b.append(f);}$('board').append(b);squares.set(i,b);}
  $('progress').max=LESSONS.length;$('lesson').onchange=()=>load(Number($('lesson').value));$('restart').onclick=()=>load(lessonNo);$('hint').onclick=hint;$('next').onclick=()=>{if(done&&lessonNo<LESSONS.length-1)load(lessonNo+1);};$('assistance').onchange=()=>{if($('assistance').checked)assisted=true;updateProgress(d=>d.settings.academyHelp=$('assistance').checked);marks=[];render();storageNotice();};$('cancelPromotion').onclick=()=>$('promotion').close();$('promotion').addEventListener('close',()=>{pending=null;});load(0);
}
function feedback(msg,kind=''){if(kind==='retry'){track('lessons',lesson.id,'errors');storageNotice();}$('feedback').textContent=msg;$('feedback').className='feedback '+kind;}
function load(n){
  if(!Number.isInteger(n)||n<0||n>=LESSONS.length)return;
  if($('promotion').open)$('promotion').close();pending=null;lessonNo=n;lesson=LESSONS[n];s=parseFen(lesson.fen==='start'?START:lesson.fen);step=0;selected=-1;done=false;marks=[];played=[];assisted=$('assistance').checked;track('lessons',lesson.id,'attempts');storageNotice();
  $('lesson').value=String(n);$('topic').textContent='Ενότητα '+lesson.group+' · '+GROUPS[lesson.group-1];$('title').textContent=lesson.title;$('theory').textContent=lesson.theory;
  const q=$('quiz');q.replaceChildren();q.hidden=!lesson.quiz;
  if(lesson.quiz){lesson.quiz.options.forEach((option,i)=>{const b=document.createElement('button');b.type='button';b.className='control';b.textContent=option;b.onclick=()=>{if(done)return;if(i===lesson.quiz.answer){finish('Σωστά! '+lesson.theory);}else{feedback('Δεν είναι το σωστό αποτέλεσμα. Εξέτασε αν ο βασιλιάς βρίσκεται σε σαχ και αν υπάρχουν νόμιμες κινήσεις.','retry');}};q.append(b);});}
  feedback('');render();
}
function render(){
  const allowed=lesson.line&&!done&&$('assistance').checked&&selected>=0?legal(s).filter(m=>m[0]===selected):[];
  for(const [i,b] of squares){const p=s.b[i],m=allowed.find(x=>x[1]===i),cap=m&&(p!=='.'||m[3]==='ep'),mark=marks.includes(i);b.className='square '+(((i>>4)+(i&7))%2?'dark':'light')+((selected===i||mark)?' selected':'')+(m?(cap?' capture':' target'):'');b.setAttribute('aria-label',sq(i)+(p==='.'?', κενό':', '+(side(p)===1?'λευκό ':'μαύρο ')+names[p.toLowerCase()])+(m?', νόμιμη κίνηση':'')+(mark?', υπόδειξη':''));b.setAttribute('aria-pressed',String(selected===i));const el=b.firstChild;el.className='piece '+(side(p)===1?'white':'black');el.textContent=glyph[p];}
  $('status').textContent=done?'Η δραστηριότητα ολοκληρώθηκε':lesson.squares?'Εντοπισμός τετραγώνων':(s.t===1?'Λευκά':'Μαύρα')+(checked(s)?' · Σαχ':'');
  $('task').textContent=done?'Ολοκλήρωσες το μάθημα. Επανάλαβε ή επίλεξε το επόμενο.':lesson.quiz?lesson.quiz.question:lesson.squares?lesson.squares[step][1]:lesson.line[step][1];
  $('line').textContent=played.length?'Κινήσεις: '+played.join(' · '):'';
  $('hint').disabled=done;$('next').disabled=!done||lessonNo===LESSONS.length-1;
  $('progress').value=completed.size;$('progressText').textContent=completed.size+' / '+LESSONS.length+' μαθήματα';
  for(const b of $('quiz').querySelectorAll('button'))b.disabled=done;
}
function finish(msg){done=true;selected=-1;marks=[];completed.add(lesson.id);track('lessons',lesson.id,'solves',!assisted);storageNotice();feedback(msg,'success');render();}
function advance(msg){step++;if(step===(lesson.squares||lesson.line).length)finish(msg+' Ολοκλήρωσες το μάθημα.');else{feedback(msg,'success');render();}}
function hint(){
  if(done)return;assisted=true;track('lessons',lesson.id,'hints');storageNotice();
  if(lesson.quiz){feedback('Θυμήσου: το πατ απαιτεί απουσία σαχ και νόμιμων κινήσεων. Σε ανεπαρκές υλικό δεν μπορεί να επιτευχθεί ματ.');return;}
  if(lesson.squares){marks=[index(lesson.squares[step][0])];feedback('Το ζητούμενο τετράγωνο επισημάνθηκε.');render();return;}
  const k=lesson.line[step][0];marks=[index(k.slice(0,2)),index(k.slice(2,4))];feedback('Επίλεξε '+k.slice(0,2)+' και μετά '+k.slice(2,4)+(k.length===5?' · '+names[k[4]]:'')+'.');render();
}
function choose(i){
  if(done||pending||lesson.quiz)return;
  marks=[];
  if(lesson.squares){if(sq(i)===lesson.squares[step][0])advance('Σωστά: '+sq(i)+'.');else{feedback('Αυτό είναι το '+sq(i)+'. Δοκίμασε ξανά.','retry');render();}return;}
  if(side(s.b[i])===s.t){selected=selected===i?-1:i;render();return;}
  if(selected<0){feedback('Επίλεξε πρώτα ένα κομμάτι της πλευράς που έχει σειρά.','retry');return;}
  const choices=legal(s).filter(m=>m[0]===selected&&m[1]===i);
  if(!choices.length){feedback('Η κίνηση δεν είναι νόμιμη σε αυτή τη θέση.','retry');render();return;}
  if(choices.length===1){attempt(choices[0]);return;}
  pending=choices;const box=$('promotionChoices');box.replaceChildren();for(const m of choices){const b=document.createElement('button');b.type='button';b.className='control';b.textContent=names[m[2]];b.onclick=()=>{pending=null;$('promotion').close();attempt(m);};box.append(b);}$('promotion').showModal();
}
function attempt(m){
  if(done)return;const found=legal(s).find(x=>key(x)===key(m));if(!found)return;
  const after=apply(s,found),match=lesson.goal==='mate'?checked(after)&&!legal(after).length:key(found)===lesson.line[step][0];
  if(!match){feedback('Η κίνηση είναι νόμιμη, αλλά δεν εκπληρώνει τον συγκεκριμένο στόχο. Δοκίμασε ξανά.','retry');render();return;}
  const notation=s.full+(s.t===1?'. ':'... ')+san(s,found);played.push(notation);s=after;selected=-1;marks=[];advance('Σωστά: '+notation+'.');
}
init();
