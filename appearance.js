'use strict';
const UI_KEY='skakion.appearance.v1',THEMES=['modern','classic','marble','dark'];
function appearance(){try{const d=JSON.parse(localStorage.getItem(UI_KEY)||'{}');return {lang:d.lang==='en'?'en':'el',theme:THEMES.includes(d.theme)?d.theme:'modern'};}catch{return {lang:'el',theme:'modern'};}}
let ui=appearance();
const translations={...UI_TRANSLATIONS,...LESSON_TRANSLATIONS};
const escapeReg=s=>s.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g,'\\$&');
const pattern=new RegExp(Object.keys(translations).sort((a,b)=>b.length-a.length).map(escapeReg).join('|'),'g');
function tr(value){if(ui.lang!=='en'||typeof value!=='string')return value;return value.replace(pattern,k=>translations[k]);}
function applyAppearance(){document.documentElement.lang=ui.lang;document.documentElement.dataset.theme=ui.theme;document.documentElement.style.colorScheme=ui.theme==='dark'?'dark':'light';}
function storeAppearance(){try{localStorage.setItem(UI_KEY,JSON.stringify(ui));return true;}catch{return false;}}
function translateNode(root){
 if(ui.lang!=='en')return;
 if(root.nodeType===3){const p=root.parentElement;if(!p||p.closest('script,style,[data-no-translate]'))return;const v=tr(root.data);if(v!==root.data)root.data=v;return;}
 if(root.nodeType!==1&&root.nodeType!==9)return;
 if(root.nodeType===1&&root.closest('script,style,[data-no-translate]'))return;
 const elements=root.nodeType===1?[root,...root.querySelectorAll('[aria-label],[title],[label]')]:[...root.querySelectorAll('[aria-label],[title],[label]')];
 for(const el of elements){if(el.closest('[data-no-translate],script,style'))continue;for(const attr of ['aria-label','title','label'])if(el.hasAttribute(attr)){const s=el.getAttribute(attr),v=tr(s);if(v!==s)el.setAttribute(attr,v);}}
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while((n=walker.nextNode()))translateNode(n);
}
function initAppearance(){
 applyAppearance();
 const header=document.querySelector('header');if(!header)return;
 const title=header.querySelector('h1'),brand=document.createElement('div');brand.className='brand-lockup';
 const logo=document.createElement('img');logo.src='logo.svg';logo.width=58;logo.height=58;logo.alt='';brand.append(logo);title.before(brand);brand.append(title);
 const toolbar=document.createElement('div');toolbar.className='appearance';toolbar.innerHTML='<label for="ui-language">Γλώσσα<select id="ui-language" data-no-translate><option value="el">Ελληνικά</option><option value="en">English</option></select></label><label for="ui-theme">Θέμα σκακιέρας<select id="ui-theme"><option value="modern">Σύγχρονο</option><option value="classic">Κλασικό</option><option value="marble">Μαρμάρινο</option><option value="dark">Σκοτεινό</option></select></label>';
 header.append(toolbar);const language=document.getElementById('ui-language'),theme=document.getElementById('ui-theme');language.value=ui.lang;theme.value=ui.theme;
 language.addEventListener('change',()=>{if(language.value===ui.lang)return;if(!confirm(tr('Η αλλαγή γλώσσας επανεκκινεί την τρέχουσα άσκηση. Η αποθηκευμένη πρόοδος και η παρτίδα διατηρούνται.'))){language.value=ui.lang;return;}const previous=ui.lang;ui.lang=language.value;if(!storeAppearance()){ui.lang=previous;language.value=previous;alert(tr('Η τοπική αποθήκευση δεν είναι διαθέσιμη.'));return;}location.reload();});
 theme.addEventListener('change',()=>{ui.theme=THEMES.includes(theme.value)?theme.value:'modern';storeAppearance();applyAppearance();});
 translateNode(document);
 if(ui.lang==='en'){
 const observer=new MutationObserver(records=>{for(const r of records){if(r.type==='childList')for(const n of r.addedNodes)translateNode(n);else translateNode(r.target);}});
 observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','title','label']});
 }
}
applyAppearance();
document.addEventListener('DOMContentLoaded',initAppearance,{once:true});
