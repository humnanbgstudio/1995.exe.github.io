"""Local deterministic field, migration and progression assertions."""
import os,json
os.environ['YEOUL_DB']=':memory:'
import server
from public import world as w

all_tiles={(x,y) for x in range(28) for y in range(3,18) if w.clear(1,x,y)}
visited={(1,7)}
todo=list(visited)
while todo:
    x,y=todo.pop()
    for dx,dy in w.directions:
        q=x+dx,y+dy
        if q in all_tiles-visited:
            visited.add(q)
            todo.append(q)
assert visited==all_tiles and not visited & w.blocked
assert all(w.clear(m['z'],m['x'],m['y']) for m in w.mobs)
print('PASS connected field',len(visited),'tiles and',len(w.mobs),'spawn points')
w.join('a',2)
p=w.users['a']
old=json.loads(server.load_hero('a'))
for key in ['owned','slots','design']:del old[key]
old.update(lv=3,coin=100,shard=3,gear=1)
server.store_hero('a',json.dumps(old))
w.users.clear()
w.join('a',2)
p=w.users['a']
assert p['lv']==3 and p['gear']==1 and p['look']==2 and not p['owned']
p.update(x=5,y=7)
def act(a,**kw):return w.act('a',dict(a=a,**kw),1000)
act('quest')
assert p['coin']==130 and p['quest']
act('quest')
assert p['coin']==130 and p['shard']==0 and not p['autoLoot']
act('autoLoot')
p.update(z=1,x=13,y=7)
for m in w.mobs:m.update(next=1200)
m=w.mobs[3]
from unittest.mock import patch
with patch.object(w,'winnings',return_value=['가죽장갑']):w.strike(p,m,100,1000)
assert p['shard']==0 and len(p['owned'])==1
p['owned']=[1,2,3,4,5,6,7]
base=w.stats(p)
for i in range(3):act('equip',slot=i)
assert w.stats(p)['armor']>base['armor'] and w.stats(p)['power']>base['power']
w.users.clear()
w.join('a',2)
p=w.users['a']
assert p['quest'] and p['slots']==[1,3,6] and len(p['owned'])==7
for i,n in enumerate([2,3,2]):
    for _ in range(n):act('equip',slot=i)
assert w.stats(p)==base
print('PASS legacy save, single quest payment, auto loot, gear persistence and unequip')
p.update(last=1000,z=1,x=12,y=8)
w.tick(1001)
assert not m['hp']
assert m['next']==1045
w.tick(1011)
assert not m['hp']
p.update(last=1011,z=1,x=14,y=8)
dog=w.mobs[3];boar=w.mobs[6]
dog.update(w.spawn(3))
dog.update(x=13,y=8,next=0)
boar.update(x=15,y=8,next=0)
w.tick(1012)
assert p['hp']==60-6 and boar['rush']
p.update(hp=1,pot=1)
w.act('a',dict(a='pot'),1012)
assert p['hp']==31
p['hp']=1
w.tick(1014)
assert p['death'] and not p['hp']
w.act('a',dict(a='return'),1014)
assert not p['z'] and p['hp']==70 and p['revived']==1014
dog.update(x=10,y=8,next=0)
for i in range(5):w.tick(1016+i)
assert (dog['x'],dog['y'])==(dog['sx'],dog['sy'])
print('PASS respawn, double attack, potion, death, revival, return')
for j in range(1,5):
    p.update(z=0,lv=5,job=0,skill=0,legacy=0,mp=30)
    act('job',i=j)
    p.update(z=1,x=3,y=7)
    m.update(x=4,y=7,hp=100)
    act('skill')
    assert p['mp']==w.limits(p)[1]-6 and p['job']==j
print('PASS four class skills')
for j,command in enumerate('웃음 울음 분노 놀람 하트 인사 춤 앉기 잠 박수'.split()):
    w.act('a',dict(a='chat',text='/'+command),2000+j)
    assert w.view(p,2000+j)['emote']==command
    assert not w.view(p,2003+j)['emote']
print('PASS ten timed emotes')

# Strike a second rat during the first one's cooldown and exercise the real tick.
w.users.clear()
w.mobs[:]=[w.spawn(i) for i in range(len(w.mobs))]
w.join('timers',0)
p=w.users['timers']
p.update(z=13,x=3,y=10,last=3000)
for m in w.mobs:m['next']=4000
rat,other=[m for m in w.mobs if m['z']==13][:2]
w.strike(p,rat,999,3000)
w.strike(p,other,1,3001)
assert other['next']==3001.5 and rat['next']==3060
w.tick(3001.51)
assert not rat['hp']
w.users.clear()
w.tick(3059.99)
assert not rat['hp']
w.tick(3060)
assert rat['hp']==rat['maxhp']
for z,k,delay in [(1,0,30),(1,5,45),(3,2,60),(5,11,75),(3,4,600),(4,9,600),(5,12,600)]:
    assert w.respawn_delay(next(m for m in w.mobs if m['z']==z and m['k']==k))==delay
assert w.respawn_delay(next(m for m in w.mobs if m.get('rat')=='거대쥐'))==300
print('PASS rat aggro, full cooldown and all respawn tiers')
