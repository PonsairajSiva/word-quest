'use strict';
const offlineLabel=document.querySelector('#offlineLabel');
if('serviceWorker' in navigator&&window.isSecureContext){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
  if(offlineLabel)offlineLabel.textContent='OFFLINE READY • UNLIMITED';
 }).catch(()=>{if(offlineLabel)offlineLabel.textContent='ONLINE • OFFLINE NOT READY'});
}else if(offlineLabel)offlineLabel.textContent='ONLINE • OFFLINE UNAVAILABLE';
