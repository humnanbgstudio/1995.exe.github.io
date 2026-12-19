// Only world state and actions cross this boundary. Login stays on the main thread.
const runtime='https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'
async function boot(){
 importScripts(runtime+'pyodide.js')
 const [py,source,config]=await Promise.all([loadPyodide({indexURL:runtime}),fetch('world.py?v=751').then(r=>r.text()),fetch('balance.json?v=751').then(r=>r.text())])
 py.globals.set('balance_source',config)
 py.runPython(source)
 py.runPython(`
snapshot=None
dirty=False
def load_hero(token):
    return snapshot
def store_hero(token,value):
    global snapshot,dirty
    snapshot,dirty=value,True
def dispatch(raw):
    global snapshot,dirty
    request=json.loads(raw)
    if 'initial' in request:snapshot=request['initial']
    dirty=False
    data=play('local',request['action'],request['look'],request.get('design'))
    return json.dumps([data,snapshot if dirty else None])
`)
 return py.globals.get('dispatch')
}
boot().then(dispatch=>{
 onmessage=e=>{
  try{postMessage(JSON.parse(dispatch(JSON.stringify(e.data))))}
  catch(error){console.error(error);postMessage(null)}
 }
 postMessage('ready')
}).catch(error=>{console.error(error);postMessage(null)})
