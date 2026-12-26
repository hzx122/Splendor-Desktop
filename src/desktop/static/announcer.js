'use strict';
(() => {
 const [mode0,level0]=window.annPrefs||[1,48];
 let mode=mode0,level=level0,seq=0,current=null,pending=[],buffers;
 const box=document.createElement('div');
 box.className='announcer';
 box.innerHTML='<label>旁白 <select aria-label="Qwen3-TTS · Uncle Fu 离线旁白模式"><option value="0">关闭</option><option value="1">精简</option><option value="2">完整</option></select></label><input aria-label="旁白音量" title="旁白音量" type="range" min="0" max="100">';
 const select=box.querySelector('select'),volume=box.querySelector('input');
 select.value=mode; volume.value=level;
 const gain=fxCtx.createGain();
 gain.connect(fxCtx.destination);
 function setVolume(){gain.gain.value=window.musicTest?0:level/100}
 setVolume();
 function persist(){hostMsg('ann:'+mode+','+level)}
 const prepared=Promise.all([fetch('/static/narration.wav').then(r=>r.arrayBuffer()).then(b=>fxCtx.decodeAudioData(b)),fetch('/static/narration.json').then(r=>r.json())]).then(v=>buffers=v).catch(()=>null);
 function interrupt(){
  if(!current)return;
  const src=current.src;
  current=null;src.onended=null;
  try{src.stop()}catch{}
 }
 function stop(){seq++;pending=[];interrupt();window.duckMusic(false)}
 function next(){
  if(current)return;
  if(!pending.length){window.duckMusic(false);return}
  const [wav,map]=buffers,item=pending.shift();
  const [offset,seconds]=map[item.key];
  const src=fxCtx.createBufferSource();
  src.buffer=wav;src.connect(gain);
  current={...item,src};
  window.duckMusic(level>0);
  src.onended=()=>{if(current?.src===src){current=null;next()}};
  src.start(fxCtx.currentTime+.035,offset,seconds);
 }
 async function say(lines,kind='move'){
  if(!mode||!lines.length)return;
  const mark=seq;
  await fxCtx.resume();
  if(!await prepared){toast('旁白素材加载失败');return}
  if(mark!==seq)return;
  const list=lines.filter(k=>buffers[1][k]);
  if(window.musicTest)window.spoken={lines,count:list.length};
  // Keep confirmed actions in order. A later click replaces only stale prompts.
  if(kind==='hint'){
   pending=pending.filter(x=>x.kind!=='hint'&&x.kind!=='turn');
   if(current?.kind==='hint'||current?.kind==='turn')interrupt();
  }else{
   pending=pending.filter(x=>x.kind==='move');
   if(current&&current.kind!=='move')interrupt();
  }
  for(const key of list){
   let type=kind;
   if(/^turn/.test(key))type='turn';
   else if(/^(bonus|spent|boughtFree|almost|stackEnd|handReady|tucked|cut)/.test(key))type='detail';
   pending.push({key,kind:type});
  }
  next();
 }
 window.voiceHint=(...keys)=>{if(mode===2)say(keys,'hint')};
 const turn=g=>'turn'+g.turn;
 select.onchange=()=>{stop();mode=+select.value;persist();if(mode)say([mode===2?'full':'brief'],'hint')};
 volume.oninput=()=>{level=+volume.value;setVolume();if(current)window.duckMusic(level>0);persist()};
 const renderTable=render;
 render=function(){renderTable();document.querySelector('.guide')?.append(box);fitBoard()};
 window.announceStart=(again=false)=>{stop();say([again?'again':'start'],'intro')};
 window.announceReturn=n=>say([n?'return'+n:'return'],'hint');
 window.announceCard=(card,source)=>{
  const me=S.data.game.you,q=quoteCard(card,me);
  const lines=[q.missing?'need'+q.missing:paymentPreview(card,me).total===0?'free':q.gold?'canGold':'can'];
  if(source==='board'&&me.reserved.length>=3)lines.push('tucked');
  if(source==='board'&&!S.data.game.bank.gold&&me.reserved.length<3)lines.push('nogo');
  window.voiceHint(...lines);
 };
 window.announceMove=(a,before,now)=>{
   const g=S.data.game,q=[],me=before.you;
   const noble=now.nobles.length>me.nobles.length;
   if(mode){
     if(a.type==='take3')q.push('take'+a.colors.map(c=>GEMS.indexOf(c)).sort().join(''));
     if(a.type==='take2')q.push('pair'+GEMS.indexOf(a.color));
     const tableCard=Object.values(before.board||{}).flat().find(c=>c&&c.id===a.card);
     if(a.type==='reserve'){
       const gold=before.bank.gold>0;
       if(a.tier)q.push('blind'+a.tier+(gold?'gold':''));
       else if(tableCard)q.push('show'+tableCard.tier+Number(gold));
       else q.push(gold?'gold':'reserve');

     }
     if(a.type==='buy'){
       const card=now.cards.find(c=>c.id===a.card);
       const prefix=me.reserved.some(c=>c.id===a.card)?'held':'buy';
       q.push(card?prefix+card.tier+'_'+card.points:'buy');
       const paid=(me.tokens?.gold||0)-(now.tokens?.gold||0);
       if(paid>0)q.push('spent'+paid);
       else if(me.tokens&&now.tokens&&Object.keys(me.tokens).every(c=>me.tokens[c]===now.tokens[c]))q.push('boughtFree');
       if(card&&GEMS.includes(card.bonus))q.push('bonus'+GEMS.indexOf(card.bonus));
     }
     if(a.returns?.length)q.push('back'+a.returns.length);
     if(a.type==='pass')q.push('pass');
     const tier=a.tier||tableCard?.tier;
     if(tier&&before.decks?.[tier]>0&&g.decks?.[tier]===0)q.push('stackEnd');
     else if(tableCard&&before.decks?.[tier]===2)q.push('cut');
     if(!g.finished&&!g.pendingNoble&&now.points===14&&me.points<14&&!g.finalRound)q.push('almost');
     if(!g.finished&&!g.pendingNoble&&now.reserved?.some(c=>me.reserved.some(prev=>prev.id===c.id)&&quoteCard(c,me).missing&&!quoteCard(c,now).missing))q.push('handReady');
   }
   if(mode===1)q.splice(1);
   if(noble)q.push('noble');
   if(g.finished){
     const seats=g.players.map((p,i)=>g.winner.ids.includes(p.id)?String(i):'').join('');
     q.push(seats.length===1?'win'+seats:seats?'tie'+seats:'tie');
   }else if(g.pendingNoble)q.push('choose');
   else{
     if(!before.finalRound&&g.finalRound)q.push('last');
     if(mode===2)q.push(turn(g));
   }
   say(mode===1?q.slice(-1):q);
 };
})();
