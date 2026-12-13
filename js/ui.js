/* Crane Tower Builder — HUD, menus, challenges, settings, and shop UI. Loaded in order by index.html; see README.md. */
"use strict";

/* =====================================================================
   UIManager
   ===================================================================== */
var UI={
  show:function(id){["scrMenu","scrChallenge","scrSettings","scrAbout","scrPause","scrOver"].forEach(function(s){$(s).classList.toggle("on",s===id)})},
  toast:function(big,sub,col){
    var t=$("toast");$("toastBig").textContent=big;$("toastBig").style.color=col||"#f2f4f6";$("toastSub").textContent=sub||"";
    t.classList.remove("pop");void t.offsetWidth;t.classList.add("pop");
  },
  warn:function(txt,secs){
    var w=$("warnBar");w.textContent=txt;w.classList.add("on");G.warnT=secs||2;
  },
  hint:function(txt){var h=$("hint");h.textContent=txt;h.style.display=txt?"block":"none"},
  refresh:function(force){
    var n=G.floors.length;
    $("hFloors").textContent=n+(G.target?"/"+G.target:"");
    $("hHeight").innerHTML=Math.round(n*FLOOR_M)+"<small> m</small>";
    $("hScore").textContent=G.score.toLocaleString();
    $("hCoins").textContent=Save.coins;
    $("hBest").innerHTML=Save.bestHeight+"<small> m</small>";
    $("menuCoins").textContent=Save.coins;
    $("menuBest").textContent=Save.bestHeight+" m";
    $("menuBestScore").textContent=Save.bestScore.toLocaleString();
    $("levelK").textContent="LEVEL "+(G.level+1)+" / 5";
    $("levelName").textContent=LEVELS[G.level].name;
    $("hStreak").textContent=G.streak;
    var NT=BLOCK_TYPES[G.nextType];
    $("nextName").textContent=NT.name;
    $("nextSwatch").style.background="repeating-linear-gradient(90deg,#2c4256 0 12px,"+NT.sw+" 12px 17px)";
    $("nextSwatch").style.width=(NT.w/4.6*100)+"%";
    $("misses").innerHTML=G.mode==="sandbox"?"":([0,1,2].map(function(i){return i<G.misses?"✕":'<span class="ok">✕</span>'}).join(""));
    $("dropBtn").disabled=G.phase!=="hanging";
    if(G.challenge&&G.challenge.perfects)
      $("modeGoal").textContent=G.challenge.floors+" floors · "+G.perfects+"/"+G.challenge.perfects+" perfect";
  },
  tick:function(dt){
    if(G.warnT>0){G.warnT-=dt;if(G.warnT<=0)$("warnBar").classList.remove("on")}
    if(G.screen!=="game")return;
    var w=Wind.v;
    $("windVal").innerHTML=Math.abs(w).toFixed(1)+" <small>m/s</small>";
    var ar=$("windArrow");
    ar.textContent=Math.abs(w)<0.4?"·":(w>0?"→":"←");
    ar.style.color=Math.abs(w)>7?"#ff5a3c":Math.abs(w)>4?"#f5b301":"#7fd0ff";
    ar.style.transform="scale("+(1+clamp(Math.abs(w)/16,0,0.7))+")";
    $("gustTag").style.visibility=Math.abs(Wind.gust)>2.4?"visible":"hidden";
    var st=Math.round(G.stability);
    $("stabPct").textContent=st+"%";
    var f=$("stabFill");f.style.width=st+"%";
    f.style.background=st>62?"#3ecf6e":st>34?"#f5b301":"#ff5a3c";
    $("hCable").textContent=(G.cable*2.2).toFixed(1)+" m";
    if(G.mode==="time"){
      var t=Math.max(0,Math.ceil(G.timeLeft));
      $("timerHud").textContent=Math.floor(t/60)+":"+("0"+t%60).slice(-2);
      $("timerHud").classList.toggle("low",t<=12);
    }
    $("dropBtn").disabled=G.phase!=="hanging";
  }
};

/* ---------- challenges (incl. today's job) ---------- */
function challenges(){
  var d=new Date(),seed=d.getFullYear()*372+(d.getMonth()+1)*31+d.getDate();
  var dailyFloors=9+seed%6,dailyWind=[0.8,1.1,1.4,1.7][seed%4];
  var days=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  return [
    {id:"daily",name:"Today's Job — "+days[d.getDay()],floors:dailyFloors,wind:dailyWind,reward:40+dailyFloors*3,
     goal:dailyFloors+" floors today",desc:dailyFloors+" floors · weather "+(dailyWind<1?"kind":dailyWind<1.3?"brisk":dailyWind<1.6?"rough":"foul")+" · new contract tomorrow"},
    {id:"crew",name:"Foundation Crew",floors:10,wind:0.65,reward:45,goal:"10 floors, gentle air",desc:"10 floors · light wind · learn the pendulum"},
    {id:"precision",name:"The Watchmaker",floors:9,wind:0.9,perfects:4,reward:90,goal:"9 floors · 4 perfect",desc:"9 floors with 4 dead-true sets · patience pays"},
    {id:"storm",name:"Storm Shift",floors:12,wind:1.9,reward:120,goal:"12 floors in a gale",desc:"12 floors · gusts off the harbour · short cable, brave hands"},
    {id:"sky",name:"Skyscraper Bid",floors:20,wind:1.15,reward:220,goal:"20 floors",desc:"20 floors · all five stages · the whole skyline watching"}
  ];
}
function renderChallenges(){
  var el=$("chalList");el.innerHTML="";
  challenges().forEach(function(c){
    var b=document.createElement("button");b.className="mbtn chal";
    b.innerHTML='<span class="ic">◆</span><span>'+c.name+"<small>"+c.desc+'</small></span><span class="reward">'+c.reward+" ⬡</span>";
    b.onclick=function(){AudioMan.init();AudioMan.click();Game.start("challenge",c)};
    el.appendChild(b);
  });
}

/* ---------- settings & yard ---------- */
var settingsReturn="scrMenu";
function renderSettings(){
  $("setCoins").textContent=Save.coins;
  var defs=[["sound","Sound effects"],["music","Site radio (music)"],["shake","Camera shake"],["shadows","Shadows"],["guide","Drop guide line"]];
  var el=$("togList");el.innerHTML="";
  defs.forEach(function(d){
    var b=document.createElement("button");b.className="tog";
    b.innerHTML="<span>"+d[1]+'</span><span class="st '+(Save.opt[d[0]]?"on":"")+'">'+(Save.opt[d[0]]?"ON":"OFF")+"</span>";
    b.onclick=function(){
      AudioMan.init();Save.opt[d[0]]=!Save.opt[d[0]];persistSave();AudioMan.click();
      if(d[0]==="sound"&&AudioMan.master)AudioMan.master.gain.value=Save.opt.sound?0.9:0;
      if(d[0]==="shadows"){renderer.shadowMap.enabled=Save.opt.shadows;sun.castShadow=Save.opt.shadows;
        scene.traverse(function(o){if(o.material)o.material.needsUpdate=true})}
      renderSettings();
    };
    el.appendChild(b);
  });
  [["block","shopBlock"],["crane","shopCrane"],["env","shopEnv"]].forEach(function(pair){
    var kind=pair[0],box2=$(pair[1]);box2.innerHTML="";
    SHOP[kind].forEach(function(it){
      var owned=Save.owned[kind].indexOf(it.id)>=0,sel=Save.sel[kind]===it.id;
      var b=document.createElement("button");b.className="tog";
      b.innerHTML='<span><span class="sw" style="background:'+it.sw+'"></span>'+it.name+"</span>"+
        '<span class="st '+(sel?"sel":"")+'">'+(sel?"IN USE":owned?"USE":it.cost+" ⬡")+"</span>";
      b.onclick=function(){
        AudioMan.init();
        if(!owned){
          if(Save.coins<it.cost){AudioMan.warn();b.querySelector(".st").textContent="NEED "+(it.cost-Save.coins)+" MORE ⬡";return}
          Save.coins-=it.cost;Save.owned[kind].push(it.id);AudioMan.fanfare();
        }else AudioMan.click();
        Save.sel[kind]=it.id;persistSave();
        if(kind==="crane")craneMat.color.set(it.sw);
        if(kind==="env")applyEnv();
        if(kind==="block"&&G.block&&G.phase==="hanging"){ /* re-skin the floor on the hook */
          var old=G.block.mesh,nm=makeBlockMesh(G.block.type);
          nm.position.copy(old.position);nm.rotation.copy(old.rotation);
          scene.remove(old);scene.add(nm);G.block.mesh=nm;
        }
        renderSettings();UI.refresh(true);
      };
      box2.appendChild(b);
    });
  });
}
