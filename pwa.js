'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const bar=document.createElement('div');bar.className='pwa-bar';
 const status=document.createElement('span');status.setAttribute('role','status');
 const install=document.createElement('button');install.className='control';install.type='button';install.hidden=true;install.textContent=tr('Εγκατάσταση εφαρμογής');
 const update=document.createElement('button');update.className='control';update.type='button';update.hidden=true;update.textContent=tr('Εφαρμογή ενημέρωσης');
 const help=document.createElement('button');help.className='control';help.type='button';help.textContent=tr('Οδηγίες εγκατάστασης');
 bar.append(status,install,update,help);document.querySelector('header').append(bar);
 const say=s=>{status.textContent=tr(s);};let promptEvent=null,registration=null,updating=false;
 help.onclick=()=>alert(tr('Από το μενού του browser επίλεξε εγκατάσταση εφαρμογής ή προσθήκη στην αρχική οθόνη, εφόσον υποστηρίζεται.'));
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;install.hidden=false;});
 install.onclick=async()=>{if(!promptEvent)return;const p=promptEvent;promptEvent=null;install.hidden=true;try{await p.prompt();await p.userChoice;}catch{}};
 window.addEventListener('appinstalled',()=>{install.hidden=true;say('Η εφαρμογή εγκαταστάθηκε.');});
 if(!('serviceWorker' in navigator)||!window.isSecureContext){say('Η λειτουργία εκτός σύνδεσης απαιτεί συμβατό browser και HTTPS.');return;}
 function networkStatus(){if(registration?.waiting){say('Υπάρχει νέα έκδοση.');update.hidden=false;}else if(navigator.serviceWorker.controller){say(navigator.onLine?'Έτοιμο και για χρήση εκτός σύνδεσης.':'Λειτουργία εκτός σύνδεσης.');}else say('Προετοιμασία χρήσης εκτός σύνδεσης…');}
 window.addEventListener('online',networkStatus);window.addEventListener('offline',networkStatus);
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(updating)location.reload();else networkStatus();});
 update.onclick=()=>{if(!registration?.waiting)return;if(!confirm(tr('Η ενημέρωση ανανεώνει τη σελίδα. Η αποθηκευμένη παρτίδα και πρόοδος διατηρούνται. Συνέχεια;')))return;updating=true;update.disabled=true;registration.waiting.postMessage('SKIP_WAITING');};
 networkStatus();
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
 registration=reg;networkStatus();
 reg.addEventListener('updatefound',()=>{const worker=reg.installing;if(worker)worker.addEventListener('statechange',()=>{if(worker.state==='installed')networkStatus();else if(worker.state==='redundant'&&!navigator.serviceWorker.controller)say('Η προετοιμασία εκτός σύνδεσης απέτυχε.');});});
 if(reg.installing)reg.installing.addEventListener('statechange',()=>{if(reg.installing?.state==='redundant')say('Η προετοιμασία εκτός σύνδεσης απέτυχε.');networkStatus();});
 }).catch(()=>say('Η προετοιμασία εκτός σύνδεσης απέτυχε.'));
},{once:true});
