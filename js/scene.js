/* Crane Tower Builder — Three.js scene, textures, environment, and construction site. Loaded in order by index.html; see README.md. */
"use strict";

/* =====================================================================
   THREE scene
   ===================================================================== */
var renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
renderer.outputColorSpace=THREE.SRGBColorSpace;
$("scene").appendChild(renderer.domElement);
var scene=new THREE.Scene();
scene.fog=new THREE.Fog(0xa8c2d8,55,165);
var camera=new THREE.PerspectiveCamera(42,1,0.1,400);
camera.position.set(11,9,27);

var hemi=new THREE.HemisphereLight(0xcfe4f5,0x6b6257,0.85);scene.add(hemi);
var sun=new THREE.DirectionalLight(0xfff0d8,2.6);
sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
sun.shadow.camera.left=-24;sun.shadow.camera.right=24;sun.shadow.camera.top=28;sun.shadow.camera.bottom=-14;
sun.shadow.camera.near=1;sun.shadow.camera.far=90;sun.shadow.bias=-0.0004;
scene.add(sun);scene.add(sun.target);
var fill=new THREE.DirectionalLight(0x9fc0e0,0.5);fill.position.set(-20,14,18);scene.add(fill);
var floodA=new THREE.PointLight(0xffd9a0,0,40,1.6),floodB=new THREE.PointLight(0xffd9a0,0,40,1.6);
scene.add(floodA);scene.add(floodB);

function canvasTex(w,h,fn){
  var c=document.createElement("canvas");c.width=w;c.height=h;fn(c.getContext("2d"),w,h);
  var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}
function speckle(x,w,h,n,cols,aMax,sMax){
  for(var i=0;i<n;i++){x.globalAlpha=rand(0.04,aMax);x.fillStyle=cols[(Math.random()*cols.length)|0];
    var s=rand(1,sMax||3);x.fillRect(Math.random()*w,Math.random()*h,s,s)}
  x.globalAlpha=1;
}
var SKINS={
  concrete:{frame:"#b3aa9c",dark:"#8f8678",glass:"#2e4356",lit:"#ffd98a"},
  marble:{frame:"#e6e0d2",dark:"#c4bba6",glass:"#33505f",lit:"#ffe3a3"},
  terracotta:{frame:"#ad6248",dark:"#8a4a34",glass:"#2b3c4a",lit:"#ffd98a"},
  obsidian:{frame:"#333a44",dark:"#22272f",glass:"#16222e",lit:"#ffcf7a"}
};
function blockTexture(type,skin,cols){
  var P=SKINS[skin]||SKINS.concrete;
  return canvasTex(512,160,function(x,w,h){
    x.fillStyle=type==="heavy"?"#7e776c":P.frame;x.fillRect(0,0,w,h);
    speckle(x,w,h,2600,["#000000","#ffffff","#6e675c"],0.13,2.4);
    for(var s=0;s<9;s++){x.globalAlpha=rand(0.05,0.13);x.fillStyle="#4c463e";var sx=Math.random()*w;x.fillRect(sx,0,rand(3,14),rand(30,h))}x.globalAlpha=1;
    /* slab shadow top + bottom */
    x.fillStyle="rgba(255,255,255,.35)";x.fillRect(0,0,w,5);
    x.fillStyle="rgba(0,0,0,.38)";x.fillRect(0,h-9,w,9);
    x.fillStyle=P.dark;x.fillRect(0,10,w,4);
    var pad=26,gap=16,cw=(w-pad*2-gap*(cols-1))/cols,wy=type==="glass"?18:30,wh=type==="glass"?h-40:h-66;
    for(var i=0;i<cols;i++){
      var wx=pad+i*(cw+gap);
      x.fillStyle="rgba(0,0,0,.45)";x.fillRect(wx-3,wy-3,cw+6,wh+6);
      var lit=Math.random()<0.24;
      var gr=x.createLinearGradient(wx,wy,wx+cw,wy+wh);
      if(lit){gr.addColorStop(0,P.lit);gr.addColorStop(1,"#c78f3e")}
      else if(type==="glass"){gr.addColorStop(0,"#8fc0dc");gr.addColorStop(0.45,"#3d6a88");gr.addColorStop(1,"#22435c")}
      else{gr.addColorStop(0,"#5d7d95");gr.addColorStop(0.4,P.glass);gr.addColorStop(1,"#1b2a38")}
      x.fillStyle=gr;x.fillRect(wx,wy,cw,wh);
      x.fillStyle="rgba(255,255,255,.28)";x.beginPath();x.moveTo(wx+cw*0.12,wy+wh);x.lineTo(wx+cw*0.48,wy);x.lineTo(wx+cw*0.68,wy);x.lineTo(wx+cw*0.32,wy+wh);x.fill();
      x.fillStyle="rgba(10,14,18,.75)";x.fillRect(wx+cw/2-1.5,wy,3,wh);x.fillRect(wx,wy+wh*0.42,cw,3);
      if(type!=="glass"){x.fillStyle="rgba(0,0,0,.25)";x.fillRect(wx-4,wy+wh+4,cw+8,5)}
    }
    if(type==="heavy"){ /* hazard band + stencil */
      for(var b=0;b<w;b+=28){x.fillStyle=(b/28)%2?"#20242a":"#f5b301";x.save();x.beginPath();x.rect(b,h-24,28,13);x.clip();x.translate(b,h-24);x.rotate(-0.6);x.fillRect(-8,-8,20,40);x.restore()}
      x.fillStyle="rgba(20,22,26,.8)";x.font="900 19px Arial";x.fillText("CORE · 24t",14,26);
    }
    if(type==="slim"){x.fillStyle="rgba(20,22,26,.55)";x.font="900 16px Arial";x.fillText("C-"+((Math.random()*40+10)|0),w-66,24)}
    /* formwork seams */
    x.fillStyle="rgba(0,0,0,.18)";for(var q=1;q<4;q++)x.fillRect(w*q/4,0,2,h);
  });
}
var concreteTopTex=canvasTex(256,256,function(x,w,h){
  x.fillStyle="#a49b8d";x.fillRect(0,0,w,h);speckle(x,w,h,3200,["#000","#fff","#776f62"],0.14,2.6);
  x.strokeStyle="rgba(0,0,0,.3)";x.lineWidth=3;x.strokeRect(4,4,w-8,h-8);
  x.strokeStyle="rgba(245,179,1,.75)";x.lineWidth=4;x.setLineDash([14,10]);x.strokeRect(18,18,w-36,h-36);x.setLineDash([]);
});
function makeBlockMesh(type){
  var T=BLOCK_TYPES[type],skin=Save.sel.block;
  var front=new THREE.MeshStandardMaterial({map:blockTexture(type,skin,type==="slim"?3:5),roughness:type==="glass"?0.32:0.86,metalness:type==="glass"?0.25:0.02});
  var side=new THREE.MeshStandardMaterial({map:blockTexture(type,skin,3),roughness:0.86,metalness:0.02});
  var top=new THREE.MeshStandardMaterial({map:concreteTopTex,roughness:0.95});
  var g=new THREE.Group();
  var m=new THREE.Mesh(new THREE.BoxGeometry(T.w,BLOCK_H,BLOCK_D),[side,side,top,top,front,front]);
  m.castShadow=true;m.receiveShadow=true;g.add(m);
  var edges=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),new THREE.LineBasicMaterial({color:0x2a2e33,transparent:true,opacity:0.55}));
  g.add(edges);
  /* lifting lugs */
  var lugM=new THREE.MeshStandardMaterial({color:0x39414b,roughness:0.45,metalness:0.8});
  [-1,1].forEach(function(s){
    var lug=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.26,0.34),lugM);
    lug.position.set(s*T.w*0.36,BLOCK_H/2+0.1,0);lug.castShadow=true;g.add(lug);
  });
  return g;
}

/* ---------- environment ---------- */
var ENVS={
  day:{sky:["#4f83b4","#8fb8d9","#b9cddd"],fog:0xb9cddd,sun:0xfff0d8,sunI:2.6,hemi:0.85,exp:1.12,flood:0,sunPos:[26,34,16]},
  sunset:{sky:["#2e3358","#a34e5e","#c97e5e"],fog:0xc97e5e,sun:0xffb070,sunI:2.2,hemi:0.55,exp:1.08,flood:60,sunPos:[-30,13,10]},
  night:{sky:["#060c18","#12203a","#16233a"],fog:0x16233a,sun:0xa9c4e8,sunI:0.85,hemi:0.34,exp:1.05,flood:220,sunPos:[18,30,-8]}
};
function applyEnv(){
  var E=ENVS[Save.sel.env]||ENVS.day;
  scene.background=canvasTex(16,512,function(x,w,h){
    var g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,E.sky[0]);g.addColorStop(0.55,E.sky[1]);g.addColorStop(1,E.sky[2]);
    x.fillStyle=g;x.fillRect(0,0,w,h);
    if(Save.sel.env==="night"){x.fillStyle="#dfe9f5";for(var i=0;i<60;i++){x.globalAlpha=rand(0.3,1);x.fillRect(Math.random()*w,Math.random()*h*0.6,1.4,1.4)}}
  });
  scene.fog.color.setHex(E.fog);sun.color.setHex(E.sun);sun.intensity=E.sunI;
  hemi.intensity=E.hemi;renderer.toneMappingExposure=E.exp;
  floodA.intensity=E.flood;floodB.intensity=E.flood;G.sunDir=E.sunPos;
}
function mat(c,r,m){return new THREE.MeshStandardMaterial({color:c,roughness:r==null?0.85:r,metalness:m||0})}
function box(w,h,d,material,x,y,z,parent,shadow){
  var o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
  o.position.set(x||0,y||0,z||0);if(shadow!==false){o.castShadow=true;o.receiveShadow=true}
  (parent||scene).add(o);return o;
}
var _up=new THREE.Vector3(0,1,0),_v1=new THREE.Vector3(),_v2=new THREE.Vector3();
function beam(a,b,r,material,parent){
  var o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,1,6),material);
  setBeam(o,a,b);o.castShadow=r>=0.06;(parent||scene).add(o);return o;
}
function setBeam(o,a,b){
  _v1.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);var len=Math.max(0.001,_v1.length());
  o.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
  o.scale.set(1,len,1);o.quaternion.setFromUnitVectors(_up,_v1.normalize());
}

function buildSite(){
  /* ground: city asphalt fading into fog, dirt site on top */
  var ground=new THREE.Mesh(new THREE.CircleGeometry(190,40),mat(0x565d63,1));
  ground.rotation.x=-Math.PI/2;ground.position.y=-0.03;ground.receiveShadow=true;scene.add(ground);
  var dirtTex=canvasTex(512,512,function(x,w,h){
    x.fillStyle="#7a6c59";x.fillRect(0,0,w,h);speckle(x,w,h,9000,["#5d5142","#96866c","#453c30","#b0a088"],0.35,4);
    for(var i=0;i<26;i++){x.globalAlpha=rand(0.08,0.2);x.fillStyle="#4c4235";x.beginPath();x.ellipse(Math.random()*w,Math.random()*h,rand(20,90),rand(6,18),rand(0,3),0,7);x.fill()}
    x.globalAlpha=1;
  });
  dirtTex.wrapS=dirtTex.wrapT=THREE.RepeatWrapping;dirtTex.repeat.set(3,3);
  var site=new THREE.Mesh(new THREE.PlaneGeometry(46,30),new THREE.MeshStandardMaterial({map:dirtTex,roughness:1}));
  site.rotation.x=-Math.PI/2;site.position.set(0,0,1);site.receiveShadow=true;scene.add(site);
  /* road in front */
  var road=box(190,0.04,7,mat(0x33383e,1),0,0.01,15.5,scene,false);road.receiveShadow=true;
  for(var i=-14;i<15;i++)box(2.2,0.05,0.18,mat(0xd8d3c4,1),i*6,0.045,15.5,scene,false);

  /* foundation */
  var foundTex=canvasTex(256,64,function(x,w,h){x.fillStyle="#8d8578";x.fillRect(0,0,w,h);speckle(x,w,h,1400,["#000","#fff"],0.15,2.4);
    for(var b=0;b<w;b+=32){x.fillStyle=(b/32)%2?"#22262c":"#f5b301";x.save();x.beginPath();x.rect(b,0,32,12);x.clip();x.translate(b,0);x.rotate(-0.6);x.fillRect(-8,-8,22,36);x.restore()}});
  var found=new THREE.Mesh(new THREE.BoxGeometry(BASE_W+0.7,BASE_Y,BLOCK_D+1.1),
    [new THREE.MeshStandardMaterial({map:foundTex,roughness:0.95}),new THREE.MeshStandardMaterial({map:foundTex,roughness:0.95}),
     new THREE.MeshStandardMaterial({map:concreteTopTex,roughness:0.95}),mat(0x8d8578,1),
     new THREE.MeshStandardMaterial({map:foundTex,roughness:0.95}),new THREE.MeshStandardMaterial({map:foundTex,roughness:0.95})]);
  found.position.y=BASE_Y/2;found.castShadow=true;found.receiveShadow=true;scene.add(found);
  /* rebar stubs */
  var rebar=mat(0x6e4a35,0.6,0.6);
  for(var rx=-2.6;rx<=2.6;rx+=0.65){beam([rx,BASE_Y,-1.95],[rx+rand(-0.06,0.06),BASE_Y+0.55,-1.95],0.022,rebar);beam([rx,BASE_Y,1.95],[rx,BASE_Y+0.5,1.95],0.022,rebar)}

  /* skyline — near row with lit windows, far row in haze */
  function cityTex(base,win,litP){
    return canvasTex(128,256,function(x,w,h){
      x.fillStyle=base;x.fillRect(0,0,w,h);speckle(x,w,h,500,["#000","#fff"],0.08,2);
      for(var r=8;r<h-8;r+=13)for(var c=8;c<w-8;c+=14){
        x.fillStyle=Math.random()<litP?"#ffd98a":win;x.globalAlpha=rand(0.55,1);x.fillRect(c,r,8,8);
      }x.globalAlpha=1;
    });
  }
  var cityMats=[cityTex("#4a5a6c","#22303f",0.16),cityTex("#5d6672","#28333f",0.12),cityTex("#3d4e63","#1c2a3a",0.2),cityTex("#6a6258","#2c3138",0.1)]
    .map(function(t){return new THREE.MeshStandardMaterial({map:t,roughness:0.9})});
  var seed=7;function sr(){seed=(seed*16807)%2147483647;return seed/2147483647}
  for(var i=0;i<46;i++){
    var far=i>26, bx=-95+i*4.4+sr()*3, bz=far?-58-sr()*26:-32-sr()*12;
    if(!far&&Math.abs(bx)<13)bx+=bx<0?-9:9;
    var bw=5+sr()*6,bh=(far?16:9)+sr()*(far?30:17),bd=5+sr()*5;
    var b=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,bd),cityMats[(sr()*4)|0]);
    b.position.set(bx,bh/2,bz);scene.add(b);
    if(sr()<0.4)box(bw*0.4,1.2,bd*0.4,mat(0x39434e,1),bx,bh+0.6,bz,scene,false);
  }
  [-37,-46,37,47].forEach(function(bx,i){ /* flanks so no void at the edges */
    var bh=14+i*4,b=new THREE.Mesh(new THREE.BoxGeometry(8,bh,8),cityMats[i%4]);
    b.position.set(bx,bh/2,-16-i*4);scene.add(b);
  });

  /* barriers, cones, containers, piles, spare floors */
  var barrierTex=canvasTex(256,64,function(x,w,h){x.fillStyle="#e8e4da";x.fillRect(0,0,w,h);
    x.fillStyle="#d8542a";for(var i=-1;i<6;i++){x.save();x.translate(i*56,0);x.rotate(0.55);x.fillRect(0,-20,26,130);x.restore()}
    speckle(x,w,h,500,["#5d5142"],0.25,3)});
  var bMat=new THREE.MeshStandardMaterial({map:barrierTex,roughness:0.8});
  for(var bx2=-18;bx2<=18;bx2+=4.05){if(Math.abs(bx2)<5)continue;
    var bar=box(3.9,1.0,0.18,bMat,bx2,0.62,10.6);box(0.14,0.6,0.5,mat(0x39414b,0.5,0.7),bx2-1.7,0.3,10.6);box(0.14,0.6,0.5,mat(0x39414b,0.5,0.7),bx2+1.7,0.3,10.6);
  }
  var coneM=mat(0xe05e22,0.7),whiteM=mat(0xf0ece2,0.7);
  [[-6.5,8.6],[-4.6,9.4],[5.2,9.2],[7.4,8.4],[12.5,6.5],[-13,5.5],[9.8,-4.5]].forEach(function(p){
    var c=new THREE.Mesh(new THREE.ConeGeometry(0.3,0.85,14),coneM);c.position.set(p[0],0.44,p[1]);c.castShadow=true;scene.add(c);
    var band=new THREE.Mesh(new THREE.CylinderGeometry(0.19,0.23,0.16,14),whiteM);band.position.set(p[0],0.46,p[1]);scene.add(band);
    box(0.62,0.05,0.62,coneM,p[0],0.03,p[1]);
  });
  function container(x,z,c,ry,stack){
    var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
    for(var s=0;s<(stack||1);s++){
      var t=canvasTex(256,96,function(xx,w,h){xx.fillStyle=c;xx.fillRect(0,0,w,h);
        for(var i=0;i<w;i+=16){xx.fillStyle="rgba(0,0,0,.28)";xx.fillRect(i,0,5,h);xx.fillStyle="rgba(255,255,255,.13)";xx.fillRect(i+5,0,3,h)}
        speckle(xx,w,h,700,["#3a2a1e","#000"],0.22,3);
        xx.fillStyle="rgba(255,255,255,.8)";xx.font="900 17px Arial";xx.fillText("SKYLINE CO",14,26)});
      var m=new THREE.MeshStandardMaterial({map:t,roughness:0.65,metalness:0.35});
      box(6,1.9,2.2,m,0,0.95+s*1.92,0,g);
    }
  }
  container(14.5,-6.5,"#2c5a78",0.12,2);container(-16.5,-5,"#9a4a2c",-0.08,1);container(17,3.5,"#3d6b52",Math.PI/2.2,1);
  [[11.5,7.5,2.4,1.5],[-13.5,7,2,1.2],[15,-1,1.6,1]].forEach(function(p){
    var pile=new THREE.Mesh(new THREE.ConeGeometry(p[2],p[3],18),mat(0x8a7a63,1));
    pile.position.set(p[0],p[3]/2,p[1]);pile.castShadow=true;pile.receiveShadow=true;scene.add(pile);
  });
  for(var s2=0;s2<3;s2++){var sp=makeBlockMesh("concrete");sp.position.set(-14.5+(s2%2)*0.3,BLOCK_H/2+s2*BLOCK_H,1.5);sp.rotation.y=0.16;scene.add(sp)}
  /* site cabin + floodlights */
  var cabin=new THREE.Group();cabin.position.set(11.5,0,-8);cabin.rotation.y=-0.15;scene.add(cabin);
  box(4.6,2.1,2.2,mat(0xd9dde0,0.7),0,1.15,0,cabin);box(4.8,0.14,2.4,mat(0x39414b,0.7),0,2.28,0,cabin);
  box(0.8,1.7,0.06,mat(0x2c5a78,0.6),-1.6,1.05,1.12,cabin);
  [-0.2,1.2].forEach(function(wx){box(1.0,0.8,0.06,new THREE.MeshStandardMaterial({color:0xffd98a,emissive:0xcc8f30,emissiveIntensity:0.7,roughness:0.3}),wx,1.45,1.12,cabin)});
  [[-12,7.5,floodA],[12.5,8.5,floodB]].forEach(function(p){
    beam([p[0],0,p[1]],[p[0],6.4,p[1]],0.07,mat(0x39414b,0.5,0.7));
    var head=box(1.1,0.55,0.18,mat(0x22282f,0.5,0.6),p[0],6.6,p[1]);head.rotation.x=0.5;head.rotation.y=p[0]<0?0.6:-0.6;
    p[2].position.set(p[0],6.6,p[1]);
  });

  /* excavator */
  var ex=new THREE.Group();ex.position.set(10.6,0,4.6);ex.rotation.y=-0.85;scene.add(ex);
  var exY=mat(0xe79a00,0.5,0.25),darkM=mat(0x272d34,0.7,0.4);
  [-0.85,0.85].forEach(function(z){var tr=box(3.2,0.72,0.62,darkM,0,0.36,z,ex);
    for(var i=0;i<6;i++){var w=new THREE.Mesh(new THREE.CylinderGeometry(0.27,0.27,0.66,12),mat(0x39414b,0.6,0.6));w.rotation.x=Math.PI/2;w.position.set(-1.3+i*0.52,0.36,z);ex.add(w)}});
  box(2.2,0.3,1.9,darkM,0,0.87,0,ex);
  box(2.5,1.15,1.85,exY,-0.25,1.6,0,ex);
  box(0.7,1.0,1.7,mat(0xc47e00,0.55,0.25),-1.55,1.55,0,ex);
  var cab=box(1.05,1.25,1.0,darkM,0.75,2.15,0.45,ex);
  box(0.9,0.85,0.06,new THREE.MeshStandardMaterial({color:0x6fa3c0,roughness:0.15,metalness:0.4}),0.75,2.3,0.98,ex);
  box(0.06,0.85,0.85,new THREE.MeshStandardMaterial({color:0x6fa3c0,roughness:0.15,metalness:0.4}),1.3,2.3,0.45,ex);
  var boom=box(3.4,0.42,0.34,exY,2.2,3.1,-0.3,ex);boom.rotation.z=0.62;
  var stick=box(2.6,0.3,0.26,exY,4.35,3.3,-0.3,ex);stick.rotation.z=-0.75;
  beam([1.0,2.2,-0.3],[2.6,3.9,-0.3],0.07,mat(0xb9c2ca,0.25,0.9),ex);
  var bucket=new THREE.Group();bucket.position.set(5.25,1.5,-0.3);bucket.rotation.z=0.7;ex.add(bucket);
  box(0.95,0.14,1.0,darkM,0,0,0,bucket);var bk=box(0.14,0.85,1.0,darkM,-0.45,0.4,0,bucket);bk.rotation.z=0.35;
  [-0.5,0.5].forEach(function(z){box(0.95,0.7,0.08,darkM,0,0.3,z,bucket)});

  /* clouds */
  var cloudM=new THREE.MeshBasicMaterial({color:0xe9f1f7,transparent:true,opacity:0.8,depthWrite:false});
  window._clouds=new THREE.Group();scene.add(_clouds);
  for(var ci=0;ci<11;ci++){
    var cl=new THREE.Group();
    for(var p2=0;p2<5;p2++){var s3=new THREE.Mesh(new THREE.SphereGeometry(rand(2.4,5),12,9),cloudM);
      s3.position.set(p2*rand(2.4,3.6)-6,rand(-0.6,0.8),rand(-1.6,1.6));s3.scale.y=0.42;cl.add(s3)}
    cl.position.set(rand(-90,90),rand(30,58),rand(-75,-28));_clouds.add(cl);
  }
}
