"""Verify routes, private loot, migration and progression on an isolated world."""
import json, os, time
from collections import deque
os.environ['YEOUL_DB']=':memory:'
import server
from public import world as w
now=time.monotonic()+100
def enter(name):
    w.users.pop(name,None)
    w.join(name,0)
    return w.users[name]
p=enter('walk')
p.update(lv=30,hp=155)
reachable={0}
for _ in w.roads:
    for z in list(reachable):reachable.update(e[2] for e in w.roads[z])
assert len(reachable)==len(w.districts)
edges=0
for z,exits in enumerate(w.roads):
    for x,y,d,u,v in exits:
        assert w.clear(d,u,v) and not w.doorway(d,u,v),(z,d,u,v)
        assert any(r[2]==z for r in w.roads[d])
        # Starting at each landing, reach every other exit without crossing an intermediate one.
        seen=set();todo=deque([(u,v)])
        while todo:
            a,b=todo.popleft()
            if (a,b) in seen:continue
            seen.add((a,b))
            for dx,dy in w.directions:
                if w.clear(d,a+dx,b+dy) and not w.doorway(d,a+dx,b+dy):
                    todo.append((a+dx,b+dy))
        for i,j,*_ in w.roads[d]:
            assert any((i-dx,j-dy) in seen for dx,dy in w.directions),(z,d,i,j)
        for face,(dx,dy) in enumerate(w.directions):
            if w.clear(z,x-dx,y-dy):
                p.update(z=z,x=x-dx,y=y-dy,move=0)
                w.act('walk',dict(a='step',dir=face),now)
                assert (p['z'],p['x'],p['y'])==(d,u,v),(z,x,y,p["z"],p["x"],p["y"],p["death"],now)
                edges+=1;break
        else:raise AssertionError((z,x,y))
print('PASS',len(reachable),'areas',edges,'directed gates and onward paths')
for z in range(6):
    old=json.loads(server.load_hero('walk'))
    old.update(version=5,z=z,x=7,y=7,coin=678)
    old.pop('bar',None)
    server.store_hero('walk',json.dumps(old))
    p=enter('walk')
    assert (p['z'],p['x'],p['y'],p['coin'])==(z,7,7,678) and len(p['bar'])==7
p.update(z=13,x=3,y=10,quest=False,shard=0)
p['arts']=[0];p['job']=1
w.act('walk',dict(a='bind',i=2,value=0),now)
p=enter('walk')
assert p['z']==13 and p['bar'][2]==0
w.drops.append(dict(owner=p['id'],x=3,y=10,z=13,money=7,goods=['달조각','두건','낡은가죽']))
def take(n):w.act('walk',dict(a='take',at=[3,10],all=True,name=n),now)
take('엽전');take('엽전')
assert p['coin']==685 and not p['shard']
take('달조각');take('달조각')
assert p['shard']==1 and len(w.drops)==1
take(None)
assert p['shard']==1 and p['owned']==[6] and not w.drops
print('PASS legacy zone positions, hotbar, per-item collection and no duplicate payment')
p.update(lv=1,xp=0,training=0)
units=0
for i in range(1,99):
    assert p['lv']==i and p['xp']==0
    n=w.table[i]['units']
    for j in range(n):
        w.grow(p,w.table[i]["normalXP"])
    units+=n
assert p['lv']==99 and not p['training']
for i in range(72000):w.grow(p,w.table[99]["normalXP"])
assert p['training']==400*w.balance['xpPerPoint']
print('PASS',units,'equivalent kills to 99 and 72000 more to 400 training points')

# Keep existing accounts on their prior loot behavior. New characters opt in.
saved=json.loads(server.load_hero('walk'))
saved.update(quest=True,z=0,x=7,y=7,slots=[1,0,0],owned=[1])
saved.pop('autoLoot',None)
server.store_hero('walk',json.dumps(saved))
p=enter('walk')
assert p['autoLoot'] and p['slots']==[1,0,0]
w.act('walk',{'a':'autoLoot'},now)
assert not enter('walk')['autoLoot']
p=enter('new')
assert not p['autoLoot']
p.update(z=25,x=25,y=6,lv=9)
boss=next(m for m in w.mobs if m.get('rat')=='거대쥐')
pots=p['pot']
assert '지킵니다' in w.act('new',{'a':'cache'},now)
p.update(x=boss['x']-1,y=boss['y'])
assert w.strike(p,boss,999,now)
assert any('거대쥐가죽' in d['goods'] for d in w.drops)
p.update(x=25,y=6)
w.act('new',{'a':'cache'},now)
p=enter('new')
w.act('new',{'a':'cache'},now)
assert p['pot']==pots+3 and p['cacheFound']
print('PASS legacy auto-loot, explicit opt-out, new game, den boss and single cache reward')

# In each direction the adjacent creature takes the same damage.
p.update(z=13,x=6,y=10,lv=1)
rat=next(m for m in w.mobs if m['z']==13)
for f,(dx,dy) in enumerate(w.directions):
    rat.update(x=6+dx,y=10+dy,hp=11)
    p.update(face=f,atk=0)
    w.act('new',{'a':'hit'},now)
    assert rat['hp']==11-w.stats(p)['power']
print('PASS four melee directions')

# A v0.80 save inside a future wall stays in the same district.
legacy=json.loads(server.load_hero('walk'))
legacy.update(z=8,x=22,y=13,bag=list(range(20)),coin=401)
legacy.pop('visited',None)
server.store_hero('legacy',json.dumps(legacy))
p=enter('legacy')
assert p['z']==8 and w.clear(8,p['x'],p['y']) and p['visited']==[8]
assert p['bag']==list(range(20))+[0]*4 and p['coin']==401
print('PASS displaced save, inventory expansion and first visit')
