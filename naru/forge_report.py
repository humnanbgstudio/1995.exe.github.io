"""Repeat each upgrade path without changing a character or save."""
import random,csv,sys
from pathlib import Path
from public import world as w

def simulate(chances,fees,materials,drop,count=10000):
    rng=random.Random(88)
    rows=[[] for _ in chances]
    for _ in range(count):
        tier=cost=mats=attempts=0
        record=0
        while tier<len(chances):
            cost+=fees[tier];mats+=materials[tier];attempts+=1
            if rng.randrange(100)<chances[tier]:
                tier+=1
                if tier>record:
                    rows[tier-1].append((cost,mats,attempts))
                    record=tier
            elif tier+1>=drop:tier-=1
    for i,row in enumerate(rows):
        yield [i+1,chances[i],fees[i],materials[i]]+[round(sum(x)/count,2) for x in zip(*row)]+[sorted(v[0] for v in row)[int(count*.95)-1]]

if __name__=='__main__':
    with (Path(sys.argv[1])/'강화비용.csv').open('w',newline='',encoding='utf-8-sig') as f:
        writer=csv.writer(f)
        writer.writerow('안 목표단계 성공률 시도비용 연마석 평균누적냥 평균누적석 평균누적시도 누적비용95백분위'.split())
        for label,params in [('초안',([100,100,90,75,60,45,30,20,12],[60,90,120,160,230,340,490,720,1000],[0,0,1,1,1,2,2,3,3],6)),('적용안',w.upgrade_rules)]:
            for row in simulate(*params):writer.writerow([label]+row)
