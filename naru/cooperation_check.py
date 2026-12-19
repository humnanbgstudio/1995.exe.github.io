"""Server invariants for v0.80. No live account access."""
import os
os.environ['YEOUL_DB']=':memory:'
import server
from public import world as w

for t in ('p','q'):
    w.join(t,1)
p,q=w.users.values()
for a in (p,q):
    a.update(z=7,x=7,y=9,leader=p['id'])
    w.act('p' if a is p else 'q',dict(a='step',dir=3),100)
assert p['z']==q['z']==13 and w.dist(p,q['x'],q['y'])==1
w.act('p',dict(a='step',dir=0),101)
assert (p['x'],p['y'])==(2,10)
for a,y in [(p,10),(q,11)]:
    a.update(z=22,x=14,y=y)
w.act('p',dict(a='step',dir=0),102)
assert p['y']==11 and q['y']==10
q['hit']=102
w.act('q',dict(a='step',dir=0),102.2)
assert p['y']==11 and q['y']==10
q.update(z=13,x=2,y=10)
assert w.act('p',dict(a='herb',id=q['id']),103)
assert p['pot']==q['pot']==4
p.update(z=13,x=2,y=11)
w.act('p',dict(a='herb',id=q['id']),104)
assert (p['pot'],q['pot'])==(3,5)
q['leader']=None
w.act('p',dict(a='herb',id=q['id']),105)
assert p['pot']==3
print('PASS landing, combat block, bottleneck, restricted herb transfer')

for t in ('p','q'):
    w.users[t].update(last=2000)
for n in range(300):
    w.tick(1000+n*.5)
    positions=[(m['z'],m['x'],m['y']) for m in w.mobs if m['hp']]
    assert len(positions)==len(set(positions))
    assert all(x>4 for z,x,y in positions if z==13)
for m in w.mobs:
    if not m['rat']:continue
    old=m['x'],m['y']
    m['hp']=0
    w.respawn(m)
    if m['hp']:
        assert old!=(m['x'],m['y']) and w.territory(m,m['x'],m['y'])
        assert all(a['z']!=m['z'] or w.dist(a,m['x'],m['y'])>3 for a in (p,q))
print('PASS spawn separation and territory')
p.update(z=11,x=14,y=9,coin=20)
before=w.stats(p)['power']
w.act('p',dict(a='blade'),2000)
assert p['coin']==0 and w.stats(p)['power']==before+3
del w.users['p']
w.join('p',1)
assert w.stats(w.users['p'])['power']==before+3
print('PASS forge payment and equipment persistence')
