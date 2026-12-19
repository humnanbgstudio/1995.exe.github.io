"""Run only in a disposable loopback namespace. Includes client CPU."""
import asyncio,json,os,random,resource,socket,sys,tempfile,time
from websockets.asyncio.client import connect
from hunt_check import prepare,choose
import stream

async def trial(n,duration):
    import server
    w=server.world
    rows=[]
    started=time.monotonic()+1.5
    cpu=time.process_time()
    errors=[]
    async def player(i):
        sid='player'+str(i)
        server.sessions[sid]=(sid,started+duration+60)
        server.db.execute('INSERT OR REPLACE INTO characters VALUES(?,0)',(sid,))
        server.db.commit()
        w.join(sid,0)
        p=w.users[sid]
        prepare(w,p,1+i%4,30,32,3+i%12,8+i//12,None)
        p['leader']=w.users['player'+str(i-i%2)]['id']
        rng=random.Random(i)
        hunt=os.getenv("HUNT")=="1"
        me={}
        mobs={}
        party=[]
        walk=set()
        manual=[w.scroll(p['job'],k) for k in range(20,27)]
        origin='http://127.0.0.1:8204'
        async with connect('ws://127.0.0.1:8204/stream',origin=origin,
                           additional_headers={'Cookie':'naru='+sid},compression=None,proxy=None) as ws:
            await asyncio.sleep(max(0,started-time.monotonic()+.1*i/n))
            j=0
            while time.monotonic()<started+duration:
                action=('step','sync','hit','sync','step','sync','skill','sync')[j%8] if j else 'join'
                j+=1
                t=time.monotonic()
                cmd=dict(a=action,dir=rng.randrange(4),i=20)
                if hunt and j>1:
                    cmd=(choose(dict(me,manual=manual),party,list(mobs.values()),walk,t,True) if j%2==0 else {}) or dict(a='sync')
                await ws.send(json.dumps(cmd))
                data=await asyncio.wait_for(ws.recv(),2)
                dt=time.monotonic()-t
                state=json.loads(data)
                assert 'me' in state
                if hunt:
                    if state.get('delta'):
                        me.update(state['me'])
                        for field in state['unset']:me.pop(field,None)
                        gone,rows_changed=state.get('mobs',([],[]))
                        for key in gone:mobs.pop(key,None)
                        mobs.update((m['id'],m) for m in rows_changed)
                    else:
                        me=state['me']
                        mobs={m['id']:m for m in state['mobs']}
                        if 'city' in state:
                            walk={tuple(c) for c in state['city']['walk'][32]}-{tuple(c[:2]) for c in state['city']['roads'][32]}
                    party=state.get('party',party)
                    assert me['z']==32
                rows.append((dt*1000,len(data.encode()),i))
                await asyncio.sleep(max(0,.1-dt))
    async with stream.listener(server,8204):
        results=await asyncio.gather(*(player(i) for i in range(n)),return_exceptions=True)
        errors=[type(e).__name__ for e in results if e is not None]
    elapsed=time.monotonic()-started
    times=sorted(t for t,b,i in rows)
    if not times:raise RuntimeError(errors)
    print(json.dumps(dict(players=n,seconds=round(elapsed,2),requests=len(rows),failures=errors,
          hz=round(len(rows)/n/elapsed,2),p50=round(times[len(times)//2],2),
          p95=round(times[int(.95*len(times))],2),p99=round(times[int(.99*len(times))],2),
          maximum=round(max(times),1),cpu=round(100*(time.process_time()-cpu)/elapsed,1),
          rssMiB=round(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss/1024,1),
          mbps=round(sum(b for t,b,i in rows)*8/elapsed/1e6,3),
          connected=len(w.users),zones=sorted(set(p['z'] for p in w.users.values())),
          earned=sum(p['earned'] for p in w.users.values()))),flush=True)
    assert not errors and len(w.users)==n
    server.db.close()

if __name__=='__main__':
    if not sys.platform.startswith('linux') or os.geteuid()==0 or {s for _,s in socket.if_nameindex()}!={'lo'}:
        raise SystemExit('Requires an unprivileged, isolated Linux loopback namespace.')
    with tempfile.TemporaryDirectory() as tmp:
        os.environ['YEOUL_DB']=tmp+'/load.sqlite'
        asyncio.run(trial(int(sys.argv[1]),int(sys.argv[2])))
