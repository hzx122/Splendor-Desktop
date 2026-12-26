'use strict';
let peek=false, expanded=-1, hints=true, sound=true, motion=true, starting=false;
const colors=[...GEMS,'gold'];
const fxCtx=new AudioContext();
let samples;
fetch('/static/foley.wav').then(r=>r.arrayBuffer()).then(b=>fxCtx.decodeAudioData(b)).then(b=>samples=b).catch(()=>{sound=false});
const cues={take3:[0,.47,.45],take2:[0,.47,.45],reserve:[1.48,.35,1],buy:[2.88,.47,.4],noble:[4.39,.96,.85],shuffle:[5.88,.48,1.2],tap:[7.47,.18,.36]};
function cue(id,delay=0,rate=1){
 if(!sound||!samples)return;
 if(fxCtx.state==='suspended')fxCtx.resume();
 const [start,len,amp]=cues[id],src=fxCtx.createBufferSource(),gain=fxCtx.createGain();
 src.buffer=samples;src.playbackRate.value=rate;gain.gain.value=window.musicTest?0:amp*.45;
 src.connect(gain).connect(fxCtx.destination);src.start(fxCtx.currentTime+delay,start,len);
}
function chooseSeats(){
 $('#app').innerHTML='<div class="welcome"><div class="portraits">'+[0,1,2].map(i=>'<i style="background-position:'+i*25+'% 100%"></i>').join('')+'</div><h1>璀璨宝石</h1><p>选择同屏人数</p><section>'+[2,3,4].map(n=>'<button data-count="'+n+'">'+n+' 人</button>').join('')+'</section><p>最年轻的玩家坐一号位，按顺时针顺序入座。</p><small>每回合选一项　·　拿宝石、预留或购买　·　达到 15 分后打完本轮</small><br><button class="quit" onclick="hostMsg(\'exit\')">退出游戏</button></div>';
}
async function launchSeats(n){
 if(starting)return;starting=true;seats=seats.slice(0,n);cue('shuffle');sessionStorage.setItem('count',n);
 await beginShared(n);if(S.data?.game)announceStart();
}
function roster(g){
 return '<section class="roster"><h2>玩家席位 <small>点击展开</small></h2>'+g.players.map((p,i)=>{
 const open=expanded===i;
 return '<article class="'+(i===g.turn?'active':'')+'"><button data-expand="'+i+'" aria-expanded="'+open+'"><strong>'+p.name+(i===0?' · 先手':'')+'</strong><b>'+p.points+' 分 '+(open?'−':'+')+'</b></button><div class="totals">'+colors.map(c=>'<span class="token-dot gem-'+c+'" title="'+GEM_LABEL[c]+'">'+p.tokens[c]+'</span>').join('')+'</div><small>已购 '+p.cardCount+'　预留 '+p.reservedCount+'　贵族 '+p.nobles.length+'</small>'+(open?'<div class="public"><p>永久折扣</p>'+GEMS.map(c=>bonusPill(c,p.bonuses[c])).join('')+'<p>已购卡牌</p>'+ (views[i].game.you.cards.map(c=>cardHTML(c,{source:'owned',mini:true,disabled:true})).join('')||'暂无')+'</div>':'')+'</article>';
 }).join('')+'</section>';
}
const oldScreen=gameScreen;
gameScreen=function(){
 const g=S.data.game;
 let h=oldScreen();
 if(views.length>2){
   const a=h.indexOf('<aside'),b=h.indexOf('<main'),c=h.indexOf('</main>')+7;
   h=h.slice(0,a)+roster(g)+h.slice(b,c)+seatView(S.data)+'</div></div>';
 }
 const advice=g.pendingNoble?'任选一位贵族，领完后自动换手。':g.finalRound?'最后一轮 · 所有人行动次数相同后结算。':'每回合选一项：拿宝石、预留或购买。应付已扣永久折扣，差额已算黄金。';
 const tools='<div class="guide"><span>'+(hints||g.finalRound||g.pendingNoble?advice:'')+'</span>'+[['hints','提示',hints],['sound','音效',sound],['motion','动效',motion]].map(([k,v,on])=>'<button data-pref="'+k+'" aria-pressed="'+on+'">'+v+' '+(on?'开':'关')+'</button>').join('')+'</div>';
  if(g.you.reserved.length>=3)h=h.replaceAll('data-action="reserve-blind"', 'disabled title="已预留三张" data-action="reserve-blind"');

 return h.replace('</header>','</header>'+tools).replace('>Pass<','>跳过<').replaceAll('>已预留<','>预留<');
};
const prevModal=modalHTML;
modalHTML=function(){
 const m=S.modal;
 if(m.type==='return'){
  const left=m.need-m.out.length;
  return '<div class="modal-backdrop"><section class="modal paper"><h2>选择退还的宝石</h2><p>拿取后共 '+(10+m.need)+' 枚，还需退 '+left+' 枚。也可退回刚拿到的宝石。</p>'+colors.map(c=>{
   let n=m.out.filter(x=>x===c).length;
   return '<div class="refund"><i class="token-dot gem-'+c+'">'+(m.held[c]-n)+'</i>'+GEM_LABEL[c]+'<button data-minus="'+c+'" '+(!n?'disabled':'')+'>−</button><b>'+n+'</b><button data-plus="'+c+'" '+(!left||m.held[c]===n?'disabled':'')+'>＋</button></div>';
  }).join('')+'<div class="modal-actions"><button class="btn" data-done '+(left?'disabled':'')+'>退还并换手</button><button class="btn ghost" data-action="close-modal">取消本次操作</button></div></section></div>';
 }
 let h=prevModal();
 if(m.type==='gems'){
 const full=GEMS.filter(c=>S.data.game.bank[c]).length>=3;
 h=h.replace('选取最多三种不同颜色，或直接拿两枚同色宝石。',full?'选满三种不同色，或直接拿两枚同色（库存至少 4 枚）。':'库存不足三色，可选一或两种不同颜色。').replace('拿取宝石</h2>','拿取宝石 · 确认后换手</h2>');
 }
 if(m.type==='card'){if(m.source==='board'&&S.data.game.you.reserved.length>=3)h=h.replace('需要支付','已预留三张，须先购买一张预留牌才能再预留。需要支付');
  const me=S.data.game.you,p=paymentPreview(m.card,me),extra=me.tokens.gold-p.gold;
  if(extra>0&&p.total>p.gold){
   const w=m.wild||[];
   h=h.replace('<div class="modal-actions">','<div class="wild">另用黄金替换 '+w.length+' 枚 · 余 '+(extra-w.length)+' 枚<br>'+GEMS.filter(c=>p.tokens[c]).map(c=>'<button data-wild="'+c+'" '+(w.length>=extra||w.filter(x=>x===c).length>=p.tokens[c]?'disabled':'')+'>'+GEM_LABEL[c]+' × '+w.filter(x=>x===c).length+'</button>').join('')+'<button data-wild="reset">重置</button></div><div class="modal-actions">');
  }
 }
 if(m.type==='reserve-blind'&&!S.data.game.bank.gold)h=h.replace('如有黄金，再拿取一枚。','黄金已取完，仍可预留。');
 return h;
};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(b?.dataset.count){launchSeats(Number(b.dataset.count));return}
 if(!S.data?.game||S.busy)return;
 const d=b?.dataset||{},m=S.modal;
 if(d.pref){
  if(d.pref==='hints')hints=!hints;if(d.pref==='sound')sound=!sound;if(d.pref==='motion')motion=!motion;voiceHint(d.pref+Number({motion,hints,sound}[d.pref]));
  render();
 }else if(d.expand!==undefined){expanded=expanded===+d.expand?-1:+d.expand;voiceHint(expanded<0?'collapse':'view'+expanded);render()}
 else if(d.peek){peek=!peek;voiceHint(peek?'peek':'hide');render()}
 else if(d.wild&&m){if(d.wild==='reset')m.wild=[];else(m.wild??=[]).push(d.wild);voiceHint(d.wild==='reset'?'wildReset':'wild'+GEMS.indexOf(d.wild));render()}
 else if(d.plus&&m){m.out.push(d.plus);voiceHint('out'+colors.indexOf(d.plus),...(m.out.length===m.need?['refundOK']:[]));render()}
 else if(d.minus&&m){m.out.splice(m.out.indexOf(d.minus),1);voiceHint('refundUndo');render()}
 else if(d.done!==undefined&&m){sendAction({...m.action,returns:m.out});return}
 else if(!m&&!S.data.game.finished&&e.target.closest('.bank-token:not(.empty)'))$('.seat.now [data-action="take-gems"]:enabled')?.click();
 if(d.action==='close-modal')peek=false;
},true);
function rect(sel){return document.querySelector(sel)?.getBoundingClientRect()}
function fly(from,to,c,delay=0){
 if(!motion||!from||!to)return;
 const el=document.createElement('i'),tile=c==='tile'||c==='noble';
 el.className='flight '+(tile?'paperflight':'gem-'+c);
 if(tile)el.textContent=c==='noble'?'♛':'♦';
 const x=to.x+to.width/2-from.x-from.width/2,y=to.y+to.height/2-from.y-from.height/2;
 Object.assign(el.style,{left:from.x+from.width/2+'px',top:from.y+from.height/2+'px'});
 document.body.append(el);
 const frames=Array.from({length:21},(_,i)=>{let t=i/20;return{transform:'translate(-50%,-50%) translate('+x*t+'px,'+(y*t-300*t*(1-t))+'px) rotate('+(tile?-20:350)*t+'deg) scale('+(1-.4*t)+')',opacity:Math.min(1,(1-t)*6)}});
 el.animate(frames,{duration:360,delay,fill:'both'}).onfinish=()=>el.remove();
}
const bankRect=c=>rect('.coin.gem-'+c);
sendAction=async function(a){
 if(S.busy)return;
 const g=S.data.game,me=g.you,idx=g.turn,from=rect('.seat.now .me-head'),card=rect('.game [data-card="'+a.card+'"]')||rect('.deck-btn[data-tier="'+a.tier+'"]');
 const additions=a.type==='take3'?a.colors:a.type==='take2'?[a.color,a.color]:a.type==='reserve'&&g.bank.gold?['gold']:[];
 let held={...me.tokens};additions.forEach(c=>held[c]++);
 if(!a.returns&&tokenCount(held)>10){S.modal={type:'return',held,action:a,need:tokenCount(held)-10,out:[]};render();announceReturn(S.modal.need);return}
 if(a.type==='buy')a.wild=S.modal?.wild||[];
 S.busy=true;
 try{
  await api('/api/action',{token:S.token,action:a});
  S.modal=null;S.selection=[];peek=false;render();
  const now=views[idx].game.you;announceMove(a,g,now);
  const dest=views.length===2?from:rect('.roster article:nth-of-type('+(idx+1)+')');
  cue(a.type==='choose_noble'?'noble':a.type==='pass'?'tap':a.type);
  additions.forEach((c,i)=>fly(bankRect(c),dest,c,i*50));
  if(a.type==='reserve'||a.type==='buy')fly(card,dest,'tile');
  if(a.type==='buy')colors.forEach(c=>{for(let i=0;i<me.tokens[c]-now.tokens[c];i++)fly(from,bankRect(c),c,i*28)});
  if(a.returns?.length){a.returns.forEach((c,i)=>fly(dest,bankRect(c),c,180+i*40))}
  if(now.nobles.length>me.nobles.length){if(a.type!=='choose_noble')cue('noble',.16);fly(rect('.nobles'),dest,'noble',130)}
  if(S.data.game.finished&&now.nobles.length===me.nobles.length)cue('noble',.45,1.18);
  if(motion)$('.turn-pill')?.animate([{transform:'scale(.94)'},{transform:'scale(1.05)'},{transform:'none'}],300);
 }catch(e){voiceHint('failed');toast(e.message)}finally{S.busy=false}
};
const oldPost=post;
post=async function(path){peek=false;expanded=-1;await oldPost(path);cue('shuffle');if(!S.data.game.finished)announceStart(true)};
const count=Number(sessionStorage.getItem('count'));
if(!window.musicTest&&[2,3,4].includes(count))launchSeats(count);else chooseSeats();
