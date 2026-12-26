'use strict';
// Reuse the payment calculation used by the confirmation window.
function quoteCard(card, me) {
  const pay=paymentPreview(card,me);
  const due={}, short=[];
  for(const color of GEMS){
    due[color]=Math.max(0,card.cost[color]-me.bonuses[color]);
    const unpaid=due[color]-pay.tokens[color];
    if(unpaid)short.push(GEM_LABEL[color]+' × '+unpaid);
  }
  const missing=Math.max(0,pay.gold-me.tokens.gold);
  const gold=Math.min(pay.gold,me.tokens.gold);
  const label=missing?'差 '+missing+' 枚':pay.total===0?'免付':'可买';
  const detail=(short.length?'同色缺口：'+short.join('、')+'。':'')+
    (gold?'黄金可抵 '+gold+' 枚。':'')+(missing?'还差 '+missing+' 枚。':pay.total?'可以购买。':'永久折扣已覆盖全部费用。');
  return {due,missing,label,detail,gold};
}
function priceRows(card,me){
  const q=quoteCard(card,me),cols=GEMS.filter(c=>card.cost[c]);
  function line(name,values){
    return '<span class="quote-line"><span>'+name+'</span>'+cols.map(c=>
      '<b class="price-dot gem-'+c+(values[c]?'':' covered')+'" aria-label="'+GEM_LABEL[c]+values[c]+'">'+values[c]+'</b>').join('')+'</span>';
  }
  return '<span class="quote">'+line('原价',card.cost)+line('应付',q.due)+'</span>';
}
const drawBaseCard=cardHTML;
cardHTML=function(card,opts={}){
  const art=drawBaseCard(card,opts);
  if(!card||!['board','reserved'].includes(opts.source))return art;
  const me=S.data.game.you,q=quoteCard(card,me);
  const badge='<span class="buy-state">'+q.label+'</span>';
  return art.replace('<button ','<button title="'+esc(q.detail)+'" ')
    .replace('class="card ','class="card priced '+(q.missing?'waiting':'ready')+' ')
    .replace(/<span class="card-bottom">[\s\S]*?<\/button>/,badge+priceRows(card,me)+'</button>');
};
function closedReserve(card,me,canLook){
  if(!canLook)return '<button class="backcard" disabled>已预留</button>';
  const q=quoteCard(card,me);
  return '<button class="backcard closed-reserve '+(q.missing?'':'ready')+'" data-peek="1"><span>查看</span><b>'+q.label+'</b></button>';
}
const basePriceDialog=modalHTML;
modalHTML=function(){
  let h=basePriceDialog();
  if(S.modal?.type==='card'){
    const q=quoteCard(S.modal.card,S.data.game.you);
    h=h.replace('<div class="pay-preview">','<p class="quote-note">'+esc(q.detail)+'</p><div class="pay-preview">');
  }
  return h;
};
