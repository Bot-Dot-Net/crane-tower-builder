/* Crane Tower Builder — Save data, error reporting, and shared helpers. Loaded in order by index.html; see README.md. */
"use strict";

window.addEventListener("error",function(e){var d=document.getElementById("err");d.style.display="block";d.textContent="Something broke on site: "+(e.message||e.error);});
var $=function(id){return document.getElementById(id)};
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function lerp(a,b,t){return a+(b-a)*t}
function rand(a,b){return a+Math.random()*(b-a)}

/* ---------------- SaveManager (localStorage yard ledger) ---------------- */
var Save={
  coins:0,bestHeight:0,bestScore:0,
  owned:{block:["concrete"],crane:["yellow"],env:["day"]},
  sel:{block:"concrete",crane:"yellow",env:"day"},
  opt:{sound:true,music:true,shake:!window.matchMedia("(prefers-reduced-motion: reduce)").matches,shadows:true,guide:true}
};
var SAVE_KEY="craneTowerBuilderSaveV1";
function persistSave(){
  try{window.localStorage.setItem(SAVE_KEY,JSON.stringify(Save));}catch(e){/* storage unavailable (private mode / sandbox): play on for this session */}
}
(function loadSave(){
  try{
    var raw=window.localStorage.getItem(SAVE_KEY);
    if(!raw)return;
    var d=JSON.parse(raw);
    if(!d||typeof d!=="object")return;
    ["coins","bestHeight","bestScore"].forEach(function(k){
      if(typeof d[k]==="number"&&isFinite(d[k])&&d[k]>=0)Save[k]=Math.floor(d[k]);
    });
    ["block","crane","env"].forEach(function(k){
      if(d.owned&&Array.isArray(d.owned[k])){
        d.owned[k].forEach(function(id){
          if(typeof id==="string"&&Save.owned[k].indexOf(id)<0)Save.owned[k].push(id);
        });
      }
      if(d.sel&&typeof d.sel[k]==="string"&&Save.owned[k].indexOf(d.sel[k])>=0)Save.sel[k]=d.sel[k];
    });
    if(d.opt&&typeof d.opt==="object"){
      Object.keys(Save.opt).forEach(function(k){
        if(typeof d.opt[k]==="boolean")Save.opt[k]=d.opt[k];
      });
    }
  }catch(e){/* corrupted or unavailable storage: keep defaults */}
})();
window.addEventListener("pagehide",persistSave);
var SHOP={
  block:[{id:"concrete",name:"Site Concrete",cost:0,sw:"#b8b2a7"},{id:"marble",name:"Marble Cladding",cost:60,sw:"#e9e4d8"},{id:"terracotta",name:"Terracotta Panel",cost:110,sw:"#b4654a"},{id:"obsidian",name:"Obsidian Glass",cost:180,sw:"#2c333c"}],
  crane:[{id:"yellow",name:"Safety Yellow",cost:0,sw:"#f5b301"},{id:"red",name:"Signal Red",cost:50,sw:"#c93a22"},{id:"teal",name:"Harbour Teal",cost:90,sw:"#17808a"},{id:"white",name:"Arctic White",cost:140,sw:"#e8ecf0"}],
  env:[{id:"day",name:"Downtown — Day",cost:0,sw:"#7fb0d8"},{id:"sunset",name:"Harbour — Sunset",cost:80,sw:"#e07a3e"},{id:"night",name:"Night Shift",cost:150,sw:"#1b2a44"}]
};
