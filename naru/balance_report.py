"""Export level and spawn projections from the runtime rules. Never edits balance.json."""
import csv
from math import ceil
from pathlib import Path
import sys

from public import world as w

NAMES = '산토끼 불여우 그늘박쥐 들쥐 월식왕 들개 멧돼지 물뱀 수달 물귀신 숯도깨비 불씨귀 가마지기 바위사슴 잿빛늑대 광맥돌이 갱도박쥐 산채도적 산채궁수'.split()
SPACING = 1.12
SEARCH = 6.0

def species(m):
    if m['z']==32:
        return '산채두령' if m['role']=='두령' else '산적 '+m['role']
    return m['rat'] or NAMES[m['k']]


def project(m, lv, size, job=0):
    # A plain armed character. First swing hits at 160ms.
    actor = dict(lv=lv, slots=[0,0,0], gear=0, blade=0, armed=True, bosses=[], job=job)
    damage = w.stats(actor)['power']
    swings = ceil(m['maxhp'] / (damage * size))
    duration = .16 + (swings - 1) * (w.attack_intervals[job]+.12 if job else SPACING)
    xp, coins = w.reward(m, actor, size)
    return duration, xp, coins

def rows(job=0):
    mobs = [m for m in w.mobs if m.get('role') not in ('호위궁수','호위칼잡이','두령') and m['k'] not in (4,9,11,12) and m['rat']!='거대쥐']
    elapsed = [0.]*4
    for row in w.table[1:31]:
        lv = row['level']
        # Closed circuit in a single accessible area. No extrapolated enemies.
        zone = 13 if lv<4 else 24 if lv<7 else 25 if lv<10 else 33 if lv<14 else 18 if lv<18 else 30 if lv<22 else 31 if lv<26 else 32
        targets = [m for m in mobs if m['z']==zone]
        record = [lv,row['nextXP'],row['normalXP'],row['hoursToReach'],w.districts[zone]]
        for size in range(1,5):
            hits, xp, coins = map(sum,zip(*(project(m,lv,size,job if lv>=5 else 0) for m in targets)))
            circuit = max(hits+SEARCH*len(targets),max(w.respawn_delay(m) for m in targets)+hits/len(targets))
            rate = xp*3600/circuit
            cash = coins*3600/circuit
            record.extend([round(hits/len(targets),2), round(circuit/len(targets),2),
                           round(rate,1), round(cash,1), round(cash/60,2),round(elapsed[size-1],3)])
            elapsed[size-1] += row['nextXP']/rate
        yield record

def schools():
    for j in range(1,5):
        for row in rows(j):
            lv=row[0]
            tuition=sum(r['fee'] for r in (w.scroll(j,i) for i in range(20,27)) if r['lv']<=lv)
            yield [w.jobs[j],lv,row[4],row[10],row[7],row[8],tuition,row[16]]

def rewards():
    for m in w.mobs:
        lv=m['lv']
        yield [m['id'],w.districts[m['z']],species(m),lv,m['maxhp'],'소환' if m.get('role','').startswith('호위') else w.respawn_delay(m),
               *sum((list(w.reward(m,{'lv':lv},n)) for n in [1,2,3,4]),[])]

if __name__=='__main__':
    folder=Path(sys.argv[1])
    folder.mkdir(exist_ok=True,parents=True)
    for name,header,data in [
        ('성장',['성','다음 필요XP','표준XP','원본 누적시간(h)','순환 지역']+
         [mode+col for mode in ('혼자 ','2인 각자 ','3인 각자 ','4인 각자 ') for col in ('전투초','탐색포함초','XP/h','냥/h','60냥 비용배수/h','누적시간(h)')],rows()),
        ('사문모델',['사문','성','지역','솔로 누적시간(h)','XP/h','냥/h','누적 전수비(냥)','동일 직업 2인 누적시간(h)'],schools()),
        ('몬스터',['ID','지역','종류','성','초기HP','리스폰초']+
         [str(n)+'인 개인 '+metric for n in range(1,5) for metric in ['동레벨XP','냥']],rewards())]:
        with (folder/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as out:
            writer=csv.writer(out)
            writer.writerow(header)
            writer.writerows(data)
    for name,header in [
        ('능력치',['사문','성','체력','마력','물리','방어','마법','회복 가산','회피율(%)','마력/2초','멧돼지 일반타 피해']),
        ('기술',['직업','기술 ID','이름','성','마력','대기초','거리','범위','지속초','효과','기준','재료','개수','비용','수련','사부'])]:
        with (folder/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as out:
            writer=csv.writer(out)
            writer.writerow(header)
            for job in range(1,5):
                if name=='기술':
                    for i in range(20,27):
                        r=w.scroll(job,i)
                        writer.writerow([r[k] for k in 'job id name lv mp cooldownSec reach area duration effect formula item count fee trial teacher'.split()])
                    continue
                for lv in range(1,31):
                    p=dict(lv=lv,z=1,job=job,slots=[0,0,0],gear=0,blade=0,armed=True,bosses=[],death=None)
                    s=w.stats(p)
                    p['hp']=s['maxHP']
                    w.damage('',p,13,1)
                    writer.writerow([w.jobs[job],lv]+[s[k] for k in 'maxHP maxMP power armor magic healing dodge regen'.split()]+[s['maxHP']-p['hp']])
