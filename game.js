'use strict';
const E=window.WordEngine, valid=new Set(window.VALID_WORDS), answers=window.ANSWERS;
const STORAGE='word-quest-v1';
const board=document.querySelector('#board'), keyboard=document.querySelector('#keyboard');
const $=s=>document.querySelector(s);
let saveData;
function pick(except){let next; do {next=answers[Math.floor(Math.random()*answers.length)]}while(next===except&&answers.length>1);return next}
function initial(){return {round:E.newRound(pick()),stats:E.emptyStats()}}
function validSave(x){
 if(!x||!x.round||!x.stats||!answers.includes(x.round.answer)||!Array.isArray(x.round.history)||x.round.history.length>6) return false;
 if(!/^[A-Z]{0,5}$/.test(x.round.draft)||!['playing','won','lost'].includes(x.round.state)||!Array.isArray(x.stats.distribution)||x.stats.distribution.length!==6) return false;
 return x.round.history.every(h=>h&&/^[A-Z]{5}$/.test(h.word)&&Array.isArray(h.result)&&h.result.length===5&&h.result.every(r=>['correct','present','absent'].includes(r)));
}
try{let d=JSON.parse(localStorage.getItem(STORAGE));saveData=validSave(d)?d:initial()}catch{saveData=initial()}
function save(){try{localStorage.setItem(STORAGE,JSON.stringify(saveData))}catch{}}
function announce(msg,type=''){const el=$('#message');el.textContent=msg;el.className=type}
function status(){const r=saveData.round;if(r.state==='won')return ['Solved in '+r.history.length+' / 6!','positive'];if(r.state==='lost')return ['The word was '+r.answer+'. Try another puzzle.','warning'];return ['Find the five-letter word.','']}
function render(revealIndex=-1){
 const {round:r}=saveData;
 board.innerHTML='';
 for(let i=0;i<30;i++){
   const row=Math.floor(i/5),col=i%5,t=document.createElement('div');t.className='tile';t.setAttribute('role','gridcell');
   const h=r.history[row];let letter='';
   if(h){letter=h.word[col];t.classList.add(h.result[col]);if(row===revealIndex){t.classList.add('reveal');t.style.animationDelay=(col*55)+'ms'}}
   else if(row===r.history.length&&r.state==='playing'){t.classList.add('current');letter=r.draft[col]||'';if(letter)t.classList.add('typed')}
   t.textContent=letter;t.setAttribute('aria-label',(letter||'Empty')+(h?', '+h.result[col]:''));board.append(t);
 }
 const states=E.keyStates(r.history);for(const b of keyboard.querySelectorAll('[data-key]')){
   b.classList.remove('correct','present','absent');if(states[b.dataset.key])b.classList.add(states[b.dataset.key]);
   if(b.dataset.key==='ENTER')b.setAttribute('aria-disabled',r.state==='playing'?'false':'true');
 }
 $('#attempts').innerHTML='<span>'+r.history.length+'/6</span>'+Array.from({length:6},(_,i)=>'<i class="'+(i<r.history.length?'used':'')+'"></i>').join('');
 $('#attempts').setAttribute('aria-label',r.history.length+' of 6 attempts used');save();
}
function press(key){
 const r=saveData.round;
 if(r.state!=='playing'){announce('Round finished. Start a new puzzle.',r.state==='won'?'positive':'warning');return}
 if(key==='ENTER'){
   const result=E.submit(r,r.draft,valid,saveData.stats);
   if(!result.ok){announce(result.reason,'warning');return}
   render(r.history.length-1);announce(...status());return;
 }
 if(key==='BACKSPACE')r.draft=r.draft.slice(0,-1);
 else if(/^[A-Z]$/.test(key)&&r.draft.length<5)r.draft+=key;
 else return;
 render();announce(...status());
}
for(const row of ['QWERTYUIOP','ASDFGHJKL','ENTER ZXCVBNM BACKSPACE']){
 const line=document.createElement('div');line.className='keyrow'; const keys=row.includes(' ')?['ENTER',...'ZXCVBNM','BACKSPACE']:[...row];
 for(const k of keys){const b=document.createElement('button');b.className='key'+(k.length>1?' special':'')+(k==='BACKSPACE'?' back':'');b.dataset.key=k;b.type='button';
 b.textContent=k==='BACKSPACE'?'⌫':k==='ENTER'?'ENTER':k;b.setAttribute('aria-label',k==='BACKSPACE'?'Delete':k==='ENTER'?'Submit guess':k);
 b.addEventListener('click',()=>press(k));line.append(b)}keyboard.append(line);
}
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return;
 let key=e.key.toUpperCase();if(key==='BACKSPACE'||key==='ENTER'||/^[A-Z]$/.test(key)){e.preventDefault();press(key)}
});
function openDialog(id){const d=document.getElementById(id);if(!d.open)d.showModal()}
for(const b of document.querySelectorAll('[data-close]'))b.addEventListener('click',()=>document.getElementById(b.dataset.close).close());
$('#helpBtn').addEventListener('click',()=>openDialog('help'));
$('#statsBtn').addEventListener('click',()=>{
 const s=saveData.stats;
 $('#statsMetrics').innerHTML=[[s.played,'Played'],[s.played?Math.round(s.won*100/s.played)+'%':'0%','Win'],[s.streak,'Streak'],[s.best,'Best']].map(([n,l])=>'<div class="metric"><strong>'+n+'</strong><span>'+l+'</span></div>').join('');
 const max=Math.max(1,...s.distribution);$('#distribution').innerHTML=s.distribution.map((n,i)=>'<div class="chartrow"><span>'+(i+1)+'</span><div class="barwrap"><div class="bar" style="width:'+Math.max(8,100*n/max)+'%">'+n+'</div></div></div>').join('');
 openDialog('statsDialog');
});
function fresh(){saveData.round=E.newRound(pick(saveData.round.answer));render();announce(...status())}
$('#newBtn').addEventListener('click',()=>{const r=saveData.round;if(r.state==='playing'&&(r.history.length||r.draft.length))openDialog('confirmNew');else fresh()});
$('#confirmBtn').addEventListener('click',()=>{$('#confirmNew').close();fresh()});
render();announce(...status());
