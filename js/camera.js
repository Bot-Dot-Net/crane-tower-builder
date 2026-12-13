/* Crane Tower Builder — Camera movement and framing. Loaded in order by index.html; see README.md. */
"use strict";

/* =====================================================================
   CameraController
   ===================================================================== */
var Cam={y:8,look:5,dist:29,lx:-0.6,
  snap:function(){this.y=8.5;this.look=5.2},
  update:function(dt,now){
    var top=G.screen==="menu"?2:towerTop();
    var aspect=window.innerWidth/Math.max(1,window.innerHeight);
    var wantDist=aspect<0.75?41:aspect<1.15?35:30;
    wantDist+=clamp(G.floors.length*0.22,0,6)+(G.screen==="menu"?4:0);
    var wantLook=G.screen==="menu"?6.6:Math.max(5.4,top+0.9);
    var wantLx=G.screen==="game"&&G.block?clamp(G.block.x*0.2,-1.6,1.6)-0.4:-0.6;
    this.lx=lerp(this.lx,wantLx,Math.min(1,dt*1.2));
    var wantY=wantLook+ (aspect<0.75?5.5:4.2);
    if(G.phase==="collapsing"){wantLook=Math.max(4,wantLook-6);wantY=wantLook+5;wantDist+=5}
    var k=Math.min(1,dt*1.7);
    this.look=lerp(this.look,wantLook,k);this.y=lerp(this.y,wantY,k);this.dist=lerp(this.dist,wantDist,k);
    var swayX=G.screen==="menu"?Math.sin(now*0.11)*2.4:0;
    G.shake=Math.max(0,G.shake-dt*1.7);
    var sh=G.shake*G.shake;
    camera.position.set(
      this.dist*0.34+swayX+rand(-sh,sh)*0.7,
      this.y+rand(-sh,sh)*0.55,
      this.dist*0.94);
    camera.lookAt(this.lx,this.look,0);
    /* sun + shadow frustum ride up with the job */
    var d=G.sunDir||[26,34,16];
    sun.position.set(d[0],this.look+d[1]*0.8,d[2]);
    sun.target.position.set(0,this.look-3,0);
  }
};
