/* Crane Tower Builder — Game constants, levels, block types, and shared state. Loaded in order by index.html; see README.md. */
"use strict";

/* ---------------- Constants ---------------- */
var GRAV=16, BLOCK_H=1.15, BLOCK_D=3.3, BASE_Y=0.62, BASE_W=6.4, FLOOR_M=3.2;
var MAST_X=-8.6, TROLLEY_MIN=-6.6, TROLLEY_MAX=6.8;
var LEVELS=[
  {at:0, name:"Basic Construction", wind:1.6, cable:4.4},
  {at:5, name:"Wind Challenge", wind:3.6, cable:5.0},
  {at:10,name:"High-Rise Construction", wind:5.6, cable:5.6},
  {at:15,name:"Extreme Height", wind:8.0, cable:6.2},
  {at:21,name:"Skyscraper Challenge", wind:10.5, cable:6.8}
];
var BLOCK_TYPES={
  concrete:{name:"Concrete Floor",w:4.2,mass:1,   wind:1,   bonus:0,  sw:"#b8b2a7"},
  glass:   {name:"Glass Floor",   w:4.2,mass:0.75,wind:1.5, bonus:40, sw:"#5f93b5"},
  heavy:   {name:"Heavy Core",    w:4.6,mass:1.7, wind:0.45,bonus:20, sw:"#7c766c"},
  slim:    {name:"Slim Core",     w:3.3,mass:0.85,wind:1.1, bonus:90, sw:"#c9c2b2"}
};

/* ---------------- Game state ---------------- */
var G={
  screen:"menu", mode:"endless", challenge:null, paused:false,
  phase:"idle",            /* hanging | falling | settling | tumbling | collapsing | done */
  floors:[], score:0, coinsRun:0, streak:0, bestStreak:0, perfects:0, misses:0,
  stability:100, com:0, sway:0, swayVel:0, level:0,
  trolley:{x:-4.2,v:0,a:0}, theta:0, omega:0, cable:4.6, cableTarget:4.6,
  block:null, nextType:"concrete", curType:"concrete",
  timeLeft:0, target:0, craneY:11.5, shake:0, spawnSide:-1, phaseT:0,
  hintStep:0, overReason:"", sandboxWind:0, creakT:0, warnT:0
};
function towerTop(){return BASE_Y+G.floors.length*BLOCK_H}
function support(){var n=G.floors.length;return n?{x:G.floors[n-1].x,w:G.floors[n-1].w,top:towerTop()}:{x:0,w:BASE_W,top:BASE_Y}}
function levelFor(n){var l=0;for(var i=0;i<LEVELS.length;i++)if(n>=LEVELS[i].at)l=i;return l}
