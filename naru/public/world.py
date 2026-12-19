import json, random, re, secrets, time
users={}
chat=[]
drops=[]
directions=[(0,1),(-1,0),(1,0),(0,-1)]
npcs=[(5,5,'주모 연화'),(11,5,'약장수'),(3,8,'대장장이'),(9,8,'나그네'),(6,10,'악사'),(12,9,'파수꾼')]
# Shared collision and scenery positions, in tiles.
grove=[(4,4),(11,5),(10,10),(3,10),(16,4),(18,9),(15,14),(6,15),(25,5),(24,15),(20,13)]
# Same tile landmarks are sent once on map initialization.
pond={(x,y) for x in range(6,11) for y in range(9,13) if (x-8)**2+2*(y-10.5)**2<7}
stream={(12,y) for y in range(3,18) if y not in (7,8,14)}
props=[(6,5,'cart'),(8,6,'fence'),(9,6,'fence'),(14,5,'log'),(15,5,'log'),(17,9,'rock'),(5,11,'rock'),(23,14,'cave')]
blocked=pond|stream|{(x,y) for x,y,_ in props}
def clear(z,x,y):
    if z==1 and (x,y) in blocked:return False
    if z:return (1<=x<=27 and 3<=y<=17 and (x,y) not in grove) or (x,y)==(0,7)
    if not(0<=x<=14 and 2<=y<=12):return False
    return not (y<4 or y==12 or (y<6 and (x<4 or x>11)) or (y>8 and (x<3 or x>12)) or (x in (0,14) and y!=7) or (x,y) in [(a,b) for a,b,_ in npcs] or (x in (1,2,3) and y==9) or (x in (10,11) and y==6) or (x==1 and y==6))
def dist(p,x,y):return abs(p['x']-x)+abs(p['y']-y)
def save(t,p):
    store_hero(t,json.dumps({k:p[k] for k in ('name','hp','mp','lv','xp','coin','pot','blade','shard','quest','armed','charge','book','job','bag','gear','owned','slots','design')}))
def home(p):
    p.update(x=7,y=7,z=0,face=0)
    for x,y in [(7,7),(6,7),(8,6),(9,7),(6,8),(8,8)]:
        if not any(q['z']==0 and dist(q,x,y)==0 for q in users.values()):
            p.update(x=x,y=y);break
def join(t,look,design=None):
    row=load_hero(t)
    p=json.loads(row) if row else dict(name='나루'+str(random.randrange(100,1000)),hp=60,mp=30,lv=1,xp=0,coin=15,pot=4,blade=0,shard=0,quest=False,armed=True)
    if not row and design and design.get('name'):p['name']=design['name']
    p.setdefault('design',{k:v for k,v in (design or {}).items() if k in ('body','hair','face','skin','ink','cloth')})
    p.setdefault('owned',[])
    p.setdefault('slots',[0,0,0])
    p['look']=look
    p.setdefault('charge',3)
    p.setdefault('book',0)
    p.setdefault('job',0)
    p.setdefault('bag',[0]*5)
    p.setdefault('gear',0)
    while any(q['name']==p['name'] for q in users.values()):
        p['name']='나루'+str(random.randrange(100,10000))
    p.update(leader=None,invite=None,earned=0,skill=0,pose='',posed=0,bloom=0,id=secrets.token_hex(4),last=0,atk=0,move=0,hit=0,msg=0,spell=False,regen=time.monotonic())
    home(p);users[t]=p;save(t,p)
def spawn(i):
    z=i//14+1
    j=i%14
    x,y=[(5,7),(8,4),(8,11),(12,8),(12,4),(14,13),(17,7),(19,15),(22,5),(24,8),(26,12),(9,15),(5,14),(20,10)][j]
    k=([0,3][j%2] if z==1 else (1 if j%3 else 2) if z==2 else (4 if j==9 else 2))
    if z==1:
        x,y={2:(6,8),3:(13,8),4:(13,4)}.get(j,(x,y))
        k={3:5,6:6,7:5,9:6,10:5,13:6}.get(j,k)
    hp=[14,32,38,11,168,30,54][k]+(12 if z==3 and k==2 else 0)
    return dict(id=i,z=z,x=x,y=y,sx=x,sy=y,k=k,hp=hp,maxhp=hp,next=0,hit=0,face=1,attack=0,warn=None,pulse=0)
mobs=[spawn(i) for i in range(42)]
def free(m,x,y):
    z=m['z']
    return (x>1 and clear(z,x,y)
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
equipment_names=['없음','나뭇가지','철검','수련복','가죽갑옷','철갑옷','두건','철투구']
slots=[-1,0,0,1,1,1,2,2]
def stats(p):
    w,c,h=p['slots']
    return dict(power=(5+3*p['blade']+[0,1,5][w] if p['armed'] else 1)+p['lv']+3*bool(p['gear']&2)+5*bool(p['gear']&4),
                armor=2*(p['job']==1)+2*bool(p['gear']&1)+{0:0,3:1,4:3,5:5}[c]+{0:0,6:1,7:2}[h])

def collect(p,item):
    if item and item not in p['owned']:p['owned'].append(item)

def damage(t,p,amount,now):
    p['hp']-=max(1,amount-stats(p)['armor'])
    p['pose']=''
    p['hit']=now
    if p['hp']<=0:
        p.update(revived=now);home(p);p['hp']=55+5*p['lv'];save(t,p)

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

def tick(now):
    drops[:]=[b for b in drops if b['until']>now]
    for t,p in list(users.items()):
        if p['pose'] and now-p['posed']>=(.42 if p['pose']=='take' else 1):p['pose']=''
        if p['invite'] and p['invite']['until']<=now:p['invite']=None
        if now-p['last']>12:leave(p);save(t,p);del users[t]
        elif now-p['regen']>2:
            p['regen']=now;p['mp']=min(30,p['mp']+2)
    for m in mobs:
        if now<m['next']:continue
        if not m['hp']:
            fresh=spawn(m['id'])
            if free(fresh,fresh['x'],fresh['y']):m.update(fresh)
            m['next']=now+1;continue
        if m['warn']:
            x,y=m['warn']
            for token,q in users.items():
                if q['z']==3 and dist(q,x,y)<=2:damage(token,q,22,now)
            m.update(warn=None,next=now+.65,attack=now)
            continue
        t=min((k for k,q in users.items() if q['z']==m['z']),key=lambda k:dist(users[k],m['x'],m['y']),default=None)
        if m['k']>=5:
            m['next']=now+.72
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
                damage(t,target,8 if m['k']==5 else 13,now)
            continue
        if not t:continue
        p=users[t];n=dist(p,m['x'],m['y'])
        if m['k']==4 and n<=5 and now>=m['pulse']:
            m.update(warn=(p['x'],p['y']),next=now+1.6,pulse=now+5)
            continue
        if m['z']==1 or n>4:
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
def strike(p,m,dmg,now):
    m.update(hp=max(0,m['hp']-dmg),hit=now,dmg=dmg)
    if m['hp']:return False
    m['next']=now+(45 if m['k']==4 else 10)
    eligible=[(t,q) for t,q in users.items() if allied(p,q) and q['z']==m['z']
              and (q is p or dist(q,m['x'],m['y'])<=5)]
    share,extra=divmod(reward(m),len(eligible))
    for token,q in eligible:
        q['bag'][min(m['k'],3) if m['k']>=5 else m['k']]+=1
        item=random.choice(((3,0,0),(4,0),(6,0),(1,0,0),(7,5),(4,2,6),(5,7,2))[m['k']])
        if m['k']<3:q['book'] |= 1<<m['k']
        if q['quest']:
            q['coin']+=5;q['shard']+=1;collect(q,item)
        else:
            drops.append(dict(z=m['z'],owner=q['id'],item=item,x=m['x'],y=m['y'],until=now+80))
        amount=share+(extra if q is p else 0)
        q['xp']+=amount
        q['earned']+=amount
        while q['xp']>=30*q['lv']:
            q['xp']-=30*q['lv'];q['lv']+=1;q['hp']=60+5*(q['lv']-1)
        if q is not p:save(token,q)
    return True

def reward(m):
    return 100 if m['k']==4 else [0,10,25,40][m['z']]

jobs=['떠돌이','철위','비연','화령','약선']
recipes=[('토끼털 조끼',[2,0,0,1,0]),('여우 매듭',[0,2,1,0,0]),('월영옥',[0,0,2,0,1])]
def adventure(t,p,d,now):
    a=d['a'];i=int(d.get('i',0))
    if a=='travel':
        if i not in range(4) or p['lv']<[1,1,3,5][i]:return '아직 갈 수 없는 곳입니다.'
        if p['z'] and i:return '먼저 주막으로 돌아오세요.'
        if i:p.update(z=i,x=1,y=7,face=2)
        else:home(p)
        return ''
    if a=='job':
        if p['z'] or p['lv']<3 or i not in range(1,5):return '3성부터 주막 마을에서 전직하세요.'
        p['job']=i;save(t,p);return jobs[i]+' 선택! 3번으로 비기를 쓰세요.'
    if a=='craft':
        if p['z'] or i not in range(3):return '마을에서 만드세요.'
        name,cost=recipes[i]
        if p['gear']&(1<<i):return '이미 착용 중입니다.'
        if any(n<c for n,c in zip(p['bag'],cost)):return '재료가 더 필요합니다.'
        p['bag']=[n-c for n,c in zip(p['bag'],cost)]
        p['gear'] |= 1<<i
        save(t,p);return name+' 제작 및 장착 완료!'
    job=p['job']
    if not job:return '3성부터 마을에서 J로 전직하세요.'
    if now-p['skill']<3:return '비기를 준비 중입니다.'
    if p['mp']<6:return '마력이 부족합니다.'
    if job==4:
        for token,q in users.items():
            if allied(p,q) and q['z']==p['z'] and dist(p,q['x'],q['y'])<=5:
                q['hp']=min(q['hp']+28,55+5*q['lv'])
                save(token,q)
    else:
        reach=[0,2,4,5][job]
        targets=sorted((m for m in mobs if m['z']==p['z'] and m['hp'] and dist(p,m['x'],m['y'])<=reach),
                       key=lambda m:dist(p,m['x'],m['y']))
        if not targets:return '사거리 안에 상대가 없습니다.'
        for m in targets[:[0,42,1,3][job]]:strike(p,m,[0,30,56,26][job]+p['lv'],now)
    p.update(skill=now,mp=p['mp']-6)
    save(t,p);return ['','방패울림!','섬광찌르기!','불꽃나비!','봄비 치유!'][job]

def act(t,d,now):
    p=users[t];p['last']=now
    a=d.get('a','')
    if a=='equip':
        slot=d.get('slot')
        if type(slot)!=int or not 0<=slot<=2:return '장비 칸을 확인하세요.'
        choices=[0]+[i for i in p['owned'] if slots[i]==slot]
        if len(choices)==1:return '아직 해당 장비가 없습니다.'
        index=(choices.index(p['slots'][slot])+1)%len(choices)
        p['slots'][slot]=choices[index]
        if slot==0:p['armed']=True
        save(t,p)
        return equipment_names[choices[index]]+' 착용' if index else '장비 해제'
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
        if not clear(p['z'],x,y):return ''
        if p['z'] and any(m['z']==p['z'] and m['hp'] and (m['x'],m['y'])==(x,y) for m in mobs):return ''
        if (x,y)==((0,7) if p['z'] else (14,7)):
            p.update(z=0 if p['z'] else 1,x=13 if p['z'] else 1,y=7)
        else:p.update(x=x,y=y)
        p['move']=now
    if a in ('hit','spell') and now-p['atk']>.34:
        spell=a=='spell'
        if spell and p['mp']<6:return '마력이 부족합니다.'
        p.update(atk=now,spell=spell,aim=p['face'],reach=4 if spell else 1)
        dx,dy=directions[p['face']]
        if spell:p['mp']-=6
        if p['z']:
            for j in range(1,5 if spell else 2):
                m=next((e for e in mobs if e['z']==p['z'] and e['hp'] and (e['x'],e['y'])==(p['x']+dx*j,p['y']+dy*j)),None)
                if not m:continue
                p['reach']=j
                dmg=(13+p['lv']+3*bool(p['gear']&2)+5*bool(p['gear']&4)) if spell else stats(p)['power']
                p['charge']=min(3,p['charge']+1)
                defeated=strike(p,m,dmg,now)
                save(t,p)
                if defeated:return '사냥 성공!  '+('전리품 자동 획득' if p['quest'] else '[,] 전리품 줍기')
                break
    if a=='bloom':
        if not p['z']:return '꽃바람은 사냥터에서 쓸 수 있어요.'
        if p['charge']<3:return '검이나 월광술을 맞혀 하트를 채워 주세요.'
        if now-p['atk']<.34:return '잠깐! 공격이 끝나면 다시 눌러 주세요.'
        targets=[m for m in mobs if m['z']==p['z'] and m['hp'] and dist(p,m['x'],m['y'])<=3]
        if not targets:return '세 칸 안으로 사냥감을 불러 모아 보세요.'
        p.update(charge=0,bloom=now,hp=min(55+5*p['lv'],p['hp']+12))
        for m in targets:strike(p,m,22,now)
        save(t,p)
        return f'꽃바람! 사냥감 {len(targets)}마리 명중 · 체력 회복'
    if a=='take':
        p.update(pose='take',posed=now,reachItem=False,pickupFace=p['face'])
        items=[e for e in drops if e['owner']==p['id'] and p['z']==e['z'] and dist(p,e['x'],e['y'])<=1]
        if not items:return '발밑이나 바로 옆에 물건이 없습니다.'
        if not d.get('all'):items=items[:1]
        delta=(items[0]['x']-p['x'],items[0]['y']-p['y'])
        p['pickupFace']=directions.index(delta) if delta in directions else p['face']
        p['reachItem']=True
        for e in items:
            collect(p,e.get('item',0))
            drops.remove(e)
        n=len(items);p['coin']+=n*5;p['shard']+=n;save(t,p)
        return f'달조각 {n}개와 엽전 {n*5}냥을 주웠습니다.'
    if a=='weapon':
        p['armed']=not p['armed'];save(t,p);return '검을 찼습니다.' if p['armed'] else '검을 풀었습니다.'
    if a=='pot':
        if not p['pot']:return '약초가 없습니다.'
        maximum=55+p['lv']*5
        if p['hp']==maximum:return '이미 건강합니다.'
        p['pot']-=1;p['hp']=min(maximum,p['hp']+30);save(t,p);return '약초를 먹었습니다.'
    if a in ('buy','blade','quest','rest'):
        x,y,name=npcs[{'buy':1,'blade':2,'quest':0,'rest':0}[a]]
        if p['z'] or dist(p,x,y)>2:return name+' 가까이 다가가세요.'
        if a=='quest':
            if p['quest']:return '이미 받은 보상입니다.'
            if p['shard']<3:return '달조각 세 개를 모아 오세요.'
            p['quest']=True;p['coin']+=30;p['shard']-=3
        if a=='rest':p.update(hp=55+5*p['lv'],mp=30)
        if a in ('blade','buy'):
            cost=6 if a=='buy' else 20
            if p['coin']<cost:return '엽전이 부족합니다.'
            if a=='blade' and p['blade']>=3:return '가장 좋은 검입니다.'
            p['coin']-=cost;p['pot' if a=='buy' else 'blade']+=1
        save(t,p);return {'quest':'의뢰 완료! 30냥 · 전리품 자동 줍기 활성화','rest':'체력과 마력을 회복했습니다.','blade':'검을 강화했습니다.','buy':'약초를 구입했습니다.'}[a]
    return ''
def view(p,now):
    return {k:p[k] for k in ('x','y','lv','face','look','design','gear','blade','slots','id','name','armed','spell','atk','hit','hp','pose','posed','bloom','book','job','skill')}|dict(emote=p.get('emote','') if now-p.get('emoted',0)<2 else '',pickupFace=p.get('pickupFace',0),reachItem=p.get('reachItem',False),aim=p.get('aim',0),reach=p.get('reach',1),swing=now-p['atk']<.24,flash=now-p['hit']<.2)

def play(t,d,look,design=None):
    now=time.monotonic()
    tick(now)
    notice=''
    if d.get('a')=='join' and t not in users:
        join(t,look,design)
    if t in users:
        notice=act(t,d,now)
        p=users[t]
        data=dict(me=p|stats(p),terrain=[sorted(pond),sorted(stream),props] if d.get('a')=='join' else None,party=[{k:q[k] for k in ('id','name','hp','lv','job','z')} for q in members(p)],players=[view(q,now) for q in users.values() if q['z']==p['z']],count=len(users),chat=chat,now=now,npcs=npcs,grove=grove if not d.get("a") or d.get("a")=="join" else None,
                  mobs=[dict(m,flash=now-m['hit']<.23) for m in mobs if p['z']==m['z'] and m['hp']],drops=[e for e in drops if e['z']==p['z'] and e['owner']==p['id']],notice=notice)
    else:data=dict(notice=notice or '다시 입장해 주세요')
    return data
