/* Crane Tower Builder — Wind, gusts, and altitude effects. Loaded in order by index.html; see README.md. */
"use strict";

/* =====================================================================
   WindManager — base weather, slow veering, gusts, altitude
   ===================================================================== */
var Wind={v:0,base:0,target:0,t:0,gust:0,gustT:0,
  reset:function(){this.v=0;this.base=0;this.target=0;this.t=2;this.gust=0;this.gustT=rand(6,11)},
  strength:function(){
    var s=LEVELS[G.level].wind;
    if(G.challenge)s*=G.challenge.wind;
    s*=1+G.floors.length*0.018;               /* thinner, faster air up high */
    return s;
  },
  update:function(dt,now){
    if(G.mode==="sandbox"&&G.screen==="game"){this.v=lerp(this.v,G.sandboxWind+Math.sin(now*0.7)*Math.abs(G.sandboxWind)*0.12,dt*2);this.gust=0;return}
    this.t-=dt;
    if(this.t<=0){this.t=rand(5,10);var s=this.strength();this.target=rand(-s,s)*(Math.random()<0.18?0.15:1)}
    this.base=lerp(this.base,this.target,dt*0.35);
    this.gustT-=dt;
    if(this.gustT<=0&&G.level>=1){this.gustT=rand(6,13)-G.level; this.gust=(Math.random()<0.5?-1:1)*this.strength()*rand(0.5,1.0); if(Math.abs(this.gust)>4.5)UI.warn("HIGH WIND!",1.6)}
    this.gust=lerp(this.gust,0,dt*0.55);
    this.v=this.base+this.gust+Math.sin(now*1.3)*0.5+Math.sin(now*3.7)*0.22;
  }
};
