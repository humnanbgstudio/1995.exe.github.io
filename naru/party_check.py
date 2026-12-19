"""Deterministic local checks with an isolated database."""
import os
os.environ['YEOUL_DB']=':memory:'
import server
from public import world as g

now=1000
def act(t,a,**d):
    return g.act(t,dict(a=a,**d),now)
def invite(a,b):
    act(a,'invite',name=g.users[b]['name'])
def accept(a,b):
    act(b,'accept',id=g.users[a]['id'])
for t in 'abcde':
    g.join(t,2)
    g.users[t].update(name=t,x=5,y=7,z=1,last=now,regen=now)
a,b,c,d,e=g.users.values()
def kill():
    g.strike(a,g.spawn(0),50,now)
def xp():
    return [p['earned'] for p in g.users.values()]
invite('a','b');kill()
assert xp()==[10,0,0,0,0]
act('b','decline');accept('a','b')
assert not b['leader']
invite('a','b');accept('a','b')
invite('a','c');accept('a','c')
invite('a','d');accept('a','d')
invite('a','e');accept('a','e')
assert not e['leader']
for q in [b,c,d]:q['credit']=now
kill()
assert xp()==[14,4,4,4,0]
d['x']=16;c['x']=15
kill()
assert xp()==[19,9,9,4,0]
act('a','leave')
assert c['leader']==b['id']
act('c','leave');act('d','leave')
assert not b['leader']
invite('a','e');now+=31
accept('a','e');assert not e['leader']
for p in g.users.values():p.update(last=now,regen=now,z=0)
a.update(z=3,x=21,y=8)
for m in g.mobs:m.update(next=now+20)
boss=g.mobs[37];boss.update(next=0)
g.tick(now);assert boss['warn']==(21,8)
a['x']=18;g.tick(now+2);assert a['hp']==60
a['x']=21;g.tick(now+6);g.tick(now+8);assert a['hp']==38
print('PASS consent, expiry, cap, 3/4-way split, range boundary, succession, boss dodge and damage')
