/* Audio sintetis + suara karakter (speechSynthesis) – 100% offline */
const AudioFX=(()=>{
  const LINES=['Chimpanzini Bananini!','Trippi Troppi!','Ballerina Cappuccina!','Cappuccino Assassino!','Boneca Ambalabu!','Brr Brr Patapim!','Lirili Larila!','Frigo Camelo!','Bombardiro Crocodilo!','Tung! Tung! Tung! Sahur!','Tralalero Tralala! Tralalero Tralala!'];
  const RATE=[1.35,1.4,1.2,1.3,1.3,1.5,1.3,1.25,1.1,1.15,1.25];
  const PITCH=[1.7,1.9,1.6,.7,1.2,.6,1.5,.5,.4,.3,1.4];
  let ctx,master,sfx,mus,noise,timer=null,step=0,nextT=0,playing=false,voices=[],lastSay=0;
  let muted=false;try{muted=localStorage.getItem('bmh_mute')==='1'}catch(e){}
  const SS='speechSynthesis' in window;
  if(SS){const lv=()=>{voices=speechSynthesis.getVoices()||[]};lv();speechSynthesis.onvoiceschanged=lv;}
  const P=[0,2,4,7,9],BASE=261.63,STEP=.26;
  const MEL=[7,-1,5,7,9,-1,8,7,5,-1,3,5,7,-1,-1,-1,8,-1,7,5,7,-1,9,-1,8,7,5,3,5,-1,3,-1],BASS=[0,2,3,1];
  const fq=d=>BASE*Math.pow(2,(Math.floor(d/5)*12+P[((d%5)+5)%5])/12);
  function init(){
    if(ctx)return true;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
    ctx=new AC();const comp=ctx.createDynamicsCompressor();
    master=ctx.createGain();master.gain.value=muted?0:.9;sfx=ctx.createGain();sfx.gain.value=.8;mus=ctx.createGain();mus.gain.value=.26;
    sfx.connect(master);mus.connect(master);master.connect(comp);comp.connect(ctx.destination);
    const n=ctx.sampleRate*.5,buf=ctx.createBuffer(1,n,ctx.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<n;i++)d[i]=Math.random()*2-1;noise=buf;return true;
  }
  function tone(f,t,dur,type,g,dest,to){
    const o=ctx.createOscillator(),e=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
    if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur*.8);
    e.gain.setValueAtTime(.0001,t);e.gain.exponentialRampToValueAtTime(g,t+.008);e.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(e);e.connect(dest||sfx);o.start(t);o.stop(t+dur+.05);
  }
  function nz(t,dur,g,type,f0,f1){
    const s=ctx.createBufferSource();s.buffer=noise;const fl=ctx.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f0,t);
    if(f1)fl.frequency.exponentialRampToValueAtTime(f1,t+dur);
    const e=ctx.createGain();e.gain.setValueAtTime(g,t);e.gain.exponentialRampToValueAtTime(.0001,t+dur);
    s.connect(fl);fl.connect(e);e.connect(sfx);s.start(t);s.stop(t+dur+.02);
  }
  function kalimba(f,t,g){tone(f,t,1.1,'sine',g,mus);tone(f*5.4,t,.18,'sine',g*.18,mus);tone(f*2,t,.5,'triangle',g*.25,mus);}
  function sched(){
    while(nextT<ctx.currentTime+.25){
      const m=MEL[step%MEL.length];if(m>=0)kalimba(fq(m),nextT,.5);
      if(step%8===0)kalimba(fq(BASS[(step/8|0)%4])/2,nextT,.55);
      if(step%8===4)kalimba(fq(BASS[(step/8|0)%4]+2)/2,nextT,.28);
      step++;nextT+=STEP;
    }
  }
  function pickVoice(lang){
    const l=lang.toLowerCase();
    return voices.find(v=>v.lang.replace('_','-').toLowerCase()===l)||voices.find(v=>v.lang.toLowerCase().startsWith(l.slice(0,2)));
  }
  function say(lv){
    if(muted||!SS)return;
    try{
      speechSynthesis.cancel();
      const u=new SpeechSynthesisUtterance(LINES[lv]),lang=lv===9?'id-ID':'it-IT',v=pickVoice(lang);
      if(v)u.voice=v;u.lang=v?v.lang:lang;u.rate=RATE[lv];u.pitch=PITCH[lv];u.volume=1;
      speechSynthesis.speak(u);
    }catch(e){}
  }
  function applause(t,dur){for(let i=0;i<46;i++){const tt=t+Math.random()*dur;nz(tt,.07,.16*(1-(tt-t)/dur*.7),'highpass',1400+Math.random()*1800);}}
  function fanfare(t){
    [[523,0],[659,.13],[784,.26],[1047,.4]].forEach(([f,d],i)=>{tone(f,t+d,i===3?.9:.22,'sawtooth',.2,sfx);tone(f*2,t+d,i===3?.9:.22,'square',.07,sfx);});
    tone(130,t+.4,.9,'sine',.3,sfx);
  }
  return{
    start(){
      if(!init())return;if(ctx.state==='suspended')ctx.resume();
      if(SS&&!this._u){this._u=1;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u);}catch(e){}}
      if(!playing){playing=true;nextT=ctx.currentTime+.1;timer=setInterval(sched,40);}
    },
    suspend(){if(ctx&&ctx.state==='running')ctx.suspend();},
    resume(){if(ctx&&ctx.state==='suspended')ctx.resume();},
    isMuted:()=>muted,
    toggleMute(){
      muted=!muted;try{localStorage.setItem('bmh_mute',muted?'1':'0')}catch(e){}
      if(master)master.gain.setTargetAtTime(muted?0:.9,ctx.currentTime,.03);
      if(muted&&SS)try{speechSynthesis.cancel()}catch(e){}
      return muted;
    },
    say,
    merge(lv){
      if(!ctx||muted)return;const t=ctx.currentTime,f=392*Math.pow(2,(lv*2)/12);
      tone(f*.8,t,.22,'sine',.5,sfx,f*1.15);tone(f*2,t,.18,'triangle',.18,sfx,f*2.4);
      if(lv>=7){tone(150,t,.6,'sine',.6,sfx,40);nz(t,.5,.35,'lowpass',900,100);}
      if(lv>=10){fanfare(t+.05);applause(t+.3,1.8);}
      say(lv);
    },
    drop(){
      if(!ctx||muted)return;const t=ctx.currentTime;nz(t,.22,.35,'bandpass',1400,300);tone(260,t+.02,.14,'sine',.35,sfx,130);
    },
    pop(lv){if(!ctx||muted)return;const f=392*Math.pow(2,(lv*2)/12);tone(f*.8,ctx.currentTime,.22,'sine',.5,sfx,f*1.15);},
    unlock(){if(!ctx||muted)return;const t=ctx.currentTime;[784,988,1175,1568,2093].forEach((f,i)=>tone(f,t+.5+i*.07,.35,'sine',.22,sfx));},
    thud(){if(!ctx||muted)return;tone(120,ctx.currentTime,.1,'sine',.18,sfx,70);},
    shake(){if(!ctx||muted)return;nz(ctx.currentTime,.38,.4,'lowpass',700);},
    tick(){if(!ctx||muted)return;tone(880,ctx.currentTime,.12,'square',.12,sfx);},
    over(){if(!ctx||muted)return;const t=ctx.currentTime;[523,440,349,262].forEach((f,i)=>tone(f,t+i*.2,.5,'triangle',.4,sfx));}
  };
})();
