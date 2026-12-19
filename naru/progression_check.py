"""v0.5 server-only invariants. Never open the live save."""
import os,json,time
os.environ['YEOUL_DB']=':memory:'
import server
from public import world as w
from unittest.mock import patch
t='test'
def reload():
    w.users.clear()
    w.join(t,1)
    return w.users[t]
def act(a,**d):
    return w.act(t,dict(a=a,**d),1000+time.monotonic())
p=reload()
assert p['lv']==1 and p['xp']==0 and w.need[1:4]==[30,66,240]
assert len(w.table)==100 and len(w.balance['skills'])==64
for lv in range(1,99):
    p.update(lv=lv,xp=0)
    assert w.table[lv]['totalXP']+w.need[lv]==w.table[lv+1]['totalXP']
    w.grow(p,w.need[lv])
    assert p['lv']==lv+1 and p['xp']==0
assert w.table[99]['hoursToReach']==400 and w.need[99]==0
assert sum(row['units'] for row in w.table[1:])==400*w.balance['unitsPerHour']
assert w.ranks[-1]['cumulativePoints']==400
p.update(lv=98,xp=w.need[98]-1)
w.grow(p,2+w.balance['xpPerPoint']*400)
w.save(t,p);p=reload()
assert p['lv']==99 and divmod(p['training'],w.balance['xpPerPoint'])==(400,1)
print('PASS all 99 XP rows, targets 400 + 400, excess XP and integer persistence')
old=dict(lv=7,xp=105,job=2,quest=True,coin=240,hp=71,mp=10,gear=1,owned=[5],slots=[0,5,0],pot=3,blade=2,bag=[2,3,4,5,6],book=4,armed=True,shard=2,charge=2,name='여울',design={'body':1})
server.store_hero(t,json.dumps(old))
for _ in range(2):
    p=reload()
    assert p['xp']==w.need[7]//2 and p['bag'][:5]==old['bag']
    assert all(p[k]==v for k,v in old.items() if k not in ('xp','bag','hp','mp'))
    assert (p['hp'],p['mp'])==(77,15)
assert json.loads(server.db.execute('SELECT data FROM hero_v04 WHERE token=?',(t,)).fetchone()[0])==old
assert '선택' in act('job',i=3)
assert '확정' in act('job',i=2)
p=reload()
assert p['job']==3 and p['changes']==1
p.update(lv=10,changes=0)
assert '확정' in act('job',i=1)
print('PASS v0.4 ratio, quest, owned and equipped armor, two reloads, change limit')
for j in range(1,5):
    p.update(job=j,arts=[],coin=10000,bosses=[],quest=False,lv=3,z=0)
    for i in range(16):
        r=w.skill_data(j,i)
        assert r['job']==w.jobs[j]
        if i>=5:continue
        def station():
            _,x,y=next(a for a in w.residents[[0,11,9,9,12][j]] if a[0]==w.masters[j])
            p.update(x=x,y=y+1,z=[0,11,9,9,12][j])
        station()
        if i==0:
            assert '부족' in act('learn',i=i)
            p['quest']=True
        p.update(lv=r['lv']-1)
        assert '부족' in act('learn',i=i)
        p.update(lv=r['lv'])
        if i:
            m=w.materials.index(r['item'].replace(' ',''))
            p['bag'][m]=r['count']-1
            assert '부족' in act('learn',i=i)
            p['bag'][m]+=1
            p['arts'].pop()
            assert '부족' in act('learn',i=i)
            p['arts'].append(i-1)
        if i==3:
            assert '부족' in act('learn',i=i)
            p['bosses']=[12]
        money=p['coin']
        assert '습득' in act('learn',i=i)
        assert '이미' in act('learn',i=i)
        assert p['coin']==money-r['fee'] and (not i or not p['bag'][m])
        p=reload()
        assert p['arts']==list(range(i+1))
        p.update(z=1,x=4,y=7,mp=30,face=2,hp=20,cool={})
        w.mobs[0].update(w.spawn(0));w.mobs[0]['hp']=500
        out=act('skill',i=i);assert out==r['name']+'!',(j,i,r['name'],out)
        assert p['mp']==30-(30*r['mpPct']+99)//100
        p['skill']=0
        assert '준비' in act('skill',i=i)
print('PASS 64 skills registered, 20 early skills learned, repeat, cooldown, MP, save')
p.update(z=1,lv=20,xp=5000,x=5,y=7,job=1,hp=1)
now=1000+time.monotonic()
w.damage(t,p,999,now)
assert p['death'] and p['hp']==0
p=reload()
assert p['death'] and p['z']==1
for a in ('hit','spell','take','skill','job','bloom','pot','travel','equip'):
    assert '혼령' in act(a)
act('chat',text='기다려')
assert w.chat[-1][2]=='기다려'
for m in w.mobs:m.update(next=now+120)
p['last']=now+61
w.tick(now+61)
assert p['z']==0 and p['xp']==4959 and p['hp']==w.limits(p)[0]//2 and p['grave'][3]==20
p.update(z=1,x=4,y=7)
w.mobs[0].update(hp=0)
w.act(t,dict(a='step',dir=2),now+62)
assert p['xp']==4979 and not p['grave']
w.damage(t,p,999,now+62)
assert p['hp']==w.limits(p)[0]//2
w.damage(t,p,999,now+66)
p['bag'][13]=1
w.act(t,dict(a='charm'),now+67)
assert p['hp']==w.limits(p)[0]//2 and p['xp']==4979 and not p['bag'][13]
print('PASS ghost reconnect, chat, timeout, XP cap, tomb, immunity and charm')
assert not any(name=='철갑옷' for row in w.loot for name,_ in row)
p.update(z=5,x=24,y=7,job=1,quest=True)
boss=w.mobs[65]
w.strike(p,boss,80,now)
assert boss['maxhp']-boss['hp']==10
for m in w.mobs:
    if m['k']==11:w.strike(p,m,500,now)
w.strike(p,boss,80,now)
assert boss['maxhp']-boss['hp']==90
w.strike(p,boss,999,now)
assert 12 in p['bosses']
print('PASS forge-only armor, three embers, boss credit')

# Each fresh encounter scales once. A fallen contributor still gets boss credit.
for n,scale in enumerate((1,1.75,2.45,3.1),1):
    server.db.execute("DELETE FROM hero")
    w.users.clear()
    for i in range(n):
        w.join(str(i),0)
        hero=w.users[str(i)]
        hero.update(autoLoot=True,z=4,x=22,y=8,lv=9,credit=now,quest=True,leader=w.users['0']['id'])
    p=w.users['0']
    boss=w.spawn(51)
    w.strike(p,boss,1,now)
    assert boss['maxhp']==round(285*scale)
    if n>1:w.damage('1',w.users['1'],999,now)
    w.strike(p,boss,9999,now+1)
    for hero in w.users.values():
        assert hero['bosses']==[9] and hero['bag'][14]==3
        assert hero['earned']==w.reward(boss,hero,n)[0]
        if hero['death']:assert hero['hp']==0
print('PASS one to four players, encounter scaling, dead contributor and individual boss credit')
