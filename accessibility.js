'use strict';
// A single Tab stop for the board, native buttons, arrow navigation and native activation.
function setupBoardAccess(){
 const board=document.getElementById('board');if(!board)return;
 const cells=Array.from(board.querySelectorAll('button[data-square]'));if(!cells.length)return;
 board.setAttribute('role','group');board.setAttribute('aria-describedby','boardInstructions');
 const instruction=document.createElement('p');instruction.id='boardInstructions';instruction.className='help board-instructions';instruction.textContent='Πληκτρολόγιο: βέλη για μετακίνηση, Enter ή Space για επιλογή, Home/End για αρχή/τέλος γραμμής, Tab για έξοδο.';
 board.before(instruction);
 let active=cells.find(b=>b.dataset.square==='e2')||cells[0];
 function setActive(b,focus=false){if(!b||b.disabled)return;active=b;for(const c of cells)c.tabIndex=c===active?0:-1;if(focus)b.focus();}
 setActive(active);
 for(const b of cells)for(const child of b.children)child.setAttribute('aria-hidden','true');
 board.addEventListener('focusin',e=>{if(cells.includes(e.target))setActive(e.target);});
 board.addEventListener('pointerdown',e=>{const b=e.target.closest('button[data-square]');if(b)setActive(b);});
 // Capture phase replaces the previous per-button arrow handlers.
 board.addEventListener('keydown',e=>{if(!cells.includes(e.target))return;const i=cells.indexOf(e.target),row=i>>3,col=i&7;let j=i;
 switch(e.key){case 'ArrowLeft':j=col?i-1:i;break;case 'ArrowRight':j=col<7?i+1:i;break;case 'ArrowUp':j=row?i-8:i;break;case 'ArrowDown':j=row<7?i+8:i;break;case 'Home':j=e.ctrlKey?0:row*8;break;case 'End':j=e.ctrlKey?63:row*8+7;break;default:return;}
 e.preventDefault();e.stopPropagation();setActive(cells[j],true);},true);
 const observer=new MutationObserver(()=>{if(active.disabled){const first=cells.find(b=>!b.disabled);if(first)setActive(first);}else if(!cells.some(b=>!b.disabled&&b.tabIndex===0))setActive(active);});
 observer.observe(board,{subtree:true,attributes:true,attributeFilter:['disabled']});
}
document.addEventListener('DOMContentLoaded',()=>{
 const main=document.querySelector('main');if(main){main.id='mainContent';main.tabIndex=-1;const a=document.createElement('a');a.className='skip-link';a.href='#mainContent';a.textContent='Μετάβαση στο κύριο περιεχόμενο';document.body.prepend(a);a.addEventListener('click',()=>main.focus());}
 setupBoardAccess();
 const dlg=document.getElementById('promotion');if(dlg){const title=dlg.querySelector('h2');title.id='promotionTitle';dlg.setAttribute('aria-labelledby',title.id);}
 // English translation observer already handles added text and labels.
},{once:true});
