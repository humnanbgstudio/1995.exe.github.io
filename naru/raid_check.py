"""Isolated deterministic clock. Uses actual world tick, action and loot code."""
import random,collections,sys,json,importlib,os
import hunt_check as driver
os.environ['YEOUL_DB']=':memory:'
import server
w=server.world

class Clock:
    now=100000.
    def time(self):return self.now+1700000000
    def monotonic(self):return self.now

def run(jobs,mode,seed,tier=0,all_slots=False):
    random.seed(seed)
    importlib.reload(w)
    clock=Clock()
    w.time=driver.time=clock
    w.store_hero=lambda *args:None
    w.load_hero=lambda key:None
    raid=mode in 'ABCD'
    keys=['a','b']
    for key in keys:w.join(key,0)
    group=list(w.users.values())
    for i,p in enumerate(group):
        driver.prepare(w,p,int(jobs[i]),30,32,40+i if raid else 9+i,10,group[0]['id'])
        p['bag'][13]=0
        for item in p['kit'][:4 if all_slots else 1]:item['plus']=tier
    boss=next(m for m in w.mobs if m.get('role')=='두령')
    assert boss['hp']==34000
    walk={(x,y) for x in range(34 if raid else 1,46 if raid else 26) for y in range(3,18) if w.clear(32,x,y) and not w.doorway(32,x,y)}
    stats=[collections.Counter() for p in group]
    phase=[0]*3
    attack=w.strike
    def strike(p,m,d,now):
        hp=m['hp']
        result=attack(p,m,d,now)
        c=stats[int(p is group[1])]
        c['피해량']+=hp-m['hp']
        if m is boss:c['보스피해']+=hp-m['hp']
        if result:c['처치']+=1
        if m.get('role','').startswith('호위'):c['호위피해']+=hp-m['hp']
        return result
    w.strike=strike
    hurt=w.damage
    def damage(t,p,d,now):
        hp=p['hp'];shield=p.get('absorb',0)
        hurt(t,p,d,now)
        c=stats[keys.index(t)]
        c['받은피해']+=hp-p['hp']
        c['흡수']+=shield-p.get('absorb',0)
        c['사망']+=int(hp>0 and p['hp']==0)
    w.damage=damage
    mana=[p['mp'] for p in group]
    def account():
        for i,p in enumerate(group):
            diff=p['mp']-mana[i]
            stats[i]['마력회복']+=max(0,diff)
            stats[i]['마력소비']+=max(0,-diff)
            mana[i]=p['mp']
    result='시간제한' if raid else '완료'
    for step in range((600 if raid else 1800)*10):
        elapsed=(step+1)/10
        clock.now=now=100000+elapsed
        phase[0 if boss['hp']>23800 else 1 if boss['hp']>13600 else 2]+=1
        w.tick(now,{32})
        account()
        if step%3==0:
            for i,p in enumerate(group):
                state=p|w.stats(p)|dict(manual=[w.scroll(p['job'],s) for s in range(20,27)])
                party=[w.party_view(q,now) for q in group]
                cmd=driver.choose(state,party,[m for m in w.mobs if m['z']==32 and m['hp']],walk,now,True,raid,mode not in ('B','D'),mode not in ('C','D'))
                shields=[(q.get('shield',0),q.get('absorb',0)) for q in group]
                pots=p['pot'];last=p['skill'];start_mp=p['mp']
                w.act(keys[i],cmd,now)
                stats[i]['약초']+=max(0,pots-p['pot'])
                account()
                if p['skill']!=last:
                    r=w.scroll(p['job'],cmd['i'])
                    stats[i][r['name']]+=1
                    if p['job']==4 and cmd['i']==23:
                        # Prayer may restore the caster's own MP before its fee.
                        credit=min(r['mp'],min(4,w.limits(p)[1]-start_mp))
                        stats[i]['마력소비']+=credit;stats[i]['마력회복']+=credit
                for j,q in enumerate(group):
                    end,amount=shields[j]
                    if q.get('shield',0)!=end and end>now:stats[j]['갱신손실']+=amount
        if raid and boss['hp']==0:
            result='처치';break
        if all(p['death'] for p in group):
            result='전멸';break
        if any(p['z']!=32 for p in group):
            result='지역이탈';break
    people=[]
    for p,c in zip(group,stats):
        loot=collections.Counter({k:v for k,v in zip(w.materials,p['bag']) if v})
        loot.update(w.catalog[o['key']]['name'] for o in p['kit'][4:])
        loot['약초']=p['pot']+c['약초']-80
        loot['인장']=p['stamps']
        people.append(dict(c,job=w.jobs[p['job']],xp=p['earned'],gold=p['coin']-15,mp=p['mp'],items=dict(loot)))
    return dict(jobs=jobs,mode=mode,seed=seed,tier=tier,all_slots=all_slots,seconds=elapsed,result=result,
        remaining=boss['hp'],phases=[v/10 for v in phase] if raid else [],people=people)

if __name__=='__main__':
    for jobs in ['13','14','23']:
        for seed in (100,101,102):
            for mode in 'ABCD':print(json.dumps(run(jobs,mode,seed),ensure_ascii=False),flush=True)
    for tier in (0,9,10):
        print(json.dumps(run('14','hunt',100,tier),ensure_ascii=False),flush=True)
    print(json.dumps(run('14','hunt',100,10,True),ensure_ascii=False),flush=True)
