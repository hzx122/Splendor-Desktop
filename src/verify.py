import random, copy
from game import Game, GameError, token_total
from data import COLORS, CARDS
def table(n=2,seed=1):
    return Game([dict(name=str(i), id=i) for i in range(n)], random.Random(seed))
def bad(g,a):
    before=copy.deepcopy(g.to_state(g.turn))
    try:g.act(g.turn,a)
    except GameError:assert before==g.to_state(g.turn)
    else:raise AssertionError(a)
def give(g,c,n):
    g.bank[c]-=n
    g.players[g.turn]['tokens'][c]+=n
def full():
    g=table()
    for c in COLORS:give(g,c,2)
    return g
for n in (2,3,4):
    g=table(n)
    assert len(g.nobles)==n+1 and g.bank['gold']==5 and all(g.bank[c]==[4,5,7][n-2] for c in COLORS)
    assert g.turn==0 and all(len(b)==4 for b in g.board.values())
    bad(g,dict(type='take3',colors=COLORS[:2]))
    bad(g,dict(type='take3',colors=['gold']+COLORS[:2]))
    g.act(0,dict(type='take3',colors=COLORS[:3]))
    assert g.turn==1
g=table()
for c in COLORS[2:]:g.bank[c]=0
g.act(0,dict(type='take3',colors=COLORS[:2]))
g=full()
a=dict(type='take3',colors=COLORS[:3])
bad(g,a)
bad(g,dict(**a,returns=['gold']*3))
g.act(0,dict(**a,returns=[COLORS[3],COLORS[4],COLORS[0]]))
assert token_total(g.players[0])==10 and g.turn==1
g=full()
g.act(0,dict(type='reserve',tier=1,returns=['ruby']))
assert g.players[0]['tokens']['gold']==1 and token_total(g.players[0])==10
g=table()
g.act(0,dict(type='take2',color='ruby'))
bad(g,dict(type='take2',color='ruby'))
g=table()
g.players[0]['reserved']=[0]
g._finish()
assert len(g.winner['ids'])==2
g=table()
g.players[0]['cards']=[next(c['id'] for c in CARDS if c['points']==0)]
g._finish()
assert g.winner['ids']==[1]
for n in (2,3,4):
 for seed in range(20):
    g=table(n,seed)
    rng=random.Random(seed)
    turns=[0]*n
    for step in range(1200):
        if g.finished:break
        i=g.turn
        p=g.players[i]
        if g.pending_noble:
            g.act(i,dict(type='choose_noble',noble=g.pending_noble['options'][0]))
            continue
        turns[i]+=1
        cards=[x for row in g.board.values() for x in row if x!=None]
        buy=[x for x in cards+p['reserved'] if g._payment(p,CARDS[x]['cost'])]
        avail=[c for c in COLORS if g.bank[c]]
        doubles=[c for c in avail if g.bank[c]>=4]
        if buy and rng.random()<.9:
            a=dict(type='buy',card=rng.choice(buy));inc=[]
        elif len(p['reserved'])<3 and (rng.random()<.16 or not avail):
            a=dict(type='reserve',card=rng.choice(cards));inc=['gold'] if g.bank['gold'] else []
        elif doubles and rng.random()<.25:
            c=rng.choice(doubles);a=dict(type='take2',color=c);inc=[c,c]
        elif avail:
            inc=rng.sample(avail,min(3,len(avail)));a=dict(type='take3',colors=inc)
        elif buy:a=dict(type='buy',card=buy[0]);inc=[]
        else:a=dict(type='pass');inc=[]
        held=[c for c,v in p['tokens'].items() for _ in range(v)]+inc
        a['returns']=rng.sample(held,max(0,len(held)-10))
        g.act(i,a)
        assert token_total(p)<=10
        for c,v in g.bank.items():assert v>=0 and v+sum(q['tokens'][c] for q in g.players)==(5 if c=='gold' else [4,5,7][n-2])
    assert g.finished and len(set(turns))==1 and g.scores[0]['points']>=15,(n,seed,turns)
print('OK: edge cases, 60 complete games, token conservation and equal turns')
