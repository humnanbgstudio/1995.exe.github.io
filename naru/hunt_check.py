"""Offline action driver for comparable normal-speed trials. No running server required."""
import collections
import json
import os
import random
import sys
import time

DIR=((0,1),(-1,0),(1,0),(0,-1))
JOBS={'A':[1],'B':[1],'C':[1,4],'D':[2,3],'E':[1,2]}

def prepare(w,p,job,lv,z,x,y,leader):
    kit=[w.instance(f'{job}-{i}-{tier}') for i,tier in enumerate([lv//5,3,3,3])]
    arts=[i for i in range(20,27) if w.scroll(job,i)['lv']<=lv]
    p.update(last=time.monotonic(),z=z,x=x,y=y,job=job,lv=lv,kit=kit,wear=[r['uid'] for r in kit]+[None]*7,
             armed=True,quest=True,autoLoot=True,arts=arts,bar=arts+[None]*(10-len(arts)),
             leader=leader,pot=80,trialKills=2)
    p['hp'],p['mp']=w.limits(p)
    p["bag"][13]=30

def choose(p,group,mobs,walk,now,skills=True,raid=False,dodge=True,guards=True):
    x,y,j=p['x'],p['y'],p['job']
    def distance(m):return abs(x-m['x'])+abs(y-m['y'])
    alive=[q for q in group if not q['death']]
    if p['death']:
        return {} if any(q['job']==4 for q in alive) else dict(a='charm') if p['bag'][13] else {}
    if p.get('casting'):return {}
    blocked={(m['x'],m['y']) for m in mobs+group}
    danger={tuple(c) for m in mobs for c in m.get('targetTiles',[])} if dodge else set()
    def route(goal):
        todo=collections.deque([(x,y,None)])
        seen={(x,y)}
        while todo:
            u,v,d=todo.popleft()
            if d is not None and goal(u,v):return dict(a='step',dir=d)
            for f,(a,b) in enumerate(DIR):
                cell=(u+a,v+b)
                if cell in walk and cell not in seen and cell not in blocked and (cell not in danger or (x,y) in danger):
                    seen.add(cell);todo.append((*cell,f if d is None else d))
        return {}
    if (x,y) in danger:
        escape=route(lambda u,v:(u,v) not in danger)
        if escape:return escape
    def cast(i):return dict(a='skill',i=i)
    def ready(i):
        return skills and i in p['arts'] and now-p['skill']>.65 and p['cool'].get(str(i),0)<=time.time() and p['mp']>=p['manual'][i-20]['mp']
    if j==4 and skills and len(group)>1:
        ghost=next((q for q in group if q['death']),None)
        if ghost and ready(24):
            return cast(24) if distance(ghost)<=4 else route(lambda u,v:abs(u-ghost['x'])+abs(v-ghost['y'])<=4)
        if any(q.get('poisoned') for q in alive) and ready(21):return cast(21)
        if any(distance(q)>4 for q in alive):
            q=max(alive,key=distance)
            return route(lambda u,v:abs(u-q['x'])+abs(v-q['y'])<=3)
        ratio=min(q['hp']/q['maxHP'] for q in alive)
        for i,needed in [(25,ratio<.52),(20,ratio<.8),(23,ratio<.84),(22,ratio<.94 and not any(q.get('protection') for q in alive)),(26,ratio<.7)]:
            if needed and ready(i):return cast(i)
    if p['hp']<p['maxHP']*.61 and p['pot'] and time.time()>=p['potion_at']:return dict(a='pot')
    targets=[m for m in mobs if m['hp'] and (guards or not m.get('role','').startswith('호위')) and (raid or m.get('role')!='두령' and m['x']<26)]
    if not targets:return {}
    def score(m):
        priority=m.get('role') in ('호위궁수','궁수') and distance(m)<=5 and j in (2,3)
        return distance(m)-(5 if priority else 0)-(10 if raid and m.get('role','').startswith('호위') else 6 if raid and m.get('role')=='두령' else 0)
    if raid and guards:
        escorts=[m for m in targets if m.get('role','').startswith('호위')]
        targets=escorts or targets
    m=min(targets,key=score)
    n=distance(m)
    dx,dy=m['x']-x,m['y']-y
    if j==1:
        for i,test in [(21,p['hp']<p['maxHP']*.72),(22,n<=2),(24,len(group)>1 and n<=4 and any(q['hp']<q['maxHP']*.9 for q in alive))]:
            if test and ready(i):return cast(i)
    if j==2 and p['hp']<p['maxHP']*.55 and n<=2:
        if ready(24):return cast(24)
        if ready(21) and (x+DIR[p['face']][0],y+DIR[p['face']][1]) not in blocked:return cast(21)
    if j==3 and n==1 and ready(21):return cast(21)
    if j in (3,4) and n==1 and p['hp']<p['maxHP']*.85:
        return route(lambda u,v:abs(m['x']-u)+abs(m['y']-v)>=2)
    f=(1 if dx<0 else 2) if abs(dx)>abs(dy) else (3 if dy<0 else 0)
    if not dx*dy and p['face']!=f:return dict(a='turn',dir=f)
    choices={1:[23,25,20,26],2:[22,23,20,25,26],3:[23,20,22,21,25,24,26],4:[]}
    for i in choices[j]:
        if not ready(i):continue
        r=p['manual'][i-20]
        if n>(r['reach'] or r['area']):continue
        if j==1 and i==23 and sum(distance(o)<=2 for o in mobs)<2:continue
        if j==2 and i in (22,25) and n<=1:continue
        return cast(i)
    reach=[1,1,1,5,3][j]
    if not dx*dy and n<=reach:return dict(a='hit')
    return route(lambda u,v:(u==m['x'] or v==m['y']) and abs(u-m['x'])+abs(v-m['y'])<=reach)

def trial(case,z,seconds):
    os.environ['YEOUL_DB']=':memory:'
    import server
    w=server.world
    random.seed(875)
    jobs=JOBS[case]
    keys=list(map(str,range(len(jobs))))
    for token in keys:w.join(token,0)
    team=list(w.users.values())
    walk={(x,y) for x in range(46 if z==32 else 28) for y in range(18) if w.clear(z,x,y) and not w.doorway(z,x,y)}
    for i,p in enumerate(team):
        prepare(w,p,jobs[i],25 if z==31 else 30,z,9+i,7 if z==31 else 10,team[0]['id'] if len(team)>1 else None)
    assert all((p['x'],p['y']) in walk for p in team)
    counters=[collections.Counter() for p in team]
    first={}
    times=[]
    original=w.strike
    def strike(p,m,dmg,now):
        first.setdefault(m['id'],now)
        before=m['hp']
        killed=original(p,m,dmg,now)
        counters[keys.index(next(k for k,u in w.users.items() if u is p))]['가한피해']+=before-m['hp']
        if killed:times.append(now-first.pop(m['id']))
        return killed
    w.strike=strike
    hurt=w.damage
    def damage(t,p,a,now):
        before=p['hp']
        hurt(t,p,a,now)
        loss=before-p['hp']
        c=counters[int(t)]
        c['피해']+=loss;c['피격']+=int(loss>0);c['최소피해']+=int(loss==1)
        c['사망']+=int(before>0 and not p['hp'])
    w.damage=damage
    start=time.monotonic()
    mark=0;last=start
    while True:
        now=time.monotonic()
        mana=[p['mp'] for p in team]
        w.tick(now)
        for i,p in enumerate(team):
            c=counters[i]
            c['자연MP']+=max(0,p['mp']-mana[i])
            state=p|w.stats(p)|dict(manual=[w.scroll(p['job'],k) for k in range(20,27)])
            group=[w.party_view(q,now) for q in team]
            cmd=choose(state,group,[m for m in w.mobs if m['z']==z and m['hp']],walk,now,case!='A')
            before=p['mp'],p['pot'],p['skill']
            if p['mp']<min(r['mp'] for r in state['manual']):c['마력부족초']+=now-last
            w.act(keys[i],cmd,now)
            if cmd.get('a')=='skill' and p['skill']==before[2]:
                c['실패'+w.scroll(p['job'],cmd['i'])['name']]+=1
            if p['skill']!=before[2]:
                r=w.scroll(p['job'],cmd['i']);c[r['name']]+=1;c['사용MP']+=r['mp']
            c['약초']+=max(0,before[1]-p['pot'])
        last=now
        elapsed=now-start
        if elapsed>=mark or elapsed>=seconds:
            print(json.dumps([round(elapsed,2),len(times),round(sum(times)/max(1,len(times)),2),
                  [dict(c,job=p['job'],xp=p['earned'],hp=p['hp'],mp=p['mp'],coin=p['coin']-15,bag=p['bag'],pot=p['pot'],gear=[r['key'] for r in p['kit'][4:]]) for c,p in zip(counters,team)]],ensure_ascii=False),flush=True)
            mark+=60
        if elapsed>=seconds:break
        time.sleep(.24)
if __name__=='__main__':trial(sys.argv[1],int(sys.argv[2]),int(sys.argv[3]))
