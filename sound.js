// Mono telephone-line model. The negotiation is an auditory approximation.
const Sound=(()=>{
  let ctx,master,call
  const rate=22050,pi=Math.PI*2
  function enable(){
    if(!window.AudioContext)return
    if(!ctx){
      ctx=new AudioContext()
      master=ctx.createGain()
      master.connect(ctx.destination)
    }
    volume();ctx.resume().catch(()=>{})
  }
  function volume(){if(master)master.gain.setTargetAtTime(Math.min(1,Math.max(0,opt.volume/100))*.42,ctx.currentTime,.01)}
  function play(seconds,render,phone=false){
    if(!ctx)return
    const buffer=ctx.createBuffer(1,Math.ceil(rate*seconds),rate),out=buffer.getChannelData(0)
    function segment(start,duration,amp,fn){
      const offset=Math.floor(start*rate)
      for(let i=0;i<duration*rate&&offset+i<out.length;i++){
        const t=i/rate
        out[offset+i]+=amp*Math.min(1,t*240,(duration-t)*200)*fn(t)
      }
    }
    const sine=(hz,t)=>Math.sin(hz*pi*t)
    function tones(start,duration,amp,...notes){
      segment(start,duration,amp,t=>notes.reduce((s,h)=>s+sine(h,t),0)/notes.length)
    }
    function clicks(start,amp=.5){
      for(const d of [0,.026])segment(start+d,.038,amp,t=>(Math.random()*2-1+sine(260,t)) * Math.exp(-135*t))
    }
    render({tones,segment,sine,clicks})
    // Very low local hybrid echo and line saturation, before band limiting.
    if(phone){
      const delay=Math.round(.013*rate)
      for(let i=out.length-1;i>=delay;i--)out[i]=Math.tanh(out[i]+.115*out[i-delay])
    }
    const source=ctx.createBufferSource()
    source.buffer=buffer
    if(phone){
      const hi=ctx.createBiquadFilter(),lo=ctx.createBiquadFilter()
      hi.type='highpass';hi.frequency.value=290
      lo.type='lowpass';lo.frequency.value=3350
      source.connect(hi).connect(lo).connect(master)
    }else source.connect(master)
    source.onended=()=>{source.disconnect();if(call===source)call=null}
    source.start()
    return source
  }
  function stop(){
    if(call){call.stop();call.disconnect();call=null}
  }
  function boot(){
    play(5.8,({clicks,tones,segment,sine})=>{
      clicks(0,1);tones(.53,.13,.39,900)
      segment(.08,5.5,.065,t=>sine(92,t)+sine(126,t)*.5+(Math.random()-.5))
      for(let i=0;i<30;i++)clicks(2.35+i*.082+Math.random()*.03,.33)
    })
  }
  function dial(number,error){
    stop()
    if(!opt.modem)return
    call=play(12.35,({clicks,tones,segment,sine})=>{
      clicks(.02,.92)
      segment(.05,12.2,.024,()=>Math.random()*2-1)
      if(error==='NO DIALTONE')return
      tones(.1,1.03,.5,350,440)
      ;[...number].forEach((n,i)=>{
        const j='123456789*0#'.indexOf(n)
        tones(1.2+i*.19,.126,.56,[697,770,852,941][Math.floor(j/3)],[1209,1336,1477][j%3])
      })
      if(error==='BUSY'){for(let i=0;i<4;i++)tones(2.9+i*.6,.32,.48,480,620);return}
      tones(2.86,1.04,.42,440,480);clicks(4.09)
      // ANSam, phase reversal every 450 ms, followed by paired FSK bursts.
      segment(4.17,2.13,.25,t=>sine(2100,t)*(1+.2*sine(15,t))*(-1)**Math.floor(t/.45))
      function fsk(start,len,a,b,amp){
        let phase=0,bit=0,symbol=-1
        segment(start,len,amp,t=>{
          if(Math.floor(t*300)!==symbol){symbol=Math.floor(t*300);bit=Math.random()>.5}
          phase+=pi*(bit?a:b)/rate
          return Math.sin(phase)
        })
      }
      // Short call indication followed by the two-way menu exchange.
      fsk(3.96,.13,980,1180,.18)
      fsk(4.74,.22,980,1180,.16)
      fsk(5.28,1.57,980,1180,.26);fsk(6.12,.74,1650,1850,.21)
      // ITU-T V.34 (1994), table 17. L1 is 24 periods, 6 dB above L2.
      const signs=[1,-1,1,1,1,0,1,0,1,1,-1,0,1,1,-1,0,1,-1,1,-1,-1,-1,-1,1,1]
      const wave=Float32Array.from({length:rate/150},(_,i)=>
        signs.reduce((sum,s,k)=>sum+s*Math.cos(pi*(k+1)*i*150/rate),0)/10)
      const marked=(hz,t)=>sine(hz,t)*(t<.06?1:-1)
      segment(6.95,.32,.21,t=>marked(1200,t)+marked(2400,t))
      for(const start of [7.29,8.05]){
        segment(start,.54,.61,t=>wave[Math.round(t*rate)%wave.length]*(t<.16?1:.5))
        segment(start+.54,.17,.23,t=>marked(start<8?1200:2400,t))
      }
      fsk(8.8,.52,1200,2400,.29)
      // Vary symbol timing and quadrature amplitude as the channel settles.
      for(const [start,length,bps,hz] of [[9.35,.48,600,1800],[9.88,.54,1200,1920],[10.46,1.59,3000,1829]]){
        let last=-1,a=0,b=0
        segment(start,length,.52,t=>{
          if(Math.floor(t*bps)!==last){last=Math.floor(t*bps);a=Math.random()*2-1;b=Math.random()*2-1}
          return a*sine(hz,t)+b*Math.cos(pi*hz*t)
        })
      }
      tones(12.08,.1,.17,1200,1800)
    },true)
  }
  function key(){
    if(!ctx||!opt.volume||call)return
    play(.045,({tones})=>{tones(0,.018,.12,620,1320);tones(.018,.023,.06,390)})
  }
  const bell=()=>play(.6,({tones})=>{tones(0,.16,.32,830);tones(.18,.31,.26,622)})
  const noise=()=>play(.35,({segment})=>segment(0,.34,.32,()=>Math.random()*2-1))
  function fm(note,bass){
    const f=440*2**((note-69)/12)
    play(.23,({segment,sine})=>{
      segment(0,.21,.21,t=>Math.sin(pi*f*t+1.45*Math.exp(-14*t)*sine(2*f,t))*Math.exp(-6*t))
      if(bass)segment(0,.22,.19,t=>sine(f/2,t)*Math.exp(-5*t))
    })
  }
  function harbor(kind){
    play(1.2,({segment,tones,clicks,sine})=>{
      if(kind==='door'){clicks(0,.28);segment(.05,.18,.16,t=>sine(160,t)*Math.exp(-24*t))}
      if(kind==='rope')for(let i=0;i<4;i++)tones(i*.08,.095,.055,230+i*30,345+i*45)
      if(kind==='clash'){clicks(0,.4);tones(.03,.16,.07,835,1339,1577)}
      if(kind==='water'){
        let a=0
        segment(0,1.17,.15,t=>{a=.89*a+.11*(Math.random()*2-1);return a*Math.sin(t*2.67)})
      }
    })
  }
  return {key,harbor,fm,enable,volume,stop,boot,dial,bell,noise,get playing(){return !!call},get context(){return ctx}}
})()
