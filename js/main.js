/* Crane Tower Builder — Boot sequence and fixed-step game loop. Loaded in order by index.html; see README.md. */
"use strict";

/* ---------- boot: a living site behind the menu ---------- */
applyEnv();buildSite();buildCrane();buildGuide();dust.init();resize();
(function menuTower(){ /* a part-built tower so the menu shows the job, cleared on play */
  var xs=[0,0.14,-0.1,0.22,0.05,-0.18];
  xs.forEach(function(x,i){
    var type=i===3?"glass":"concrete",m=makeBlockMesh(type);
    m.position.set(x,i*BLOCK_H+BLOCK_H/2,0);towerGroup.add(m);
    G.floors.push({x:x,w:BLOCK_TYPES[type].w,mass:1,type:type,mesh:m});
  });
  G.craneY=14.2;G.trolley.x=2.2;G.cable=5.4;G.cableTarget=5.4;G.theta=0.16;
  var mesh=makeBlockMesh("concrete");scene.add(mesh);
  G.block={mesh:mesh,type:"concrete",w:4.2,mass:1,x:3,y:10,vx:0,vy:0,rot:0,spin:0,snapTo:null,restTilt:0};
  G.phase="hanging";Stability.recompute();
})();
UI.hint("");UI.refresh(true);

/* ---------- fixed-step loop ---------- */
var last=performance.now(),acc=0,elapsed=0;
function frame(nowMs){
  requestAnimationFrame(frame);
  try{
    var dt=Math.min(0.1,(nowMs-last)/1000);last=nowMs;elapsed+=dt;
    var playing=G.screen==="game"&&!G.paused;
    Wind.update(dt,elapsed);
    if(playing||G.screen==="menu"){
      acc+=dt;var step=1/120,guard=0;
      while(acc>=step&&guard++<14){
        if(G.phase==="collapsing")Physics.collapseStep(step);
        else if(G.screen==="game"||G.phase==="hanging")Physics.step(step);
        Stability.update(step);
        acc-=step;
      }
      if(playing)Game.update(dt);
    }
    /* crane climbs to stay ahead of the tower */
    if(G.screen==="game"){
      var want=Math.max(11.5,towerTop()+8.6);
      G.craneY=lerp(G.craneY,want,Math.min(1,dt*1.4));
    }
    updateCraneVisual(elapsed);
    dust.update(dt);
    if(window._clouds){_clouds.position.x=((elapsed*(0.4+Wind.v*0.12))%60)-30}
    /* drop guide + ideal-set frame */
    var showGuide=Save.opt.guide&&G.screen==="game"&&G.phase==="hanging"&&G.block;
    guideLine.visible=guideRing.visible=targetFrame.visible=!!showGuide;
    if(showGuide){
      var s=support(),b=G.block;
      var p=guideLine.geometry.attributes.position;
      p.setXYZ(0,b.x,b.y-BLOCK_H/2,0);p.setXYZ(1,b.x,s.top+0.05,0);p.needsUpdate=true;
      guideLine.computeLineDistances();
      guideRing.position.set(b.x,s.top+0.06,0);
      var good=Math.abs(b.x-s.x)<=0.3;
      guideRing.material.color.setHex(good?0x3ecf6e:0xf5b301);
      guideLine.material.color.setHex(good?0x3ecf6e:0xf5b301);
      targetFrame.scale.x=b.w;targetFrame.position.set(s.x,s.top+0.05,0);
    }
    Cam.update(dt,elapsed);
    UI.tick(dt);
    AudioMan.update(dt,Wind.v,G.trolley.v,playing);
    renderer.render(scene,camera);
  }catch(err){
    var d=$("err");d.style.display="block";d.textContent="Site hiccup: "+(err&&err.message||err);
  }
}
requestAnimationFrame(frame);
