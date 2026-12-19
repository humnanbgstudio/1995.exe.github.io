"""One ordered request per frame. A new connection always starts with a snapshot."""
import asyncio
import copy
import json
import time
from http.cookies import SimpleCookie
from http import HTTPStatus
from websockets.asyncio.server import serve
from websockets.exceptions import ConnectionClosed


class Frames:
    def __init__(self):
        self.previous = None

    def encode(self, data):
        if 'me' not in data:
            self.previous = None
            return data
        old = self.previous
        me = data['me']
        # Snapshot mutable fields before releasing the world lock. Join-only map
        # data is large and must not be retained per connection.
        zone = me['z']
        state = {k: copy.deepcopy(data[k]) for k in ('me','deal','chat','party','drops')}
        state['count'] = data['count']
        for name in ('players','mobs'):
            state[name] = {row['id']: row.copy() for row in data[name]}
            for row in state[name].values():
                for field in (('slots','design','death') if name=='players' else ('targetTiles','rush','warn')):
                    if row.get(field):row[field]=copy.deepcopy(row[field])
        self.previous = state
        if not old or 'city' in data or old['me']['z'] != zone or old['me']['id'] != me['id']:
            return data
        out = dict(delta=True, now=data['now'], notice=data['notice'])
        for k in ('count','deal','chat','party','drops'):
            if state[k] != old[k]:
                out[k] = state[k]
        out['me'] = {k:v for k,v in me.items() if k not in old['me'] or old['me'][k]!=v}
        out['unset'] = list(old['me'].keys()-me.keys())
        for name in ('players','mobs'):
            before, after = old[name], state[name]
            removed = list(before.keys()-after.keys())
            changed = [v for k,v in after.items() if before.get(k)!=v]
            if changed or removed:
                out[name] = [removed,changed]
        return out


def listener(game,port,local_origin=None):
    def check(ws,request):
        h=request.headers
        try:
            origin='https://'+h['Host'] if game.proxy else (local_origin or 'http://'+h['Host'])
            if request.path!='/stream' or h['Origin']!=origin:
                return ws.respond(HTTPStatus.FORBIDDEN,'Origin refused')
            sid=SimpleCookie(h['Cookie'])['naru'].value
            with game.lock:
                token=game.session(sid)
                if token and game.character(token) is not None:
                    ws.session_id=sid
                    return None
        except (KeyError,ValueError):
            pass
        return ws.respond(HTTPStatus.UNAUTHORIZED,'Sign in first')

    connections={}
    async def client(ws):
        connections[ws.session_id]=ws
        frames=Frames()
        start=time.monotonic()
        count=0
        try:
            while True:
                raw=await asyncio.wait_for(ws.recv(),timeout=30)
                now=time.monotonic()
                if now-start>=1:
                    count=0
                    start=now
                count+=1
                if count>40 or not isinstance(raw,str):
                    await ws.close(1008)
                    return
                d=json.loads(raw)
                if not isinstance(d,dict) or not isinstance(d.get('a'),str):
                    raise ValueError
                with game.lock:
                    data=game.command(ws.session_id,d,nearby=True)
                    result=json.dumps(frames.encode(data),ensure_ascii=False,separators=(',',':'))
                await ws.send(result)
                if data.get('authRequired'):
                    await ws.close(1008)
                    return
        except (ConnectionClosed,asyncio.TimeoutError):
            return
        except (ValueError,TypeError,KeyError,IndexError,AttributeError,RecursionError):
            await ws.close(1007)
        finally:
            if connections.get(ws.session_id) is ws:
                del connections[ws.session_id]
                with game.lock:
                    token=game.session(ws.session_id)
                    deal=game.world.trades.get(token)
                    if deal:game.world.close_trade(deal,'접속 종료 · 거래 취소')

    return serve(client,'127.0.0.1',port,process_request=check,compression=None,
                 max_size=1024,max_queue=4,ping_interval=15,ping_timeout=12,close_timeout=2)
