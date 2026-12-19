"""Two isolated browser sessions, real login and logout, local fixtures only."""
import json, os, secrets, tempfile, threading, time
from playwright.sync_api import sync_playwright

def snapshot(page):
    page.wait_for_function('me && !busy && queue.length===0',polling=25)
    return page.evaluate("""() => {
      const state={}
      for(const key of 'name z x y lv coin hp blade slots gear armed owned xp bag pot med death quest shard autoLoot visited kit wear hideHat starterClaimed stamps campCache'.split(' '))state[key]=me[key]
      state.floor=s.drops.map(({owner,...item})=>item)
      return state
    }""")

def run():
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        os.environ['YEOUL_DB']=tmp+'/roundtrip.db'
        import server
        w=server.world
        srv=server.ThreadingHTTPServer(('127.0.0.1',0),server.Handler)
        threading.Thread(target=srv.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(channel='chrome',args=['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
        pages=[browser.new_page() for i in range(2)]
        password=secrets.token_urlsafe(17)
        def login(i,signup=False):
            p=pages[i]
            p.wait_for_function('!!backdrop && titleOpen')
            if signup:
                for _ in range(2):p.keyboard.press('ArrowDown')
            p.keyboard.press('Enter')
            p.fill('[name=login]','round'+str(i))
            p.fill('[name=password]',password)
            # Respect the same per-IP limit even when a browser loads slowly.
            recent=server.attempts.get('127.0.0.1',[])
            if len(recent)>=12:
                time.sleep(max(0,recent[0]+60.2-time.monotonic()))
            submitted=time.monotonic()
            with p.expect_response(lambda r:r.url.endswith('/account')) as rr:
                p.click('#account [type=submit]')
            reply=rr.value.json()
            if not reply.get('ok'):
                raise RuntimeError(reply.get('error','login refused'))
            if signup:
                p.wait_for_function('choosingLook')
                p.fill('#nickname',['여울','마루'][i])
                p.keyboard.press('Enter')
            try:
                p.wait_for_function('me && !!city',polling=50)
            except Exception:
                print('join state',p.evaluate('[titleOpen,submitting,choosingLook,notice.textContent,!!me,!!city,busy,disconnected]'))
                raise
            return round(time.monotonic()-submitted,3)
        next_round=time.monotonic()
        for i,p in enumerate(pages):
            p.goto('http://127.0.0.1:%s/'%srv.server_port)
            login(i,True)
        tokens=list(w.users)
        for turn in range(1,51):
            next_round=max(next_round+12,time.monotonic())
            time.sleep(max(0,next_round-time.monotonic()))
            elapsed=[None,None]
            with server.lock:
                w.drops.clear()
                now=time.monotonic()
                for i,t in enumerate(tokens):
                    p=w.users[t]
                    p['kit']=p['kit'][:2] or [w.instance('z13'),w.instance('z13')]
                    p['wear'][7]=p['kit'][turn%2]['uid']
                    p['hideHat']=bool(turn%2)
                    p.update(stamps=turn,z=11 if not i else 10,x=14,y=10,lv=9,hp=88,death=None,coin=100+turn,
                             slots=[2,3,0],owned=[2,3],xp=turn,blade=1,quest=bool(i),shard=0,autoLoot=bool(i))
                    # Upgrade one unworn ring, sell another and persist both outcomes.
                    p['coin']+=60
                    p['kit'].append(w.instance('z13'))
                    spare=p['kit'][-1]
                    p['kit'].append(w.instance('z13'))
                    sold=p['kit'][-1]['uid']
                    w.kit_action(t,p,dict(op='upgrade',uid=spare['uid']))
                    w.kit_action(t,p,dict(op='sell',uid=sold))
                    assert spare['plus']==1 and all(o['uid']!=sold for o in p['kit'])
                    assert len({o['uid'] for o in p['kit']})==len(p['kit'])
                    m=w.spawn(70)
                    m.update(z=p['z'],x=14,y=11)
                    w.strike(p,m,12,now)
                    if i and turn%2:w.damage(t,p,500,now)
                    w.save(t,p)
            for i,page in enumerate(pages):
                page.wait_for_function('me.stamps==='+str(turn)+'&&me.xp>='+str(turn)+'&&me.coin>='+str(100+turn)+'&&me.z==='+str(10 if i else 11)+'&&'+('me.autoLoot' if i else 's.drops.length>=1')+'&&!!me.death==='+str(bool(i and turn%2)).lower())
            before=list(map(snapshot,pages))
            for i in [turn%2,1-turn%2]:
                with pages[i].expect_navigation(wait_until='load'):
                    pages[i].evaluate('void logout()')
                elapsed[i]=login(i)
            after=list(map(snapshot,pages))
            differences=[[key for key in a if a[key]!=b[key]] for a,b in zip(before,after)]
            print(json.dumps(dict(round=turn,accounts=2,loginSeconds=elapsed,ghost=bool(turn%2),differences=differences,ok=not any(differences))),flush=True)
        browser.close()
        srv.shutdown()
        server.db.close()

if __name__=='__main__':run()
