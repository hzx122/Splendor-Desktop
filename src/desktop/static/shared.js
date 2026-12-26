document.removeEventListener('DOMContentLoaded',init);
document.title='璀璨宝石 · 双人同屏';
const request=api;
let views=[], seats=JSON.parse(localStorage.getItem('sharedSeats')||'[]');
const style=document.createElement('style');
style.textContent=`
.game{min-height:0}.game .layout{display:grid;grid-template-columns:300px 650px 300px;gap:14px;width:1306px;padding:10px 14px}
.game .topbar{justify-content:center;padding:8px 14px;position:static}
.game .turn-pill{font-size:19px}.game .table{gap:7px;padding:10px}
.game .me-panel{padding:14px;max-height:825px;overflow:auto}
.game .me-name{font-size:22px}.game .token-pill span+span,.power-note,[data-action=open-lobby]{display:none}
.game .token-row{gap:6px;display:flex;flex-wrap:nowrap}.game .token-pill{padding:2px}
.seat{border-radius:6px;border:3px solid transparent;min-width:0}
.seat.now{border-color:#ffd889;box-shadow:0 0 24px #d4a04e55}
.seat:not(.now) .me-actions{visibility:hidden}
.game .row{margin:0}.game .shelf{padding:2px}.game .rows{gap:4px}
.game .me-section{margin-top:10px}.game .me-head{padding-bottom:6px}
.game .bank{padding:10px}.game .topbar .btn{margin-left:22px}
`;
document.head.append(style);
function fitBoard(){
 const board=document.querySelector('.game');
 if(!board)return;
 board.style.zoom=1;
 board.style.width='1306px';board.style.margin='0 auto';
 board.style.zoom=Math.min(innerWidth/1310,innerHeight/Math.max(board.scrollHeight+6,680));
}
window.addEventListener('resize',fitBoard);
const baseRender=render;
render=function(){baseRender();fitBoard()};
function seatView(v){
 let g=v.game, on=g.players[g.turn].isYou&&!g.finished;
 return '<aside class="seat '+(on?'now':'')+'">'+mePanel(g,on,!!g.pendingNoble)
 .replace('Tokens ','宝石 ').replace('Bonuses','永久折扣').replace('Buying power','购买力').replace('Reserved ','预留牌 ').replace('Your cards','已购牌').replace('Take gems','拿取宝石').replace('None yet','暂无').replace('None','暂无').replace('>pts<','>分<')+'</aside>';
}
gameScreen=function(){
 const g=S.data.game;
 return '<div class="game"><header class="topbar"><span class="brand-word">璀璨宝石</span><span class="turn-pill mine">'+(g.finished?'对局结束':'轮到 '+esc(S.name))+'</span><button class="btn ghost" onclick="document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()">全屏</button><button class="btn ghost" data-action="stop-server">结束对局</button></header><div class="layout">'+seatView(views[0])+'<main class="table" id="main">'+noblesRow(g).replace('Noble patrons','贵族').replace('3 prestige each','每位 3 分')+cardRows(g,!g.finished&&!g.pendingNoble).replaceAll('Reserve blind','盲抽预留')+bankRow(g).replace('Take gems','拿取宝石')+'</main>'+seatView(views[1])+'</div></div>';
};
async function syncViews(){
 views=await Promise.all(seats.map(async t=>(await request('/api/state?token='+encodeURIComponent(t))).state));
 const g=views[0].game;
 if(!g)throw Error('等待开局');
 const id=g.players[g.pendingNoble?.player??g.turn].id;
 const i=g.finished?0:views.findIndex(v=>v.game.players.some(p=>p.isYou&&p.id===id));
 S.data=views[i]; S.token=seats[i]; S.name=S.data.game.players.find(p=>p.isYou).name;
}
api=async function(path,body){
 if(path==='/api/shutdown')body.token=seats[0];
 const result=await request(path,body);
 if(path==='/api/action'||path==='/api/play-again')await syncViews();
 return result;
};
async function beginShared(){
 try{
   for(let i=0;i<2;i++){
     const r=await request('/api/join',{token:seats[i]||'',name:'玩家'+(i?'二':'一')});
     seats[i]=r.token;localStorage.setItem('sharedSeats',JSON.stringify(seats));
   }
   const d=await request('/api/state?token='+seats[0]);
   if(d.state.phase==='lobby')await request('/api/start',{token:seats[0]});
   await syncViews();render();
 }catch(e){document.querySelector('#app').textContent='无法开局，请刷新页面。'+e.message;}
}
beginShared();
Object.assign(GEM_LABEL,{diamond:'钻石',sapphire:'蓝宝石',emerald:'绿宝石',ruby:'红宝石',onyx:'玛瑙',gold:'黄金'});
const dialogOriginal=modalHTML;
modalHTML=function(){
 return dialogOriginal().replaceAll('Cancel','取消').replaceAll('Take gems','拿取宝石').replaceAll('Take 2','拿两枚').replace(/Take (\d) different/g,'拿取 $1 种宝石').replace('Select up to 3 different colors, or take 2 of one color.','选取最多三种不同颜色，或直接拿两枚同色宝石。').replace('>Buy<','>购买<').replace('>Reserve <','>预留 <').replace('You pay','需要支付').replace('Nothing — your bonuses cover it.','已有折扣足够，无需支付。').replaceAll('Reserve blind','盲抽预留').replaceAll('Choose a noble','选择贵族').replace('>Choose<','>选择<').replaceAll('Stop server','结束对局').replace('Gold covers the shortfall.','黄金补足差额。');
};
const originalBank=bankRow;
bankRow=g=>originalBank(g).replace('The bank','宝石池').replace('Gold is wild','黄金可代替任意颜色');
const originalEnd=gameOverHTML;
gameOverHTML=g=>originalEnd(g).replace('Play again','再来一局').replace('Game over','对局结束').replace(' wins',' 获胜');
document.fonts?.ready.then(fitBoard);
const hostMsg=s=>window.chrome.webview.postMessage(s);
window.addEventListener('keydown',e=>{
 if(e.key==='F11'){e.preventDefault();hostMsg('full')}
 if(e.key==='Escape'&&!S.modal)hostMsg('esc')
},true);
const screenOriginal=gameScreen;
gameScreen=()=>screenOriginal().replace(/onclick="[^"]+"/,'onclick="hostMsg(&quot;full&quot;)"').replace('>全屏<','>切换全屏<').replace('>结束对局<','>退出游戏<');
stopServer=async()=>hostMsg('exit');
const oldCard=cardHTML, oldNoble=nobleHTML;
cardHTML=(c,o)=>c?oldCard(c,o).replace('<button ','<button style="--x:'+GEMS.indexOf(c.bonus)*25+'%;--y:'+((c.tier-1)*33.333)+'%" '):oldCard(c,o);
nobleHTML=n=>oldNoble(n).replace('class="noble"','class="noble" style="--x:'+((S.data?.game?.nobles?.findIndex(a=>a.id===n.id)??0)*25)+'%;--y:100%"');
const skin=document.createElement('link');skin.rel='stylesheet';skin.href='/static/desk.css';skin.onload=fitBoard;document.head.append(skin);
document.addEventListener('click',e=>{
 if(!S.busy&&!S.modal&&S.data?.game&&!S.data.game.finished&&e.target.closest('.bank-token:not(.empty)'))document.querySelector('.seat.now [data-action="take-gems"]:enabled')?.click();
});
