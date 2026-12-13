/* Crane Tower Builder — Synthesized music and sound effects. Loaded in order by index.html; see README.md. */
"use strict";

/* =====================================================================
   AudioManager — everything synthesised, no files
   ===================================================================== */
var AudioMan={ctx:null,
  init:function(){
    if(this.ctx){if(this.ctx.state==="suspended")this.ctx.resume();return}
    try{this.ctx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
    var c=this.ctx;
    this.master=c.createGain();this.master.gain.value=Save.opt.sound?0.9:0;this.master.connect(c.destination);
    var len=c.sampleRate*2,buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0),last=0;
    for(var i=0;i<len;i++){var w=Math.random()*2-1;last=(last+0.03*w)/1.03;d[i]=last*3.2}
    this.noiseBuf=buf;
    /* wind ambience */
    var src=c.createBufferSource();src.buffer=buf;src.loop=true;
    this.windFilter=c.createBiquadFilter();this.windFilter.type="bandpass";this.windFilter.frequency.value=420;this.windFilter.Q.value=0.6;
    this.windGain=c.createGain();this.windGain.gain.value=0;
    src.connect(this.windFilter);this.windFilter.connect(this.windGain);this.windGain.connect(this.master);src.start();
    /* crane motor */
    this.motor=c.createOscillator();this.motor.type="sawtooth";this.motor.frequency.value=52;
    var mf=c.createBiquadFilter();mf.type="lowpass";mf.frequency.value=220;
    this.motorGain=c.createGain();this.motorGain.gain.value=0;
    this.motor.connect(mf);mf.connect(this.motorGain);this.motorGain.connect(this.master);this.motor.start();
    this.nextChord=0;this.chordI=0;
  },
  env:function(g,t,a,peak,dec){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+dec)},
  tone:function(f,type,peak,dec,slide,delay){
    if(!this.ctx)return;var c=this.ctx,t=c.currentTime+(delay||0);
    var o=c.createOscillator(),g=c.createGain();o.type=type||"sine";o.frequency.setValueAtTime(f,t);
    if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,slide),t+dec);
    this.env(g,t,0.008,peak,dec);o.connect(g);g.connect(this.master);o.start(t);o.stop(t+dec+0.1);
  },
  noise:function(peak,dec,freq,type,delay){
    if(!this.ctx)return;var c=this.ctx,t=c.currentTime+(delay||0);
    var s=c.createBufferSource();s.buffer=this.noiseBuf;s.loop=true;s.playbackRate.value=rand(0.8,1.25);
    var f=c.createBiquadFilter();f.type=type||"lowpass";f.frequency.value=freq||500;
    var g=c.createGain();this.env(g,t,0.005,peak,dec);
    s.connect(f);f.connect(g);g.connect(this.master);s.start(t,rand(0,1.5));s.stop(t+dec+0.1);
  },
  click:function(){this.tone(720,"triangle",0.12,0.09)},
  release:function(){this.noise(0.2,0.12,2400,"highpass");this.tone(1500,"square",0.05,0.14,900);this.tone(210,"triangle",0.1,0.2,140)},
  thud:function(power,quality){
    var p=clamp(power,0.25,1);
    this.tone(64,"sine",0.85*p,0.5,38);this.noise(0.55*p,0.28,320);
    this.noise(0.18*p,0.5,1400,"bandpass",0.02);
    if(quality==="perfect"){var n=[523.25,659.25,783.99,1046.5];for(var i=0;i<4;i++)this.tone(n[i],"triangle",0.14,0.55,null,0.05+i*0.07)}
    else if(quality==="good")this.tone(392,"triangle",0.1,0.35,null,0.05);
    else if(quality==="critical"){this.tone(98,"sawtooth",0.12,0.7,82,0.04);this.creak(0.2)}
  },
  crash:function(){this.tone(52,"sine",0.9,0.8,30);this.noise(0.8,0.7,420);this.noise(0.3,1.1,1800,"bandpass",0.05);this.noise(0.25,0.4,900,"lowpass",0.22)},
  collapse:function(){for(var i=0;i<7;i++){this.noise(0.7-i*0.06,0.8,380-i*20,"lowpass",i*0.16);this.tone(58-i*3,"sine",0.7,0.9,28,i*0.16)}this.creak(0.3)},
  creak:function(p){if(!this.ctx)return;var f=rand(70,130);this.tone(f,"sawtooth",p||0.06,0.9,f*rand(0.7,1.35))},
  warn:function(){this.tone(880,"square",0.07,0.14);this.tone(880,"square",0.07,0.14,null,0.18)},
  fanfare:function(){var n=[392,523.25,659.25,783.99,659.25,1046.5];for(var i=0;i<n.length;i++)this.tone(n[i],"triangle",0.16,0.7,null,i*0.13)},
  update:function(dt,wind,trolleyV,playing){
    if(!this.ctx)return;var c=this.ctx;
    this.windGain.gain.setTargetAtTime(playing?clamp(Math.abs(wind)/14,0,1)*0.5+0.03:0.02,c.currentTime,0.25);
    this.windFilter.frequency.setTargetAtTime(300+Math.abs(wind)*55,c.currentTime,0.3);
    var m=playing?clamp(Math.abs(trolleyV)/7,0,1):0;
    this.motorGain.gain.setTargetAtTime(m*0.055,c.currentTime,0.08);
    this.motor.frequency.setTargetAtTime(48+Math.abs(trolleyV)*7,c.currentTime,0.08);
    /* slow site-radio pad */
    if(Save.opt.music&&Save.opt.sound&&c.currentTime>=this.nextChord){
      var chords=[[110,164.81,261.63,329.63],[87.31,130.81,220,261.63],[98,146.83,246.94,293.66],[110,164.81,220,329.63]];
      var ch=chords[this.chordI++%chords.length],t=c.currentTime;
      for(var i=0;i<ch.length;i++){
        var o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();
        o.type=i?"triangle":"sine";o.frequency.value=ch[i];f.type="lowpass";f.frequency.value=900;
        g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(i?0.028:0.05,t+0.9);
        g.gain.setValueAtTime(i?0.028:0.05,t+3.4);g.gain.linearRampToValueAtTime(0,t+4.6);
        o.connect(f);f.connect(g);g.connect(this.master);o.start(t);o.stop(t+4.8);
      }
      this.nextChord=t+4.2;
    }
  }
};
