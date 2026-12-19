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
p.update(lv=20,hp=155)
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
        w.grow(p,w.reward(dict(lv=i,k=0),p,1)[0])
    units+=n
assert p['lv']==99 and not p['training']
for i in range(72000):w.grow(p,w.reward(dict(lv=99,k=0),p,1)[0])
assert p['training']==400*w.balance['xpPerPoint']
print('PASS',units,'equivalent kills to 99 and 72000 more to 400 training points')
