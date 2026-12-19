"""Local socket lifecycle, revocation and wire-state regression checks."""
import asyncio
import json
import os
import time
from websockets.asyncio.client import connect
from websockets.exceptions import InvalidStatus
os.environ['YEOUL_DB']=':memory:'
os.environ.pop('NARU_PROXY',None)
import server
import stream

async def run():
    secret=os.urandom(16).hex()
    server.sessions[secret]=('test',time.monotonic()+120)
    server.db.execute('INSERT INTO characters VALUES(?,0)',('test',))
    server.db.commit()
    async with stream.listener(server,0) as listener:
        host='127.0.0.1:'+str(listener.sockets[0].getsockname()[1])
        origin='http://'+host
        def socket(site=origin,cookie=secret):
            return connect('ws://'+host+'/stream',origin=site,
                           additional_headers={'Cookie':'naru='+cookie},proxy=None)
        for site,cookie,status in [('http://other.invalid',secret,403),(origin,'invalid',401)]:
            try:
                async with socket(site,cookie):raise AssertionError
            except InvalidStatus as exc:
                assert exc.response.status_code==status
        print('PASS origin and session checks')
        async def request(ws,action='sync'):
            await ws.send(json.dumps(dict(a=action)))
            raw=await ws.recv()
            assert secret not in raw
            return json.loads(raw)
        async with socket() as ws:
            snapshot=await request(ws,'join')
            assert 'city' in snapshot
            patch=await request(ws)
            assert patch['delta'] and 'city' not in patch and 'players' not in patch
            assert len(json.dumps(patch))*10<len(json.dumps(snapshot))
            p=server.users['test']
            p.update(z=10,x=14,y=9)
            assert 'vault' in (await request(ws))['me']
            p['kit'].append(server.world.instance('z13'))
            p['vault'].append(server.world.instance('z13'))
            change=await request(ws)
            assert len(change['me']['vault'])==len(change['me']['kit'])==1
            p['kit'][0]['plus']=2
            p.update(x=8,y=15)
            change=await request(ws)
            assert 'vault' in change['unset'] and change['me']['kit'][0]['plus']==2
            print('PASS delta, nested item mutation and vault removal')
            server.world.join('guest',0)
            guest=server.users['guest']
            guest.update(z=10,x=9,y=15,last=time.monotonic())
            server.world.personal_trade('test',dict(op='ask',peer=guest['id']),time.monotonic())
            assert server.world.trades
        await asyncio.sleep(.05)
        assert not server.world.trades
        print('PASS socket disconnect cancels pending trade')
        async with socket() as ws:
            result=await request(ws)
            assert not result.get('delta') and result['me']['kit'][0]['plus']==2
            server.revoke('test')
            assert (await request(ws))=={'authRequired':True}
            print('PASS fresh baseline and logout revocation')

asyncio.run(run())
