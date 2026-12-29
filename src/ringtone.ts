// Two answering phrases, with a short rest before the next call.
const beat=0.56
const melody=[
  [0,74,.82],[.5,78,.68],[1,81,1.35],[2.5,76,.72],[3,78,1.8],
  [6,71,.84],[6.5,76,.74],[7,78,1.1],[8,73,.8],[8.5,76,.7],[9,74,2]
]
const harmony=[[0,55,2],[1,62,2],[3,59,2],[6,52,2],[7,59,2],[8,57,1.4],[9,62,2.3]]

type Tune={
  name:string;beat:number;beats:number;melody:number[][];harmony:number[][]
  // Partial frequency ratio, amplitude, and fraction of the note's duration.
  partials:number[][];attack:number
}
export const tunes:Tune[]=[
  {name:'星光盒',beat,beats:12,melody,harmony,attack:.014,
    partials:[[1,.105,1],[2.002,.023,.56],[3,.009,.29]]},
  {name:'竹林雨',beat:.43,beats:16,attack:.006,
    partials:[[1,.114,1],[4.01,.021,.29],[2,.015,.5]],
    melody:[[0,72,1.25],[.75,67,.75],[1.5,76,1.35],[3,74,.8],[3.5,72,1.1],[5,69,1.6],
      [8,67,1],[8.75,72,.8],[9.5,79,1.4],[11,76,1],[12,74,.8],[12.5,72,2]],
    harmony:[[0,53,2],[1.5,60,1.8],[3,55,1.8],[5,57,2],[8,52,2],[9.5,60,2],[11,55,2],[12.5,48,2.5]]},
  {name:'海風',beat:.61,beats:12,attack:.055,
    partials:[[1,.082,1],[1.004,.026,.94],[2,.016,.63]],
    melody:[[0,69,1.7],[1,72,1.4],[2,76,2.2],[4,74,1.7],[5,69,1.3],
      [6,67,1.8],[7.5,72,1.2],[8.5,69,1],[9,65,2.5]],
    harmony:[[0,53,3.5],[.5,60,2.6],[3,58,2.8],[4,65,1.8],[6,55,2.8],[7,64,1.7],[9,53,2.6],[9.5,60,2]]},
  {name:'柚子汽水',beat:.46,beats:16,attack:.008,
    partials:[[1,.098,1],[2,.031,.7],[3.002,.014,.34]],
    melody:[[0,71,.7],[.5,74,.65],[1.5,79,1.1],[3,76,.72],[3.5,74,1.3],[5,69,.6],[5.5,71,1.3],
      [8,71,.7],[8.5,74,.65],[9.5,76,1.2],[11,81,.7],[11.5,79,.95],[12.5,74,.7],[13,67,1.7]],
    harmony:[[0,55,1.6],[1.5,62,1.4],[3,52,1.5],[5,59,1.7],[8,48,1.7],[9.5,55,1.4],[11,50,1.6],[13,55,2]]},
  {name:'月下琴鍵',beat:.52,beats:12,attack:.019,
    partials:[[1,.103,1],[2.001,.028,.85],[5,.006,.19]],
    melody:[[0,68,1.8],[1.5,73,1.1],[2,76,1.4],[3,75,2.5],[5,71,1.1],
      [6,68,1.75],[7,66,1.3],[8,71,1.75],[9.5,64,2.1]],
    harmony:[[0,57,2.8],[.5,64,2.4],[3,59,2.8],[3.5,66,2.3],[6,56,2.7],[6.5,63,2],[8,59,1.5],[9.5,52,2.2]]},
  {name:'水晶小徑',beat:.48,beats:14,attack:.012,
    partials:[[1,.101,1],[2.007,.021,.8],[2.99,.009,.53],[5.02,.004,.27]],
    melody:[[0,75,1.8],[.5,70,1.5],[1,77,1.75],[2,79,2.4],[4,72,1.9],
      [7,75,1.8],[7.5,70,1.5],[8,82,1.5],[9,79,1.6],[10,77,1.5],[11,75,2.4]],
    harmony:[[0,51,2.6],[1,58,2.4],[2,63,1.9],[4,56,2.5],[7,55,2.6],[8,62,2.1],[10,58,1.8],[11,51,2.5]]}
]

// Draw without replacement, including across the boundary between two rounds.
let remaining:Tune[]=[]
let last:Tune|undefined
export function nextRingtone(){
  if(!remaining.length)remaining=[...tunes]
  const choices=remaining.filter(t=>t!==last)
  const pick=choices[Math.floor(Math.random()*choices.length)]??remaining[0]
  remaining.splice(remaining.indexOf(pick),1)
  last=pick
  return pick
}

export function playPhrase(ctx:BaseAudioContext,start:number,tune:Tune){
  const {beat,melody,harmony,partials,attack}=tune
  function tone(time:number,hz:number,duration:number,volume:number){
    const voice=ctx.createOscillator()
    const envelope=ctx.createGain()
    voice.type='sine'
    voice.frequency.value=hz
    const g=envelope.gain
    g.setValueAtTime(0,time)
    g.linearRampToValueAtTime(volume,time+Math.min(attack,duration*.15))
    g.linearRampToValueAtTime(volume*.48,time+duration*.18)
    g.linearRampToValueAtTime(volume*.1,time+duration*.55)
    g.linearRampToValueAtTime(0,time+duration)
    voice.connect(envelope)
    envelope.connect(ctx.destination)
    voice.onended=()=>{voice.disconnect();envelope.disconnect()}
    voice.start(time)
    voice.stop(time+duration)
  }
  for(const [offset,key,length] of melody){
    const hz=440*2**((key-69)/12)
    const t=start+offset*beat
    for(const [ratio,volume,decay] of partials)tone(t,hz*ratio,length*beat*decay,volume)
  }
  for(const [offset,key,length] of harmony){
    tone(start+offset*beat,440*2**((key-69)/12),length*beat,.043)
  }
}

export function startRingtone(tune:Tune){
  const period=tune.beat*tune.beats
  const ctx=new AudioContext()
  void ctx.resume().catch(()=>{})
  let next=ctx.currentTime+.025
  let timer:number
  function schedule(){
    if(ctx.state==='closed')return
    if(next-ctx.currentTime<.5){
      next=Math.max(next,ctx.currentTime+.01)
      playPhrase(ctx,next,tune)
      next+=period
    }
    timer=window.setTimeout(schedule,Math.max(200,(next-ctx.currentTime-.4)*1000))
  }
  schedule()
  return ()=>{
    window.clearTimeout(timer)
    void ctx.close().catch(()=>{})
  }
}
