"""Bounded loopback benchmark for disposable Linux network namespaces.

Use a private namespace with only lo brought up. Drop privileges before
running this script. A temporary DB alone does not isolate connection tracking.
"""
import http.client,json,os,random,resource,socket,statistics,sys,tempfile,threading,time

def trial(n,seconds=10):
    from public import world as w
    import server
    class TestServer(server.ThreadingHTTPServer):
        request_queue_size=64
    srv=TestServer(('127.0.0.1',0),server.Handler)
    threading.Thread(target=srv.serve_forever,daemon=True).start()
    rows=[]
    start=time.monotonic()+1
    cpu=time.process_time()
    def client(i):
        rng=random.Random(i)
        sid='test'+str(i)
        with server.lock:
            server.sessions[sid]=(sid,start+120)
            server.db.execute('INSERT OR REPLACE INTO characters VALUES(?,0)',(sid,))
            server.db.commit()
            w.join(sid,0)
            p=w.users[sid]
            p.update(last=time.monotonic(),z=32,x=4+i%12,y=8+i//12,job=1,lv=30,hp=280,mp=80,arts=list(range(20,27)),kit=[w.instance('1-0-6')])
            p['wear'][0]=p['kit'][0]['uid']
        time.sleep(max(0,start-time.monotonic()+.054*i/n))
        j=0
        while time.monotonic()<start+seconds:
            begin=time.monotonic()
            c=http.client.HTTPConnection('127.0.0.1',srv.server_port,timeout=2)
            action=['step','sync','hit','sync','step','sync','skill','sync'][j%8]
            j+=1
            size=0
            try:
                c.request('POST','/play',json.dumps(dict(a=action,dir=rng.randrange(4),i=20)),{'Content-Type':'application/json','Cookie':'naru='+sid})
                r=c.getresponse();body=r.read()
                if r.status==200 and b'"me"' in body:size=len(body)
            except OSError:pass
            finally:c.close()
            dt=time.monotonic()-begin
            rows.append((dt,size))
            time.sleep(max(0,.054-dt))
    threads=[threading.Thread(target=client,args=(i,)) for i in range(n)]
    for q in threads:q.start()
    for q in threads:q.join()
    elapsed=time.monotonic()-start
    used=time.process_time()-cpu
    srv.shutdown();srv.server_close()
    for sid in list(w.users):w.disconnect(sid,w.users.pop(sid))
    times=sorted(t*1000 for t,b in rows)
    print(n,len(rows),sum(not b for t,b in rows),round(len(rows)/elapsed/n,1),round(statistics.median(times),1),round(times[int(.95*len(times))],1),round(used*100/elapsed),resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,round(sum(b for t,b in rows)*8/1e6/elapsed,2),sep=',',flush=True)
    return times[int(.95*len(times))]<250 and all(b for t,b in rows)

if __name__=='__main__':
    if not sys.platform.startswith('linux') or {name for _,name in socket.if_nameindex()}!={'lo'}:
        raise SystemExit('Run inside an isolated Linux network namespace with loopback only.')
    if os.geteuid()==0:
        raise SystemExit('Drop privileges before running the benchmark.')
    with tempfile.TemporaryDirectory() as tmp:
        os.environ['YEOUL_DB']=tmp+'/test.db'
        os.environ.pop('NARU_PROXY',None)
        print('clients,requests,errors,reqPerUserSec,medianMs,p95Ms,processCpuPct,peakRSSKiBLinux,rawMbps',flush=True)
        for n in [1,3,5,8,10,12,16,20,24,30,40]:
            if not trial(n):break
            time.sleep(2)
