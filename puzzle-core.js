'use strict';
// A mate goal is a forced mate against every legal defence, within the specified number of plies.
function mateSolver(attacker){
  const cache=new Map();
  function win(s,plies){
    const id=s.b.join('')+':'+s.t+':'+s.c+':'+s.ep+':'+plies;
    if(cache.has(id))return cache.get(id);
    let result=false;
    if(s.t!==attacker&&checked(s)&&!legal(s).length)result=true;
    else if(plies>0&&!insufficient(s)){
      if(s.t===attacker){
        result=legal(s).some(m=>{const n=apply(s,m);return (plies!==1||checked(n))&&win(n,plies-1);});
      }else{
        const moves=legal(s);result=moves.length>0&&moves.every(m=>win(apply(s,m),plies-1));
      }
    }
    cache.set(id,result);return result;
  }
  function tree(s,plies){
    if(s.t!==attacker&&checked(s)&&!legal(s).length)return {};
    if(!win(s,plies))throw Error('No forced mate');
    const branches={};
    for(const m of legal(s)){
      const n=apply(s,m);
      if(s.t===attacker&&!win(n,plies-1))continue;
      branches[key(m)]=tree(n,plies-1);
    }
    return branches;
  }
  return {win,tree};
}
function maxTreeDepth(tree){return Object.keys(tree).length?1+Math.max(...Object.values(tree).map(maxTreeDepth)):0;}
function defenceMove(tree){return Object.keys(tree).sort((a,b)=>maxTreeDepth(tree[b])-maxTreeDepth(tree[a])||a.localeCompare(b))[0];}
function pieceAttacks(s,from,to){
  const p=s.b[from].toLowerCase(),color=side(s.b[from]);
  if(p==='p')return to===from-16*color-1||to===from-16*color+1;
  for(const d of dirs[p]||[])for(let i=from+d;on(i);i+=d){if(i===to)return true;if(s.b[i]!=='.'||p==='n'||p==='k')break;}
  return false;
}
function puzzleSolutions(p,s){
  if(p.kind==='mate')return Object.keys(p.tree);
  return legal(s).filter(m=>{
    const n=apply(s,m),[f,t,promo,flag]=m;
    switch(p.kind){
      case 'move':return sq(f)===p.from&&sq(t)===p.to;
      case 'capture':return sq(t)===p.to&&side(s.b[t])===-s.t&&!attacked(n,t,-s.t);
      case 'check':return true; // every legal answer to initial check is valid
      case 'fork':return s.b[f].toLowerCase()==='n'&&checked(n)&&n.b.some((piece,i)=>on(i)&&side(piece)===-s.t&&['q','r'].includes(piece.toLowerCase())&&pieceAttacks(n,t,i))&&!legal(n).some(r=>r[1]===t);
      case 'pin':return sq(f)===p.from&&sq(t)===p.to&&side(s.b[t])===-s.t;
      case 'discovery':return sq(f)===p.from&&checked(n)&&pieceAttacks(n,index(p.slider),n.b.indexOf(s.t===1?'k':'K'))&&index(p.slider)!==t;
      case 'special':return p.flag==='promotion'?!!promo&&(!p.promo||promo===p.promo):flag===p.flag&&(!p.to||sq(t)===p.to);
      default:return false;
    }
  }).map(key);
}
