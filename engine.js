(function(root,factory){
 const api=factory(); if(typeof module==='object'&&module.exports) module.exports=api; else root.WordEngine=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const RANK={absent:1,present:2,correct:3};
 function score(guess,answer){
   if(!/^[A-Z]{5}$/.test(guess)||!/^[A-Z]{5}$/.test(answer)) throw Error('Expected five letters');
   const result=Array(5).fill('absent'), remaining={};
   for(let i=0;i<5;i++){
     if(guess[i]===answer[i]) result[i]='correct';
     else remaining[answer[i]]=(remaining[answer[i]]||0)+1;
   }
   for(let i=0;i<5;i++) if(result[i]!=='correct' && remaining[guess[i]]>0){
     result[i]='present'; remaining[guess[i]]--;
   }
   return result;
 }
 function keyStates(history){
   const states={};
   for(const row of history) row.result.forEach((state,i)=>{
     const l=row.word[i]; if(!states[l]||RANK[state]>RANK[states[l]]) states[l]=state;
   });
   return states;
 }
 function emptyStats(){return {played:0,won:0,streak:0,best:0,distribution:[0,0,0,0,0,0]}}
 function newRound(answer){return {answer,history:[],draft:'',state:'playing',statsRecorded:false}}
 function submit(round,word,valid,stats){
   if(round.state!=='playing') return {ok:false,reason:'Round complete'};
   word=word.toUpperCase();
   if(!/^[A-Z]{5}$/.test(word)) return {ok:false,reason:'Enter five letters'};
   if(!valid.has(word)) return {ok:false,reason:'Not in the word list'};
   const result=score(word,round.answer);
   round.history.push({word,result});round.draft='';
   if(word===round.answer) round.state='won';
   else if(round.history.length>=6) round.state='lost';
   if(round.state!=='playing'&&!round.statsRecorded){
     stats.played++; if(round.state==='won'){
       stats.won++;stats.streak++;stats.best=Math.max(stats.best,stats.streak);stats.distribution[round.history.length-1]++;
     }else stats.streak=0;
     round.statsRecorded=true;
   }
   return {ok:true,result};
 }
 return {score,keyStates,emptyStats,newRound,submit};
});
