"""Export the current equipment catalogue, loot odds and basic attack projections."""
import csv
import sys
from math import ceil
from pathlib import Path
from balance_report import species, SEARCH, rows, w


def write(name,header,data):
    with (folder/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        writer=csv.writer(f)
        writer.writerow(header.split())
        writer.writerows(data)


def inventory():
    for r in w.catalog.values():
        if r['key']=='work-ring':r=dict(r,recipe=list(w.workshop[r['key']][1:4]))
        zones=set()
        foes=set()
        for m in w.mobs:
            if r['zone']==m['z'] or r['key'] in w.candidates(r['job'],m['lv'],r['grade']):
                zones.add(w.districts[m['z']])
                foes.add(species(m))
        yield [r['key'],r['name'],w.parts[r['slot']],w.jobs[r['job']] if r['job'] else '공용',r['lv'],w.grades[r['grade']],
               r['attack'],r['defense'],r['hp'],r['mp'],r['bonus'],0,100,r['buy'],r['sell'],
               '/'.join(sorted(zones)),'/'.join(sorted(foes)),r['art'],r['icon'],r['ground'],
               w.materials[r['recipe'][0]] if r['recipe'] else '',*(r['recipe'][1:] if r['recipe'] else ['','']),
               '달조각 의뢰 후 택1' if r['job'] and r['lv']==5 and not r['slot'] else '']


def odds():
    seen=set()
    for m in w.mobs:
        z,k,lv=m['z'],m['k'],m['lv']
        name=species(m)
        if (z,name,lv) in seen:continue
        seen.add((z,name,lv))
        prefix=[w.districts[z],name,lv]
        for item,bp in w.loot[k]:
            yield prefix+['공용','기본',item if z!=33 or item!='흑요석' else '숯솔방울',bp/100]
        if m.get('rat')=='거대쥐':
            yield prefix+['공용','추가','거대쥐가죽',100]
            yield prefix+['공용','추가','수련복',10]
        elif m.get('rat') in ('들쥐','회색쥐','붉은쥐'):
            yield prefix+['공용','추가',{'들쥐':'쥐꼬리','회색쥐':'회색가죽','붉은쥐':'붉은송곳니'}[name],25]
        if z in [4,5,17,18,19]:
            yield prefix+['공용','추가 재료 보정',w.materials[14+int(z in [5,18,19])],'100 ×3' if k in [9,12] else '100' if k in [8,11] else '20 (5회 실패 후 보장)']
        chief=m.get('role')=='두령'
        if chief:yield prefix+['공용','교환','두령의 인장',100]
        yield prefix+['공용','고유',w.catalog['z'+str(z)]['name'],(5+.95*w.unique_odds/100) if chief else w.unique_odds/100]
        for job in range(1,5):
            for grade,weight in enumerate(w.gear_odds):
                keys=w.candidates(job,lv,grade)
                for key in keys:
                    pct=(.95 if chief else 1)*(1-w.unique_odds/10000)*weight/100/len(keys)
                    yield prefix+[w.jobs[job],w.grades[grade],w.catalog[key]['name'],round(pct,6)]


def stats():
    for j in range(1,5):
        for lv in range(1,31):
            base=dict(lv=lv,job=j if lv>=5 else 0,slots=[0]*3,armed=True,blade=0,gear=0,bosses=[])
            items=[r for r in w.catalog.values() if r['job']==j and r['lv']<=lv]
            worn=[max((r for r in items if r['slot']==k),key=lambda r:r['lv']) for k in range(4)] if items else []
            for mode,kit in [('기본',[]),('상점 최신 4부위',worn)]:
                actor=dict(base,wear=[r['key'] for r in kit],kit=[dict(uid=r['key'],key=r['key'],plus=0) for r in kit])
                s=w.stats(actor)
                yield [w.jobs[j],lv,mode,sum(r['buy'] for r in kit)]+[s[k] for k in 'power armor maxHP maxMP magic healing dodge regen'.split()]


def projection():
    attr=list(stats())
    for j in range(1,5):
        elapsed=0
        for row in rows(j):
            lv=row[0]
            zone=row[4]
            line=attr[(j-1)*60+lv*2-1]
            group=[m for m in w.mobs if w.districts[m['z']]==zone and m.get('role') not in ('호위궁수','호위칼잡이','두령') and m['k'] not in (4,9,11,12) and m.get('rat')!='거대쥐']
            delay=w.attack_intervals[j if lv>=5 else 0]+.12
            combat=sum(.16+(ceil(m['maxhp']/line[4])-1)*delay for m in group)
            lap=max(combat+SEARCH*len(group),max(w.respawn_delay(m) for m in group)+combat/len(group))
            per_hour=len(group)*3600/lap
            xp,cash=map(sum,zip(*(w.reward(m,{'lv':lv},1) for m in group)))
            rate=xp*3600/lap
            yield [w.jobs[j],lv,zone,row[3],row[10],round(elapsed,3),round(elapsed-row[3],3),round(per_hour,1),
                   round(rate,1),round(cash*3600/lap,1),line[3],round(10000/w.unique_odds/per_hour,2)]
            elapsed+=row[1]/rate


if __name__=='__main__':
    folder=Path(sys.argv[1])
    folder.mkdir(exist_ok=True,parents=True)
    write('장비','종류ID 이름 부위 직업 성 등급 공격 방어 최대체력 최대마력 마법회복 초기강화 내구 구매 판매 지역 몬스터 외형 가방 바닥 제작재료 개수 제작비 의뢰',inventory())
    write('드롭','지역 몬스터 성 대상 등급 품목 개별확률(%)',odds())
    write('직업별능력','사문 성 조건 착장비용 공격 방어 체력 마력 마법 회복가산 회피율 마력회복',stats())
    write('장비경제','사문 성 지역 목표시간 기본시간 착장시간 목표차이(h) 마리/h XP/h 냥/h 착장비용 지역고유기대시간(h)',projection())
