const fs=require('fs'),vm=require('vm'),assert=require('assert');
const dir='desktop/static/',bank=JSON.parse(fs.readFileSync(dir+'narration.json')),seen=new Set();
const select={},volume={},g={turn:0,players:[0,1,2,3].map(id=>({id}))};
const ctx={window:{musicTest:true,duckMusic(){},annPrefs:[2,70]},document:{createElement(){return {querySelector(s){return s==='select'?select:volume}}}},S:{data:{game:g}},GEMS:['diamond','sapphire','emerald','ruby','onyx'],render(){},hostMsg(){},fxCtx:{currentTime:0,createGain(){return {gain:{},connect(){}}},resume(){},decodeAudioData(){},createBufferSource(){return {connect(){},start(){},stop(){}}}},fetch:async()=>({arrayBuffer(){},json(){return bank}})};
vm.runInNewContext(fs.readFileSync(dir+'announcer.js','utf8'),ctx);
const voice=ctx.window;
async function test(key,fn){voice.spoken=null;fn();await new Promise(r=>setImmediate(r));assert(voice.spoken.lines.includes(key),key);assert.equal(voice.spoken.lines.length,voice.spoken.count);for(const s of voice.spoken.lines)seen.add(s)}
(async()=>{
const b={bank:{gold:0},you:{nobles:[],reserved:[]}},me={nobles:[],cards:[]};
function act(k,type,data={}){return test(k,()=>voice.announceMove({type,...data},b,me))}
for(const key of Object.keys(bank).slice(0,85)){
 g.finished=false;g.pendingNoble=false;g.finalRound=false;me.nobles=[];me.cards=[];b.you.reserved=[];b.bank.gold=0;
 if(key==='start'||key==='again')await test(key,()=>voice.announceStart(key==='again'));
 else if(key.startsWith('return'))await test(key,()=>voice.announceReturn(+key.slice(6)));
 else if(key.startsWith('take'))await act(key,'take3',{colors:key.slice(4).split('').reverse().map(i=>ctx.GEMS[i])});
 else if(key.startsWith('pair'))await act(key,'take2',{color:ctx.GEMS[key[4]]});
 else if(key.startsWith('turn')){g.turn=+key[4];await act(key,'pass')}
 else if(key==='reserve'||key==='gold'||key.startsWith('blind')){b.bank.gold=+key.endsWith('gold');await act(key,'reserve',{tier:key.startsWith('blind')?+key[5]:undefined})}
 else if(key.startsWith('buy')||key.startsWith('held')){if(key!=='buy')me.cards=[{id:1,tier:+key.at(-3),points:+key.at(-1)}];if(key.startsWith('held'))b.you.reserved=[{id:1}];await act(key,'buy',{card:1})}
 else if(key==='pass')await act(key,'pass');
 else if(key==='noble'){me.nobles=[1];await act(key,'choose_noble')}
 else if(key==='choose'){g.pendingNoble=true;await act(key,'buy')}
 else if(key==='last'){g.finalRound=true;await act(key,'buy')}
 else if(key.startsWith('tie')||key.startsWith('win')){g.finished=true;g.winner={ids:key.slice(3).split('').map(Number)};await act(key,'buy')}
}
for(const key of Object.keys(bank).slice(85))await test(key,()=>voice.voiceHint(key));
assert.equal(seen.size,Object.keys(bank).length);
Object.assign(g,{finished:false,pendingNoble:false,finalRound:false,turn:1,bank:{gold:1}});
const card={id:42,tier:2,points:2,bonus:'ruby'};
b.you=g.you={tokens:{gold:2},nobles:[],reserved:[]};b.bank.gold=1;
b.board={2:[card]};me.cards=[card];me.tokens={gold:1};me.nobles=[];
ctx.quoteCard=()=>({missing:3});
await test('need3',()=>voice.announceCard(card,'board'));
await act('show21','reserve',{card:42});
await act('back2','take2',{color:'ruby',returns:['ruby','ruby']});
me.nobles=[1];
await act('bonus3','buy',{card:42});
assert.deepEqual([...voice.spoken.lines],['buy2_2','spent1','bonus3','noble','turn1']);
g.finished=true;g.winner={ids:[0]};
await act('win0','buy',{card:42});
assert.deepEqual([...voice.spoken.lines],['buy2_2','spent1','bonus3','noble','win0']);
select.value='1';select.onchange();await new Promise(r=>setImmediate(r));
g.finished=false;me.nobles=[];voice.spoken=null;
voice.voiceHint('pick');await new Promise(r=>setImmediate(r));assert.equal(voice.spoken,null);
await act('buy2_2','buy',{card:42});assert.equal(voice.spoken.count,1);
await act('show21','reserve',{card:42});assert.equal(voice.spoken.count,1);
g.finished=true;await act('win0','buy',{card:42});assert.equal(voice.spoken.count,1);
select.value='0';select.onchange();voice.spoken=null;voice.voiceHint('pick');await new Promise(r=>setImmediate(r));assert.equal(voice.spoken,null);
console.log('Verified all '+seen.size+' voice keys and multi-event ordering');
})()
