/* Crane Tower Builder — Keyboard, touch, drag, buttons, pause, and resize handling. Loaded in order by index.html; see README.md. */
"use strict";

/* ---------- wiring ---------- */
function pause(on){
  if(G.screen!=="game")return;
  G.paused=on==null?!G.paused:on;
  if(G.paused){
    $("pauseSub").textContent=G.floors.length+" floors · "+Math.round(G.floors.length*FLOOR_M)+" m · stability "+Math.round(G.stability)+"% · wind "+Math.abs(Wind.v).toFixed(1)+" m/s";
    UI.show("scrPause");
  }else UI.show(null);
}
$("mPlay").onclick=function(){AudioMan.init();AudioMan.click();Game.start("endless")};
$("mTime").onclick=function(){AudioMan.init();AudioMan.click();Game.start("time")};
$("mSandbox").onclick=function(){AudioMan.init();AudioMan.click();Game.start("sandbox")};
$("mChallenge").onclick=function(){AudioMan.init();AudioMan.click();settingsReturn="scrMenu";renderChallenges();UI.show("scrChallenge")};
$("mSettings").onclick=function(){AudioMan.init();AudioMan.click();settingsReturn="scrMenu";renderSettings();UI.show("scrSettings")};
$("mAbout").onclick=function(){AudioMan.init();AudioMan.click();settingsReturn="scrMenu";UI.show("scrAbout")};
document.querySelectorAll("[data-back]").forEach(function(b){
  b.onclick=function(){AudioMan.click();UI.show(G.screen==="game"&&G.paused?"scrPause":settingsReturn==="scrPause"?"scrPause":"scrMenu")};
});
$("pauseBtn").onclick=function(){AudioMan.init();AudioMan.click();pause(true)};
$("pResume").onclick=function(){AudioMan.click();pause(false)};
$("pRestart").onclick=function(){AudioMan.click();Game.start(G.mode,G.challenge)};
$("pSettings").onclick=function(){AudioMan.click();settingsReturn="scrPause";renderSettings();UI.show("scrSettings")};
$("pMenu").onclick=function(){AudioMan.click();Game.toMenu()};
$("oRestart").onclick=function(){AudioMan.click();Game.start(G.mode,G.challenge)};
$("oMenu").onclick=function(){AudioMan.click();Game.toMenu()};
$("dropBtn").addEventListener("pointerdown",function(e){e.preventDefault();Game.drop()});
$("sbWind").addEventListener("input",function(e){G.sandboxWind=parseFloat(e.target.value);$("sbWindVal").textContent=G.sandboxWind});
$("sbClear").onclick=function(){
  Game.clearTower();G.level=0;G.score=0;G.misses=0;G.streak=0;
  Game.spawn(true);UI.toast("FRESH FOUNDATION","Same site, new idea","#f5b301");
};

function holdButton(id,key,nudge){
  var el=$(id);
  function on(e){e.preventDefault();AudioMan.init();input[key]=1;el.classList.add("held");if(nudge)nudge()}
  function off(){input[key]=0;el.classList.remove("held")}
  el.addEventListener("pointerdown",on);
  el.addEventListener("pointerup",off);el.addEventListener("pointerleave",off);el.addEventListener("pointercancel",off);
  el.addEventListener("contextmenu",function(e){e.preventDefault()});
}
holdButton("btnL","l",function(){G.trolley.v-=1.6});
holdButton("btnR","r",function(){G.trolley.v+=1.6});
holdButton("btnUp","u",function(){G.cableTarget-=0.35});
holdButton("btnDn","d",function(){G.cableTarget+=0.35});

window.addEventListener("keydown",function(e){
  var k=e.key.toLowerCase();
  if([" ","arrowleft","arrowright","arrowup","arrowdown"].indexOf(k)>=0)e.preventDefault();
  AudioMan.init();
  if(k==="a"||k==="arrowleft")input.l=1;
  else if(k==="d"||k==="arrowright")input.r=1;
  else if(k==="w"||k==="arrowup")input.u=1;
  else if(k==="s"||k==="arrowdown")input.d=1;
  else if(k===" "||k==="enter"){
    if(G.screen==="game"&&!G.paused)Game.drop();
    else if(G.screen==="menu")Game.start("endless");
  }
  else if(k==="r"&&(G.screen==="game"||G.screen==="over"))Game.start(G.mode,G.challenge);
  else if(k==="escape"||k==="p"){if(G.screen==="game")pause()}
});
window.addEventListener("keyup",function(e){
  var k=e.key.toLowerCase();
  if(k==="a"||k==="arrowleft")input.l=0;
  if(k==="d"||k==="arrowright")input.r=0;
  if(k==="w"||k==="arrowup")input.u=0;
  if(k==="s"||k==="arrowdown")input.d=0;
});
/* drag on the site drives the trolley */
var dragId=null,dragStartX=0,dragStartTrolley=0;
renderer.domElement.addEventListener("pointerdown",function(e){
  AudioMan.init();
  if(G.screen!=="game"||G.paused)return;
  dragId=e.pointerId;dragStartX=e.clientX;dragStartTrolley=G.trolley.x;input.dragX=G.trolley.x;
});
window.addEventListener("pointermove",function(e){
  if(dragId===e.pointerId)
    input.dragX=clamp(dragStartTrolley+(e.clientX-dragStartX)/window.innerWidth*22,TROLLEY_MIN,TROLLEY_MAX);
});
window.addEventListener("pointerup",function(e){if(dragId===e.pointerId){dragId=null;input.dragX=null}});
window.addEventListener("pointercancel",function(){dragId=null;input.dragX=null});

function resize(){
  renderer.setSize(window.innerWidth,window.innerHeight);
  camera.aspect=window.innerWidth/Math.max(1,window.innerHeight);
  camera.fov=camera.aspect<0.75?52:42;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize",resize);
