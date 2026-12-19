"""v0.88 offline invariants. Never use a live DB."""
import os,time,json
from unittest.mock import patch
os.environ['YEOUL_DB']=':memory:'
import server
w=server.world
for token in ('a','b'):w.join(token,0)
a,b=w.users.values()
for p in [a,b]:p.update(z=10,x=14,y=9,last=time.monotonic(),coin=100000,lv=30,job=1,stones=1000)
a['kit']=[w.instance('1-0-1')]
b['kit']=[w.instance('2-1-1')]
a['bag'][0]=8
def action(token,act,**kw):
    return w.act(token,dict(a=act,**kw),time.monotonic())
def tx(token,op,**kw):
    deal=w.trades.get(token,{})
    return action(token,'trade',op=op,id=deal.get('id'),rev=deal.get('rev'),**kw)
def begin():
    assert not w.trades
    tx('a','ask',peer=b['id'])
    tx('b','accept')
    assert w.trades['a']['accepted']
    tx('a','item',uid=a['kit'][0]['uid'])
def finish():
    tx('a','approve')
    return tx('b','approve')

ring=a['kit'][0]
uid=ring['uid']
with patch.object(w.secrets,'randbelow',return_value=0):
    for _ in range(10):action('a','kit',op='upgrade',uid=uid)
assert ring['plus']==10
cash=a['coin'];action('a','kit',op='upgrade',uid=uid)
assert a['coin']==cash
with patch.object(w.secrets,'randbelow',return_value=99):
    ring['plus']=7
    action('a','kit',op='upgrade',uid=uid)
    assert ring['plus']==6
    action('a','kit',op='upgrade',uid=uid)
    assert ring['plus']==6
print('PASS +10 cap, failure, downgrade, retention')
for _ in range(7):action('a','stash',op='expand')
assert a['capacity']==160 and a['coin']==cash-720-490-3000
for bad in [-1,0,1.2,True,10000000000]:action('a','stash',op='deposit',n=bad)
assert not a['bank']
action('a','stash',op='deposit',n=200)
action('a','stash',op='withdraw',n=25)
action('a','stash',op='put',uid=uid)
action('a','stash',op='put',uid=uid)
assert a['vault']==[ring] and not a['kit'] and a['bank']==175
w.disconnect('a',w.users.pop('a'))
w.join('a',0)
a=w.users['a'];a['last']=time.monotonic()
assert a['vault']==[ring] and a['bank']==175
action('a','stash',op='get',uid=uid)
assert a['kit']==[ring] and not a['vault']
print('PASS storage cap, invalid amounts, cash, UID, durability, upgrade, reconnect')
begin()
r=w.trades['a']
stale=dict(id=r['id'],rev=r['rev'])
tx('a','approve');tx('b','coin',n=31)
assert not any(r['ok'])
action('a','trade',op='approve',**stale)
assert not any(r['ok'])
tx('a','goods',k=0,n=4)
tx('b','item',uid=b['kit'][0]['uid'])
saved=sum(p['coin'] for p in (a,b))
tx('b','item',uid=b['kit'][0]['uid'])
assert finish()=='거래 완료'
assert not a['kit'] and ring in b['kit'] and b['bag'][0]==4 and a['bag'][0]==4
assert sum(p['coin'] for p in (a,b))==saved
action('b','trade',op='approve',id=r['id'],rev=r['rev'])
assert server.db.execute('SELECT COUNT(*) FROM trade_log').fetchone()[0]==1
for t in 'ab':assert json.loads(server.load_hero(t))['kit']==w.users[t]['kit']
for t in 'ab':
    server.sessions[t]=(t,time.monotonic()+60)
    entry=server.command(t,dict(a='history'))['me']['history'][0]
    assert entry[1 if t=='a' else 2]['goods']=={'0':4}
    assert 'uid' not in json.dumps(entry)
print('PASS revised offer, stale approval, bilateral settlement, receipt, replay')
a['kit']=[w.instance('1-0-1')]
begin();a['kit'][0]['life']=80
assert finish()=='거래 취소'
b['kit']+=[w.instance('z13') for _ in range(32-len(b['kit']))]
begin();assert finish()=='거래 취소'
b['kit'].pop()
begin();b['x']=19;assert not w.current('a',time.monotonic());b['x']=14
begin();w.disconnect('b',b);assert not w.trades
begin();a['last']-=10;assert not w.current('b',time.monotonic());a['last']=time.monotonic()
print('PASS changed item, full bag, moving away, disconnect and timeout')
begin()
server.db.execute("CREATE TRIGGER abort_second BEFORE INSERT ON hero WHEN NEW.token='b' BEGIN SELECT RAISE(ABORT,'test'); END")
prev=[server.load_hero(t) for t in 'ab']
assert finish()=='거래 저장 실패'
assert prev==[server.load_hero(t) for t in 'ab'] and len(a['kit'])==1 and len(b['kit'])==31
assert server.db.execute('SELECT COUNT(*) FROM trade_log').fetchone()[0]==1
print('PASS second write failure rolls back both inventories and receipt')
server.db.execute('DROP TRIGGER abort_second')
a.update(z=11,x=14,y=9)
a['bag'][9]=2
action('a','make',key='work-ring');action('a','make',key='stone')
assert a['bag'][9]==0 and a['bag'][0]==0 and a['kit'][-1]['key']=='work-ring'
a.update(z=12);a['bag'][7]=2
action('a','make',key='tea')
assert a['bag'][7]==0 and a['med'][0]==1
assert all(r['sell']<=r['recipe'][2] for r in w.catalog.values() if r['recipe'])
print('PASS recipes and resale ceiling')

# Load a pre-v0.88 row with an equipped item and no vault fields.
old=json.loads(w.serialize(a))
for key in ('stones','vault','capacity','bank','stored'):old.pop(key)
old.update(z=32,x=28,y=7,stamps=2,name='나루시험')
old['wear'][7]=old['kit'][-1]['uid']
server.store_hero('legacy',json.dumps(old))
w.join('legacy',0)
loaded=w.users['legacy']
assert loaded['z']==32 and w.clear(32,loaded['x'],loaded['y'])
assert all(loaded[k]==old[k] for k in ('kit','wear','stamps','lv','coin','xp','job','design'))
assert not loaded['vault'] and loaded['capacity']==64 and loaded['bank']==loaded['stones']==0
print('PASS legacy save, equipment UID, blocked camp tile and empty vault')

chief=next(m for m in w.mobs if m.get('role')=='두령')
now=time.monotonic()
chief.update(hp=1,engaged=True,lastSeen=now)
w.camp_turn(chief,now+17,None)
assert chief['hp']==1
w.camp_turn(chief,now+19,None)
assert chief['hp']==chief['maxhp'] and not chief.get('engaged')
print('PASS no regen during grace period, reset after arena abandoned')

w.join('craft',0)
hero=w.users['craft']
hero.update(z=10,x=14,y=9,job=1,lv=30,stamps=5,coin=1500)
hero['bag'][22]=30;hero['bag'][6]=20
for n in (0,-1,True,0.5,31):
    action('craft','stash',op='putGoods',i=22,n=n)
assert not hero['stored']
action('craft','stash',op='putGoods',i=22,n=30)
w.disconnect('craft',w.users.pop('craft'))
w.join('craft',0);hero=w.users['craft']
assert hero['stored']=={'22':30} and not hero['bag'][22]
hero.update(z=11,x=14,y=9)
action('craft','make',key='chief-cloak')
assert hero['stamps']==5 and hero['coin']==1500
hero.update(z=10)
for _ in range(2):action('craft','stash',op='getGoods',i=22,n=30)
assert hero['bag'][22]==30 and not hero['stored']
hero.update(z=11)
for _ in range(2):action('craft','make',key='chief-cloak')
assert not (hero['stamps'] or hero['coin'] or hero['bag'][6] or hero['bag'][22])
assert len(hero['kit'])==1
action('craft','kit',op='wear',uid=hero['kit'][0]['uid'])
w.disconnect('craft',w.users.pop('craft'))
w.join('craft',0)
assert w.view(w.users['craft'],time.monotonic())['finery']==[2,0]
print('PASS persisted materials, atomic recipe, duplicate attempts and public cloak')
