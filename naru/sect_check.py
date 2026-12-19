"""Isolated progression, targeting, co-op and save checks."""
import os, time
os.environ['YEOUL_DB']=':memory:'
import server
from public import world as w

now=time.monotonic()
for token in ('one','two'):
    w.join(token,0)
p,q=w.users.values()
def command(a,i=0,**kw):
    return w.act('one',dict(a=a,i=i,**kw),now)
def restore():
    global p
    del w.users['one']
    w.join('one',0)
    p=w.users['one']
p.update(lv=4,z=0)
assert '5성' in command('job',1)
p.update(lv=5)
assert '선택' in command('job',1)
assert '사부' in command('learn',20)
for j in range(1,5):
    z,x,y=[None,(11,14,9),(9,20,10),(9,8,10),(12,14,9)][j]
    p.update(z=z,x=x,y=y,job=j,trialKills=0,quest=True,arts=[],coin=5000,bag=[20]*len(w.materials),cool={})
    for i in range(20,27):
        r=w.scroll(j,i)
        p.update(lv=r['lv']-1)
        assert '부족' in command('learn',i)
        p.update(lv=r['lv'])
        before=p['coin']
        if i>20:
            item=w.materials.index(r['item'])
            p['bag'][item]=0
            assert '부족' in command('learn',i)
            p['bag'][item]=r['count']
        if i==21:
            assert '수련' in command('learn',i)
            p.update(z=1,x=5,y=7)
            for expected in (1,2):
                target=w.spawn(0)
                target.update(z=1,k=w.trials[j][0],x=6,y=7,hp=1)
                assert w.strike(p,target,5,now)
                assert p['trialKills']==expected
            p.update(z=z,x=x,y=y,coin=before)
            p['bag'][item]=r['count']
        assert '습득' in command('learn',i)
        assert before-p['coin']==r['fee']
        assert '이미' in command('learn',i)
        if i>20:assert p['bag'][item]==0
    for n in range(10):assert '변경' in command('bind',n,value=20+n%7)
    restore()
    assert p['bar']==[20+n%7 for n in range(10)] and len(p['arts'])==7
    p.update(leader=p['id'])
    q.update(leader=p['id'])
    m=w.spawn(0)
    w.mobs[:]=[m]
    for i in range(20,27):
        p.update(z=1,x=5,y=7,face=2,skill=0,mp=0,hp=98,last=now)
        q.update(z=1,x=5,y=8,hp=15,lv=12,safe=0,death=None,poison=now+20,last=now)
        m.update(z=1,k=5,x=6 if j!=2 or i not in (21,22,25) else 8,y=7,hp=900,maxhp=900,next=now+8)
        assert '마력' in command('skill',i)
        p['mp']=30
        if j==4 and i==24:w.damage('two',q,999,now)
        r=w.scroll(j,i)
        out=command('skill',i)
        assert out==r['name']+'!',(j,i,out)
        assert p['mp']==30-r['mp']
        assert w.view(p,now)['artFx'][0]==i
        if r['formula'].startswith('공격력'):assert m['hp']<900
        if j==1 and i==24:assert m['taunt']==p['id']
        if j==2 and i==21:assert p['x']==7
        if j==3 and i==24:assert m['ice']>now
        if j==4:
            if i==21:assert q['poison']==0
            if i==24:
                q['poison']=0
                w.tick(now+3.1)
                assert not q['death'] and q['hp']==28 and p['credit']>=now
            elif i in (22,26):
                p['credit']=0
                w.damage('two',q,5,now)
                assert q['hp']==15 and p['credit']==now and w.view(q,now)['protection']>0
            else:assert q['hp']>15
        p.update(skill=0,mp=30)
        assert '대기' in command('skill',i)
    print('PASS',w.jobs[j],'7 lessons, materials, ten bindings, reload, MP, combat, cooldown')
p.update(credit=now-21,earned=0)
m.update(hp=1,k=5)
w.strike(q,m,2,now)
assert p['earned']==0
print('PASS idle member excluded')
