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
p.update(z=11,x=14,y=9,coin=60)
before=w.stats(p)['power']
w.act('p',dict(a='blade'),2000)
assert p['coin']==0 and w.stats(p)['power']==before+3
del w.users['p']
w.join('p',1)
assert w.stats(w.users['p'])['power']==before+3
print('PASS forge payment and equipment persistence')

# No XP on a one-shot if the other player has not contributed.
p=w.users['p']
for hero in (p,q):
    hero.update(z=1,x=5,y=8,lv=1,hp=45,leader=p['id'],credit=0,earned=0)
w.strike(p,w.spawn(0),100,2100)
assert p['earned']==4 and not q['earned']
w.heal(q,p,10,2101)
w.strike(p,w.spawn(0),100,2102)
assert q['earned']==4 and q['share'][3]==2
w.strike(p,w.spawn(0),100,2122)
assert q['earned']==4
print('PASS no contribution, healing contribution, expired contribution')

p.update(z=11,x=14,y=10,coin=900,owned=[],blade=0)
for action,cost in [('sword',120),('sword',0),('blade',60),('blade',180),('blade',540),('blade',0)]:
    before=p['coin']
    w.act('p',dict(a=action),2200)
    assert before-p['coin']==cost
assert p['slots'][0]==2 and p['blade']==3 and p['coin']==0
print('PASS sword purchase, duplicate prevention and all upgrade costs')

for m in w.mobs[142:]:
    assert w.clear(m['z'],m['x'],m['y']) and not w.doorway(m['z'],m['x'],m['y'])
    assert len(w.loot[m['k']])==2
p.update(z=30,x=14,y=10,lv=30,hp=205)
def encounter(kind,z=30):
    m=next(m for m in w.mobs if m['k']==kind and m['z']==z)
    m.update(x=14,y=9,sx=14,sy=9)
    return m
deer=encounter(13)
w.frontier_turn(deer,2300,'p')
assert w.dist(deer,14,10)>1
wolf=encounter(14)
w.frontier_turn(wolf,2300,'p')
assert p['hp']<205
p.update(z=31,hp=205)
stone=encounter(15,31)
w.camp_turn(stone,2300,'p')
assert p['hp']==205
w.strike(p,stone,1,2301)
w.camp_turn(stone,2302,'p')
assert p['hp']<205
p.update(z=32,x=15,y=10,hp=205)
archer=encounter(18,32)
archer.update(x=15,y=7,angry=2410)
w.camp_turn(archer,2400,'p')
assert archer['targetTiles']==[(15,10)] and p['hp']==205
p['x']=16
w.camp_turn(archer,2401,'p')
assert archer['shot']==(15,10) and p['hp']==205
thief=encounter(17,32)
w.camp_turn(thief,2411,'p')
assert archer['angry']>2411
print('PASS fleeing, aggressive, passive retaliation, ranged dodge and grouped enemies')

chief=next(m for m in w.mobs if m.get('role')=='두령')
p.update(x=42,y=9,hp=205,stamps=0)
for phase,fraction in enumerate((1,.65,.35),1):
    chief.update(hp=int(chief['maxhp']*fraction),targetTiles=[],angry=2600)
    w.camp_turn(chief,2500+phase*4,'p')
    assert chief['phase']==phase and chief['targetTiles']
    assert sum(o.get('role','').startswith('호위') and o['hp']>0 for o in w.mobs)==(2 if phase>1 else 0)
w.strike(p,chief,99999,2550)
assert p['stamps']==1 and not w.strike(p,chief,1,2551) and p['stamps']==1
p.update(z=0,stamps=5)
for _ in range(2):w.kit_action('p',p,dict(op='stamp'))
assert p['stamps']==0 and sum(r['key']=='z32' for r in p['kit'])==1
print('PASS three phases, one guard wave, seal credit and redemption')
