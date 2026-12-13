/* Crane Tower Builder — Game modes, scoring, spawning, drops, and collapse flow. Loaded in order by index.html; see README.md. */
"use strict";

/* =====================================================================
   ScoreManager + GameManager
   ===================================================================== */
function pickType(){
  var n=G.floors.length;
  if(n<3)return "concrete";
  var r=Math.random();
  if(r<0.52)return "concrete";
  if(r<0.72)return "glass";
  if(r<0.88)return "heavy";
  return "slim";
}
var Game={
  shakeIt:function(p){if(Save.opt.shake)G.shake=Math.max(G.shake,p)},
  clearTower:function(){
    G.floors.forEach(function(f){towerGroup.remove(f.mesh)});
    (G.debris||[]).forEach(function(d){scene.remove(d.mesh)});
    G.debris=[];G.floors=[];G.sway=0;G.swayVel=0;G.com=0;G.stability=100;towerGroup.rotation.z=0;
    if(G.block){scene.remove(G.block.mesh);G.block=null}
  },
  start:function(mode,challenge){
    AudioMan.init();
    this.clearTower();
    G.mode=mode;G.challenge=challenge||null;G.screen="game";G.paused=false;
    G.score=0;G.coinsRun=0;G.streak=0;G.bestStreak=0;G.perfects=0;G.misses=0;G.level=0;
    G.spawnSide=-1;G.hintStep=0;G.craneY=11.5;G.shake=0;G.sandboxWind=0;
    $("sbWind").value=0;$("sbWindVal").textContent="0";
    G.target=mode==="time"?12:(challenge?challenge.floors:0);
    G.timeLeft=mode==="time"?90:0;
    Wind.reset();G.nextType="concrete";G.curType="concrete";
    Cam.snap();
    UI.show(null);$("hud").classList.add("on");
    $("sandboxBar").classList.toggle("on",mode==="sandbox");
    $("timerHud").style.display=mode==="time"?"block":"none";
    var names={endless:"ENDLESS",challenge:"CONTRACT",time:"TIME ATTACK",sandbox:"SANDBOX"};
    $("modeName").textContent=challenge?challenge.name.toUpperCase():names[mode];
    $("modeGoal").textContent=challenge?challenge.goal:(mode==="time"?"12 floors · 90 seconds":mode==="sandbox"?"No foreman. Experiment.":"How high dare you?");
    this.spawn(true);
    UI.hint("◀ ▶ drive the trolley — let the swing settle, then DROP");
    UI.refresh(true);
  },
  spawn:function(first){
    if(G.block)scene.remove(G.block.mesh);
    G.curType=first?"concrete":G.nextType;
    G.nextType=pickType();
    var T=BLOCK_TYPES[G.curType];
    var mesh=makeBlockMesh(G.curType);scene.add(mesh);
    G.spawnSide=first?-1:-G.spawnSide;
    G.trolley.x=G.spawnSide<0?-4.4:4.4;G.trolley.v=0;G.trolley.a=0;
    G.theta=-G.spawnSide*0.1;G.omega=0;
    G.cableTarget=LEVELS[G.level].cable;G.cable=G.cableTarget;
    G.block={mesh:mesh,type:G.curType,w:T.w,mass:T.mass,x:G.trolley.x,y:jibY()-5,vx:0,vy:0,rot:0,spin:0,snapTo:null,restTilt:rand(-0.06,0.06)};
    G.phase="hanging";G.phaseT=0;
    UI.refresh(true);
  },
  drop:function(){
    if(G.screen!=="game"||G.paused||G.phase!=="hanging"||!G.block)return;
    AudioMan.init();AudioMan.release();
    var b=G.block;
    b.spin=clamp(-G.omega*0.55,-1.2,1.2);     /* momentum is kept, all of it */
    G.phase="falling";G.phaseT=0;
    if(G.hintStep===0){G.hintStep=1;UI.hint("")}
    UI.refresh(true);
  },
  land:function(s){
    var b=G.block,impact=clamp(Math.abs(b.vy)/13,0.25,1.15);
    b.y=s.top+BLOCK_H/2;b.impact=impact;
    b.vx*=0.3;b.vy=0;
    var dx=b.x-s.x;
    b.snapTo=Math.abs(dx)<=0.3?s.x:null;
    G.phase="settling";G.phaseT=0;
    dust.burst(b.x,s.top+0.05,Math.round(22+impact*40),impact,b.w/2);
    G.swayVel+=(dx*0.028+b.vx*0.012)*(1+G.floors.length*0.05)*b.mass;
    this.shakeIt(0.12+impact*0.22);
  },
  finalize:function(){
    var b=G.block,s=support(),dx=b.x-s.x,adx=Math.abs(dx);
    var quality=adx<=0.3?"perfect":adx<=0.85?"good":adx<=1.45?"poor":"critical";
    scene.remove(b.mesh);towerGroup.add(b.mesh);
    b.mesh.position.set(b.x,G.floors.length*BLOCK_H+BLOCK_H/2,0);
    b.mesh.rotation.z=b.rot;
    G.floors.push({x:b.x,w:b.w,mass:b.mass,type:b.type,mesh:b.mesh});
    G.block=null;G.phase="idle";
    Stability.recompute();
    AudioMan.thud(b.impact||0.6,quality);

    var n=G.floors.length,pts=0,coins=0,msg="",sub="",col="#f2f4f6";
    if(quality==="perfect"){
      G.streak++;G.perfects++;G.bestStreak=Math.max(G.bestStreak,G.streak);
      pts=300+G.streak*75+n*10;coins=6+G.streak*2;
      msg=G.streak>=3?"PERFECT ×"+G.streak+"!":"PERFECT!";sub="Dead true · +"+pts+" · +"+coins+" coins";col="#3ecf6e";
      dust.burst(b.x,towerTop(),30,0.7,b.w/2);
    }else if(quality==="good"){
      G.streak=0;pts=170+n*10;coins=3;msg="GOOD SET";sub=(adx*32).toFixed(0)+" cm off centre · +"+pts;col="#cfe3f2";
    }else if(quality==="poor"){
      G.streak=0;pts=90+n*6;coins=1;msg="OFF CENTRE";sub="The tower felt that one · +"+pts;col="#f5b301";
    }else{
      G.streak=0;pts=45;coins=0;msg="CRITICAL SET!";sub="Barely on. Counterweight the next floor.";col="#ff5a3c";
      AudioMan.warn();
    }
    pts+=BLOCK_TYPES[b.type].bonus;
    if(G.mode!=="sandbox"){G.score+=pts;G.coinsRun+=coins;Save.coins+=coins;persistSave()}
    else G.score+=pts;
    UI.toast(msg,sub,col);

    var nl=levelFor(n);
    if(nl!==G.level){
      G.level=nl;
      setTimeout(function(){if(G.screen==="game")UI.toast("LEVEL "+(nl+1),LEVELS[nl].name+" — wind "+LEVELS[nl].wind.toFixed(0)+" m/s and climbing","#f5b301")},1550);
      AudioMan.tone(523.25,"triangle",0.14,0.6,null,0.1);AudioMan.tone(783.99,"triangle",0.14,0.8,null,0.24);
    }
    if(G.stability<32&&G.mode!=="sandbox"){UI.warn(G.stability<18?"CRITICAL STRUCTURAL STRESS!":"TOWER UNSTABLE!",2.6);AudioMan.warn()}
    if(n===1&&G.hintStep<2){G.hintStep=2;UI.hint("Shorter cable ▲ = tighter control · longer ▼ = the wind owns it");
      setTimeout(function(){if(G.hintStep===2)UI.hint("")},5200)}
    UI.refresh(true);

    if(this.checkWin())return;
    if(Stability.shouldCollapse()){this.collapse("stress");return}
    var self=this;
    setTimeout(function(){if(G.screen==="game"&&G.phase==="idle"&&!G.paused)self.spawn();else if(G.screen==="game"&&G.phase==="idle")G.needSpawn=true},380);
  },
  blockLost:function(){
    if(G.block){var m=G.block.mesh;setTimeout(function(){scene.remove(m)},2600);G.block=null}
    G.phase="idle";G.streak=0;G.misses++;
    UI.refresh(true);
    if(G.mode!=="sandbox"&&G.misses>=3){
      this.over(false,"Three Blocks Down","The site manager has seen enough. Three floors in the dirt and the crane is parked for the day.");
      return;
    }
    if(G.mode!=="sandbox")UI.toast("BLOCK LOST",(3-G.misses)+" to spare before the foreman steps in","#ff5a3c");
    var self=this;
    setTimeout(function(){if(G.screen==="game"&&G.phase==="idle")self.spawn()},420);
  },
  checkWin:function(){
    var n=G.floors.length;
    if(G.mode==="challenge"&&G.challenge){
      var c=G.challenge;
      if(n>=c.floors&&(!c.perfects||G.perfects>=c.perfects)){
        G.score+=c.reward*10;G.coinsRun+=c.reward;Save.coins+=c.reward;persistSave();
        AudioMan.fanfare();
        this.over(true,"Contract Complete",c.name+" signed off: "+n+" floors standing, "+G.perfects+" of them dead true. The client pays "+c.reward+" coins and asks no questions about the sway.");
        return true;
      }
    }
    if(G.mode==="time"&&n>=G.target){
      var bonus=Math.round(G.timeLeft)*25;G.score+=bonus;
      var coins=25+Math.round(G.timeLeft/3);G.coinsRun+=coins;Save.coins+=coins;persistSave();
      AudioMan.fanfare();
      this.over(true,"Topped Out — In Time","12 floors with "+Math.ceil(G.timeLeft)+" seconds still on the clock. Speed bonus +"+bonus+" points, +"+coins+" coins.");
      return true;
    }
    return false;
  },
  collapse:function(why){
    if(G.phase==="collapsing")return;
    G.phase="collapsing";G.phaseT=0;G.overReason=why;
    if(G.block){scene.remove(G.block.mesh);G.block=null}
    AudioMan.collapse();this.shakeIt(0.8);
    UI.toast("STRUCTURAL FAILURE","Centre of mass "+Math.abs(G.com*3.2).toFixed(1)+" m off the foundation","#ff5a3c");
    var dir=(G.com+ G.sway*8)>=0?1:-1;
    G.debris=G.floors.map(function(f,i){
      towerGroup.remove(f.mesh);scene.add(f.mesh);
      var y=BASE_Y+i*BLOCK_H+BLOCK_H/2;
      return {mesh:f.mesh,x:f.x+Math.sin(G.sway)*(y-BASE_Y),y:y,z:0,rot:-G.sway,rotx:0,roty:rand(-0.15,0.15),
        vx:dir*(0.6+i*0.42)+rand(-0.5,0.5),vy:rand(0,1.2),vz:rand(-1.2,1.2),
        spin:-dir*rand(0.5,1.6),spinx:rand(-0.7,0.7),rest:false};
    });
    G.collapsedFloors=G.floors.length;G.floors=[];G.sway=0;G.swayVel=0;towerGroup.rotation.z=0;
    dust.burst(0,1,90,1.8,3);
    UI.refresh(true);
  },
  afterCollapse:function(){
    if(G.mode==="sandbox"){
      UI.toast("TOWER DOWN","Sandbox rules: fresh foundation, same curiosity","#f5b301");
      var d=G.debris;setTimeout(function(){d.forEach(function(x){scene.remove(x.mesh)})},4000);
      G.debris=[];G.stability=100;G.com=0;G.level=0;this.spawn(true);return;
    }
    var n=G.collapsedFloors||0;
    G.finalFloors=n;
    this.over(false,"Tower Down",n+" floors of ambition, undone by "+(Math.abs(G.com)>0.7?"a centre of mass that wandered too far from home":"wind, height and one floor too many")+". The skyline keeps the receipt.");
  },
  over:function(win,title,sub){
    G.phase="done";G.screen="over";
    var n=G.finalFloors!=null&&!win&&G.floors.length===0?G.finalFloors:G.floors.length;
    G.finalFloors=null;
    var h=Math.round(n*FLOOR_M);
    var newBest=h>Save.bestHeight;
    Save.bestHeight=Math.max(Save.bestHeight,h);Save.bestScore=Math.max(Save.bestScore,G.score);persistSave();
    $("overTitle").textContent=title;$("overTitle").className=win?"win":"";
    $("overCrew").textContent=win?"JOB SIGNED OFF":"SITE REPORT";
    $("overSub").textContent=sub;
    $("oHeight").innerHTML=h+"<small> m</small>";$("oFloors").textContent=n;
    $("oScore").textContent=G.score.toLocaleString();$("oStreak").textContent=G.bestStreak;
    $("oPerfect").textContent=G.perfects;$("oCoins").textContent=G.coinsRun;
    $("oBest").textContent=(newBest&&h>0?"★ New personal best height. ":"")+"Best "+Save.bestHeight+" m · best score "+Save.bestScore.toLocaleString()+" · "+Save.coins+" coins in the yard";
    UI.show("scrOver");UI.refresh(true);
  },
  toMenu:function(){
    G.screen="menu";G.paused=false;G.phase="idle";
    $("hud").classList.remove("on");UI.show("scrMenu");UI.refresh(true);
  },
  update:function(dt){
    if(G.mode==="time"&&G.phase!=="done"&&G.phase!=="collapsing"){
      G.timeLeft-=dt;
      if(G.timeLeft<=10.05&&Math.ceil(G.timeLeft)!==G._lastTick&&G.timeLeft>0){G._lastTick=Math.ceil(G.timeLeft);AudioMan.tone(990,"square",0.06,0.1)}
      if(G.timeLeft<=0){G.timeLeft=0;
        this.over(false,"Out of Time",G.floors.length+" of 12 floors when the hooter went. Faster hands, shorter cable, fewer second thoughts.");}
    }
    if(Stability.shouldCollapse()&&G.phase!=="collapsing"&&G.phase!=="done"&&Math.abs(G.sway)>0.2)this.collapse("sway");
    if(G.needSpawn&&!G.paused&&G.phase==="idle"){G.needSpawn=false;this.spawn()}
  }
};
