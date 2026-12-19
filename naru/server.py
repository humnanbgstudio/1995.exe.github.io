import json, os, random, re, secrets, sqlite3, threading, time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from http.cookies import SimpleCookie
from pathlib import Path
ROOT=Path(__file__).resolve().parent
db=sqlite3.connect(os.environ.get('YEOUL_DB',ROOT/'play03.sqlite'),check_same_thread=False)
# Full durability, one journal sync per write on persistent databases.
db.execute('PRAGMA journal_mode=WAL')
db.execute('PRAGMA synchronous=FULL')
db.execute('CREATE TABLE IF NOT EXISTS hero(token TEXT PRIMARY KEY, data TEXT)')
db.execute('CREATE TABLE IF NOT EXISTS hero_v04(token TEXT PRIMARY KEY, data TEXT)')
proxy=os.environ.get('NARU_PROXY')=='1'
lock=threading.Lock()
from public import world
from public.world import users, mobs, leave, save

def load_hero(token):
    row=db.execute('SELECT data FROM hero WHERE token=?',(token,)).fetchone()
    if row and not json.loads(row[0]).get('version'):
        with db:
            db.execute('INSERT OR IGNORE INTO hero_v04 VALUES(?,?)',(token,row[0]))
    return row[0] if row else None

def store_hero(token,data):
    db.execute('INSERT OR REPLACE INTO hero VALUES(?,?)',(token,data))
    db.commit()

db.execute('CREATE TABLE IF NOT EXISTS trade_log(id TEXT PRIMARY KEY, created INTEGER, first_hero TEXT, second_hero TEXT, offers TEXT)')
def commit_trade(ref,rows,offers):
    # The handler owns lock. Both hero saves and the receipt commit or roll back together.
    with db:
        db.execute('INSERT INTO trade_log VALUES(?,?,?,?,?)',(ref,int(time.time()),rows[0][0],rows[1][0],offers))
        db.executemany('INSERT OR REPLACE INTO hero VALUES(?,?)',rows)

world.commit_trade=commit_trade
world.load_hero=load_hero
world.store_hero=store_hero

import hashlib
from collections import deque
db.execute('''CREATE TABLE IF NOT EXISTS accounts(
    login TEXT PRIMARY KEY, salt BLOB, password BLOB, hero_id TEXT UNIQUE)''')
db.execute("""CREATE TABLE IF NOT EXISTS characters(
    hero_id TEXT PRIMARY KEY, look INTEGER NOT NULL CHECK(look BETWEEN 0 AND 2))""")
db.execute('CREATE TABLE IF NOT EXISTS designs(hero_id TEXT PRIMARY KEY, data TEXT)')
def character(token):
    row=db.execute('SELECT look FROM characters WHERE hero_id=?',(token,)).fetchone()
    return row[0] if row else None

sessions={}
attempts={}
auth_lock=threading.Lock()

def session(cookie):
    token,until=sessions.get(cookie,('',0))
    return token if until>time.monotonic() else ''

def revoke(token):
    for key,(owner,end) in list(sessions.items()):
        if owner==token or end<=time.monotonic():sessions.pop(key,None)
    if token in users:
        p=users.pop(token)
        world.disconnect(token,p)

def authenticate(d,c,ip):
    # Serialized separately so password hashing never blocks the simulation lock.
    action=d['a']
    sid=c['naru'].value if 'naru' in c else ''
    old=c['yeoul'].value if 'yeoul' in c else ''
    now=time.monotonic()
    if action=='choose':
        look=d.get('look')
        if type(look) is not int or not 0<=look<=2:raise ValueError
        with lock:
            token=session(sid)
            if not token:return dict(authRequired=True),None
            design=d.get('design',{})
            if not isinstance(design,dict):raise ValueError
            if not re.fullmatch('[가-힣a-zA-Z0-9]{0,7}',design.get('name','')):raise ValueError
            for k,n in zip(('body','hair','face','skin','ink','cloth','gender'),(2,6,6,4,5,6,2)):
                if type(design.get(k,0))!=int or not 0<=design.get(k,0)<n:raise ValueError
            if design.get('gender')==1 and design.get('hair',0)>=3:raise ValueError
            with db:
                if character(token) is None:
                    db.execute('INSERT INTO designs VALUES(?,?)',(token,json.dumps(design)))
                db.execute('INSERT OR IGNORE INTO characters VALUES(?,?)',(token,look))
            return dict(ok=True,look=character(token)),None
    if action=='logout':
        with lock:revoke(session(sid))
        return dict(ok=True),''
    if action not in ('login','signup'):raise ValueError
    recent=attempts.setdefault(ip,deque())
    while recent and recent[0]<now-60:recent.popleft()
    if len(recent)>=12:return dict(error='잠시 후 다시 시도하세요. 1분에 12회까지 가능합니다.'),None
    recent.append(now)
    login=d.get('login','').strip().lower()
    pw=d.get('password','')
    if not isinstance(pw,str) or not 8<=len(pw)<=128:
        return dict(error='비밀번호는 8~128자로 입력하세요.'),None
    if not re.fullmatch('[가-힣a-z0-9_]{3,18}',login):
        return dict(error='아이디는 한글·영문·숫자·밑줄 3~18자입니다.'),None
    with lock:
        row=db.execute('SELECT salt,password,hero_id FROM accounts WHERE login=?',(login,)).fetchone()
    salt=row[0] if action=='login' and row else secrets.token_bytes(16)
    hashed=hashlib.pbkdf2_hmac('sha256',pw.encode(),salt,600000)
    result=dict(ok=True)
    with lock:
        if action=='login':
            if not row or not secrets.compare_digest(row[1],hashed):
                return dict(error='아이디 또는 비밀번호를 확인하세요.'),None
            token=row[2]
        else:
            if row:return dict(error='이미 사용 중인 아이디입니다.'),None
            token=secrets.token_hex(32)
            if not proxy and old and db.execute('SELECT 1 FROM hero WHERE token=? AND NOT EXISTS(SELECT 1 FROM accounts WHERE hero_id=?)',(old,old)).fetchone():
                token=old
            db.execute('INSERT INTO accounts(login,salt,password,hero_id) VALUES(?,?,?,?)',(login,salt,hashed,token))
            db.commit()
        revoke(session(sid))
        revoke(token)
        new=secrets.token_urlsafe(32)
        sessions[new]=(token,now+86400)
        result['look']=character(token)
        return result,new

def command(sid,d,nearby=False):
    # Called under lock from either transport. Recheck revocation every turn.
    t=session(sid)
    if not t:return dict(authRequired=True)
    look=users[t]['look'] if t in users else character(t)
    if look is None:return dict(needsLook=True)
    row=db.execute('SELECT data FROM designs WHERE hero_id=?',(t,)).fetchone() if t not in users else None
    history=d.get('a')=='history'
    data=world.play(t,{'a':'sync'} if history else d,look,json.loads(row[0]) if row else None,nearby=nearby)
    if history and 'me' in data:
        def summary(o):
            return dict(gear=[dict(key=g['key'],plus=g['plus']) for g in o['gear']],goods=o['goods'],coin=o['coin'])
        entries=db.execute('SELECT created,first_hero,offers FROM trade_log WHERE first_hero=? OR second_hero=? ORDER BY rowid DESC LIMIT 10',(t,t))
        data['me']['history']=[[stamp,*map(summary,json.loads(offers)[::1 if first==t else -1])] for stamp,first,offers in entries]
    return data

class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kw):super().__init__(*args,directory=str(ROOT/'public'),**kw)
    def log_message(self,*args):pass
    def do_GET(self):
        if proxy and not re.fullmatch(r'/(?:index[.]html|[a-z0-9-]+[.](?:js|png|woff2))?',self.path.split('?')[0]):
            return self.send_error(404)
        if self.path.split('?')[0] in ('/','/index.html'):
            body=(ROOT/'public/index.html').read_bytes().replace(b'data-mode="solo"',b'data-mode="server"')
            if proxy and os.environ.get('NARU_STREAM')=='1':body=body.replace(b'data-mode="server"',b'data-mode="server" data-stream="1"')
            self.send_response(200)
            self.send_header('Content-Type','text/html; charset=utf-8')
            self.send_header('Cache-Control','no-store')
            self.send_header('Content-Length',str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()
    def do_POST(self):
        if self.path not in ('/play','/account') or self.headers.get('Content-Type')!='application/json' or self.headers.get('Sec-Fetch-Site','same-origin')!='same-origin':return self.send_error(403)
        try:
            n=int(self.headers['Content-Length'])
            if not 0<n<1024:raise ValueError
            d=json.loads(self.rfile.read(n))
            c=SimpleCookie(self.headers.get('Cookie',''))
            if proxy and self.headers.get('Origin')!='https://'+self.headers.get('Host',''):
                return self.send_error(403)
            if self.path=='/account':
                with auth_lock:result,new=authenticate(d,c,self.headers.get('X-Real-IP') if proxy else self.client_address[0])
                return self.reply(result,new)
            sid=c['naru'].value if 'naru' in c else ''
            with lock:
                body=json.dumps(command(sid,d),ensure_ascii=False).encode()
        except (ValueError,KeyError,TypeError,AttributeError):return self.send_error(400)
        self.reply(body)
    def reply(self,data,cookie=None):
        body=data if isinstance(data,bytes) else json.dumps(data,ensure_ascii=False).encode()
        self.send_response(200)
        self.send_header('Cache-Control','no-store')
        if cookie is not None:
            scope='/naru/; Secure' if proxy else '/'
            self.send_header('Set-Cookie',f'naru={cookie}; Path={scope}; Max-Age={86400 if cookie else 0}; HttpOnly; SameSite=Strict')
        self.send_header('Content-Type','application/json')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers();self.wfile.write(body)
if __name__=='__main__':
    host=os.environ.get('YEOUL_HOST','127.0.0.1')
    http=ThreadingHTTPServer((host,int(os.environ.get('PORT',8203))),Handler)
    if os.environ.get('NARU_STREAM')=='1':
        import asyncio,sys,stream
        async def main():
            async with stream.listener(sys.modules[__name__],8204):
                threading.Thread(target=http.serve_forever,daemon=True).start()
                await asyncio.Future()
        asyncio.run(main())
    else:http.serve_forever()
