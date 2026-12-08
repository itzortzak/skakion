'use strict';
// Versioned local-only data. Never trust a backup as executable content.
const STORE_KEY='skakion.progress.v1';
const MAX_MOVES=2048, MAX_ARCHIVE=100;
const LESSON_IDS=new Set(["board","pawn","knight","bishop","rook","queen","king","capture","block","castle","castle-long","ep","promotion","check","mate","stalemate","material","fork","pin","center","italian","fools"]);
const PUZZLE_LIMITS={move:30,capture:30,check:30,mate1:50,mate2:50,mate3:30,fork:30,pin:30,special:20};
let volatileProgress=null, storageAvailable=true;
function emptyProgress(){return {version:1,game:null,archive:[],lessons:{},puzzles:{},settings:{academyHelp:true,puzzleHelp:true}};}
const count=n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000;
const recordID=(id,type)=>{if(type==='lessons')return LESSON_IDS.has(id);const m=/^(move|capture|check|mate1|mate2|mate3|fork|pin|special)-(\d{3})$/.exec(id);return !!m&&Number(m[2])>=1&&Number(m[2])<=PUZZLE_LIMITS[m[1]];};
function replayGame(moves){
 if(!Array.isArray(moves)||moves.length>MAX_MOVES)throw Error('Μη έγκυρο ιστορικό κινήσεων.');
 const h=[parseFen(START)],sanMoves=[];
 for(const k of moves){if(typeof k!=='string'||!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(k)||gameStatus(h).done)throw Error('Μη έγκυρη συνέχεια παρτίδας.');
 const s=h.at(-1),m=legal(s).find(x=>key(x)===k);if(!m)throw Error('Παράνομη κίνηση στο αντίγραφο.');sanMoves.push(san(s,m));h.push(apply(s,m));}
 return {h,sanMoves};
}
function gameResult(h,claim=''){const s=h.at(-1),st=gameStatus(h);if(claim||st.done){if(!legal(s).length&&checked(s))return s.t===1?'0-1':'1-0';return '1/2-1/2';}return '*';}
function validGame(g){
 if(!g||typeof g!=='object'||typeof g.id!=='string'||!/^[a-zA-Z0-9-]{1,80}$/.test(g.id)||!['guided','advanced'].includes(g.mode)||!['local','cpu'].includes(g.opponent)||!Number.isInteger(g.difficulty)||g.difficulty<1||g.difficulty>5||typeof g.claim!=='string'||g.claim.length>80||typeof g.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(g.date))throw Error('Μη έγκυρες ρυθμίσεις παρτίδας.');
 const {h}=replayGame(g.moves);if(g.claim){const status=gameStatus(h),announced=/\(προαναγγελθείσα κίνηση: ([a-h][1-8][a-h][1-8][qrbn]?)\)\.$/.exec(g.claim);
 const expected=announced?intendedDrawText(h,announced[1]):status.claim&&!status.done?'Ισοπαλία — '+status.claim+'.':'';
 if(!expected||g.claim!==expected)throw Error('Μη έγκυρη διεκδίκηση ισοπαλίας.');}
 return {id:g.id,date:g.date,mode:g.mode,opponent:g.opponent,difficulty:g.difficulty,moves:g.moves.slice(),claim:g.claim};
}
function validateProgress(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||raw.version!==1||!Array.isArray(raw.archive)||raw.archive.length>MAX_ARCHIVE)throw Error('Άγνωστη έκδοση ή μη έγκυρο αντίγραφο.');
 const result=emptyProgress();
 if(raw.game!==null)result.game=validGame(raw.game);
 const ids=new Set();
 for(const a of raw.archive){const g=validGame(a);if(ids.has(g.id)||gameResult(replayGame(g.moves).h,g.claim)==='*')throw Error('Μη έγκυρο αρχείο παρτίδων.');ids.add(g.id);result.archive.push(g);}
 for(const type of ['lessons','puzzles']){
  if(!raw[type]||typeof raw[type]!=='object'||Array.isArray(raw[type])||Object.keys(raw[type]).length>500)throw Error('Μη έγκυρα στατιστικά.');
  for(const [id,r] of Object.entries(raw[type])){
   if(!recordID(id,type)||!r||typeof r!=='object'||Array.isArray(r)||!['attempts','solves','errors','hints','independent'].every(k=>count(r[k]))||r.solves>r.attempts||r.independent>r.solves)throw Error('Μη έγκυρη εγγραφή προόδου.');
   result[type][id]={attempts:r.attempts,solves:r.solves,errors:r.errors,hints:r.hints,independent:r.independent};
  }
 }
 if(!raw.settings||typeof raw.settings!=='object'||Array.isArray(raw.settings)||typeof raw.settings.academyHelp!=='boolean'||typeof raw.settings.puzzleHelp!=='boolean')throw Error('Μη έγκυρες ρυθμίσεις βοήθειας.');
 result.settings={academyHelp:raw.settings.academyHelp,puzzleHelp:raw.settings.puzzleHelp};return result;
}
function readProgress(){
 if(!storageAvailable)return volatileProgress||emptyProgress();
 try{const raw=localStorage.getItem(STORE_KEY);if(!raw)return emptyProgress();if(volatileProgress&&raw===JSON.stringify(volatileProgress))return JSON.parse(raw);const data=validateProgress(JSON.parse(raw));volatileProgress=data;return JSON.parse(JSON.stringify(data));}
 catch(e){storageAvailable=false;return volatileProgress||emptyProgress();}
}
function writeProgress(data){
 volatileProgress=data;
 if(!storageAvailable)return false;
 try{localStorage.setItem(STORE_KEY,JSON.stringify(data));return true;}catch(e){storageAvailable=false;return false;}
}
function updateProgress(fn){const data=readProgress();fn(data);return writeProgress(data);}
function track(type,id,field,independent=false){
 if(!['lessons','puzzles'].includes(type)||!recordID(id,type)||!['attempts','solves','errors','hints'].includes(field))return false;
 return updateProgress(d=>{const r=d[type][id]||(d[type][id]={attempts:0,solves:0,errors:0,hints:0,independent:0});r[field]=Math.min(1000000,r[field]+1);if(field==='solves'){r.attempts=Math.max(r.attempts,r.solves);if(independent)r.independent=Math.min(r.solves,r.independent+1);}});
}
function saveGame(g,h){return updateProgress(d=>{d.game=g;const result=gameResult(h||replayGame(g.moves).h,g.claim);d.archive=d.archive.filter(a=>a.id!==g.id);if(result!=='*')d.archive.unshift(g);d.archive=d.archive.slice(0,MAX_ARCHIVE);});}
function pgn(g){
 const {h,sanMoves}=replayGame(g.moves),result=gameResult(h,g.claim),lines=['[Event "SKAKION"]','[Site "Local"]','[Date "'+g.date.replaceAll('-','.')+'"]','[Round "-"]','[White "Player"]','[Black "'+(g.opponent==='cpu'?'Computer':'Player 2')+'"]','[Result "'+result+'"]'];
 const tokens=[];sanMoves.forEach((m,i)=>{if(i%2===0)tokens.push((i/2+1)+'.');tokens.push(m);});tokens.push(result);
 return lines.join('\n')+'\n\n'+tokens.join(' ')+'\n';
}
function downloadText(name,content,type='text/plain'){const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function storageNotice(id='storageNotice'){const el=document.getElementById(id);if(el){el.hidden=storageAvailable;el.textContent=storageAvailable?'':'Η τοπική αποθήκευση δεν είναι διαθέσιμη ή τα αποθηκευμένα δεδομένα δεν είναι έγκυρα. Η πρόοδος μένει προσωρινά στη σελίδα. Εξήγαγε αντίγραφο πριν την κλείσεις.';}}
