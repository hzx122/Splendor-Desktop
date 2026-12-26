const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync('desktop/static/'+name+'.js','utf8');
const pieces=read('ui-parts');
const helpers=pieces.slice(pieces.indexOf('function paymentPreview'),pieces.indexOf('function reserveBlindModal'));
const quotes=read('prices').split('const drawBaseCard')[0];
const GEMS=['diamond','sapphire','emerald','ruby','onyx'];
const ctx={GEMS,GEM_LABEL:Object.fromEntries(GEMS.map(c=>[c,c]))};
vm.runInNewContext(helpers+'\n'+quotes,ctx);
const cards=JSON.parse(fs.readFileSync(0,'utf8'));
for(const card of cards) for(let i=0;i<100;i++){
 const me={tokens:{gold:i%5},bonuses:{}};
 let diff=-me.tokens.gold;
 for(const [j,c] of GEMS.entries()){
  me.bonuses[c]=(i+j*2)%6;me.tokens[c]=(i*3+j)%4;
  diff+=Math.max(0,card.cost[c]-me.bonuses[c]-me.tokens[c]);
 }
 const q=ctx.quoteCard(card,me);
 assert.equal(q.missing,Math.max(0,diff));
 for(const c of GEMS)assert.equal(q.due[c],Math.max(0,card.cost[c]-me.bonuses[c]));
 assert.equal(ctx.priceRows(card,me).match(/quote-line/g).length,2);
}
console.log(cards.length*100,'price checks passed');
