// All sounds are scheduled locally after the first user gesture.
export function createSoundscape(seed) {
  let context,master,muted=false,nextBird=0;
  function tone(hz,duration,volume,delay=0,type='sine',end=hz,attack=.014) {
    if(!context||muted||context.state!=='running')return;
    const oscillator=context.createOscillator(),gain=context.createGain();
    const start=context.currentTime+delay;
    oscillator.type=type;
    oscillator.frequency.setValueAtTime(hz,start);
    oscillator.frequency.exponentialRampToValueAtTime(end,start+duration);
    gain.gain.setValueAtTime(.00001,start);
    gain.gain.exponentialRampToValueAtTime(volume,start+attack);
    gain.gain.exponentialRampToValueAtTime(.00001,start+duration);
    oscillator.connect(gain);gain.connect(master);
    oscillator.start(start);oscillator.stop(start+duration+.03);
  }
  function start() {
    try{
      if(!context){
        context=new AudioContext();
        master=context.createGain();master.gain.value=muted?0:.49;
        master.connect(context.destination);
        for(const f of [110,164.81,220.25,277.18,329.32]){
          const pad=context.createOscillator(),gain=context.createGain();
          pad.frequency.value=f;gain.gain.value=.023;
          const breath=context.createOscillator(),swell=context.createGain();
          breath.frequency.value=.048+f*.00017;
          swell.gain.value=.014;
          breath.connect(swell);swell.connect(gain.gain);
          pad.connect(gain);gain.connect(master);
          breath.start();pad.start();
        }
      }
      if(context.state==='suspended')context.resume().catch(()=>{});
    }catch{context=undefined;}
  }
  return {start,get muted(){return muted;},
    toggle(){muted=!muted;if(master)master.gain.setTargetAtTime(muted?0:.49,context.currentTime,.04);},
    step(riding){
      tone(riding?191:140,.117,.077,0,'triangle',47);
      if(riding)tone(216,.084,.065,.077,'triangle',80);
    },
    pickup(){tone(988,.44,.112);tone(1480,.7,.07,.09);},
    delivery(final) {
      const tones=final?[329.63,440,554.37,493.88,659.25,830.61,880]:[440,554.37,659.25,988];
      tones.forEach((f,i)=>{
        tone(f,1.29,.11,i*.145);tone(f/2,.74,.046,i*.145,'triangle');
      });
    },
    update(t){
      if(t<nextBird)return;
      const f=1600+Math.sin(seed+t)*315;
      tone(f,.223,.033,0,'sine',f*1.52);
      tone(f*1.41,.26,.029,.27,'sine',f*.9);
      nextBird=t+5+Math.sin(t)*2;
    }};
}
