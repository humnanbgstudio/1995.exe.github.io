"""Regression tests against a disposable game database. Run with python3 equipment_check.py."""
import concurrent.futures
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import time
from unittest.mock import patch


def verify_after_restart():
    import server
    w=server.world
    expected=json.loads(server.load_hero('a'))
    w.join('a',0)
    player=w.users['a']
    for field in ['wear','kit','blade','hideHat','coin','bag','slots','death']:
        assert expected[field]==player[field],field
    assert len(player['kit'])==32
    assert player['wear'][0]==player['kit'][1]['uid']
    print('PASS restarted process, all item IDs, loadout and death state')


def exercise():
    import server
    w=server.world
    w.join('a',0)
    old=json.loads(server.load_hero('a'))
    for key in ['wear','kit','hideHat']:del old[key]
    old.update(slots=[2,3,6],owned=[2,3,6],blade=2,job=1,lv=30,coin=9000)
    server.store_hero('a',json.dumps(old))
    del w.users['a']
    w.join('a',0)
    w.join('b',0)
    a,b=w.users.values()
    assert w.stats(a)['power']==52 and w.stats(a)['armor']==10
    assert a['wear']==[None]*11 and a['kit']==[]
    print('PASS pre-0.87 base slots, forging and weapon bonus')

    def act(op,**kw):
        return w.act('a',dict(a='kit',op=op,**kw),time.monotonic())
    b.update(z=0,job=1,lv=5,coin=50)
    def request(op):
        w.act('b',dict(a='kit',op=op,key='1-0-1'),time.monotonic())
    request('claim')
    request('craft')
    assert not b['kit'] and b['coin']==50
    b['quest']=True
    request('claim')
    request('claim')
    b['bag'][16]=2
    request('craft')
    assert len(b['kit'])==2 and b['coin']==23 and b['bag'][16]==0
    assert json.loads(server.load_hero('b'))['starterClaimed']
    b['kit']=[]
    print('PASS single quest grant, recipe and cost')
    a.update(z=0)
    for _ in range(2):act('buy',key='1-0-6')
    assert len(a['kit'])==2
    one,two=[r['uid'] for r in a['kit']]
    assert one!=two
    act('wear',uid=one)
    act('upgrade',uid=one)
    assert a['kit'][0]['plus']==1 and a['kit'][1]['plus']==0
    act('sell',uid=one)
    assert len(a['kit'])==2
    act('wear',uid=two)
    assert a['wear'][0]==two
    act('off',uid=two)
    assert w.stats(a)['power']==52
    act('wear',uid=two)
    act('buy',key='2-0-1')
    assert len(a['kit'])==2
    act('hat')
    print('PASS two copies, independent upgrade, equip, remove, switch and wrong class')

    for p in [a,b]:p.update(z=1,x=5,y=7,leader=a['id'],quest=True,autoLoot=False,last=time.monotonic(),credit=time.monotonic())
    b['x']=6
    w.mobs.clear()
    def drop():
        m=w.spawn(0)
        with patch.object(w,'gearroll',side_effect=lambda *_:w.instance('z13')):
            w.strike(a,m,999,time.monotonic())
    drop()
    ids={d['owner']:d['gear']['uid'] for d in w.drops if 'gear' in d}
    assert len(set(ids.values()))==2
    def take(token):
        with server.lock:
            w.act(token,dict(a='take',all=True,name='작은은반지'),time.monotonic())
    with concurrent.futures.ThreadPoolExecutor(8) as pool:
        list(pool.map(take,['a','b']*20))
    for p in [a,b]:
        assert [r['uid'] for r in p['kit'] if r['key']=='z13']==[ids[p['id']]]
    act('wear',uid=b['kit'][0]['uid'])
    assert a['wear'][7] is None
    print('PASS duplicate pickup requests, private loot and cross-owner equipment rejection')
    a['autoLoot']=True
    drop()
    assert len(a['kit'])==4
    for ix in [7,8]:act('wear',uid=a['kit'][ix-5]['uid'],slot=ix)
    assert len(set(a['wear'][7:9]))==2
    a['kit'].extend(w.instance('z13') for _ in range(28))
    before_ids={o['uid'] for o in a['kit']}
    act('wear',uid=one)
    assert a['wear'][0]==one
    act('wear',uid=two)
    assert a['wear'][0]==two and {o['uid'] for o in a['kit']}==before_ids
    print('PASS swap in a completely full bag')
    drop()
    pending=next(d['gear']['uid'] for d in w.drops if d['owner']==a['id'] and 'gear' in d)
    take('a')
    assert len(a['kit'])==32 and any(d.get('gear',{}).get('uid')==pending for d in w.drops)
    a.update(z=0)
    sold=a['kit'][-1]['uid']
    before=a['coin']
    act('sell',uid=sold)
    act('sell',uid=sold)
    assert a['coin']==before+w.catalog['z13']['sell']
    a.update(z=1)
    take('a')
    assert a['kit'][-1]['uid']==pending and len(a['kit'])==32
    print('PASS automatic pickup, two rings, full bag fallback and single sale')
    w.damage('a',a,999,time.monotonic())
    assert a['death']
    server.db.close()


if __name__=='__main__':
    if sys.argv[1:]==['restart']:
        verify_after_restart()
    else:
        with tempfile.TemporaryDirectory() as root:
            os.environ['YEOUL_DB']=str(Path(root)/'test.db')
            exercise()
            subprocess.run([sys.executable,__file__,'restart'],check=True)
