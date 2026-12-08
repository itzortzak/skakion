'use strict';
// Reproducible, composed training positions; not attributed to historical games.
const PUZZLE_GROUPS=[
['move','Νόμιμες κινήσεις',30,1],['capture','Αιχμαλώτιση και προστασία',30,1],['check','Αντιμετώπιση σαχ',30,1],['mate1','Ματ σε μία',50,2],['mate2','Ματ σε δύο',50,3],['mate3','Ματ σε τρεις',30,4],['fork','Διπλές επιθέσεις και πιρούνια',30,2],['pin','Καρφώματα και αποκαλύψεις',30,2],['special','Ειδικοί κανόνες',20,2]
];
function generatePuzzles(){
 let seed=20261208;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n);};
 const cells=Array.from({length:64},(_,i)=>(i>>3)*16+(i&7)),out=[],seen=new Set(),counts={};
 const greek={p:'πιόνι',n:'ίππο',b:'αξιωματικό',r:'πύργο',q:'βασίλισσα',k:'βασιλιά'};const article={p:'το ',n:'τον ',b:'τον ',r:'τον ',q:'τη ',k:'τον '};
 const pick=a=>a[rand(a.length)], dist=(a,b)=>Math.max(Math.abs((a&7)-(b&7)),Math.abs((a>>4)-(b>>4)));
 const fen=s=>Array.from({length:8},(_,r)=>{let a='',n=0;for(let c=0;c<8;c++){let p=s.b[r*16+c];if(p==='.')n++;else{if(n)a+=n;n=0;a+=p;}}return a+(n||'');}).join('/')+' '+(s.t===1?'w':'b')+' '+([['K',1],['Q',2],['k',4],['q',8]].filter(x=>s.c&x[1]).map(x=>x[0]).join('')||'-')+' '+(s.ep<0?'-':sq(s.ep))+' '+s.half+' '+s.full;
 function board(pieces,t=1,c=0,ep=-1){let s={b:Array(128).fill('.'),t,c,ep,half:0,full:ep<0?1:2};for(const [p,i] of pieces){if(!on(i)||s.b[i]!=='.'||(p.toLowerCase()==='p'&&((i>>4)===0||(i>>4)===7)))return null;s.b[i]=p;}return s;}
 function valid(s){return s&&dist(s.b.indexOf('K'),s.b.indexOf('k'))>1&&!checked(s,-s.t)&&!insufficient(s)&&legal(s).length>0;}
 function add(group,s,p){if(!valid(s))return false;const f=fen(s),id=f.split(' ').slice(0,4).join(' ');if(seen.has(id))return false;const sol=puzzleSolutions(p,s);if(!sol.length)return false;
  seen.add(id);counts[group]=(counts[group]||0)+1;const g=PUZZLE_GROUPS.find(x=>x[0]===group);out.push({id:group+'-'+String(counts[group]).padStart(3,'0'),group,level:g[3],fen:f,...p,solutions:sol});return true;}
 function fill(group,count,make){for(let i=0;(counts[group]||0)<count&&i<50000;i++)make(i);if(counts[group]!==count)throw Error(group+' only '+counts[group]);}
 function randomBoard(extra,t=1){return board([['K',pick(cells)],['k',pick(cells)],...extra.map(p=>[p,pick(cells)])],t);}
 fill('move',30,()=>{let p=pick(['P','N','B','R','Q','K']),s=randomBoard(p==='K'?['P','p']: [p,'P','p']);if(!valid(s)||checked(s))return;let m=pick(legal(s).filter(m=>s.b[m[0]]===p&&s.b[m[1]]==='.'&&!m[2]));if(!m)return;
 add('move',s,{kind:'move',from:sq(m[0]),to:sq(m[1]),task:'Μετακίνησε '+article[p.toLowerCase()]+greek[p.toLowerCase()]+' από '+sq(m[0])+' στο '+sq(m[1])+'.',explanation:'Η κίνηση είναι νόμιμη: τηρούνται οι κανόνες του κομματιού και ο βασιλιάς παραμένει ασφαλής.'});});
 fill('capture',30,()=>{let s=randomBoard([pick(['N','B','R','Q']),'P',pick(['p','n','b','r','q']),'p']);if(!valid(s)||checked(s))return;const m=pick(legal(s).filter(m=>side(s.b[m[1]])===-s.t&&!attacked(apply(s,m),m[1],-s.t)));if(!m)return;const to=sq(m[1]);add('capture',s,{kind:'capture',to,task:'Αιχμαλώτισε το κομμάτι στο '+to+' χωρίς να αφήσεις το κομμάτι που αιχμαλωτίζει υπό άμεση αντίπαλη επίθεση.',explanation:'Η αιχμαλώτιση είναι νόμιμη και το τετράγωνο προορισμού δεν απειλείται από αντίπαλο κομμάτι.'});});
 fill('check',30,()=>{let s=randomBoard([pick(['r','q','b','n']),'R','p']);if(!valid(s)||!checked(s))return;add('check',s,{kind:'check',task:'Τα λευκά βρίσκονται σε σαχ. Κάνε οποιαδήποτε νόμιμη κίνηση που αντιμετωπίζει την απειλή.',explanation:'Η κίνηση απομακρύνει το σαχ· ο λευκός βασιλιάς είναι ασφαλής.'});});
 // Sparse endgames keep the complete solution tree small. Exact minimum mate distance is required.
 const edges=cells.filter(i=>(i&7)===0||(i&7)===7||(i>>4)===0||(i>>4)===7);
 for(const [group,depth,count] of [['mate1',1,50],['mate2',2,50],['mate3',3,30]]){
  fill(group,count,()=>{const t=rand(4)?1:-1,k=pick(edges),K=pick(cells.filter(i=>dist(i,k)>=2&&dist(i,k)<=4)),Q=pick(cells),p=rand(3)?'Q':'R';
   let s=board(t===1?[['K',K],['k',k],[p,Q]]:[['k',K],['K',k],[p.toLowerCase(),Q]],t);if(!valid(s)||checked(s)||seen.has(fen(s).split(' ').slice(0,4).join(' ')))return;
   const solver=mateSolver(t),plies=2*depth-1;if(depth>1&&solver.win(s,plies-2))return;if(!solver.win(s,plies))return;
   const tree=solver.tree(s,plies);if(maxTreeDepth(tree)!==plies)return;
   add(group,s,{kind:'mate',depth,tree,task:'Βρες αναγκαστικό ματ σε '+depth+(depth===1?' κίνηση.':' κινήσεις.'),explanation:'Η λύση οδηγεί σε ματ ανεξάρτητα από τη νόμιμη άμυνα του αντιπάλου. Η εφαρμογή επιλέγει άμυνα που καθυστερεί το ματ.'});
  });
 }
 fill('fork',30,()=>{let s=randomBoard(['N','r','P']);if(!valid(s)||checked(s))return;add('fork',s,{kind:'fork',task:'Με τον ίππο δώσε σαχ και απείλησε ταυτόχρονα αντίπαλο πύργο ή βασίλισσα, χωρίς να μπορεί να αιχμαλωτιστεί αμέσως ο ίππος.',explanation:'Ο ίππος δίνει σαχ και απειλεί δεύτερο πολύτιμο κομμάτι. Δεν μπορεί να αιχμαλωτιστεί στην αμέσως επόμενη νόμιμη κίνηση.'});});
 fill('pin',30,()=>{let file=rand(8),a=rand(3)+5,b=rand(a-2)+1,c=rand(b),K=pick(cells.filter(i=>(i&7)!==file)),isPin=(counts.pin||0)<15;
  let pieces=isPin?[['K',a*16+file],['R',b*16+file],['r',c*16+file],['k',K]]:[['k',c*16+file],['B',b*16+file],['R',a*16+file],['K',K]];
  let s=board(pieces);if(!valid(s)||checked(s))return;
  if(isPin){if(!checked(apply(s,[b*16+file,b*16+file+(file===7?-1:1),'','']),1))return;add('pin',s,{kind:'pin',from:sq(b*16+file),to:sq(c*16+file),task:'Ο πύργος στο '+sq(b*16+file)+' είναι καρφωμένος. Αιχμαλώτισε τον αντίπαλο πύργο που τον καρφώνει.',explanation:'Ο πύργος παραμένει στη γραμμή του καρφώματος και εξουδετερώνει την απειλή.'});}
  else add('pin',s,{kind:'discovery',from:sq(b*16+file),slider:sq(a*16+file),task:'Μετακίνησε τον αξιωματικό στο '+sq(b*16+file)+' ώστε να αποκαλυφθεί σαχ από τον πύργο.',explanation:'Η μετακίνηση ανοίγει τη στήλη και ο πύργος δίνει σαχ από απόσταση.'});
 });
 fill('special',20,()=>{const n=counts.special||0;let s,p;if(n<6){const t=n%2?1:-1,r=t===1?7:0,K=t===1?'K':'k',R=t===1?'R':'r',k=t===1?'k':'K',long=n%3===0;let other=pick(cells.filter(i=>(i>>4)!==r));s=board([[K,r*16+4],[R,r*16+(long?0:7)],[k,other]],t,t===1?(long?2:1):(long?8:4));p={kind:'special',flag:'castle',to:sq(r*16+(long?2:6)),task:'Εκτέλεσε '+(long?'μεγάλο':'μικρό')+' ροκέ.',explanation:'Ο βασιλιάς και ο πύργος μετακινούνται νόμιμα με μία κίνηση.'};}
  else if(n<13){const f=rand(6)+1,d=rand(2)?1:-1,t=rand(2)?1:-1,r=t===1?3:4;s=board([['K',pick(cells)],['k',pick(cells)],[t===1?'P':'p',r*16+f],[t===1?'p':'P',r*16+f+d]],t,0,(r-t)*16+f+d);p={kind:'special',flag:'ep',task:'Αιχμαλώτισε en passant το γειτονικό πιόνι που μόλις προχώρησε δύο τετράγωνα.',explanation:'Το πιόνι αιχμαλωτίζεται σαν να είχε προχωρήσει μόνο ένα τετράγωνο.'};}
  else{const t=rand(2)?1:-1,r=t===1?1:6,promo=pick(['q','r','b','n']);s=board([['K',pick(cells)],['k',pick(cells)],[t===1?'P':'p',r*16+rand(8)]],t);p={kind:'special',flag:'promotion',promo,task:'Προήγαγε το πιόνι σε '+greek[promo]+'.',explanation:'Όταν φτάσει στην τελευταία γραμμή, το πιόνι αντικαθίσταται από το επιλεγμένο κομμάτι.'};}
  if(s&&p.flag==='ep'){const dest=s.ep+16*s.t,origin=s.ep-16*s.t;if(s.b[s.ep]!=='.'||s.b[origin]!=='.')return;const prev={...s,b:s.b.slice(),t:-s.t,ep:-1};prev.b[origin]=prev.b[dest];prev.b[dest]='.';if(!valid(prev)||!legal(prev).some(m=>m[0]===origin&&m[1]===dest))return;}
  if(s&&!checked(s))add('special',s,p);
 });
 return out;
}
