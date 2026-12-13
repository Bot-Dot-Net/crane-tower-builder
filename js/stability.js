/* Crane Tower Builder — Tower stability and structural stress model. Loaded in order by index.html; see README.md. */
"use strict";

/* =====================================================================
   TowerStabilityManager
   ===================================================================== */
var Stability={
  recompute:function(){
    var n=G.floors.length;
    if(!n){G.com=0;G.stability=100;return}
    var m=0,mx=0,worst=0;
    for(var i=0;i<n;i++){m+=G.floors[i].mass;mx+=G.floors[i].mass*G.floors[i].x}
    G.com=mx/m;
    /* every interface: centre of everything above it vs the floor below */
    for(var k=0;k<n;k++){
      var am=0,ax=0;
      for(var j=k;j<n;j++){am+=G.floors[j].mass;ax+=G.floors[j].mass*G.floors[j].x}
      var sup=k?G.floors[k-1]:{x:0,w:BASE_W};
      worst=Math.max(worst,Math.abs(ax/am-sup.x)/(sup.w/2));
    }
    var heightFactor=0.42+Math.min(0.58,n*0.055); /* one crooked floor is ugly; fifteen are fatal */
    G.stability=clamp(104-worst*82*heightFactor-Math.max(0,n-9)*0.85-Math.abs(G.com)*6*heightFactor,0,100);
  },
  update:function(dt){
    var n=G.floors.length;
    if(!n){G.sway=lerp(G.sway,0,dt*3);G.swayVel=0}
    else{
      var lean=G.com*0.028*(1+n*0.03)+Wind.v*0.0016*Math.min(3,n/6);
      var k=clamp(3.4-n*0.09,0.9,3.4), c=clamp(0.55-n*0.012,0.16,0.55);
      G.swayVel+=((lean-G.sway)*k-G.swayVel*c)*dt*2.2;
      G.sway+=G.swayVel*dt;
      G.creakT-=dt;
      if(Math.abs(G.swayVel)>0.035&&G.creakT<=0&&G.screen==="game"){G.creakT=rand(1.2,3);AudioMan.creak(clamp(Math.abs(G.swayVel)*1.4,0.03,0.12))}
    }
    towerGroup.rotation.z=-G.sway;
  },
  shouldCollapse:function(){
    return G.floors.length>=3&&(G.stability<=7||Math.abs(G.sway)>0.21);
  }
};
