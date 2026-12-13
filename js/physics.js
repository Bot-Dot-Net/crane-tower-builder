/* Crane Tower Builder — Trolley, cable pendulum, falling blocks, and collisions. Loaded in order by index.html; see README.md. */
"use strict";

/* =====================================================================
   PhysicsManager + CableController + BlockController
   ===================================================================== */
var input={l:0,r:0,u:0,d:0,dragX:null};
var Physics={
  step:function(dt){
    var T=G.trolley;
    /* --- trolley drive: motor force, inertia, rail friction, end stops --- */
    var drive=(input.r?1:0)-(input.l?1:0);
    if(input.dragX!=null&&!drive){
      var err=input.dragX-T.x;drive=clamp(err*0.9,-1,1);if(Math.abs(err)<0.15)drive=0;
    }
    var prevV=T.v;
    T.v+=drive*12.5*dt;
    T.v*=Math.exp(-(drive?0.55:1.7)*dt);
    T.v=clamp(T.v,-7.5,7.5);
    T.x+=T.v*dt;
    if(T.x<TROLLEY_MIN){T.x=TROLLEY_MIN;T.v=Math.max(0,T.v*-0.25)}
    if(T.x>TROLLEY_MAX){T.x=TROLLEY_MAX;T.v=Math.min(0,T.v*-0.25)}
    T.a=clamp((T.v-prevV)/Math.max(dt,0.001),-22,22);

    /* --- winch --- */
    if(input.u)G.cableTarget-=3.4*dt;
    if(input.d)G.cableTarget+=3.4*dt;
    var maxL=Math.max(3.2,jibY()-0.45-(towerTop()+1.55));
    G.cableTarget=clamp(G.cableTarget,2.6,Math.min(8.2,maxL));
    G.cable=lerp(G.cable,G.cableTarget,Math.min(1,dt*3.2));

    var b=G.block;if(!b)return;
    var TT=BLOCK_TYPES[b.type];

    if(G.phase==="hanging"){
      /* pendulum with a moving pivot, wind pressure and damping:
         θ'' = -(g/L)sinθ - (a_pivot/L)cosθ + (a_wind/L)cosθ - c·θ'   */
      var L=G.cable, windA=Wind.v*0.34*TT.wind;
      var acc=-(GRAV/L)*Math.sin(G.theta)-((T.a-windA)/L)*Math.cos(G.theta)-0.22*G.omega;
      G.omega+=acc*dt;G.theta+=G.omega*dt;
      G.theta=clamp(G.theta,-1.05,1.05);
      b.x=T.x+Math.sin(G.theta)*L;
      b.y=jibY()-0.45-Math.cos(G.theta)*L;
      b.rot=lerp(b.rot,-G.theta*0.82,Math.min(1,dt*7));
      b.vx=T.v+L*G.omega*Math.cos(G.theta);
      b.vy=L*G.omega*Math.sin(G.theta);
    }
    else if(G.phase==="falling"||G.phase==="tumbling"){
      b.vy-=GRAV*dt;
      b.vx+=Wind.v*0.16*TT.wind*dt;
      b.vx*=Math.exp(-0.06*dt);
      b.x+=b.vx*dt;b.y+=b.vy*dt;b.rot+=b.spin*dt;
      if(G.phase==="falling"){
        var s=support();
        var overlap=Math.min(b.x+b.w/2,s.x+s.w/2)-Math.max(b.x-b.w/2,s.x-s.w/2);
        if(b.vy<0&&b.y-BLOCK_H/2<=s.top&&b.y>s.top-0.4&&overlap>0.25){
          if(Math.abs(b.x-s.x)<=s.w/2+0.18)Game.land(s);
          else{ /* centre of mass past the edge — it goes over */
            var dir=b.x>s.x?1:-1;
            G.phase="tumbling";b.spin=-dir*rand(1.6,2.4);b.vx=dir*Math.max(1.4,Math.abs(b.vx));b.vy=Math.min(b.vy,-1);
            dust.burst(s.x+dir*s.w/2,s.top,26,1,0.4);AudioMan.thud(0.8,"critical");
            G.swayVel+=dir*0.05;Game.shakeIt(0.35);
            UI.toast("OVER THE EDGE!","Its centre of mass missed the floor below","#ff5a3c");
          }
        }
      }
      if((G.phase==="falling"||G.phase==="tumbling")&&b.y<=BLOCK_H/2+0.05){
        b.y=BLOCK_H/2+0.05;
        if(Math.abs(b.vy)>3){dust.burst(b.x,0.2,60,1.5,b.w/2);AudioMan.crash();Game.shakeIt(0.55);b.vy*=-0.14;b.vx*=0.4;b.spin*=0.35}
        else{b.vy=0;b.vx*=Math.exp(-4*dt);b.spin*=Math.exp(-4*dt);
          b.rot=lerp(b.rot,Math.round(b.rot/(Math.PI/2))*(Math.PI/2)+b.restTilt,dt*5);
          G.phaseT+=dt;if(G.phaseT>0.85)Game.blockLost();}
      }
    }
    else if(G.phase==="settling"){
      G.phaseT+=dt;
      var s2=support();
      b.y=s2.top+BLOCK_H/2;
      b.vx*=Math.exp(-7*dt);b.x+=b.vx*dt;                 /* concrete-on-concrete friction */
      if(b.snapTo!=null)b.x=lerp(b.x,b.snapTo,Math.min(1,dt*9));
      b.rot=lerp(b.rot,clamp((b.x-s2.x)*0.016,-0.035,0.035),Math.min(1,dt*8));
      if(G.phaseT>0.42)Game.finalize();
    }
    if(b&&b.mesh){b.mesh.position.set(b.x,b.y,0);b.mesh.rotation.z=b.rot}
  },
  collapseStep:function(dt){
    var done=true;
    G.debris.forEach(function(d){
      if(d.rest)return;done=false;
      d.vy-=GRAV*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;d.rot+=d.spin*dt;d.rotx+=d.spinx*dt;
      if(d.y<=BLOCK_H/2){
        d.y=BLOCK_H/2;
        if(Math.abs(d.vy)>4){dust.burst(d.x,0.25,34,1.3,1.8);AudioMan.noise(0.5,0.5,360);d.vy*=-0.16;d.vx*=0.55;d.spin*=0.4;Game.shakeIt(0.3)}
        else{d.rest=true;d.rot=Math.round(d.rot/(Math.PI/2))*(Math.PI/2)+rand(-0.09,0.09)}
      }
      d.mesh.position.set(d.x,d.y,d.z);d.mesh.rotation.set(d.rotx,d.roty,d.rot);
    });
    G.phaseT+=dt;
    if(G.phaseT>2.6||(done&&G.phaseT>1.4))Game.afterCollapse();
  }
};
