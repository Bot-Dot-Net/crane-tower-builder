/* Crane Tower Builder — Crane, cable visuals, tower guide, dust, and particles. Loaded in order by index.html; see README.md. */
"use strict";

/* =====================================================================
   CraneController — lattice mast that climbs, jib, trolley, hook
   ===================================================================== */
var craneMat=mat(0xf5b301,0.42,0.35),craneDark=mat(0x2b323b,0.5,0.7),steelM=mat(0x4a545f,0.35,0.85);
var mastSegs=[],jibGroup,trolleyMesh,cableMesh,hookMesh,spreaderL,spreaderR,beacon;
var MAST_W=1.5,SEG_H=2.2;
function latticeSection(parent,x,y,z,w,h,d){
  var g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
  [[-w/2,-d/2],[w/2,-d/2],[-w/2,d/2],[w/2,d/2]].forEach(function(c){beam([c[0],0,c[1]],[c[0],h,c[1]],0.075,craneMat,g)});
  [-d/2,d/2].forEach(function(zz){
    beam([-w/2,0,zz],[w/2,0,zz],0.045,craneMat,g);beam([-w/2,h,zz],[w/2,h,zz],0.045,craneMat,g);
    beam([-w/2,0,zz],[w/2,h,zz],0.038,craneMat,g);beam([w/2,0,zz],[-w/2,h,zz],0.038,craneMat,g);
  });
  [-w/2,w/2].forEach(function(xx){
    beam([xx,0,-d/2],[xx,h,d/2],0.038,craneMat,g);beam([xx,0,d/2],[xx,h,-d/2],0.038,craneMat,g);
  });
  return g;
}
function buildCrane(){
  /* base + ballast */
  box(4.6,0.55,4.6,mat(0x8d8578,0.95),MAST_X,0.27,0);
  for(var i=0;i<4;i++)box(3.4-i*0.2,0.42,3.4-i*0.2,mat(0x6f6a61,0.95),MAST_X,0.76+i*0.44,0);
  for(var s=0;s<34;s++)mastSegs.push(latticeSection(scene,MAST_X,1.1+s*SEG_H,0,MAST_W,SEG_H,MAST_W));

  jibGroup=new THREE.Group();scene.add(jibGroup);
  /* turntable + cab */
  var tt=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.35,0.55,18),craneDark);
  tt.position.set(MAST_X,0.1,0);tt.castShadow=true;jibGroup.add(tt);
  box(2.0,0.4,1.9,craneMat,MAST_X,0.55,0,jibGroup);
  var cabG=new THREE.Group();cabG.position.set(MAST_X+1.35,0.75,0.95);jibGroup.add(cabG);
  box(1.15,1.5,1.05,mat(0xe8ebee,0.5,0.2),0,0.75,0,cabG);
  box(1.25,0.12,1.15,craneDark,0,1.56,0,cabG);
  var glassM=new THREE.MeshStandardMaterial({color:0x3d6a88,roughness:0.12,metalness:0.5});
  var cg=box(0.06,0.95,0.9,glassM,0.6,0.95,0,cabG);box(0.95,0.95,0.06,glassM,0.05,0.95,0.55,cabG);
  box(0.7,0.5,0.7,mat(0x22282f,0.8),-0.1,0.55,0,cabG); /* operator silhouette */
  /* apex tower */
  latticeSection(jibGroup,MAST_X,0.7,0,1.1,2.6,1.1);
  latticeSection(jibGroup,MAST_X,3.3,0,0.75,2.4,0.75);
  beacon=new THREE.Mesh(new THREE.SphereGeometry(0.17,12,10),
    new THREE.MeshStandardMaterial({color:0xff2a18,emissive:0xff1a08,emissiveIntensity:2}));
  beacon.position.set(MAST_X,5.95,0);jibGroup.add(beacon);

  /* main jib: triangular lattice, mast → +9.2 */
  function jib(x0,x1,y){
    var n=Math.max(2,Math.round(Math.abs(x1-x0)/1.55)),step=(x1-x0)/n;
    beam([x0,y,-0.42],[x1,y,-0.42],0.065,craneMat,jibGroup);
    beam([x0,y,0.42],[x1,y,0.42],0.065,craneMat,jibGroup);
    beam([x0,y+1.05,0],[x1,y+0.55,0],0.055,craneMat,jibGroup);
    for(var i=0;i<=n;i++){
      var x=x0+step*i,ty=y+lerp(1.05,0.55,i/n);
      beam([x,y,-0.42],[x,ty,0],0.034,craneMat,jibGroup);
      beam([x,y,0.42],[x,ty,0],0.034,craneMat,jibGroup);
      beam([x,y,-0.42],[x,y,0.42],0.03,craneMat,jibGroup);
      if(i<n){var nx=x+step,nty=y+lerp(1.05,0.55,(i+1)/n);
        beam([x,y,0.42],[nx,nty,0],0.028,craneMat,jibGroup);
        beam([x,y,-0.42],[nx,nty,0],0.028,craneMat,jibGroup);
        beam([x,y,-0.42],[nx,y,0.42],0.024,craneMat,jibGroup);}
    }
  }
  jib(MAST_X+0.6,9.4,0.85);
  jib(MAST_X-0.6,MAST_X-5.6,0.85);
  /* tie bars */
  [-0.3,0.3].forEach(function(z){
    beam([MAST_X,5.7,z*0.6],[8.9,1.5,z],0.035,steelM,jibGroup);
    beam([MAST_X,5.7,z*0.6],[2.5,1.85,z],0.028,steelM,jibGroup);
    beam([MAST_X,5.7,z*0.6],[MAST_X-5.3,1.5,z],0.035,steelM,jibGroup);
  });
  /* counterweights + winch house */
  for(var cw=0;cw<5;cw++)box(0.34,2.5,1.7,mat(0x5c574f,0.95),MAST_X-5.9+cw*0.4,-0.15,0,jibGroup);
  box(1.9,1.15,1.5,craneMat,MAST_X-2.6,1.45,0,jibGroup);
  var drum=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.42,1.1,16),craneDark);
  drum.rotation.x=Math.PI/2;drum.position.set(MAST_X-1.3,1.35,0);drum.castShadow=true;jibGroup.add(drum);
  /* jib tip light + sign */
  var tip=new THREE.Mesh(new THREE.SphereGeometry(0.13,10,8),beacon.material);
  tip.position.set(9.4,1.65,0);jibGroup.add(tip);
  var signTex=canvasTex(512,72,function(x,w,h){x.fillStyle="#161c23";x.fillRect(0,0,w,h);
    x.fillStyle="#f5b301";x.font="900 33px Arial";x.textAlign="center";x.fillText("SKYLINE  CONSTRUCTION",w/2,52)});
  var sign=new THREE.Mesh(new THREE.PlaneGeometry(6.4,0.9),new THREE.MeshStandardMaterial({map:signTex,roughness:0.7,side:THREE.DoubleSide}));
  sign.position.set(1.2,1.32,0.52);jibGroup.add(sign);

  /* trolley */
  trolleyMesh=new THREE.Group();scene.add(trolleyMesh);
  box(0.95,0.34,1.05,craneDark,0,0,0,trolleyMesh);
  box(0.7,0.3,0.7,craneMat,0,-0.3,0,trolleyMesh);
  [[-0.36,-0.42],[0.36,-0.42],[-0.36,0.42],[0.36,0.42]].forEach(function(p){
    var w=new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.17,0.1,14),steelM);
    w.rotation.x=Math.PI/2;w.position.set(p[0],0.24,p[1]);w.castShadow=true;trolleyMesh.add(w);
  });
  /* cable, hook block, spreaders */
  var cableM=mat(0x1e242b,0.45,0.7);
  cableMesh=new THREE.Mesh(new THREE.CylinderGeometry(0.032,0.032,1,6),cableM);scene.add(cableMesh);
  spreaderL=new THREE.Mesh(new THREE.CylinderGeometry(0.024,0.024,1,6),cableM);scene.add(spreaderL);
  spreaderR=new THREE.Mesh(new THREE.CylinderGeometry(0.024,0.024,1,6),cableM);scene.add(spreaderR);
  hookMesh=new THREE.Group();scene.add(hookMesh);
  box(0.34,0.62,0.2,craneMat,0,0,0,hookMesh);
  box(0.4,0.14,0.26,craneDark,0,0.36,0,hookMesh);
  var hook=new THREE.Mesh(new THREE.TorusGeometry(0.17,0.05,8,14,Math.PI*1.45),steelM);
  hook.position.y=-0.48;hook.rotation.z=Math.PI*0.78;hook.castShadow=true;hookMesh.add(hook);
}
function jibY(){return G.craneY+0.85}
function updateCraneVisual(now){
  jibGroup.position.y=G.craneY;
  for(var i=0;i<mastSegs.length;i++)mastSegs[i].visible=(1.1+i*SEG_H)<G.craneY+0.4;
  trolleyMesh.position.set(G.trolley.x,jibY()-0.12,0);
  beacon.material.emissiveIntensity=(Math.sin(now*2.6)>0.25)?2.4:0.15;
  var show=(G.phase==="hanging"&&G.block);
  cableMesh.visible=hookMesh.visible=true;
  spreaderL.visible=spreaderR.visible=!!show;
  var hx,hy;
  if(show){
    var b=G.block;
    hx=b.x-Math.sin(G.theta)*0.0; hy=b.y+BLOCK_H/2+0.85;
    hx=G.trolley.x+Math.sin(G.theta)*(G.cable-0.95); hy=jibY()-0.45-Math.cos(G.theta)*(G.cable-0.95);
    var c=Math.cos(b.rot),s=Math.sin(b.rot);
    [-1,1].forEach(function(sd,i){
      var lx=sd*b.w*0.36,ly=BLOCK_H/2+0.18;
      setBeam(i?spreaderR:spreaderL,[hx,hy-0.45,0],[b.x+lx*c-ly*s,b.y+lx*s+ly*c,0]);
    });
  }else{ /* hook reels up and waits */
    hx=G.trolley.x+Math.sin(now*0.9)*0.12; hy=jibY()-1.7;
  }
  setBeam(cableMesh,[G.trolley.x,jibY()-0.45,0],[hx,hy+0.35,0]);
  hookMesh.position.set(hx,hy,0);
  hookMesh.rotation.z=show?-G.theta*0.8:0;
}

/* ---------- tower, guide, particles ---------- */
var towerGroup=new THREE.Group();towerGroup.position.y=BASE_Y;scene.add(towerGroup);
var guideLine,guideRing,targetFrame;
function buildGuide(){
  var g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]);
  guideLine=new THREE.Line(g,new THREE.LineDashedMaterial({color:0xf5b301,dashSize:0.32,gapSize:0.22,transparent:true,opacity:0.85}));
  scene.add(guideLine);
  guideRing=new THREE.Mesh(new THREE.RingGeometry(0.34,0.46,26),
    new THREE.MeshBasicMaterial({color:0xf5b301,transparent:true,opacity:0.9,side:THREE.DoubleSide,depthWrite:false}));
  guideRing.rotation.x=-Math.PI/2;scene.add(guideRing);
  targetFrame=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1,0.06,BLOCK_D)),
    new THREE.LineBasicMaterial({color:0x3ecf6e,transparent:true,opacity:0.9}));
  scene.add(targetFrame);
}
var dust={n:420,i:0,
  init:function(){
    this.pos=new Float32Array(this.n*3);this.vel=new Float32Array(this.n*3);this.life=new Float32Array(this.n);
    for(var i=0;i<this.n;i++)this.pos[i*3+1]=-50;
    var g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(this.pos,3));
    var tex=canvasTex(64,64,function(x){var r=x.createRadialGradient(32,32,2,32,32,30);
      r.addColorStop(0,"rgba(214,198,172,.95)");r.addColorStop(0.55,"rgba(190,172,145,.45)");r.addColorStop(1,"rgba(190,172,145,0)");
      x.fillStyle=r;x.fillRect(0,0,64,64)});
    this.points=new THREE.Points(g,new THREE.PointsMaterial({size:0.85,map:tex,transparent:true,depthWrite:false,opacity:0.9}));
    this.points.frustumCulled=false;scene.add(this.points);
    /* wind streaks */
    this.wn=90;this.wpos=new Float32Array(this.wn*3);
    for(var j=0;j<this.wn;j++){this.wpos[j*3]=rand(-24,24);this.wpos[j*3+1]=rand(1,26);this.wpos[j*3+2]=rand(-7,7)}
    var wg=new THREE.BufferGeometry();wg.setAttribute("position",new THREE.BufferAttribute(this.wpos,3));
    var wtex=canvasTex(64,8,function(x){var r=x.createLinearGradient(0,0,64,0);
      r.addColorStop(0,"rgba(255,255,255,0)");r.addColorStop(0.5,"rgba(255,255,255,.85)");r.addColorStop(1,"rgba(255,255,255,0)");
      x.fillStyle=r;x.fillRect(0,2,64,4)});
    this.wpoints=new THREE.Points(wg,new THREE.PointsMaterial({size:1.5,map:wtex,transparent:true,depthWrite:false,opacity:0}));
    this.wpoints.frustumCulled=false;scene.add(this.wpoints);
  },
  burst:function(x,y,count,power,spread){
    for(var k=0;k<count;k++){
      var i=this.i=(this.i+1)%this.n;
      this.pos[i*3]=x+rand(-spread,spread);this.pos[i*3+1]=y+rand(0,0.25);this.pos[i*3+2]=rand(-1.7,1.7);
      var dir=Math.random()<0.5?-1:1;
      this.vel[i*3]=dir*rand(0.6,3.4)*power+Wind.v*0.12;this.vel[i*3+1]=rand(0.4,2.6)*power;this.vel[i*3+2]=rand(-1.6,1.6)*power;
      this.life[i]=rand(0.6,1.6);
    }
  },
  update:function(dt){
    for(var i=0;i<this.n;i++){
      if(this.life[i]<=0)continue;this.life[i]-=dt;
      if(this.life[i]<=0){this.pos[i*3+1]=-50;continue}
      this.vel[i*3+1]-=2.2*dt;this.vel[i*3]+=Wind.v*0.35*dt;
      this.vel[i*3]*=(1-1.4*dt);this.vel[i*3+2]*=(1-1.4*dt);
      this.pos[i*3]+=this.vel[i*3]*dt;this.pos[i*3+1]=Math.max(0.08,this.pos[i*3+1]+this.vel[i*3+1]*dt);this.pos[i*3+2]+=this.vel[i*3+2]*dt;
    }
    this.points.geometry.attributes.position.needsUpdate=true;
    var top=towerTop()+10;
    for(var j=0;j<this.wn;j++){
      this.wpos[j*3]+=Wind.v*1.7*dt;
      if(this.wpos[j*3]>26)this.wpos[j*3]=-26;if(this.wpos[j*3]<-26)this.wpos[j*3]=26;
      if(this.wpos[j*3+1]>top+8||this.wpos[j*3+1]<Math.max(0,top-30))this.wpos[j*3+1]=rand(Math.max(1,top-24),top+4);
    }
    this.wpoints.geometry.attributes.position.needsUpdate=true;
    this.wpoints.material.opacity=clamp((Math.abs(Wind.v)-2.2)/9,0,0.75);
  }
};
