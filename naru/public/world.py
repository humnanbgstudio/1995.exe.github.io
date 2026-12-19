import json, random, re, secrets, time
from pathlib import Path
users={}
chat=[]
drops=[]
# Private drop ownership must survive an ordinary session rotation.
loot_sessions={}
directions=[(0,1),(-1,0),(1,0),(0,-1)]
npcs=[(5,5,'주모 연화'),(11,5,'약장수'),(3,8,'대장장이'),(9,8,'나그네'),(6,10,'악사'),(12,9,'파수꾼')]
npcs.extend([(5,8,'어물장수'),(10,9,'비단장수'),(19,7,'과일장수')])
masters=[None,2,5,4,1]
balance=json.loads(Path(__file__).with_name('balance.json').read_text()) if 'balance_source' not in globals() else json.loads(balance_source)
table=[None]+balance['levels']
need=[0]+[r['nextXP'] for r in balance['levels']]
ranks=balance['ranks']
# Shared collision and scenery positions, in tiles.
grove=[(4,4),(11,5),(10,10),(3,10),(16,4),(18,9),(15,14),(6,15),(25,5),(24,15),(20,13)]
# Same tile landmarks are sent once on map initialization.
pond={(x,y) for x in range(6,11) for y in range(9,13) if (x-8)**2+2*(y-10.5)**2<7}
stream={(12,y) for y in range(3,18) if y not in (7,8,14)}
props=[(6,5,'cart'),(8,6,'fence'),(9,6,'fence'),(14,5,'log'),(15,5,'log'),(17,9,'rock'),(5,11,'rock'),(23,14,'cave')]
blocked=pond|stream|{(x,y) for x,y,_ in props}
districts='저문나루 달빛들판 달그늘숲 월식굴 깊은물길 가마지기방 종루광장 대장간골목 약초거리 성벽길 저문주막 대장간 약초방 창고쥐굴 지하수로 수련터 북쪽훈련길 갈대여울 숯가마전실 숯가마화로 동문 서문 남문 북문 곡물창고 쥐소굴 시장거리 돌담골 성주관저 동쪽성벽 검은바위길 폐은광 산적소굴 숯가마산길'.split()
minimum=[1,1,3,5,3,10,1,1,1,1,1,1,1,1,4,1,5,3,10,10,1,1,1,1,3,6,1,1,1,1,18,21,25,8]
peace={0,6,7,8,9,10,11,12,20,21,22,23,26,27,28,29}
residents={0:[(0,5,5),(3,9,8)],9:[(4,8,9),(5,20,9)],10:[(0,14,8)],11:[(2,14,8)],12:[(1,14,8)]}
def near_npc(p,i):
    return any(n==i and dist(p,x,y)<=2 for n,x,y in residents.get(p['z'],[]))
# Exits use independent safe landing cells, so standing still never sends you back.
roads=[[] for name in districts]
def link(a,x,y,b,u,v,dx,dy,du,dv):
    roads[a].append((x,y,b,u+du,v+dv))
    roads[b].append((u,v,a,x+dx,y+dy))
def east(a,b):link(a,27,10,b,1,10,-1,0,1,0)
def north(a,b):link(a,14,3,b,14,17,0,1,0,-1)
link(0,7,3,6,14,17,0,1,0,-1)
link(0,0,7,7,21,17,1,0,0,-1)
link(0,14,7,8,7,17,-1,0,0,-1)
link(0,7,12,22,14,3,0,-1,0,1)
link(0,4,4,10,14,15,0,1,0,-1)
east(7,6);east(6,26);north(6,28)
east(26,29);east(29,20);north(28,9)
link(26,14,17,8,8,3,0,-1,0,1)
link(0,10,11,27,14,3,0,-1,0,1)
east(27,8)
link(28,27,10,15,1,10,-1,0,1,0)
link(9,27,10,29,14,3,-1,0,0,1)
north(23,30);east(30,31);east(31,32)
link(33,14,3,22,14,17,0,1,0,-1)
link(33,14,17,18,14,3,0,-1,0,1)
link(33,27,10,32,14,17,-1,0,0,-1)
link(7,14,6,11,14,15,0,1,0,-1)
link(8,14,6,12,14,15,0,1,0,-1)
link(7,7,8,13,1,10,0,1,1,0)
link(6,20,8,14,14,17,0,1,0,-1)
east(13,14);east(14,16)
east(21,7);north(9,23);north(15,16)
link(20,27,10,1,0,7,-1,0,1,0)
link(21,1,10,17,27,10,1,0,-1,0)
link(17,1,10,4,0,7,1,0,1,0)
north(19,18)
link(19,14,17,5,0,7,0,-1,1,0)
link(1,27,8,2,0,7,-1,0,1,0)
link(2,27,8,3,0,7,-1,0,1,0)
link(13,14,16,24,14,3,0,-1,0,1)
link(24,14,17,25,2,10,0,-1,1,0)
# Inclusive footprints. These same rectangles are sent to the scenery painter.
sites={
 6:[(3,4,7,6,'notice'),(12,5,16,8,'bell'),(20,6,21,7,'well'),(21,12,25,14,'tea'),(5,13,6,14,'pine')],
 26:[(3,4,7,7,'fish'),(9,5,12,8,'silk'),(18,4,23,6,'fruit'),(20,11,23,14,'herb'),(6,13,10,15,'fruit'),(25,7,26,8,'pine')],
 27:[(2,3,8,7,'house'),(16,4,21,8,'house'),(7,11,13,15,'house'),(21,13,24,15,'garden'),(11,5,12,7,'pine')],
 28:[(4,4,11,8,'house'),(17,4,24,8,'house'),(5,11,7,13,'pine'),(20,12,22,14,'garden')],
 29:[(2,4,9,6,'wall'),(10,4,12,6,'tower'),(16,4,26,6,'wall'),(6,13,8,15,'pine'),(22,12,25,14,'tower')],
 9:[(2,4,10,6,'wall'),(17,4,22,6,'wall'),(23,4,26,6,'tower'),(5,13,7,15,'pine')],
 7:[(4,5,6,7,'forge'),(19,11,23,13,'coal'),(9,12,11,14,'pine')],
 8:[(4,5,7,7,'dry'),(19,4,24,7,'garden'),(15,11,17,12,'well'),(4,12,6,15,'pine'),(21,12,24,14,'dry')],
 30:[(4,4,6,8,'cliff'),(10,10,12,14,'pine'),(16,4,18,6,'cliff'),(20,12,24,14,'cliff')],
 31:[(2,4,7,5,'ore'),(8,9,11,13,'ore'),(14,6,17,8,'cart'),(19,13,23,15,'ore'),(22,3,26,5,'ore')],
 32:[(4,4,8,7,'tent'),(12,10,13,11,'fire'),(35,4,39,6,'tent'),(20,12,23,15,'palisade'),(9,3,11,4,'store'),(24,4,26,6,'tower')],
 33:[(3,4,7,7,'pine'),(10,10,12,13,'cliff'),(16,5,20,8,'kiln'),(22,12,25,15,'pine')]
}
residents[26]=[(1,21,15),(6,5,8),(7,10,9),(8,19,7)]
residents[28]=[(5,12,9)]
residents[27]=[(3,9,8)]
residents[29]=[(5,19,7)]
def path_ok(z,x,y):
    if any(a<=x<=b and u<=y<=v for a,u,b,v,_ in sites.get(z,())):return False
    if z==32:return 1<=x<=45 and 3<=y<=17 and (not 27<=x<=32 or 8<=y<=11 or y==16)
    if z in (20,21):return 1<=x<=27 and 6<=y<=14 and (not 12<=x<=16 or 9<=y<=11)
    if z==23 and x==14 and y in (3,17):return True
    if z==24:
        if x in (9,10) and y not in (6,7,13):return False
        if x in (18,19) and y not in (8,14,15):return False
        if 12<=x<=15 and 8<=y<=11:return False
        if x in (4,5,23,24) and y in (9,13):return False
    if z==25:
        return (2<=x<=14 and 9<=y<=11 or
                (x-7)**2+(y-10)**2<=17 or (x-17)**2+(y-10)**2<=36 or
                20<=x<=24 and y==7 or 23<=x<=26 and 4<=y<=8 or
                16<=x<=25 and 13<=y<=14 or 22<=x<=26 and 12<=y<=16)
    if z in (10,11,12):return 8<=x<=20 and 7<=y<=15 and not (y==8 and 10<=x<=17)
    if z in (22,23):return 12<=x<=16 and 3<=y<=17 and (not 9<=y<=11 or x==14)
    if z==13 and ((x in (5,6,7,12,13,21,22) and y in (4,5,12,13)) or (x in (15,16,17) and y in (8,9,15))):return False
    if z==13:
        if x==9 and y in (3,4,8,9,12,13,14):return False
        if x==19 and y in (5,6,7,11,12,16,17):return False
        if (x,y) in {(10,9),(11,9),(18,7),(24,4),(25,4),(25,5)}:return False
    if z in (14,18,19) and x in (9,19) and y not in (6,10,15):return False
    if z==6 and 12<=x<=16 and 5<=y<=8:return False
    if z in (7,8) and 11<=x<=17 and y<=5:return False
    return 1<=x<=27 and 3<=y<=17 and not any((x,y)==(u,v) for _,u,v in residents.get(z,[]))
def doorway(z,x,y):
    return next((r for r in roads[z] if r[:2]==(x,y)),None)

def clear(z,x,y):
    if z>=6:return path_ok(z,x,y)
    if z==1 and (x,y) in blocked:return False
    if z:return (1<=x<=27 and 3<=y<=17 and (x,y) not in grove) or (x,y)==(0,7)
    if not(0<=x<=14 and 2<=y<=12):return False
    return not (y<4 or y==12 or (y<6 and (x<4 or x>11)) or (y>8 and (x<3 or x>12)) or (x in (0,14) and y!=7) or (x,y) in [(a,b) for a,b,_ in npcs] or (x in (1,2,3) and y==9) or (x in (10,11) and y==6) or (x==1 and y==6))
def dist(p,x,y):return abs(p['x']-x)+abs(p['y']-y)
def save(t,p):
    if p['z'] not in p.setdefault('visited',[]):p['visited'].append(p['z'])
    store_hero(t,serialize(p))
def serialize(p):
    return json.dumps({k:p[k] for k in ('name','hp','mp','lv','xp','coin','pot','blade','shard','quest','armed','charge','book','job','bag','gear','owned','slots','design','changes','arts','training','med','bosses','death','grave','potion_at','version','miss','cool','z','x','y','face','bar','autoLoot','cacheFound','visited','trialKills','kit','wear','hideHat','starterClaimed','stamps','campCache','stones','bank','capacity','vault','stored')})
def occupant(z,x,y,skip=None):
    return next((q for q in users.values() if q is not skip and q['z']==z and not dist(q,x,y)),None)

def vacant(z,x,y,skip=None):
    return (clear(z,x,y) and not doorway(z,x,y) and not occupant(z,x,y,skip)
            and not any(m['z']==z and m['hp'] and not dist(m,x,y) for m in mobs))

def place(p,z,x,y):
    # Follow walkable neighbours only, even when a doorway is crowded.
    queue=[(x,y)]
    seen=set(queue)
    for u,v in queue:
        if vacant(z,u,v,p):
            p.update(z=z,x=u,y=v)
            return True
        for dx,dy in directions:
            cell=u+dx,v+dy
            if cell not in seen and clear(z,*cell) and not doorway(z,*cell):
                seen.add(cell)
                queue.append(cell)
    return False

def home(p):
    p['face']=0
    return place(p,0,7,7)
def join(t,look,design=None):
    row=load_hero(t)
    p=json.loads(row) if row else dict(name='나루'+str(random.randrange(100,1000)),hp=60,mp=30,lv=1,xp=0,coin=15,pot=4,blade=0,shard=0,quest=False,armed=True)
    if not row and design and design.get('name'):p['name']=design['name']
    p.setdefault('design',{k:v for k,v in (design or {}).items() if k in ('body','hair','face','skin','ink','cloth','gender')})
    p.setdefault('autoLoot',bool(p['quest']))
    p.setdefault('cacheFound',False)
    p.setdefault('owned',[])
    p.setdefault('slots',[0,0,0])
    p['look']=look
    p.setdefault('charge',3)
    p.setdefault('book',0)
    p.setdefault('job',0)
    p.setdefault('trialKills',0)
    p.setdefault('bag',[0]*5)
    p.setdefault('gear',0)
    if row and not p.get('version') and p['lv']<99:
        p['xp']=p['xp']*need[p['lv']]//(30*p['lv'])
    if p.get('version',0)<7:
        rescale(p,(55+5*p['lv'],30))
    p.update(version=7)
    p.setdefault('starterClaimed',False)
    p.setdefault('campCache',False)
    p.setdefault('stamps',0)
    p.setdefault('kit',[])
    p.setdefault('stones',0)
    p.setdefault('bank',0)
    p.setdefault('capacity',64)
    p.setdefault('vault',[])
    p.setdefault('stored',{})
    p.setdefault('wear',[None]*len(parts))
    p.setdefault('hideHat',False)
    p.setdefault('bar',[None]*7)
    p.setdefault('miss',[0,0]);p.setdefault('cool',{})
    p['bag'] += [0]*(len(materials)-len(p['bag']))
    for key,value in dict(changes=0,arts=[],training=0,med=[0]*5,bosses=[],death=None,grave=None,potion_at=0).items():
        p.setdefault(key,value)
    while any(q['name']==p['name'] for q in users.values()):
        p['name']='나루'+str(random.randrange(100,10000))
    p.update(leader=None,invite=None,earned=0,skill=0,pose='',posed=0,bloom=0,id=secrets.token_hex(4),last=0,atk=0,move=0,hit=0,msg=0,spell=False,regen=time.monotonic())
    # A legacy position may now fall inside a building or on a new exit.
    if p.get('z') in sites and 'x' in p and 'y' in p:
        z,x,y=p['z'],p['x'],p['y']
        if not clear(z,x,y) or doorway(z,x,y):
            cells=((u,v) for u in range(1,46 if z==32 else 28) for v in range(3,18) if vacant(z,u,v,p))
            p['x'],p['y']=min(cells,default=(x,y),key=lambda cell:dist(p,*cell))
    # A v0.70 character can be standing inside a new stack of grain.
    if p.get('z')==13 and not clear(13,p.get('x',0),p.get('y',0)):
        p.update(x=2,y=10)
    if not (p.get('z') in range(len(roads)) and 'x' in p and 'y' in p and clear(p['z'],p['x'],p['y']) and not doorway(p['z'],p['x'],p['y'])):
        home(p)
    p.setdefault('face',0)
    if p['lv']>=99:
        p['training']+=p['xp'];p['xp']=0
    if p['death']:
        p['z'],p['x'],p['y'],end=p['death']
        p['until']=time.monotonic()+max(0,min(60,end-time.time()))
    if not place(p,p['z'],p['x'],p['y']) and not home(p):return
    old=loot_sessions.pop(t,None)
    if old:
        for drop in drops:
            if drop['owner']==old:drop['owner']=p['id']
    users[t]=p;save(t,p)
def disconnect(t,p):
    if t in trades:close_trade(trades[t],'연결 종료로 거래 취소')
    if any(e['owner']==p['id'] for e in drops):loot_sessions[t]=p['id']
    leave(p)
    save(t,p)

# type, region and home tile. The old 142 spawn IDs stay intact.
frontier=[
 (z,x,y,k,lv+j%5)
 for z,lv,types in [(30,18,[13,14]),(31,22,[15,16]),(32,26,[17,18]),(33,10,[14,13])]
 for j,(x,y) in enumerate([(3,9),(6,11),(5,15),(8,8),(10,6),(13,5),(15,12),(17,10),(17,15),(21,9),(24,8),(25,16)])
 for k in [types[j%2]] if not any(a<=x<=b and u<=y<=v for a,u,b,v,_ in sites[z])]
frontier.extend([(32,20,9,18,30),(32,26,10,18,30)])
# The patrol, mine and keep use the same position-locked attack telegraphs.
camp_roles={
    (3,9):'보초',(6,11):'궁수',(5,15):'약탈꾼',(8,8):'칼잡이',
    (10,6):'도끼병',(13,5):'궁수',(15,12):'칼잡이',(17,10):'보초',
    (17,15):'약탈꾼',(21,9):'도끼병',(24,8):'두령',(25,16):'궁수',
    (20,9):'호위궁수',(26,10):'호위궁수',
}
camp_hp={'보초':420,'궁수':320,'약탈꾼':270,'칼잡이':475,'도끼병':820,'두령':34000,'호위궁수':430,'호위칼잡이':580}
def camp_turn(m,now,t):
    role=m['role']
    chief=role=='두령'
    archer=role in ('궁수','호위궁수','갱도박쥐')
    z,x,y=m['z'],m['x'],m['y']
    home=m['sx'],m['sy']
    m['next']=now+.79
    if chief:
        present=any(q['z']==32 and q['x']>=33 and not q['death'] for q in users.values())
        if present:m['lastSeen']=now
        if m.get('engaged') and not present and now-m.get('lastSeen',m['hit'])>=18:
            m.clear();m.update(spawn(next(i+142 for i,r in enumerate(frontier) if r[:3]==(32,24,8))),next=now+1)
            for o in mobs:
                if o.get('role','').startswith('호위'):o.update(hp=0,next=8640000000)
            return
    if m.get('targetTiles'):
        cells=m.pop('targetTiles')
        for token,q in users.items():
            if q['z']==z and (q['x'],q['y']) in cells:
                damage(token,q,m['force'],now)
                if m.get('pattern')=='연속참':damage(token,q,38,now)
                if archer and not q['death'] and m['cycle']%3==0:q.update(poison=now+5,venom=now+2)
        m.update(state='공격',attack=now,shot=cells[0] if archer else None,next=now+(.75 if chief and m['phase']==3 else 1.4))
        if chief:
            if m['pattern']=='돌진':
                for u,v in cells:
                    if not free(m,u,v):break
                    m.update(x=u,y=v)
            if m['pattern'] in ('결사참','회전참'):
                m.update(state='빈틈',opening=now+3.2,next=now+3.2)
        return
    awake=m.get('angry',0)>now or chief and m.get('engaged')
    if t is None or not awake and (role=='광맥돌이' or dist(users[t],x,y)>(4 if chief else 5)):
        m['state']='복귀' if dist(m,*home)>1 else '대기'
        if m['state']=='복귀':approach(m,home)
        elif not chief and random.random()<.2:
            a,b=random.choice(directions)
            if free(m,x+a,y+b):m.update(x=x+a,y=y+b,state='배회')
        return
    q=users[t]
    dx,dy=q['x']-x,q['y']-y
    n=abs(dx)+abs(dy)
    if role=='보초' and now>m.get('callAt',0):
        m.update(callAt=now+15,cry=now)
        for o in mobs:
            if o['z']==z and o['hp'] and o.get('role')!='두령' and dist(o,x,y)<=5:o['angry']=now+6
    if not awake and role!='광맥돌이':
        m.update(state='발견',angry=now+8,next=now+.4)
        return
    m['angry']=now+7
    phase=1+(m['hp']<=m['maxhp']*.7)+(m['hp']<=m['maxhp']*.4) if chief else 1
    m['phase']=phase
    if phase>=2 and not m.get('called'):
        m.update(called=True,cry=now)
        for o in mobs:
            if o.get('role','').startswith('호위'):
                fresh=spawn(o['id'])
                for u,v in sorted(((a,b) for a in range(36,46) for b in range(4,14)),key=lambda c:dist(fresh,*c)):
                    if free(fresh,u,v):
                        o.clear();o.update(fresh,hp=fresh['maxhp'],x=u,y=v,angry=now+10,next=now+1)
                        break
    if (role=='약탈꾼' and m['hp']<m['maxhp']*.33 and n<4 or archer and n<3) and now>m.get('fled',0):
        for f,(a,b) in enumerate(directions):
            if abs(dx-a)+abs(dy-b)>n and free(m,x+a,y+b):
                m.update(x=x+a,y=y+b,face=f,state='도주',fled=now+2.7)
                return
    if n>(6 if archer else 2 if chief else 1):
        m['state']='추적'
        approach(m,(q['x'],q['y']))
        if role.endswith('칼잡이'):m['next']=now+.49
        return
    face=(2 if dx>0 else 1) if abs(dx)>abs(dy) else (0 if dy>0 else 3)
    a,b=directions[face]
    cycle=m.get('cycle',0)+1
    m.update(face=face,cycle=cycle,shot=None)
    force=16+m['lv']//3
    heavy=(chief and (cycle%3!=0 or phase==3)) or (role=='광맥돌이' and cycle%3==0)
    if heavy or role=='도끼병' or archer:
        if chief and phase==3 and not m.get('final') and m['hp']<=m['maxhp']*.13:
            cells=[(x+i,y+j) for i in range(-4,5) for j in range(-4,5) if 0<abs(i)+abs(j)<=4]
            label,force,delay='결사참',165,2.1
            m['final']=True
        elif chief and phase==1 and cycle%6==4:
            cells=[(x+a*i,y+b*i) for i in range(1,5)]
            label,force,delay='돌진',88,1.1
        elif chief and phase==3 and cycle%2:
            cells=[(x+i,y+j) for i in range(-3,4) for j in range(-3,4) if 0<abs(i)+abs(j)<=3]
            label,force,delay='회전참',112,1.65
        elif chief and cycle%3==2:
            cells=[(x+a*i+b*j,y+b*i-a*j) for i in range(1,4) for j in range(-2,3)]
            label,force,delay='전방 쪼개기',95,1.22
        else:
            r=0 if archer else 1
            cells=[(x+dx+i,y+dy+j) for i in range(-r,r+1) for j in range(-r,r+1)]
            label,force,delay=('독화살',27,.88) if archer else ('내리찍기',125 if chief else 64,1.18)
        if chief and phase==3 and label=='내리찍기':label,delay='연속참',.72
        m.update(targetTiles=cells,pattern=label,force=force,state='준비',next=now+delay)
    else:
        m.update(state='공격',attack=now,next=now+(.49 if role.endswith('칼잡이') and cycle%2 else 1.65))
        damage(t,q,42 if chief else force,now)

def spawn(i):
    if i>=142:
        z,x,y,k,lv=frontier[i-142]
        hp=lv*5+[0,9,36,-8,14,2][k-13]
        role=''
        sleeping=False
        if z==32:
            role=camp_roles[x,y]
            if (x,y)==(26,10):role='호위칼잡이'
            if (x,y) in ((24,8),(26,10),(20,9)):x+=18
            elif (x,y)==(21,9):x=34
            elif (x,y)==(25,16):y=9
            sleeping=role.startswith('호위')
            k=18 if '궁수' in role else 17
            hp=camp_hp[role]
            if role=='두령':lv=30
        elif z==31:
            role='광맥돌이' if k==15 else '갱도박쥐'
            hp=425 if k==15 else 248
        return dict(role=role,state='대기',phase=1,rat='',lv=lv,id=i,z=z,x=x,y=y,sx=x,sy=y,k=k,hp=0 if sleeping else hp,maxhp=hp,next=8640000000 if sleeping else 0,hit=0,face=1,attack=0,warn=None,pulse=0)
    z=i//14+1
    j=i%14
    x,y=[(5,7),(8,4),(8,11),(12,8),(12,4),(14,13),(17,7),(19,15),(22,5),(24,8),(26,12),(9,15),(5,14),(20,10)][j]
    k=([0,3][j%2] if z==1 else (1 if j%3 else 2) if z==2 else (4 if j==9 else 2))
    if z==1:
        x,y={2:(6,8),3:(13,8),4:(13,4)}.get(j,(x,y))
        k={3:5,6:6,7:5,9:6,10:5,13:6}.get(j,k)
    if z==4:k=9 if j==9 else 7+j%2
    if z==5:
        k=12 if j==9 else 11 if j in (6,8,10) else 10
        if j in (6,8,10):x,y={6:(21,8),8:(24,6),10:(24,10)}[j]
    if i>=70:
        z,k,lv=extra[i-70]
        x,y=[(4,10),(7,6),(7,14),(12,10),(16,7),(23,10),(24,15),(21,5)][(i-70)%8]
    hp=[14,32,38,11,168,30,54,62,78,285,96,50,390][k]+(12 if z==3 and k==2 else 0)
    lv=[1,3+j%3,5+j%3,2,8,3,4,3+j%5,6+j%4,9,10+j%7,14+j%5,19][k]
    if z==13:
        x,y=[(6,8),(8,6),(7,14),(12,10),(15,6),(23,10),(24,15),(23,5)][(i-70)%8]
    if z==24:
        x,y=[(4,10),(7,6),(7,14),(12,6),(16,9),(23,10),(24,15),(21,5)][(i-70)%8]
    rat=''
    if z==17:lv=8+(i-70)%8
    if z==13:rat='새끼들쥐' if (i-70)%8 in (0,1,2) else '들쥐'
    if z in (24,25):
        slot=(i-70)%8
        if z==25:
            x,y=[(6,10),(8,8),(12,10),(15,13),(17,7),(18,11),(24,14),(19,9)][slot]
        rat=('들쥐' if slot%2==0 else '회색쥐') if z==24 else ('거대쥐' if slot==7 else '붉은쥐')
        hp,lv={'들쥐':(11,3),'회색쥐':(32,5),'붉은쥐':(44,7),'거대쥐':(168,9)}[rat]
    return dict(rat=rat,lv=lv,id=i,z=z,x=x,y=y,sx=x,sy=y,k=k,hp=hp,maxhp=hp,next=0,hit=0,face=1,attack=0,warn=None,pulse=0)
extra=[(z,k,lv) for z,kinds,lv in [(13,[3],2),(14,[3,2],5),(15,[0,3],1),(16,[5,6],6),(17,[7,8],4),(18,[10],10),(19,[10],14),(24,[3],4),(25,[3],6)] for k in (kinds*8)[:8]]
mobs=[spawn(i) for i in range(70+len(extra)+len(frontier))]
def territory(m,x,y):
    z=m['z']
    if m.get('role')=='두령':return 34<=x<=45 and 3<=y<=17
    if m['k']>=13:return abs(x-m['sx'])+abs(y-m['sy'])<=6 and all(abs(x-u)+abs(y-v)>2 for u,v,*_ in roads[z])
    if not m.get('rat'):return True
    if z==13 and x<=4:return False
    return (abs(x-m['sx'])+abs(y-m['sy'])<=5 and
            all(abs(x-u)+abs(y-v)>2 for u,v,*_ in roads[z]))

def respawn(m):
    fresh=spawn(m['id'])
    if fresh['rat'] or fresh['k']>=13:
        z,x,y=fresh['z'],fresh['x'],fresh['y']
        cells=[(x+a,y+b) for a in range(-3,4) for b in range(-3,4) if abs(a)+abs(b)<=3]
        random.shuffle(cells)
        for u,v in cells:
            if (free(fresh,u,v) and (u,v)!=(m['x'],m['y']) and
                all(p['z']!=z or dist(p,u,v)>3 for p in users.values())):
                fresh.update(x=u,y=v)
                break
        else:return
    elif not free(fresh,fresh['x'],fresh['y']):return
    m.clear()
    m.update(fresh)

def free(m,x,y):
    z=m['z']
    return (x>1 and territory(m,x,y) and clear(z,x,y) and not doorway(z,x,y)
            and not any(e['z']==z and e['hp'] and (e['x'],e['y'])==(x,y) for e in mobs)
            and not any(q['z']==z and (q['x'],q['y'])==(x,y) for q in users.values()))
def members(p):
    if not p['leader']:return []
    return sorted((q for q in users.values() if q['leader']==p['leader']),
                  key=lambda q:q['id']!=p['leader'])

def allied(p,q):
    return q is p or bool(p['leader'] and p['leader']==q['leader'])

def leave(p):
    p['invite']=None
    for q in users.values():
        if q['invite'] and q['invite']['from']==p['id']:q['invite']=None
    rest=[q for q in members(p) if q is not p]
    p['leader']=None
    for q in rest:q['leader']=rest[0]['id'] if len(rest)>1 else None

def party(p,d,now):
    a=d['a']
    if a=='leave':
        leave(p);return '파티에서 나왔습니다.'
    if a=='decline':
        p['invite']=None;return '초대를 거절했습니다.'
    if a=='invite':
        if p['leader'] and p['leader']!=p['id']:return '파티장만 초대할 수 있습니다.'
        if len(members(p))>=4:return '파티 정원은 네 명입니다.'
        matches=[q for q in users.values() if q['name']==d['name'].strip()]
        if len(matches)!=1:return '접속 중인 친구의 고유한 별명을 입력하세요.'
        q=matches[0]
        if q is p or q['leader'] or q['invite']:return '지금은 초대할 수 없습니다.'
        q['invite']=dict(name=p['name'],until=now+30,**{'from':p['id']})
        return q['name']+'님에게 초대를 보냈습니다.'
    inv=p['invite']
    if not inv or inv['from']!=d.get('id'):return '초대가 만료되었습니다.'
    p['invite']=None
    q=next((x for x in users.values() if x['id']==inv['from']),None)
    if (p['leader'] or not q or inv['until']<=now or q['leader'] not in (None,q['id'])
            or len(members(q))>=4):return '가입할 수 없는 파티입니다.'
    p['leader']=q['leader']=q['id']
    q['invite']=None
    return '파티에 합류했습니다.'

# Slot zero retains the original sword and crafting bonuses.
equipment_names=['없음','나뭇가지','철검','수련복','가죽갑옷','철갑옷','두건','철투구','가죽장갑']
slots=[-1,0,0,1,1,1,2,2,0]
def seal(p):
    if p['lv']>=20 and 12 in p['bosses']:return 2
    if p['lv']>=10 and 9 in p['bosses']:return 1
    return 0

# The legacy three slots remain the base layer for existing saves.
parts='주무기 보조무기 갑옷 투구 장갑 신발 목걸이 왼반지 오른반지 허리띠 등'.split()
grades='일반 정제 희귀 명품 전설'.split()
catalog={}
def define(key,name,job,slot,lv,grade,tier,zone=None):
    cost=(lv*9+10)*(1+grade)
    catalog[key]=dict(key=key,name=name,job=job,slot=slot,lv=lv,grade=grade,tier=tier,zone=zone,
        attack=tier*2+grade if slot==0 else int(slot in (1,4,7,8))*tier,
        defense=tier*2 if slot==2 else tier if slot in (1,3,5,9) else 0,
        hp=tier*(6 if slot==2 else 2),mp=tier*(4 if job in (3,4) or slot==6 else 1),
        bonus=grade+1 if grade>=2 else 0,buy=0 if zone else cost,sell=cost//5,
        recipe=None if zone else [16 if lv<=10 else 9 if lv<=20 else 21,lv//5*2,cost//2],
        art=key,icon='bag-'+key,ground='floor-'+key)
for job,rows in enumerate([
 ('수련철검 청동장검 흑철검 적월도 은광대검 파성검','버들방패 철벽방패 산성대방패','수련찰갑 흑철찰갑 홍련판갑','수련철모 철위투구 봉황투구'),
 ('수련쌍검 달잎단검 그림자쌍검 은월쌍도 흑영쌍아 월하쌍극','손칼 은날손칼 월하비수','밤빛무복 그림자경갑 월하전포','검은두건 비연관 은월건'),
 ('버들법장 홍옥법장 벽옥법장 뇌운법장 자운법장 천화법장','불씨경 홍옥경 천화경','버들포 벽옥장포 자운법의','구름건 자운관 천화관'),
 ('대나무지팡이 약초목장 청심목장 백련장 영목지팡이 월백신장','청심부 백련부 월백경전','약초복 백련포 월백법의','풀잎건 백련관 월백관')],1):
    for slot,names in enumerate(rows):
        for tier,name in enumerate(names.split(),1):
            level=tier*5 if not slot else [5,15,25][tier-1]
            define(f'{job}-{slot}-{tier}',name,job,slot,level,(level-5)//10,tier)
for z,slot,name in [(1,6,'멧돼지의어금니'),(2,10,'달그늘망토'),(3,6,'달그림자목걸이'),(4,5,'수달가죽신'),
        (5,9,'불씨의심장'),(13,7,'작은은반지'),(14,5,'물길장화'),(15,9,'수련띠'),(16,4,'북문장갑'),
        (17,7,'물빛반지'),(18,4,'숯장이장갑'),(19,6,'불꽃목걸이'),(24,4,'청동손목띠'),(25,6,'쥐왕의송곳니'),
        (30,9,'흑철허리띠'),(31,7,'순은결정반지'),(32,10,'산채두령망토'),(33,5,'숯빛신')]:
    define('z'+str(z),name,0,slot,max(1,minimum[z]),3 if z in (5,19,31,32) else 2,2,z)
define('chief-cloak','산채두령의망토',0,10,30,3,3)
catalog['chief-cloak'].update(buy=0,recipe=None,defense=2)
cloak_recipe=dict(key='chief-cloak',stamps=5,goods=[[22,30],[6,20]],fee=1500)
upgrade_rules=([100,100,90,80,70,60,50,40,30,15],[60,90,120,160,230,340,490,720,1000,1800],[0,0,1,1,1,2,2,3,3,5],8)
# Prices include a coin sink greater than any resale value.
define('work-ring','삼베매듭반지',0,7,5,0,1)
catalog['work-ring'].update(buy=0,sell=6,recipe=None)
workshop={'work-ring':('삼베매듭반지',0,4,30,2),'tea':('말린 약초',7,2,7,1),'stone':('연마석',9,2,12,2)}
def make(t,p,key):
    r=cloak_recipe
    if key==r['key']:
        if not near_npc(p,2):return '대장장이에게 가세요.'
        if len(p['kit'])>=32:return '장비 가방이 가득 찼습니다.'
        if p['stamps']<r['stamps'] or p['coin']<r['fee'] or any(p['bag'][i]<n for i,n in r['goods']):
            return '인장, 재료와 금전을 확인하세요.'
        item=dict(instance(key),method='craft')
        p['stamps']-=r['stamps'];p['coin']-=r['fee']
        for i,n in r['goods']:p['bag'][i]-=n
        p['kit'].append(item)
        save(t,p)
        return catalog[key]['name']+' 제작 완료'
    if key not in workshop:return '제작법을 확인하세요.'
    name,i,count,cost,npc=workshop[key]
    if not near_npc(p,npc):return '장인 곁으로 이동하세요.'
    if p['bag'][i]<count or p['coin']<cost:return '재료나 금전이 부족합니다.'
    if key=='work-ring':
        if len(p['kit'])>=32:return '장비 가방이 가득 찼습니다.'
        p['kit'].append(dict(instance(key),method='craft'))
    elif key=='tea':p['med'][0]+=1
    else:p['stones']+=1
    p['bag'][i]-=count;p['coin']-=cost
    save(t,p)
    return name+' 제작 완료'

def stash(t,p,d):
    if not near_npc(p,0):return '주모 연화에게 가세요.'
    op=d.get('op')
    box=p['stored']
    if op=='sort':
        p['vault'].sort(key=lambda o:(catalog[o['key']]['slot'],-o['plus'],o['key']))
    elif op in ('putGoods','getGoods'):
        i,n=d.get('i'),d.get('n')
        if type(i)!=int or not 0<=i<len(p['bag']) or type(n)!=int or n<=0:return '재료와 수량을 확인하세요.'
        k=str(i);have=box.get(k,0)
        if op=='putGoods':
            if not have and len(box)+len(p['vault'])>=p['capacity']:return '빈칸이 필요합니다.'
            if n>p['bag'][i]:return '보유량이 부족합니다.'
        else:
            if n>have:return '보관량이 부족합니다.'
            n=-n
        p['bag'][i]-=n;box[k]=have+n
        if not box[k]:del box[k]
    elif op=='expand':
        if p['capacity']>=160 or p['coin']<500:return '160칸 한도와 500냥을 확인하세요.'
        p['capacity']+=16;p['coin']-=500
    elif op in ('deposit','withdraw'):
        n=d.get('n')
        src,dst=('coin','bank') if op=='deposit' else ('bank','coin')
        if type(n)!=int or not 0<n<=p[src]:return '금액을 확인하세요.'
        p[src]-=n;p[dst]+=n
    elif op in ('put','get'):
        src,dst,limit=(p['kit'],p['vault'],p['capacity']-len(box)) if op=='put' else (p['vault'],p['kit'],32)
        item=next((o for o in src if o['uid']==d.get('uid')),None)
        if not item or item['uid'] in p['wear'] or len(dst)>=limit:return '장착 여부와 빈칸을 확인하세요.'
        src.remove(item);dst.append(item)
    else:return '보관 동작 확인'
    save(t,p)
    return '보관함 변경 완료'

trades={}
def close_trade(deal,msg):
    for t in deal['who']:
        trades.pop(t,None)
        if t in users:users[t]['receipt']=msg

def current(t,now):
    deal=trades.get(t)
    if not deal:return
    a,b=[users.get(u) for u in deal['who']]
    if (not a or not b or a['z']!=b['z'] or dist(a,b['x'],b['y'])>2 or
        any(p['death'] or now-p['last']>6 for p in (a,b)) or now>=deal['expires']):
        close_trade(deal,'거리가 멀거나 시간이 지나 거래가 취소됐습니다.')
        return
    return deal

def trade_view(t,now):
    r=current(t,now)
    if not r:return None
    a,b=r['who']
    return dict(id=r['id'],rev=r['rev'],mine=int(t==b),names=[users[u]['name'] for u in (a,b)],
                accepted=r['accepted'],offers=r['offers'],ok=r['ok'])

def personal_trade(t,d,now):
    p=users[t];r=current(t,now);op=d.get('op')
    if op=='ask':
        peer=next((u for u,q in users.items() if q['id']==d.get('peer')),None)
        if r or peer is None or peer==t or current(peer,now):return '이미 거래 중이거나 상대가 없습니다.'
        q=users[peer]
        if p['z']!=q['z'] or q['death'] or dist(p,q['x'],q['y'])>2:return '두 칸 안에서 거래하세요.'
        trades[t]=trades[peer]=dict(id=secrets.token_hex(12),rev=0,who=[t,peer],accepted=False,
            offers=[dict(gear=[],coin=0,goods={}) for _ in range(2)],ok=[False,False],expires=now+90)
        return '거래 요청을 보냈습니다.'
    if not r or d.get('id')!=r['id'] or d.get('rev')!=r['rev']:return '거래 내용이 변경됐습니다. 다시 확인하세요.'
    i=r['who'].index(t)
    if op=='cancel':
        close_trade(r,'거래 취소')
        return '거래 취소'
    if not r['accepted']:
        if op!='accept' or i!=1:return '거래 수락을 기다립니다.'
        r['accepted']=True;r['rev']+=1
        return '거래 시작'
    offer=r['offers'][i]
    if op=='approve':
        r['ok'][i]=True
        if not all(r['ok']):return '상대의 최종 승인을 기다립니다.'
        if not any(o['coin'] or o['gear'] or o['goods'] for o in r['offers']):
            r['ok']=[False,False];return '보낼 물건이나 금전을 먼저 등록하세요.'
        updated=[]
        for n,u in enumerate(r['who']):
            actor=users[u]
            give,take=r['offers'][n],r['offers'][1-n]
            items=list(actor['kit']);bag=list(actor['bag'])
            if (give['coin']>actor['coin'] or any(o not in items or o['uid'] in actor['wear'] for o in give['gear'])
                or len(items)-len(give['gear'])+len(take['gear'])>32 or any(bag[int(k)]<v for k,v in give['goods'].items())):
                close_trade(r,'소지품 변경 또는 가방 부족으로 거래 취소')
                return '거래 취소'
            for o in give['gear']:items.remove(o)
            items.extend(take['gear'])
            for k,v in give['goods'].items():bag[int(k)]-=v
            for k,v in take['goods'].items():bag[int(k)]+=v
            updated.append(dict(actor,kit=items,bag=bag,coin=actor['coin']-give['coin']+take['coin']))
        ids=[o['uid'] for a in updated for o in a['kit']+a['vault']]
        if len(set(ids))!=len(ids):
            close_trade(r,'장비 번호 충돌로 거래 취소')
            return '거래 취소'
        try:commit_trade(r['id'],[(u,serialize(a)) for u,a in zip(r['who'],updated)],json.dumps(r['offers']))
        except Exception:
            close_trade(r,'저장 실패로 거래 취소')
            return '거래 저장 실패'
        for u,a in zip(r['who'],updated):users[u].update(a)
        close_trade(r,'거래 완료')
        return '거래 완료'
    if op=='coin':
        n=d.get('n')
        if type(n)!=int or not 0<=n<=p['coin']:return '금액 확인'
        offer['coin']=n
    elif op=='item':
        item=next((o for o in p['kit'] if o['uid']==d.get('uid')),None)
        if not item or item['uid'] in p['wear']:return '미착용 장비를 선택하세요.'
        if item in offer['gear']:offer['gear'].remove(item)
        elif len(offer['gear'])+len(offer['goods'])<3:offer['gear'].append(item.copy())
        else:return '최대 세 종류까지 등록됩니다.'
    elif op=='goods':
        k,n=d.get('k'),d.get('n')
        if type(k)!=int or not 0<=k<len(p['bag']) or type(n)!=int or not 0<=n<=p['bag'][k]:return '재료 수량 확인'
        if not n:offer['goods'].pop(str(k),None)
        elif str(k) in offer['goods'] or len(offer['gear'])+len(offer['goods'])<3:offer['goods'][str(k)]=n
        else:return '최대 세 종류까지 등록됩니다.'
    else:return '거래 동작 확인'
    r['rev']+=1;r['ok']=[False,False];r['expires']=now+90
    return '조건 변경 · 양쪽 승인 초기화'

def instance(key,source=None):
    # Store the actual source on each copy, including identical rings.
    return dict(uid=secrets.token_hex(12),key=key,plus=0,life=100,
                origin=source['z'] if source else None,
                monster=source['k'] if source else None,rat=(source.get('role') or source.get('rat','')) if source else '')
def outfit(p):
    return [(catalog[r['key']],r) for r in p.get('kit',[]) if r['uid'] in p.get('wear',[])]
def finery(p):
    equipped={o['uid']:o for o in p.get('kit',[])}
    worn=[equipped.get(uid,{}) for uid in p.get('wear',[])]
    cape=worn[10].get('key') if len(worn)>10 else None
    return [2 if cape=='chief-cloak' else int(bool(cape)),max((o.get('plus',0) for o in worn),default=0)]

def wardrobe(p):
    return [next((catalog[r['key']]['tier'] for r in p.get('kit',[]) if r['uid']==uid),0)
            if i!=3 or not p.get('hideHat') else 0 for i,uid in enumerate(p.get('wear',[])[:4])]
gear_odds=(180,60,12)
unique_odds=3

def candidates(job,level,grade):
    return [key for key,r in catalog.items() if r['job'] and r['job']==job and
            r['grade']==grade and r['lv']<=max(5,level+5)]

def gearroll(p,m):
    special='z'+str(m['z'])
    if special in catalog and random.randrange(10000)<unique_odds:
        return instance(special,m)
    roll=random.randrange(10000)
    for grade,weight in enumerate(gear_odds):
        if roll<weight:
            choices=candidates(p['job'],m['lv'],grade)
            return instance(random.choice(choices),m) if choices else None
        roll-=weight
    return None

def kit_action(t,p,d):
    op=d.get('op')
    if op=='stamp':
        if p['z'] not in peace or p['stamps']<5 or len(p['kit'])>=32:return '마을에서 인장 5개와 가방 한 칸이 필요합니다.'
        p['stamps']-=5
        p['kit'].append(instance('z32'))
    elif op=='hat':p['hideHat']=not p['hideHat']
    elif op=='sort':p['kit'].sort(key=lambda r:(catalog[r['key']]['slot'],-catalog[r['key']]['lv'],r['key']))
    elif op in ('buy','craft','claim'):
        r=catalog.get(str(d.get('key')))
        if not r or not r['buy'] or r['job']!=p['job'] or p['z'] not in peace:return '마을에서 자기 사문 장비만 구매할 수 있습니다.'
        if len(p['kit'])>=32:return '가방이 가득 찼습니다.'
        if op=='claim':
            if p['starterClaimed'] or not p['quest'] or r['lv']!=5 or r['slot']!=0:
                return '달조각 의뢰 후 첫 사문 무기 한 번만 지급합니다.'
            p['starterClaimed']=True
        elif op=='craft':
            material,count,cost=r['recipe']
            if p['bag'][material]<count or p['coin']<cost:return '재료 또는 엽전이 부족합니다.'
            p['bag'][material]-=count
            p['coin']-=cost
        else:
            if p['coin']<r['buy']:return '엽전이 부족합니다.'
            p['coin']-=r['buy']
        item=instance(r['key'])
        item['method']=op
        p['kit'].append(item)
    else:
        item=next((v for v in p['kit'] if v['uid']==d.get('uid')),None)
        if not item:return '소지한 장비를 선택하세요.'
        r=catalog[item['key']]
        uid=item['uid']
        if op=='wear':
            slot=d.get('slot',r['slot'])
            if type(slot)!=int or not (slot==r['slot'] or slot==8 and r['slot']==7):return '부위 확인'
            if p['lv']<r['lv'] or r['job'] not in (0,p['job']):return '요구 성과 사문을 확인하세요.'
            if uid in p['wear']:p['wear'][p['wear'].index(uid)]=None
            p['wear'][slot]=uid
            if slot==0:p['armed']=True
        elif op=='off':
            if uid not in p['wear']:return '착용하지 않은 장비입니다.'
            p['wear'][p['wear'].index(uid)]=None
        elif op=='sell':
            if uid in p['wear'] or p['z'] not in peace:return '마을에서 장비를 벗고 판매하세요.'
            p['kit'].remove(item);p['coin']+=r['sell']
        elif op=='upgrade':
            lvl=item['plus']
            rates,fees,stones,drop=upgrade_rules
            if not 0<=lvl<len(rates) or p['z'] not in peace:return '마을에서 +10까지 강화 가능합니다.'
            if d.get('level',lvl)!=lvl:return '강화 단계가 바뀌었습니다.'
            if p['coin']<fees[lvl] or p['stones']<stones[lvl]:return '연마석 또는 금전이 부족합니다.'
            p['coin']-=fees[lvl];p['stones']-=stones[lvl]
            success=secrets.randbelow(100)<rates[lvl]
            item['plus']+=1 if success else -int(lvl+1>=drop)
            save(t,p)
            return ('강화 성공' if success else '강화 실패')+f" · {r['name']} +{lvl} → +{item['plus']}"
        else:return '장비 동작 확인'
    p['hp']=min(p['hp'],limits(p)[0]);p['mp']=min(p['mp'],limits(p)[1])
    save(t,p)
    return '장비 변경 완료'

def limits(p):
    hp,mp=base_limits(p)
    for r,item in outfit(p):
        hp+=r['hp'];mp+=r['mp']
    return hp,mp

def base_limits(p):
    lv,j=p['lv'],p['job']
    if not j:return 55+5*lv,30
    hp,mp=((300,70),(220,100),(150,280),(190,240))[j-1]
    return 60+(hp-60)*lv//30,30+(mp-30)*lv//30

def rescale(p,old):
    for key,base,limit in zip(('hp','mp'),old,limits(p)):
        p[key]=min(limit,max(int(p[key]>0),(p[key]*limit+base//2)//base))

def stats(p):
    w,c,h=p['slots']
    j=p['job']
    rank=p['lv']//5
    hp,mp=limits(p)
    worn=outfit(p)
    power=sum(r['attack']+item['plus'] for r,item in worn if r['slot'] or p['armed'])
    defense=sum(r['defense'] for r,item in worn)
    bonus=sum(r['bonus'] for r,item in worn)
    return dict(maxHP=hp,maxMP=mp,magic=power+bonus+5+p['lv']+[0,0,1,5,3][j]*rank,
                healing=bonus+[0,0,0,1,3][j]*rank,dodge=[0,0,8,2,3][j],
                regen=[2,4,4,7,6][j],seal=seal(p),power=power+[0,1,2,3,1][j]*rank+(5+2*seal(p)+3*p['blade']+{0:0,1:1,2:5,8:3}[w] if p['armed'] else 1)+p['lv']+3*bool(p['gear']&2)+5*bool(p['gear']&4),
                armor=defense+[0,2,1,0,1][j]+[0,rank,rank//3,0,rank//2][j]+2*bool(p['gear']&1)+{0:0,3:1,4:3,5:5}[c]+{0:0,6:1,7:2}[h])

def collect(p,item):
    if item and item not in p['owned']:p['owned'].append(item)

materials='토끼털 여우실 밤날개 낡은가죽 월식핵 송곳니 질긴가죽 고기 단단한가죽 철광석 석탄 물비늘 숯불 부활부적 갈대심 먹빛숯 쥐꼬리 회색가죽 붉은송곳니 거대쥐가죽 흑요석 은광석 산채패 숯솔방울'.split()
prices=[2,5,6,3,80,4,7,5,10,25,14,8,10,0,6,10,2,5,6,15,11,15,19,7]
# Independent basis-point rolls. Quest fragments and coins are handled at settlement.
loot=[
 [('토끼털',6000),('약초',1200),('수련복',150)],
 [('여우실',6000),('약초',800),('나뭇가지',200)],
 [('밤날개',6000),('가죽갑옷',100)],
 [('낡은가죽',4500),('동전주머니',800),('두건',100)],
 [('월식핵',10000),('철투구',500),('부활부적',300)],
 [('송곳니',3500),('질긴가죽',2000),('가죽장갑',100)],
 [('고기',5000),('단단한가죽',2500),('철광석',500),('철검',50)],
 [('물비늘',5500),('약초',1500)],[('단단한가죽',4500),('질긴가죽',3500)],
 [('물비늘',10000),('부활부적',800),('철검',400)],
 [('석탄',6000),('철광석',3200)],[('숯불',6000),('석탄',4000)],
 [('철광석',10000),('석탄',10000),('부활부적',1200)]]
potions=[('약초',1,5,30),('말린 약초',10,20,60),('회복탕',25,80,150),('산삼탕',45,250,400),('백년산삼',70,800,1000),('천년영약',90,3000,0)]
def skill_data(j,i):
    if i in range(20,27):return scroll(j,i)
    r=balance['skills'][16*(j-1)+i]
    return dict(r,lv=r['level'],active=i<5 or (j==4 and i==10))
def requirements(p,i):
    r=skill_data(p['job'],i)
    item=(r['item'] or '').replace(' ','')
    req=[(str(r['level'])+'성',p['lv']>=r['level']),('선행 기술',i in (0,20) or i-1 in p['arts']),(str(r['fee'])+'냥',p['coin']>=r['fee'])]
    if item:req.append((item+' '+str(r['count']),item in materials and p['bag'][materials.index(item)]>=r['count']))
    if i==21:
        count=p['trialKills']
        req.append((f"{trials[p['job']][1]} 수련 {count}/2",count>=2))
    elif r['trial']:req.append((r['trial'],p['quest'] if i in (0,20) else i==3 and 12 in p['bosses']))
    return req
def learn(t,p,i):
    j=p['job']
    if not j or (i not in range(16) and i not in range(20,27)):return '먼저 J로 전직하세요.'
    if not near_npc(p,masters[j]):return '자기 사부 가까이 두 칸 안으로 가세요.'
    if i in p['arts']:return '이미 배운 기술입니다.'
    r=skill_data(j,i)
    if not r['active']:return '아직 전수하지 않는 기술입니다.'
    missing=[k for k,v in requirements(p,i) if not v]
    if missing:return '부족 · '+' / '.join(missing)
    p['coin']-=r['fee']
    if r['item']:p['bag'][materials.index(r['item'].replace(' ',''))]-=r['count']
    p['arts'].append(i)
    save(t,p);return r['name']+' 습득! K로 기술 보기'
def grow(p,xp):
    p['xp']+=xp
    while p['lv']<99 and p['xp']>=need[p['lv']]:
        p['xp']-=need[p['lv']];p['lv']+=1;p['hp']=limits(p)[0]
    if p['lv']>=99:p['training']+=p['xp'];p['xp']=0
    if p.get('death'):p['hp']=0

def revive(t,p,now,kind):
    lv=p['lv']
    loss=min(p['xp']//50,need[lv]//200) if 10<=lv<99 else 0
    if kind=='town':
        if loss:p['grave']=[*p['death'][:3],loss//2,time.time()+900]
        if not home(p):return
    elif kind=='charm':loss=0
    else:loss//=4
    p['xp']-=loss
    hp,mp=limits(p)
    p.update(hp=max(1,hp//4 if kind=='heal' else hp if kind=='town' and lv<10 else hp//2),
             mp=mp,death=None,revived=now,safe=now+3,poison=0)
    save(t,p)
def damage(t,p,amount,now):
    if p['death'] or p.get('safe',0)>now:return
    rate=stats(p)['dodge']
    if rate and amount<100:p['dodgeMeter']=p.get('dodgeMeter',0)+rate
    if p.get('dodgeMeter',0)>=100:
        p['dodgeMeter']-=100
        p['evaded']=now
        return
    armor=stats(p)['armor']
    amount=max(1,round(amount*18/(18+armor)) if p['z'] in (31,32) else amount-armor)
    if p.get('guard',0)>now:p['blocked']=now;amount=max(1,amount*2//5)
    if p.get('shield',0)>now and p['absorb']:
        used=min(p['absorb'],amount);amount-=used;p['absorb']-=used
        for q in users.values():
            if q['id']==p['protector'] and allied(q,p) and q['z']==p['z'] and not q['death']:q['credit']=now
    p['hp']=max(0,p['hp']-amount)
    p.pop('casting',None)
    p.update(pose='',hit=now)
    if not p['hp']:
        p.update(death=[p['z'],p['x'],p['y'],time.time()+60],until=now+60,poison=0)
        save(t,p)

for n in ['흑요석','흑요석','은광석','은광석','산채패','산채패']:
    loot.append([(n,4400),('약초',1500)])
def winnings(k):
    return [name for name,bp in loot[k] if random.randrange(10000)<bp]
def grant(p,goods):
    for name in goods:
        if name=='달조각':p['shard']+=int(not p['quest'] and p['shard']<3)
        elif name in materials:p['bag'][materials.index(name)]+=1
        elif name=='약초':p['pot']+=1
        elif name=='동전주머니':p['coin']+=15
        else:collect(p,equipment_names.index(name))


def trade(t,p,a,i):
    if p['z'] not in peace:return '마을에 돌아가세요.'
    if a=='forge':
        if not near_npc(p,2):return '대장장이에게 가세요.'
        if 5 in p['owned']:return '이미 철갑옷이 있습니다.'
        if p['lv']<20 or p['coin']<3000 or any(p['bag'][k]<n for k,n in [(9,30),(8,15),(10,10)]):return '20성 · 철광석30 · 단단한가죽15 · 석탄10 · 3000냥'
        p['coin']-=3000;p['bag'][9]-=30;p['bag'][8]-=15;p['bag'][10]-=10;collect(p,5)
        save(t,p);return '철갑옷 제작 성공! Z로 착용하세요.'
    if not near_npc(p,1):return '약장수에게 가세요.'
    if a=='sell':
        if i not in range(len(prices)) or not prices[i] or not p['bag'][i]:return '팔 수 없는 물건입니다.'
        p['bag'][i]-=1;p['coin']+=prices[i];save(t,p);return materials[i]+' 판매 +'+str(prices[i])+'냥'
    if i not in range(6):return ''
    name,lv,cost,_=potions[i]
    if p['lv']<lv or p['coin']<cost:return '레벨 또는 엽전이 부족합니다.'
    p['coin']-=cost
    if i:p['med'][i-1]+=1
    else:p['pot']+=1
    save(t,p);return name+' 구입'

def approach(m,goal):
    from collections import deque
    start=(m['x'],m['y'])
    pending=deque([(start,None)])
    visited={start}
    while pending:
        (x,y),step=pending.popleft()
        if (x,y)==goal:
            if step:
                dx,dy=step
                m.update(x=start[0]+dx,y=start[1]+dy,face=directions.index(step))
            return
        for dx,dy in directions:
            q=x+dx,y+dy
            if q not in visited and (free(m,*q) or q==goal and step):
                visited.add(q)
                pending.append((q,step or (dx,dy)))

def rat_turn(m,now,token):
    kind=m['rat']
    young=kind=='새끼들쥐'
    active=m.get('angry',0)>now
    reach=5 if active else 0 if young else 2 if kind=='들쥐' else 4
    target=users.get(token)
    m['next']=now+(.62 if kind=='회색쥐' else .87)
    if target and territory(m,target['x'],target['y']) and dist(m,target['x'],target['y'])<=reach:
        delta=target['x']-m['x'],target['y']-m['y']
        if delta in directions:
            m.update(face=directions.index(delta),attack=now,next=now+(1.6 if young else 1.24))
            damage(token,target,{'새끼들쥐':2,'들쥐':4,'회색쥐':6,'붉은쥐':8,'거대쥐':12}[kind],now)
        else:approach(m,(target['x'],target['y']))
    elif dist(m,m['sx'],m['sy'])>2:approach(m,(m['sx'],m['sy']))
    elif random.random()<.31:
        dx,dy=random.choice(directions)
        x,y=m['x']+dx,m['y']+dy
        if free(m,x,y):m.update(x=x,y=y,face=directions.index((dx,dy)))

def frontier_turn(m,now,t):
    k=m['k']
    m['next']=now+1.05
    home=m['sx'],m['sy']
    if t is None:
        if dist(m,*home):approach(m,home)
        return
    q=users[t]
    dx,dy=q['x']-m['x'],q['y']-m['y']
    n=abs(dx)+abs(dy)
    awake=m.get('angry',0)>now
    if k==13 and n<=3 and not awake:
        # Timid deer run away when startled.
        for f,(a,b) in enumerate(directions):
            x,y=m['x']+a,m['y']+b
            if abs(dx-a)+abs(dy-b)>n and free(m,x,y):
                m.update(x=x,y=y,face=f)
                break
        return
    if not awake and (k in (13,15) or n>4):
        if dist(m,*home)>1:approach(m,home)
        return
    if k in (16,18) and 2<=n<=4 and not dx*dy:
        a,b=dx//n,dy//n
        if all(clear(m['z'],m['x']+a*i,m['y']+b*i) for i in range(1,n)):
            m.update(face=directions.index((a,b)),attack=now,shot=[q['x'],q['y']],next=now+2.3)
            damage(t,q,6+m['lv']//4,now)
            return
    if n==1:
        m.update(face=directions.index((dx,dy)),attack=now,shot=None,next=now+1.7)
        damage(t,q,5+m['lv']//3,now)
    else:approach(m,(q['x'],q['y']))

def tick(now,active=None):
    drops[:]=[b for b in drops if b['until']>now]
    if loot_sessions:
        owners={e['owner'] for e in drops}
        for token,owner in list(loot_sessions.items()):
            if owner not in owners:del loot_sessions[token]
    for t,p in list(users.items()):
        if p.get('slash') and now>=p['slash'][0]:
            due,target,zone,amount=p.pop('slash')
            foe=next((m for m in mobs if m['id']==target and m['z']==zone and m['hp']),None)
            if foe and not p['death'] and p['z']==zone and now-due<1 and dist(p,foe['x'],foe['y'])<=1:
                strike(p,foe,amount,now)
                save(t,p)
        if p['grave'] and p['grave'][4]<=time.time():p['grave']=None;save(t,p)
        if p.get('casting') and not any(q['id']==p['casting'][0] and q['death'] and allied(p,q)
                and q['z']==p['z'] and dist(p,q['x'],q['y'])<=4 for q in users.values()):
            p.pop('casting')
        if p.get('casting') and now>=p['casting'][1]:
            who,_=p.pop('casting')
            for token,q in users.items():
                if q['id']==who and q['death'] and allied(p,q) and p['z']==q['z'] and dist(p,q['x'],q['y'])<=4 and not p['death']:
                    revive(token,q,now,'heal');p['credit']=now
        if p['death'] and now>=p['until']:revive(t,p,now,'town')
        if p.get('poison',0)>now and now>=p.get('venom',0):
            damage(t,p,4,now);p['venom']=now+2
        if p['pose'] and now-p['posed']>=(.42 if p['pose']=='take' else 1):p['pose']=''
        if p['invite'] and p['invite']['until']<=now:p['invite']=None
        if now-p['last']>12:disconnect(t,p);del users[t]
        elif now-p['regen']>2:
            p['regen']=now
            rested=now-max(p['hit'],p['atk'],p['skill'],p['move'])>5
            p['mp']=min(limits(p)[1],p['mp']+stats(p)['regen']*(2 if rested else 1))
    for m in mobs:
        if (active is not None and m['z'] not in active and m['hp'] and not m.get('ticks')
                and not m.get('engaged') and not m.get('targetTiles') and not m.get('warn')):
            continue
        if m['hp'] and m.get('ticks',0) and now>=m['venom']:
            m['ticks']-=1;m['venom']=now+1
            for u,q in users.items():
                if q['id']==m['caster'] and q['z']==m['z'] and not q['death']:
                    if strike(q,m,m['dot'],now):save(u,q)
        if now<m['next'] or (m['hp'] and m.get('ice',0)>now):continue
        if not m['hp']:
            respawn(m)
            m['next']=now+1;continue
        if m['warn']:
            x,y=m['warn']
            for token,q in users.items():
                if q['z']==m['z'] and dist(q,x,y)<=2:damage(token,q,22,now)
            m.update(warn=None,next=now+.65,attack=now)
            continue
        t=min((k for k,q in users.items() if not q['death'] and q['z']==m['z'] and q.get('hidden',0)<=now
               and territory(m,q['x'],q['y'])),key=lambda k:dist(users[k],m['x'],m['y']),default=None)
        k=m['k']
        if m.get('taunted',0)>now:
            t=next((u for u,q in users.items() if q['id']==m['taunt'] and not q['death'] and q['z']==m['z']),t)
        if k>=13:
            if m.get('role'):camp_turn(m,now,t)
            else:frontier_turn(m,now,t)
            continue
        if m.get('rat'):
            rat_turn(m,now,t)
            continue
        if m.get('rush'):
            for x,y in m['rush']:
                for token,q in users.items():
                    if q['z']==m['z'] and dist(q,x,y)==0:damage(token,q,24,now)
                if not free(m,x,y):break
                m.update(x=x,y=y)
            m.update(rush=None,attack=now,next=now+1.4)
            continue
        if k==11:continue
        if t:
            victim=users[t]
            dx,dy=victim['x']-m['x'],victim['y']-m['y']
            n=abs(dx)+abs(dy)
            if k==0 and n<=2 and now-m['hit']<2:
                for f,(a,b) in enumerate(directions):
                    if abs(dx-a)+abs(dy-b)>n and free(m,m['x']+a,m['y']+b):
                        m.update(x=m['x']+a,y=m['y']+b,face=f);break
                m['next']=now+.8;continue
            if k==3 and m.get('angry',0)>now:
                if n<=1:damage(t,victim,3,now)
                else:approach(m,(victim['x'],victim['y']))
                m['next']=now+1;continue
            if k in (9,12) and n<=5 and now>=m['pulse']:
                m.update(warn=(victim['x'],victim['y']),next=now+1.25,pulse=now+5);continue
            if k==6 and 1<=n<=5 and not dx*dy and now>=m['pulse']:
                a,b=dx//n,dy//n
                path=[]
                for r in range(1,6):
                    cell=(m['x']+a*r,m['y']+b*r)
                    if not clear(m['z'],*cell) or cell[0]<2:break
                    path.append(cell)
                if path:
                    m.update(rush=path,next=now+.8,pulse=now+5,face=directions.index((a,b)));continue
        if m['k']>=5:
            m['next']=now+(.72 if m.get('slow',0)<now else 1.11)
            origin=m['sx'],m['sy']
            if not t or dist(m,*origin)>6 or dist(users[t],*origin)>7 or dist(users[t],m['x'],m['y'])>5:
                if dist(m,*origin):approach(m,origin)
                continue
            target=users[t]
            if dist(target,m['x'],m['y'])>1:
                approach(m,(target['x'],target['y']))
            else:
                delta=target['x']-m['x'],target['y']-m['y']
                if delta in directions:m['face']=directions.index(delta)
                m.update(attack=now,next=now+1.35)
                damage(t,target,{5:8,6:13,7:10,8:12,9:17,10:14,12:21}[m['k']],now)
                if m['k']==7 and target['hp'] and target.get('safe',0)<=now:target['poison']=now+8
            continue
        if not t:continue
        p=users[t];n=dist(p,m['x'],m['y'])
        if m['k']==4 and n<=5 and now>=m['pulse']:
            m.update(warn=(p['x'],p['y']),next=now+1.6,pulse=now+5)
            continue
        if k in (0,3) or m['z']==1 or n>4:
            if m['k']!=4 and 1<n<=10 and random.random()<.38:
                f=random.randrange(4)
                dx,dy=directions[f];x=m['x']+dx;y=m['y']+dy
                if free(m,x,y):
                    m.update(x=x,y=y,face=f)
            m['next']=now+1.2+random.random()
            continue
        m['next']=now+1
        if n<=1:
            delta=(p['x']-m['x'],p['y']-m['y'])
            if delta in directions:m['face']=directions.index(delta)
            m['attack']=now
            damage(t,p,4+2*m['k'],now)
        else:
            for dx,dy in directions:
                x,y=m['x']+dx,m['y']+dy
                if dist(p,x,y)<n and free(m,x,y):
                    m.update(x=x,y=y,face=directions.index((dx,dy)));break
def respawn_delay(m):
    if m.get('role','').startswith('호위'):return 8640000000
    if m.get('role')=='두령':return 480
    if m['k']>=13:return 52
    if m.get('rat')=='거대쥐':return 300
    if m['k'] in (4,9,12):return 600
    if m['k']==11:return 75  # Furnace encounter objective
    if m['z'] in (3,4,5,13,14,18,19,24,25):return 60
    if m['k'] in (0,3):return 30
    return 45

def guarded(m):
    return m.get('role')=='두령' and any(o['hp'] and o.get('role','').startswith('호위') for o in mobs)
def strike(p,m,dmg,now):
    if not m['hp'] or p['death']:return False
    p['credit']=now
    if m['k'] in (4,9,12) and m['hp']==m['maxhp']:
        count=sum(allied(p,q) and q['z']==p['z'] and dist(q,m['x'],m['y'])<=10 for q in users.values())
        m['hp']=m['maxhp']=round(m['hp']*[1,1,1.75,2.45,3.1][count])
    if m['k']==12 and any(o['hp'] and o['k']==11 for o in mobs):dmg=max(1,dmg//8)
    if m.get('role')=='두령':
        if guarded(m):dmg=max(1,dmg//3)
        if now<m.get('opening',0):dmg=dmg*3//2
    m.update(hp=max(0,m['hp']-dmg),hit=now,dmg=dmg)
    if m.get('role')=='두령' and not m.get('engaged'):
        count=sum(allied(p,q) and q['z']==32 and dist(q,m['x'],m['y'])<=10 for q in users.values())
        extra=max(0,count-2)*8800
        m.update(engaged=True,hp=m['hp']+extra,maxhp=m['maxhp']+extra)
    if m['k']>=13:
        if not m.get('targetTiles'):m['state']='피격'
        m['angry']=now+8
        if m['k']==17 and not m.get('role'):
            for o in mobs:
                if o['hp'] and o['z']==m['z'] and dist(o,m['x'],m['y'])<=4:o['angry']=now+6
    if m['k']==0 and m['hp']:m['next']=now+.22
    if m['k']==3:
        for o in mobs:
            if o['hp'] and o['k']==3 and o['z']==m['z'] and dist(o,m['x'],m['y'])<=3:
                o['angry']=now+5
                if o is m or o.get('attack',0)+1.24<=now:o['next']=now+.5
    if m['hp']:return False
    if m.get('role')=='두령':
        for o in mobs:
            if o.get('role','').startswith('호위'):o.update(hp=0,next=8640000000)
    m.update(state='사망',targetTiles=[],next=now+respawn_delay(m))
    eligible=[(t,q) for t,q in users.items() if allied(p,q) and q['z']==m['z'] and
              (not q['death'] or m['k'] in (4,9,12)) and now-q.get('credit',-100)<=20 and dist(q,m['x'],m['y'])<=10]
    for token,q in eligible:
        k=m['k'];goods=winnings(k)
        if q['job'] and 21 not in q['arts'] and k==trials[q['job']][0]:
            q['trialKills']=min(2,q['trialKills']+1)
        if m['z']==33:goods=['숯솔방울' if item=='흑요석' else item for item in goods]
        rat=m.get('rat')
        if rat=='거대쥐':
            goods.append('거대쥐가죽')
            if random.random()<.1:goods.append('수련복')
        elif rat in ('들쥐','회색쥐','붉은쥐') and random.random()<.25:
            goods.append({'들쥐':'쥐꼬리','회색쥐':'회색가죽','붉은쥐':'붉은송곳니'}[rat])
        if m['z'] in (4,5,17,18,19):
            idx=int(m['z'] in (5,18,19))
            qty=3 if k in (9,12) else int(k in (8,11) or q['miss'][idx]>=5 or random.random()<.2)
            q['miss'][idx]=0 if qty else q['miss'][idx]+1
            goods.extend([materials[14+idx]]*qty)
        amount,money=reward(m,q,len(eligible))
        if k in (4,9,12) and k not in q['bosses']:q['bosses'].append(k)
        if k<3:q['book'] |= 1<<k
        if not q['quest'] and q['shard']+sum('달조각' in e['goods'] for e in drops if e['owner']==q['id'])<3:goods.append('달조각')
        if q['quest'] and q['autoLoot']:grant(q,goods);q['coin']+=money
        else:drops.append(dict(z=m['z'],owner=q['id'],money=money,goods=goods,item=next((equipment_names.index(n) for n in goods if n in equipment_names),0),x=m['x'],y=m['y'],until=now+80))
        gear=gearroll(q,m)
        if m.get('role')=='두령':
            q['stamps']+=1
            if random.random()<.05:gear=instance('z32',m)
        if gear:
            if q['quest'] and q['autoLoot'] and len(q['kit'])<32:q['kit'].append(gear)
            else:drops.append(dict(z=m['z'],owner=q['id'],goods=[catalog[gear['key']]['name']],gear=gear,
                                   money=0,item=0,x=m['x'],y=m['y'],until=now+80))
        q['share']=[now,amount,money,len(eligible)]
        grow(q,amount);q['earned']+=amount
        if q is not p:save(token,q)
    return True

def reward(m,p,count):
    lv=min(99,p['lv']);diff=m['lv']-lv
    scale=5 if diff<=-9 else 40 if diff<=-5 else 75 if diff<=-3 else 100 if diff<=2 else 110 if diff<=5 else 70
    # Ordinary encounters are priced in 20-second training units.
    boss=m['k'] in (4,9,12) or m.get('role')=='두령'
    pace=max(7.5 if m.get('rat') else 6.5,6.16+1.12*((m['maxhp']-1)//(lv+5)))
    if boss:pace=270 if m.get('role')=='두령' else 400
    # Parties spend fewer swings per kill. Apply a personal bonus after this saving.
    group=max(7.5 if m.get('rat') else 6.5,6.16+1.12*((m['maxhp']-1)//((lv+5)*count)))
    seconds=pace if count==1 or boss else group
    xp=table[lv]['normalXP']*scale*seconds/2000
    xp*= [0,1,1.15,1.20,1.25][count]
    coins=(2+min(lv,m['lv'])//3)*(12 if boss else 1)
    return max(1,round(xp)),max(1,round(coins*[0,1,.85,.74,.68][count]))

jobs=['떠돌이','철위','비연','화령','약선']
recipes=[('토끼털 조끼',[2,0,0,1,0]),('여우 매듭',[0,2,1,0,0]),('월영옥',[0,0,2,0,1])]
attack_intervals=(1,1,.7,1.24,1.12)
def adventure(t,p,d,now):
    a=d['a'];i=int(d.get('i',-1 if a=='skill' else 0))
    if a=='travel':
        if i not in range(6) or p['lv']<[1,1,3,5,3,10][i]:return '아직 갈 수 없는 곳입니다.'
        if p['z'] and i:return '먼저 주막으로 돌아오세요.'
        if i:
            if not place(p,i,1,7):return '도착 지점이 붐빕니다.'
            p['face']=2
        elif not home(p):return '마을이 붐빕니다.'
        save(t,p);return ''
    if a=='job':
        if p['z'] not in peace or p['lv']<5 or i not in range(1,5):return '5성부터 주막 마을에서 전직하세요.'
        if i==p['job']:return '현재 직업입니다.'
        if p['job']:
            if p['lv']>=10 or p['changes']:return '직업이 확정되었습니다.'
            p['changes']+=1
        old=limits(p)
        for idx,uid in enumerate(p['wear']):
            if any(item['uid']==uid and catalog[item['key']]['job'] for item in p['kit']):p['wear'][idx]=None
        p.update(job=i,trialKills=0);rescale(p,old);save(t,p);return jobs[i]+' 선택! 사부에게 첫 기술을 배우세요.'
    if a=='craft':
        if p['z'] not in peace or i not in range(3):return '마을에서 만드세요.'
        name,cost=recipes[i]
        if p['gear']&(1<<i):return '이미 착용 중입니다.'
        if any(n<c for n,c in zip(p['bag'],cost)):return '재료가 더 필요합니다.'
        p['bag'][:5]=[n-c for n,c in zip(p['bag'],cost)]
        p['gear'] |= 1<<i
        save(t,p);return name+' 제작 및 장착 완료!'
    job=p['job']
    if not job:return '5성부터 마을에서 J로 전직하세요.'
    if p['skill'] and now-p['skill']<.6:return '비기를 준비 중입니다.'
    if i in range(20,27):return discipline(t,p,i,now)
    if i>=0:return cast(t,p,i,now)
    if p.get('legacy') and now-p['legacy']<3:return '비기를 준비 중입니다.'
    if p['mp']<6:return '마력이 부족합니다.'
    if job==4:
        for token,q in users.items():
            if allied(p,q) and q['z']==p['z'] and dist(p,q['x'],q['y'])<=5 and not q['death']:
                heal(p,q,28,now);save(token,q)
    else:
        targets=nearby(p,[0,2,4,5][job])
        if not targets:return '사거리 안에 상대가 없습니다.'
        p['safe']=0
        for m in targets[:[0,6,1,3][job]]:strike(p,m,[0,30,56,26][job]+p['lv'],now)
    p.update(skill=now,legacy=now,mp=p['mp']-6)
    save(t,p);return ['','방패울림!','섬광찌르기!','불꽃나비!','봄비 치유!'][job]

def heal(p,q,amount,now):
    old=q['hp'];q['hp']=min(limits(q)[0],old+amount)
    if old<q['hp']:p['credit']=now;q.update(healed=now,recovery=q['hp']-old)

def nearby(p,r):
    return sorted((m for m in mobs if m['z']==p['z'] and m['hp'] and dist(p,m['x'],m['y'])<=r),
                  key=lambda m:dist(p,m['x'],m['y']))

def channel(p,q,end):
    if any(u.get('casting') and u['casting'][0]==q['id'] for u in users.values()):return False
    p['casting']=[q['id'],end]
    return True

def cast(t,p,i,now):
    j=p['job']
    gong=i==16 and p['lv']>=12 and 12 in p['bosses']
    if not gong and (i not in p['arts'] or not skill_data(j,i)['active']):return '사부에게 기술을 배우세요.'
    r=balance['commonSkill'] if gong else skill_data(j,i)
    mana=(r['mpPct']*30+99)//100
    if p['mp']<mana:return '마력이 부족합니다.'
    if p['cool'].get(str(i),0)>time.time():return '기술을 준비 중입니다.'
    if j==4 and i in (1,3,4,10):
        allies=[(u,q) for u,q in users.items() if allied(p,q) and q['z']==p['z'] and dist(p,q['x'],q['y'])<=4 and bool(q['death'])==(i==10)]
        if not allies:return '네 칸 안에 대상이 없습니다.'
        u,q=min(allies,key=lambda pair:pair[1]['hp']/(limits(pair[1])[0]))
        hp=limits(q)[0]
        if i==10:
            if not channel(p,q,now+3):return '이미 소생 중입니다.'
        elif i==4:q.update(shield=now+8,absorb=hp//5,protector=p['id'])
        else:
            if i==3:q['poison']=0
            heal(p,q,hp*(18 if i==1 else 8)//100,now)
        save(u,q)
    elif j==1 and i==1:p['guard']=now+1.2
    elif j==2 and i==2:p['keen']=now+9
    elif j==2 and i==1:
        dx,dy=directions[p['face']]
        for _ in range(3):
            x,y=p['x']+dx,p['y']+dy
            if occupant(p['z'],x,y) or doorway(p['z'],x,y) or not p['z'] or x<1 or not clear(p['z'],x,y) or any(m['z']==p['z'] and m['hp'] and dist(m,x,y)==0 for m in mobs):break
            p.update(x=x,y=y)
    else:
        targets=nearby(p,4 if gong or j>=3 else 3 if j==1 and i in (2,3) else 1)
        if j==1 and i==3:
            dx,dy=directions[p['face']]
            targets=[m for m in targets if dx*(m['x']-p['x'])+dy*(m['y']-p['y'])>0]
        if not targets:return '사거리 안에 상대가 없습니다.'
        first=targets[0]
        if j==1 and i==2:
            for _ in range(2):
                if dist(p,first['x'],first['y'])<=1:break
                a=next(((p['x']+dx,p['y']+dy) for dx,dy in directions if dist(first,p['x']+dx,p['y']+dy)<dist(first,p['x'],p['y']) and free(first,p['x']+dx,p['y']+dy)),None)
                if not a:return '길이 막혔습니다.'
                p['x'],p['y']=a
        p['safe']=0
        if j==3 and i==3:targets=[m for m in nearby(p,6) if max(abs(m[k]-first[k]) for k in ('x','y'))<=1]
        for m in targets[:6 if j in (1,3) and i==3 else 1]:
            if (gong or (j in (1,2,3) and i==4)) and (m['warn'] or m.get('rush')):
                m.update(warn=None,rush=None,next=now+1);p['credit']=now
            if gong:continue
            power=stats(p)['magic' if j==3 else 'power']
            pct=[[140,0,150,165,120],[80,0,0,70,200],[125,100,135,145,90],[130,0,95,0,0]][j-1][i]
            if j==3:
                if i in (0,3):m['ember']=now+6
                if i==1:m['slow']=now+3
                if i==2 and m.get('ember',0)>now:pct=245;m['ember']=0
            if j==4:
                if i==0:heal(p,p,(limits(p)[0])*3//100,now)
                if i==2:m.update(caster=p['id'],ticks=5,venom=now+1,dot=max(1,power*28//100))
            for _ in range({0:2,3:3}.get(i,1) if j==2 else 1):
                crit=j==2 and random.random()<(.85 if p.get('keen',0)>now else .22)
                strike(p,m,max(1,power*pct*(2 if crit else 1)//100),now)
    p['cool'][str(i)]=time.time()+r['cooldownSec']
    p.update(skill=now,mp=p['mp']-mana)
    save(t,p);return r['name']+'!'

def act(t,d,now):
    p=users[t];p['last']=now
    a=d.get('a','')
    if p.get('casting') and a=='skill':return '소생에 집중하고 있습니다.'
    if a in ('step','hit','spell','travel','bloom'):p.pop('casting',None)
    if a in ('hit','spell','bloom','skill'):p['hidden']=0
    if p['death']:
        if a=='return':revive(t,p,now,'town');return '저문나루 귀환'
        if a=='charm' and p['bag'][13]:
            p['bag'][13]-=1;revive(t,p,now,'charm');return '부활부적 사용'
        if a not in ('chat','sync','join','step','turn','leave',''):return '혼령 · T 귀환 / U 부적 / 일행 부활 대기'
    if a=='trade':return personal_trade(t,d,now)
    if current(t,now) and a in ('kit','stash','make'):return '거래가 끝난 후 사용하세요.'
    if a=='stash':return stash(t,p,d)
    if a=='make':return make(t,p,str(d.get('key')))
    if a=='kit':return kit_action(t,p,d)
    if a=='stall':
        i=d.get('i')
        if i not in (6,7,8) or not near_npc(p,i):return '좌판에 더 가까이 가세요.'
        price=[8,60,6][i-6]
        if p['coin']<price:return '엽전이 부족합니다.'
        if i==7:
            if 3 in p['owned']:return '이미 수련복을 갖고 있습니다.'
            collect(p,3)
        elif i==6:
            if p['hp']>=limits(p)[0]:return '이미 건강합니다.'
            p['hp']=min(limits(p)[0],p['hp']+45)
        else:
            if p['mp']>=limits(p)[1]:return '마력이 가득합니다.'
            p['mp']=min(limits(p)[1],p['mp']+10)
        p['coin']-=price;save(t,p)
        return ['구운 조기 · 체력 회복','비단 수련복 · Z로 착용','곶감 · 마력 회복'][i-6]
    if a=='sword':
        if not near_npc(p,2):return '대장장이를 찾아가세요.'
        if 2 in p['owned']:return '이미 철검을 가지고 있습니다.'
        if p['coin']<120:return '철검은 120냥입니다.'
        collect(p,2)
        p['coin']-=120
        p['slots'][0]=2
        p['armed']=True
        save(t,p)
        return '철검 구입과 착용 · 120냥 사용'
    if a=='herb':
        pair=next(((u,q) for u,q in users.items() if q is not p and q['id']==d.get('id') and allied(p,q)),None)
        if not pair:return '같은 일행을 선택하세요.'
        u,q=pair
        if q['death'] or p['z']!=q['z'] or dist(p,q['x'],q['y'])>2:return '살아 있는 일행 두 칸 안으로 다가가세요.'
        if p['pot']<1:return '약초가 없습니다.'
        p['pot']-=1
        q['pot']+=1
        if q['hp']*4<=limits(q)[0]:p['credit']=now
        q['gift']=[now,p['name']]
        save(t,p);save(u,q)
        return q['name']+'에게 약초 한 개 전달'
    if a=='autoLoot':
        if not p['quest']:return '달조각 의뢰 완료 후 설정할 수 있습니다.'
        p['autoLoot']=not p['autoLoot'];save(t,p)
        return '자동 줍기 '+('켬' if p['autoLoot'] else '끔')
    if a=='cache' and p['z']==32 and dist(p,44,4)<=1:
        if p['campCache']:return '빈 보물함입니다.'
        if not p['stamps']:return '두령의 인장이 있어야 열립니다.'
        p['campCache']=True;p['bag'][21]+=5;save(t,p)
        return '산채의 비밀 · 은광석 5개 획득'
    if a=='cache' and p['z']==25 and dist(p,25,5)<=1:
        if p['cacheFound']:return '빈 보물함입니다.'
        if any(m.get('rat')=='거대쥐' and m['hp'] for m in mobs):return '거대쥐가 보물함을 지킵니다.'
        p['cacheFound']=True;p['pot']+=3;save(t,p);return '숨은 보물함 · 약초 3개 획득'
    if a=='aid':
        if not p['job'] or not near_npc(p,masters[p['job']]):return '사부를 찾아가세요.'
        if p['coin']>=5 or p['pot']>=5:return '약값이 부족할 때 다시 오세요.'
        p['pot']=5;save(t,p);return '사부가 수련용 약초를 보충했습니다.'
    if a=='learn':return learn(t,p,int(d.get('i',0)))
    if a in ('buy','sell','forge'):return trade(t,p,a,int(d.get('i',0)))
    if a=='bind':
        i=d.get('i');v=d.get('value')
        if type(i)!=int or i not in range(10):return '칸 확인'
        if v is not None and (type(v)!=int or not (v in p['arts'] or -6<=v<0)):return '기술을 먼저 배우세요.'
        if i>=len(p['bar']):p['bar'].extend([None]*(10-len(p['bar'])))
        p['bar'][i]=v;save(t,p);return '단축바 변경'
    if a=='equip':
        slot=d.get('slot')
        if type(slot)!=int or not 0<=slot<=2:return '장비 칸을 확인하세요.'
        choices=[0]+[i for i in p['owned'] if slots[i]==slot]
        if len(choices)==1:return '아직 해당 장비가 없습니다.'
        index=(choices.index(p['slots'][slot])+1)%len(choices)
        if 'item' in d:
            if d['item'] not in choices:return '소지하지 않은 장비입니다.'
            index=choices.index(d['item'])
        p['slots'][slot]=choices[index]
        if slot==0:p['armed']=True
        save(t,p)
        return equipment_names[choices[index]]+' 착용' if index else '장비 해제'
    if a=='pass':
        if p['leader']!=p['id']:return '파티장에게만 권한이 있습니다.'
        who=next((q for q in members(p) if q['id']==d.get('id')),None)
        if not who:return '일행을 확인하세요.'
        for q in members(p):q['leader']=who['id']
        return who['name']+'님에게 파티장을 맡겼습니다.'
    if a=='pose':
        pose=d.get('pose')
        if pose in ('wave','bow') and now-p['atk']>.34:
            p.update(pose=pose,posed=now)
        return ''
    if a in ('step','hit','spell','bloom','travel','skill'):p['pose']=''
    if a in ('invite','accept','decline','leave'):return party(p,d,now)
    if a in ('travel','job','craft','skill'):return adventure(t,p,d,now)
    if a=='chat' and now-p['msg']>.5:
        s=' '.join(d['text'].split())[:56]
        if s in ('/웃음','/울음','/분노','/놀람','/하트','/인사','/춤','/앉기','/잠','/박수'):
            p.update(emote=s[1:],emoted=now,msg=now,pose='bow' if s=='/인사' else '',posed=now,face=0)
            return ''
        if s:
            p['msg']=now;chat.append([p['id'],p['name'],s,now]);del chat[:-30]
    if a=='rename':
        name=d['name'].strip()
        if not re.fullmatch('[가-힣a-zA-Z0-9]{1,7}',name):return '별명은 한글·영문·숫자 1~7자'
        if any(q['name']==name and q!=p for q in users.values()):return '이미 접속 중인 이름입니다.'
        p['name']=name;save(t,p);return name+'님, 반갑습니다.'
    if a in ('step','turn'):
        f=int(d['dir'])%4;p['face']=f
        if a=='turn' or now-p['move']<.133:return ''
        dx,dy=directions[f];x,y=p['x']+dx,p['y']+dy
        if p['death'] and (abs(p['death'][1]-x)+abs(p['death'][2]-y)>4 or x==0):return '혼령은 네 칸 안에서만 움직입니다.'
        gate=doorway(p['z'],x,y)
        if gate:
            if p['death']:return '혼령은 경계를 넘지 못합니다.'
            _,_,z,u,v=gate
            if minimum[z]>p['lv']:return str(minimum[z])+'성부터 입장 가능합니다.'
            if not place(p,z,u,v):return '도착 지점이 붐빕니다.'
            p['move']=now
            save(t,p);return ''
        if not clear(p['z'],x,y):return ''
        if p['z'] and any(m['z']==p['z'] and m['hp'] and (m['x'],m['y'])==(x,y) for m in mobs):return ''
        q=occupant(p['z'],x,y)
        if q:
            # In a bottleneck step past a stranger without moving their character.
            # Party members can exchange positions outside combat.
            if (p['death'] or q.get('casting')
                or any(now-max(a['atk'],a['hit'])<1 for a in (p,q))
                or any(clear(p['z'],x+i,y+j) and clear(p['z'],p['x']+i,p['y']+j)
                       for i,j in [(dy,dx),(-dy,-dx)])):
                return ''
            if allied(p,q) and not q['death']:
                q.update(x=p['x'],y=p['y'],move=now)
                save(next(u for u,v in users.items() if v is q),q)
            elif vacant(p['z'],x+dx,y+dy):
                x+=dx
                y+=dy
            else:return ''
        p.update(x=x,y=y,move=now)
        save(t,p)
        if not p['death'] and p['grave'] and p['grave'][:3]==[p['z'],x,y]:
            grow(p,p['grave'][3]);p['grave']=None;save(t,p);return '묘비 회수 · 잃은 경험치 절반 복원'
    if a in ('hit','spell') and now-p['atk']>(.34 if a=='spell' else attack_intervals[p['job']]):
        spell=a=='spell'
        if spell and p['mp']<6:return '마력이 부족합니다.'
        reach=4 if spell else [1,1,1,5,3][p['job']]
        p.update(safe=0,hidden=0,atk=now,spell=spell or reach>1,aim=p['face'],reach=reach)
        dx,dy=directions[p['face']]
        if spell:p['mp']-=6
        if p['z']:
            for j in range(1,reach+1):
                m=next((e for e in mobs if e['z']==p['z'] and e['hp'] and (e['x'],e['y'])==(p['x']+dx*j,p['y']+dy*j)),None)
                if not m:continue
                p['reach']=j
                dmg=(13+p['lv']+3*bool(p['gear']&2)+5*bool(p['gear']&4)) if spell else stats(p)['power']
                p['charge']=min(3,p['charge']+1)
                defeated=strike(p,m,dmg,now)
                save(t,p)
                if defeated:return '사냥 성공!  '+('전리품 자동 획득' if p['quest'] and p['autoLoot'] else '[,] 전리품 줍기')
                break
    if a=='bloom':
        if not p['z']:return '꽃바람은 사냥터에서 쓸 수 있어요.'
        if p['charge']<3:return '검이나 월광술을 맞혀 하트를 채워 주세요.'
        if now-p['atk']<.34:return '잠깐! 공격이 끝나면 다시 눌러 주세요.'
        targets=[m for m in mobs if m['z']==p['z'] and m['hp'] and dist(p,m['x'],m['y'])<=3]
        if not targets:return '세 칸 안으로 사냥감을 불러 모아 보세요.'
        p.update(safe=0,hidden=0,charge=0,bloom=now,hp=min(limits(p)[0],p['hp']+12))
        for m in targets:strike(p,m,22,now)
        save(t,p)
        return f'꽃바람! 사냥감 {len(targets)}마리 명중 · 체력 회복'
    if a=='take':
        p.update(pose='take',posed=now,reachItem=False,pickupFace=p['face'])
        items=[e for e in drops if e['owner']==p['id'] and p['z']==e['z'] and dist(p,e['x'],e['y'])<=1]
        if not items:return '발밑이나 바로 옆에 물건이 없습니다.'
        if 'at' in d:items=[e for e in items if [e['x'],e['y']]==d['at']]
        if not items:return '이미 주운 아이템입니다.'
        if not d.get('all'):items=items[:1]
        delta=(items[0]['x']-p['x'],items[0]['y']-p['y'])
        p['pickupFace']=directions.index(delta) if delta in directions else p['face']
        p['reachItem']=True
        name=d.get('name')
        full=False
        for e in items:
            if 'gear' in e:
                if name and name not in e['goods']:continue
                if len(p['kit'])>=32:full=True;continue
                p['kit'].append(e['gear']);drops.remove(e)
                continue
            if not name or name=='엽전':p['coin']+=e['money'];e['money']=0
            got=[g for g in e['goods'] if not name or g==name]
            grant(p,got)
            e['goods']=[g for g in e['goods'] if g not in got]
            if not e['goods'] and not e['money']:drops.remove(e)
        save(t,p);return '장비 가방이 가득 찼습니다.' if full else ''
    if a=='weapon':
        p['armed']=not p['armed'];save(t,p);return '검을 찼습니다.' if p['armed'] else '검을 풀었습니다.'
    if a=='pot':
        i=int(d.get('i',0));maximum=limits(p)[0]
        if i not in range(6):return ''
        name,lv,_,heal=potions[i]
        if time.time()<p['potion_at']:return '회복약은 3초마다 쓸 수 있습니다.'
        if p['lv']<lv or not ([p['pot']]+p['med'])[i]:return '회복약 수량과 레벨을 확인하세요.'
        if p['hp']==maximum:return '이미 건강합니다.'
        if i:p['med'][i-1]-=1
        else:p['pot']-=1
        p.update(hp=min(maximum,p['hp']+(heal or maximum*2//5)),potion_at=time.time()+3)
        save(t,p);return name+' 복용'
    if a in ('blade','quest','rest'):
        x,y,name=npcs[{'buy':1,'blade':2,'quest':0,'rest':0}[a]]
        if not near_npc(p,{'blade':2,'quest':0,'rest':0}[a]):return name+' 가까이 다가가세요.'
        if a=='quest':
            if p['quest']:return '이미 받은 보상입니다.'
            if p['shard']<3:return '달조각 세 개를 모아 오세요.'
            p['quest']=True;p['coin']+=30;p['shard']-=3
        if a=='rest':p.update(hp=limits(p)[0],mp=limits(p)[1])
        if a=='blade':
            cost=(60,180,540,0)[min(3,p["blade"])]
            if p['coin']<cost:return '엽전이 부족합니다.'
            if a=='blade' and p['blade']>=3:return '가장 좋은 검입니다.'
            if not p['armed']:return 'W로 무기를 들고 강화하세요.'
            weapon=equipment_names[p['slots'][0]] if p['slots'][0] else '목검'
            before=stats(p)['power']
            p['coin']-=cost;p['blade']+=1
            save(t,p)
            return f"{weapon} +{p['blade']} 강화 성공 · 공격 {before}→{stats(p)['power']} · −{cost}냥 · 잔액 {p['coin']}냥"
        save(t,p);return {'quest':'의뢰 완료! 30냥 · 설정에서 자동 줍기 선택','rest':'체력과 마력을 회복했습니다.','blade':'검을 강화했습니다.','buy':'약초를 구입했습니다.'}[a]
    return ''
def effects(p,now):
    return dict(artFx=p.get('artFx') if p.get('artFx') and now-p['artFx'][1]<3.6 else None,
                immune=max(0,p.get('safe',0)-now),blocked=p.get('blocked',0),evaded=p.get('evaded',0),revived=p.get('revived',0),
                healed=p.get('healed',0),recovery=p.get('recovery',0),hidden=p.get('hidden',0)>now,poisoned=p.get('poison',0)>now,
                protection=p.get('absorb',0) if p.get('shield',0)>now else 0)
def party_view(p,now):
    hp,mp=limits(p)
    casting=p.get('casting')
    return {k:p[k] for k in ('id','name','hp','lv','job','z','mp','x','y')} | effects(p,now) | dict(
        maxHP=hp,maxMP=mp,casting=casting,death=bool(p['death']),guard=p.get('guard',0)>now)
def view(p,now):
    return {k:p[k] for k in ('x','y','lv','face','look','design','gear','blade','slots','hideHat','id','name','armed','spell','atk','hit','hp','pose','posed','bloom','book','job','skill','death')}|effects(p,now)|dict(wardrobe=wardrobe(p),finery=finery(p),casting=bool(p.get('casting')),shielded=p.get('shield',0)>now and p.get('absorb',0)>0 or p.get('guard',0)>now,emote=p.get('emote','') if now-p.get('emoted',0)<2 else '',pickupFace=p.get('pickupFace',0),reachItem=p.get('reachItem',False),aim=p.get('aim',0),reach=p.get('reach',1),swing=now-p['atk']<.24,flash=now-p['hit']<.2)

# Geometry is static. Reuse the admission map during a burst of logins.
_walk_grid=None
def walk_grid():
    global _walk_grid
    if _walk_grid is None:
        _walk_grid=[[[x,y] for x in range(46 if z==32 else 28) for y in range(18) if clear(z,x,y)] for z in range(len(roads))]
    return _walk_grid

last_tick=0
def play(t,d,look,design=None,nearby=False):
    global last_tick
    now=time.monotonic()
    if not nearby or now-last_tick>=.035:
        tick(now,{q['z'] for q in users.values()} if nearby else None)
        last_tick=now
    notice=''
    if d.get('a')=='join' and t not in users:
        join(t,look,design)
    if t in users:
        notice=act(t,d,now)
        p=users[t]
        notice=notice or p.pop('receipt','')
        data=dict(deal=trade_view(t,now),me={k:v for k,v in p.items() if k not in ('vault','stored') or near_npc(p,0)}|stats(p)|dict(finery=finery(p),checks=[requirements(p,i) for i in range(20,27)] if p['job'] else [],points=p['training']//balance['xpPerPoint'],need=need[min(99,p['lv'])],school=[skill_data(p['job'],i)|dict(check= requirements(p,i)) for i in [0,1,2,3,4]+([10] if p['job']==4 else [])] if p['job'] else []),terrain=[sorted(pond),sorted(stream),props] if d.get('a')=='join' else None,party=[party_view(q,now) for q in members(p)],players=[view(q,now) for q in users.values() if q['z']==p['z']],count=len(users),chat=chat,now=now,npcs=npcs,grove=grove if not d.get("a") or d.get("a")=="join" else None,
                  mobs=[dict(m,ward=guarded(m),windup=m['z']==32 and m.get('state')=='공격' and not m.get('shot') and 0<m['next']-now<.19 and m.get('role') in ('보초','약탈꾼','칼잡이','호위칼잡이'),flash=now-m['hit']<.23) if not nearby or abs(m['x']-p['x'])<=16 and abs(m['y']-p['y'])<=14 or m.get('role')=='두령'
                        else {k:m[k] for k in ('id','x','y','k','hp','z','lv','maxhp')}|dict(far=True)
                        for m in mobs if p['z']==m['z'] and m['hp']],drops=[e for e in drops if e['z']==p['z'] and e['owner']==p['id']],notice=notice)
        if d.get('a')=='join':
            data['city']=dict(cloak=cloak_recipe,forge=upgrade_rules,workshop=workshop,gear=catalog,parts=parts,grades=grades,curriculum=[[scroll(j,i) for i in range(20,27)] for j in range(1,5)],roads=roads,names=districts,residents=residents,minimum=minimum,
                sites=sites,walk=walk_grid())
    else:data=dict(notice=notice or '다시 입장해 주세요')
    return data

# 0..15 remain the original curriculum. 16 is the common gong.
# school index is stable across the one permitted early job change.
disciplines = [
 [('내려베기',3,2,1,0,155,0,'정면 우선 단일'),('호흡법',4,10,0,0,24,0,'자신 최대 체력 회복'),
  ('방어태세',5,12,0,0,60,5,'받는 피해 감소'),('가로베기',6,5,0,2,145,0,'주변 휩쓸기'),
  ('위압',5,9,0,5,0,6,'주변 적 도발'),('연속검격',8,6,1,0,95,0,'단일 3회'),('파산격',12,13,0,3,265,0,'주변 강타')],
 [('쾌속참',3,2,1,0,82,0,'단일 2회'),('잔걸음',3,5,2,0,0,1,'정면 두 칸 이동 · 무적'),
  ('기습',5,4,4,0,190,0,'접근 후 일격'),('독날',5,6,1,0,105,5,'매초 공격력 30% 추가'),
  ('은신',6,14,0,0,0,5,'추적 회피 · 공격 시 해제'),('그림자참',7,6,5,0,130,0,'접근 후 2회'),('월영난무',11,12,0,2,90,0,'주변 3회')],
 [('불씨탄',3,2,5,0,135,4,'불씨 표식'),('얼음살',4,4,6,0,115,2,'행동 지연'),
  ('낙뢰',6,5,6,0,180,0,'불씨 대상 공격력 +80%'),('화염진',7,7,5,2,140,4,'범위 불씨'),
  ('빙결술',8,10,5,2,100,3,'범위 행동 지연'),('폭뢰',9,8,6,2,200,0,'범위 번개'),('천화',13,15,6,3,285,0,'광역 폭발')],
 [('생기회복',3,2,5,0,26,0,'체력 비율 최저 한 명 회복'),('해독술',3,4,5,0,10,0,'중독 우선 해독 및 회복'),
  ('수호부',5,8,5,0,24,8,'보호막 · 동료 우선'),('활력의 기도',6,9,0,5,14,0,'일행 회복 · 마력 +4'),
  ('소생술',9,18,4,0,25,3,'혼령 소생 · 시전 중 정지'),('단체회복',9,8,0,6,35,0,'일행 회복'),('영혼의 결계',12,18,0,6,38,10,'일행 보호막')]
]

# Eligible party kills count for a supporting disciple too.
trials=[None,(5,'들개'),(1,'불여우'),(2,'그늘박쥐'),(0,'산토끼')]
def scroll(j,i):
    n=i-20
    name,mp,cd,radius,area,pct,duration,effect=disciplines[j-1][n]
    lv=(5,8,12,16,20,25,30)[n]
    item=(None,('송곳니','여우실','밤날개','토끼털')[j-1],'갈대심','석탄','먹빛숯','흑요석','은광석')[n]
    trial='달조각 의뢰' if not n else trials[j][1]+' 2마리' if n==1 else ''
    unit='최대 체력' if j==4 or (j==1 and n==1) else '피해 감소' if j==1 and n==2 else '마법 공격력' if j==3 else '공격력'
    return dict(id=i,job=jobs[j],name=name,lv=lv,level=lv,active=True,fee=(0,40,100,160,240,360,500)[n],
        item=item,count=(0,1,2,3,2,3,4)[n],trial=trial,mp=mp,hp=0,cooldownSec=cd,reach=radius,
        area=area,duration=duration,pct=pct,formula=f'{unit} {pct}%' if pct else '상태',effect=effect,
        teacher=npcs[masters[j]][2],prior=i-1 if n else None)

def discipline(t,p,i,now):
    j=p['job']
    if i not in p['arts']:return 'K · 사부에게 먼저 배우세요.'
    r=scroll(j,i)
    if p['cool'].get(str(i),0)>time.time():return '재사용 대기 중입니다.'
    if p['mp']<r['mp']:return f"마력 부족 · {r['mp']} 필요"
    reach,area,duration,pct=(r[key] for key in ('reach','area','duration','pct'))
    end=now+duration
    x,y=p['x'],p['y']
    dx,dy=directions[p['face']]
    origin=dest=(x,y)
    marks=[]
    if j==4:
        group=[(u,q) for u,q in users.items() if allied(p,q) and q['z']==p['z'] and
               dist(q,x,y)<=(reach or area) and bool(q['death'])==(i==24)]
        if not group:return '4칸 안에 소생할 일행이 없습니다.'
        if not area:
            group=[min(group,key=lambda pair:(
                i==21 and pair[1].get('poison',0)<=now,i==22 and pair[1] is p,
                pair[1]['hp']/(limits(pair[1])[0])))]
        for u,q in group:
            marks.append((q['x'],q['y']))
            dest=q['x'],q['y']
            amount=(limits(q)[0])*pct//100
            if i==24:
                if not channel(p,q,end):return '이미 소생 중입니다.'
            elif i in (22,26):q.update(shield=end,absorb=amount,protector=p['id'])
            else:
                if i==21 and q.get('poison',0)>now:q['poison']=0;p['credit']=now
                if i!=24:amount+=stats(p)['healing']
                if i==23:q['mp']=min(limits(q)[1],q['mp']+4)
                heal(p,q,amount,now)
            if q is not p:save(u,q)
        if area:dest=(x,y)
    elif j==1 and i==21:heal(p,p,(limits(p)[0])*pct//100,now)
    elif j==1 and i==22:p['guard']=end
    elif j==2 and i==24:p['hidden']=end
    elif j==2 and i==21:
        for a in (1,2):
            if not vacant(p['z'],x+a*dx,y+a*dy,p) or doorway(p['z'],x+a*dx,y+a*dy):break
            dest=x+a*dx,y+a*dy
        if dest==(x,y):return '앞이 막혀 있습니다.'
        p.update(x=dest[0],y=dest[1],safe=end)
    else:
        targets=nearby(p,reach or area)
        if not targets:return f'{reach or area}칸 안에 적이 없습니다.'
        if reach:
            first=min(targets,key=lambda m:(not ((m['x']-x)*dx+(m['y']-y)*dy==dist(m,x,y)),dist(m,x,y)))
            dest=first['x'],first['y']
            targets=[first] if not area else [m for m in nearby(p,reach+area) if dist(m,*dest)<=area]
            if j==2 and i in (22,25):
                while dist(first,x,y)>1:
                    spot=next(((x+a,y+b) for a,b in directions if dist(first,x+a,y+b)<dist(first,x,y)
                               and vacant(p['z'],x+a,y+b,p) and not doorway(p['z'],x+a,y+b)),None)
                    if not spot:return '접근할 길이 없습니다.'
                    x,y=spot
                p.update(x=x,y=y)
        p.update(safe=0,hidden=0)
        power=stats(p)['magic' if j==3 else 'power']
        for m in targets:
            marks.append((m['x'],m['y']))
            if j==1 and i==24:
                m.update(taunt=p['id'],taunted=end,angry=end,next=m['next'] if m.get('targetTiles') else min(m['next'],now+.3))
                continue
            bonus=0
            if j==3:
                if i in (20,23):m['ember']=end
                if i==22 and m.get('ember',0)>now:bonus=80;m['ember']=0
                if i in (21,24) and m.get('role')!='두령':m['next']=max(m['next'],end);m['ice']=end
            if j==2 and i==23:m.update(caster=p['id'],ticks=5,venom=now+1,dot=max(1,power*30//100))
            if j==1 and i==20:
                p['slash']=[now+.24,m['id'],p['z'],max(1,power*pct//100)]
                continue
            for _ in range({(1,25):3,(2,20):2,(2,25):2,(2,26):3}.get((j,i),1)):
                if strike(p,m,max(1,power*(pct+bonus)//100),now):break
    p['cool'][str(i)]=time.time()+r['cooldownSec']
    p.update(skill=now,mp=p['mp']-r['mp'],artFx=[i,now,*dest,p['z'],origin,marks])
    save(t,p)
    return r['name']+'!'
