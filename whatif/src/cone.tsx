import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Puppet, type Face } from "./puppet";
import { assetsReady, clamp, lerp, span } from "./anim";

// What If Every Excuse Dropped a Cone on Your Head? — 60s, 1800f @30fps
// REBUILT to match approved v3 frames (contact-sheet-scenes-v3.jpg):
// Sam = wide bean head, curly black hair, blue hoodie, stick limbs, red shoes;
// Maya = bob + yellow headband, cream apron over teal; painted brick, warm lit
// windows, tiled floors, bread shelves, pendant glow. Exact cone counts.
export const SCENES: [number, number][] = [
  [0,1],[4,1],[8,4],[12.5,4],[16,4],[19,5],[22.5,5],[26,6],
  [29.5,6],[33.5,6],[37.5,5],[40,3],[44.5,1],[49,0],[53.5,0],[56.5,0],
];
const NARR = `What if every excuse dropped a traffic cone on your head? Sam blamed the cat for spilled milk. Pop. One cone. At the bakery, he blamed the bus, the rain, and his phone. Three more. Customers pointed. Sam called it fashion. First, he hid them under a giant hat. They poked straight through. One more landed. Then he blamed the mirror for his silly look. Pop. Six cones. The tower wobbled every step. That night, Maya was cleaning his flour spill alone. Sam returned. That mess was mine. I'm sorry. Pop. Five cones left. He swept. Four. Paid for the flour. Three. Fixed the shelf. Two. Helped Maya close. One. The last cone landed in his hands. He guarded the wet floor. Next morning, Sam dropped his cup and eyed the cat. My fault. No cone. Some excuses are heavier than the truth.`;
export const WORDS = NARR.split(/\s+/).map(w=>w.replace(/[^A-Za-z0-9']/g,"")).filter(Boolean);
export function conesAt(f:number){
  const t=f/30;
  const drops:[number,number][]=[[1.6,1],[9.2,2],[10.4,3],[11.6,4],[21.4,5],[26.8,6],[38.2,5],[41.2,4],[43.2,3],[46,2],[48,1],[50,0]];
  let n=0; for(const [tt,v] of drops) if(t>=tt) n=v; return n;
}
// ---------- painted canvas textures (brick / tile / wood / awning) ----------
function ctex(w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void,rx=1,ry=1){
  const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d")!);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t;}
const brickTex=(base:string,dark:string,light:string)=>ctex(512,512,g=>{
  g.fillStyle=dark;g.fillRect(0,0,512,512);
  const bh=42,bw=118;
  for(let r=0;r<13;r++)for(let i=-1;i<6;i++){
    const x=i*bw+(r%2?bw/2:0),y=r*bh;
    g.fillStyle=(r*7+i*3)%5===0?light:base;g.fillRect(x+4,y+4,bw-8,bh-8);
    g.fillStyle="rgba(255,220,180,0.18)";g.fillRect(x+4,y+4,bw-8,7);
    g.fillStyle="rgba(40,16,10,0.28)";g.fillRect(x+4,y+bh-12,bw-8,8);
    for(let s=0;s<14;s++){g.fillStyle=`rgba(0,0,0,${0.05+((s*37+r)%10)/90})`;
      g.fillRect(x+8+((s*53+r*29)%100),y+8+((s*31)%26),5,3);}
  }},4.5,2.4);
const tileTex=(a:string,b:string)=>ctex(512,512,g=>{
  g.fillStyle=b;g.fillRect(0,0,512,512);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    g.fillStyle=(i+j)%2?a:b;g.fillRect(i*128+2,j*128+2,124,124);
    const gr=g.createLinearGradient(i*128,j*128,i*128+128,j*128+128);
    gr.addColorStop(0,"rgba(255,255,255,0.13)");gr.addColorStop(1,"rgba(60,40,30,0.08)");
    g.fillStyle=gr;g.fillRect(i*128+2,j*128+2,124,124);
    for(let k=0;k<10;k++){g.fillStyle=`rgba(120,90,70,${0.04+(k%4)*0.02})`;
      g.fillRect(i*128+10+((k*47)%105),j*128+10+((k*61)%105),7,4);}}
  g.strokeStyle="rgba(96,78,66,0.42)";g.lineWidth=3;
  for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128,512);g.stroke();
    g.beginPath();g.moveTo(0,i*128);g.lineTo(512,i*128);g.stroke();}},6,6);
const woodTex=(base:string)=>ctex(512,512,g=>{
  g.fillStyle=base;g.fillRect(0,0,512,512);
  for(let i=0;i<4;i++){g.fillStyle=i%2?"rgba(255,210,160,0.07)":"rgba(40,20,8,0.10)";
    g.fillRect(i*128,0,128,512);g.fillStyle="rgba(40,20,8,0.45)";g.fillRect(i*128,0,5,512);}
  for(let i=0;i<46;i++){g.strokeStyle=`rgba(60,32,16,${0.08+(i%5)*0.03})`;g.lineWidth=2;
    g.beginPath();const x=(i*67)%512;g.moveTo(x,0);
    g.bezierCurveTo(x+6*Math.sin(i),170,x-6*Math.cos(i),340,x+4*Math.sin(i*2),512);g.stroke();}},2,1);
function mat(c:string,o:any={}){return new THREE.MeshLambertMaterial({color:c,...o});}
function tmat(t:THREE.Texture,o:any={}){return new THREE.MeshLambertMaterial({map:t,...o});}
function box(w:number,h:number,d:number,m:THREE.Material|string,x=0,y=0,z=0){
  const mm=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof m==="string"?mat(m):m);
  mm.position.set(x,y,z);mm.castShadow=true;mm.receiveShadow=true;return mm;}
function cyl(rt:number,rb:number,h:number,c:string,x=0,y=0,z=0,seg=20){
  const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),mat(c));
  m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
function sph(r:number,c:string,x=0,y=0,z=0,sx=1,sy=1,sz=1){
  const m=new THREE.Mesh(new THREE.SphereGeometry(r,20,16),mat(c));
  m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;return m;}
const INK="#2b1b24";
function inkHull(m:THREE.Mesh,k=1.05){const h=new THREE.Mesh(m.geometry,
  new THREE.MeshBasicMaterial({color:INK,side:THREE.BackSide}));h.scale.setScalar(k);m.add(h);return m;}
function signTex(text:string,bg:string,fg:string){return ctex(1024,220,g=>{
  g.fillStyle=bg;g.fillRect(0,0,1024,220);g.strokeStyle=fg;g.lineWidth=10;g.strokeRect(16,16,992,188);
  g.fillStyle=fg;g.font=`bold ${text.length>10?76:104}px Georgia`;g.textAlign="center";g.textBaseline="middle";
  g.fillText(text,512,116);});}
function glow(x:number,y:number,z:number,s=1.6,c="#ffcf8a"){
  const t=ctex(128,128,g=>{const gr=g.createRadialGradient(64,64,2,64,64,64);
    gr.addColorStop(0,"rgba(255,230,180,0.95)");gr.addColorStop(0.35,"rgba(255,190,110,0.45)");
    gr.addColorStop(1,"rgba(255,170,80,0)");g.fillStyle=gr;g.fillRect(0,0,128,128);});
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,color:c,transparent:true,
    blending:THREE.AdditiveBlending,depthWrite:false,opacity:0.55}));
  sp.position.set(x,y,z);sp.scale.set(s,s,1);return sp;}
function makeCone(){const g=new THREE.Group();
  const body=inkHull(cyl(0.045,0.30,0.66,"#f26a1b",0,0.36,0,24),1.05);
  const band=cyl(0.165,0.225,0.19,"#fff6ea",0,0.40,0,24);
  const base=box(0.64,0.06,0.64,"#d95412",0,0.03,0);
  const shine=box(0.07,0.5,0.02,"#ffb27a",-0.10,0.40,0.20);shine.rotation.z=0.32;
  const band2=cyl(0.105,0.14,0.10,"#fff6ea",0,0.60,0,24);
  g.add(body,band,band2,base,shine);return g;}
function makeCat(){ // front-facing sitting orange cat, like v3
  const g=new THREE.Group(),o="#f39c3c",d="#d97c22";
  g.add(sph(0.34,o,0,0.34,0,1,1.05,0.8));                 // body
  g.add(sph(0.27,o,0,0.82,0.05,1.08,0.95,0.85));          // head
  for(const s of[-1,1]){
    const ear=cyl(0.01,0.11,0.24,d,s*0.17,1.08,0.02,4);ear.rotation.z=-s*0.25;g.add(ear);
    g.add(sph(0.035,INK,s*0.10,0.86,0.27));
    g.add(sph(0.09,"#fff1dd",s*0.16,0.08,0.22,1.3,0.55,1)); // paws
    const leg=cyl(0.055,0.065,0.42,o,s*0.16,0.22,0.16,10);g.add(leg);}
  g.add(sph(0.05,"#e88ca0",0,0.76,0.28,1.2,0.7,0.6));     // nose
  for(let i=0;i<3;i++)g.add(box(0.05,0.16,0.03,d,-0.12+i*0.12,1.0,0.24)); // forehead stripes
  for(let i=0;i<3;i++){const st=box(0.34,0.045,0.03,d,0,0.52-i*0.16,0.27);g.add(st);}
  const tail=cyl(0.045,0.06,0.75,d,0.38,0.22,0.05,10);tail.rotation.z=1.15;g.add(tail);
  for(const sd of[-1,1])for(let i=0;i<3;i++){const wh=box(0.30,0.016,0.016,"#fff6ea",
    sd*0.30,0.76-i*0.055,0.28);wh.rotation.z=sd*(0.16-i*0.14);g.add(wh);}
  g.add(sph(0.16,"#fff1dd",0,0.42,0.24,1,1.25,0.55)); // cream chest
  g.traverse(m=>{if((m as THREE.Mesh).isMesh)m.castShadow=true;});return g;}
function loaf(x:number,y:number,z:number,s=1){const g=new THREE.Group();
  const cols=["#d99a4e","#c9853e","#e8b468","#b4713a"];
  const b=sph(0.21,cols[Math.abs(Math.round(x*10+y*7))%4],0,0,0,1.55,0.78,0.95);g.add(b);
  for(let i=-1;i<2;i++){const cut=box(0.05,0.03,0.2,"#f2cf9a",i*0.14,0.15,0);cut.rotation.z=0.4;g.add(cut);}
  g.position.set(x,y,z);g.scale.setScalar(s);return g;}
function pendant(x:number,y:number,z:number){
  const g=new THREE.Group();
  g.add(cyl(0.02,0.02,1.5,"#3a2c24",0,0.95,0,8));
  g.add(cyl(0.10,0.42,0.42,"#8a4a34",0,0.1,0,20));
  const bulb=sph(0.13,"#ffe3a1",0,-0.12,0);
  (bulb.material as THREE.MeshLambertMaterial).emissive=new THREE.Color("#ffb84d");
  (bulb.material as THREE.MeshLambertMaterial).emissiveIntensity=1.8;g.add(bulb);
  const l=new THREE.PointLight("#ffc978",9,10,1.8);l.position.y=-0.2;g.add(l);
  g.add(glow(0,-0.12,0.1,1.25));g.position.set(x,y,z);return g;}
function paneTex(lit:boolean){return ctex(256,320,g=>{
  const gr=g.createLinearGradient(0,0,0,320);
  if(lit){gr.addColorStop(0,"#ffe9b0");gr.addColorStop(0.55,"#ffd27a");gr.addColorStop(1,"#f2a94e");}
  else{gr.addColorStop(0,"#bfe3ef");gr.addColorStop(0.6,"#8fc4d4");gr.addColorStop(1,"#5f96a8");}
  g.fillStyle=gr;g.fillRect(0,0,256,320);
  // interior shelf silhouettes / distant rooftops
  g.fillStyle=lit?"rgba(122,66,32,0.55)":"rgba(46,84,96,0.45)";
  g.fillRect(18,196,220,14);g.fillRect(18,258,220,14);
  for(let i=0;i<6;i++){g.beginPath();g.ellipse(42+i*36,182,17,13,0,0,7);g.fill();
    g.beginPath();g.ellipse(42+i*36,244,15,11,0,0,7);g.fill();}
  // curtains
  g.fillStyle=lit?"rgba(160,60,48,0.85)":"rgba(255,244,220,0.9)";
  for(const x of[0,214]){g.beginPath();g.moveTo(x,0);g.lineTo(x+42,0);
    g.quadraticCurveTo(x+16,160,x+38,320);g.lineTo(x,320);g.fill();}
  g.fillStyle="rgba(255,255,255,0.20)";
  g.beginPath();g.moveTo(60,320);g.lineTo(150,0);g.lineTo(196,0);g.lineTo(112,320);g.fill();
});}
function warmWindow(w:number,h:number,x:number,y:number,z:number,lit=true){
  const g=new THREE.Group();
  g.add(box(w+0.18,h+0.18,0.12,"#4a3226",0,0,-0.03));
  const pane=box(w,h,0.06,new THREE.MeshLambertMaterial({map:paneTex(lit),
    emissive:new THREE.Color(lit?"#ffb84d":"#7fb8cc"),emissiveIntensity:lit?0.38:0.22,
    emissiveMap:paneTex(lit)}),0,0,0.02);
  g.add(pane);
  g.add(box(0.07,h,0.09,"#4a3226",0,0,0.06),box(w,0.07,0.09,"#4a3226",0,0,0.06));
  g.add(box(w+0.3,0.13,0.34,"#5d4030",0,-h/2-0.1,0.08)); // sill
  if(lit)g.add(glow(0,0,0.28,Math.max(w,h)*0.95));
  g.position.set(x,y,z);return g;}
function plant(x:number,y:number,z:number,s=1){const g=new THREE.Group();
  g.add(cyl(0.16,0.12,0.3,"#a5522f",0,0.15,0,12));
  for(let i=0;i<7;i++){const a=i/7*Math.PI*2;
    const leaf=sph(0.16,"#4d8a4a",Math.cos(a)*0.16,0.48+((i*37)%20)/90,Math.sin(a)*0.16,0.6,1.25,0.6);
    leaf.rotation.z=Math.cos(a)*0.6;g.add(leaf);}
  g.position.set(x,y,z);g.scale.setScalar(s);return g;}

function shadowDisc(x:number,z:number,r=0.55){const m=new THREE.Mesh(new THREE.CircleGeometry(r,24),
  new THREE.MeshBasicMaterial({color:"#2b1b24",transparent:true,opacity:0.28,depthWrite:false}));
  m.rotation.x=-Math.PI/2;m.position.set(x,0.07,z);m.scale.y=0.45;return m;}
function skyBackdrop(night=false){const g=new THREE.Group();
  const tex=ctex(64,512,gg=>{const gr=gg.createLinearGradient(0,0,0,512);
    if(night){gr.addColorStop(0,"#101f38");gr.addColorStop(0.6,"#243a5c");gr.addColorStop(1,"#6a5a7a");}
    else{gr.addColorStop(0,"#8fcbe8");gr.addColorStop(0.55,"#f7d9ae");gr.addColorStop(1,"#ffb98a");}
    gg.fillStyle=gr;gg.fillRect(0,0,64,512);});
  const sky=new THREE.Mesh(new THREE.PlaneGeometry(70,26),new THREE.MeshBasicMaterial({map:tex}));
  sky.position.set(0,10,-18);g.add(sky);
  // Milo-style layered clouds + distant rooftops (3-depth)
  for(const [x,y,sc] of [[-11,11.5,1.3],[-4,12.8,1.0],[5,12.2,1.45],[12,11,1.1],[0,13.6,0.9]] as const)
    for(let i=0;i<5;i++)g.add(sph(0.9*sc,night?"#33465e":"#ffffff",x+(i-2)*0.95*sc,y+Math.sin(i*1.4)*0.25,-16.5,1.25,0.55,0.5));
  for(let i=0;i<9;i++){const h=3.5+((i*37)%40)/12;
    g.add(box(3.2,h,0.6,night?"#1c2c44":"#7a5a52",-14+i*3.6,h/2+2.2,-14));
    g.add(box(3.5,0.35,0.7,"#3a2c34",-14+i*3.6,h+2.35,-14));}
  if(night)for(let i=0;i<70;i++)g.add(sph(0.05,"#fff6d8",-16+((i*53)%320)/10,8.5+((i*71)%70)/10,-16.8));
  if(night){g.add(sph(1.15,"#fff3c2",10.5,12.6,-16.6,1,1,0.35));g.add(glow(10.5,12.6,-16.2,4.5));}
  return g;}
type W={scene:THREE.Scene;sam:Puppet;maya:Puppet;mirrorSam:Puppet;crowd:Puppet[];
  cones:THREE.Group[];heldCone:THREE.Group;cat:THREE.Group;hat:THREE.Group;broom:THREE.Group;
  sun:THREE.DirectionalLight;amb:THREE.AmbientLight;kitchen:THREE.Group;bakeryIn:THREE.Group;
  street:THREE.Group;bus:THREE.Group;rain:THREE.Group;bubble:THREE.Group;fountain:THREE.Group;
  mirror:THREE.Group;closedSign:THREE.Mesh;wet:THREE.Mesh;cup:THREE.Group;spill:THREE.Mesh;
  flour:THREE.Mesh;milk:THREE.Mesh;coins:THREE.Group;shelf:THREE.Group;door:THREE.Group};
function makeWorld():W{
  const scene=new THREE.Scene();scene.background=new THREE.Color("#f7d9ae");
  scene.fog=new THREE.Fog("#f7d9ae",26,64);
  const amb=new THREE.AmbientLight("#fff2df",0.5);
  const hemi=new THREE.HemisphereLight("#ffe9c9","#8a5a44",0.55);
  const sun=new THREE.DirectionalLight("#fff1cf",1.65);sun.position.set(7,13,10);sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-8});
  scene.add(amb,hemi,sun);
  const BRICK=brickTex("#84503a","#5d3a2c","#96644a");
  const BRICK2=brickTex("#6f4030","#4a2c22","#81503a");
  const TILE=tileTex("#e9e1d2","#ddd0ba");
  const WOOD=woodTex("#9a6238"),WOOD_D=woodTex("#7a4a2a");
  const kitchen=new THREE.Group(),bakeryIn=new THREE.Group(),street=new THREE.Group();
  // ---------------- KITCHEN (v3 scenes 1,2,15,16) ----------------
  {const floor=box(20,0.1,16,tmat(TILE),0,-0.05,-1);kitchen.add(floor);
   kitchen.add(box(20,9,0.3,tmat(BRICK),0,4.5,-5.4));
   kitchen.add(box(0.3,9,16,tmat(BRICK2),-7.4,4.5,-1));
   // warm window back-left + sill plant
   kitchen.add(warmWindow(2.3,2.9,-1.85,4.15,-5.2));
   kitchen.add(box(2.7,0.16,0.5,tmat(WOOD),-2.15,2.6,-5.05));
   kitchen.add(plant(-3.0,2.68,-5.0,0.8));
   // wood cabinets + counter + uppers
   for(let i=0;i<5;i++){const x=-1.2+i*1.55;
     kitchen.add(box(1.45,1.9,1.05,tmat(WOOD),x,0.95,-4.75));
     kitchen.add(box(1.2,1.55,0.06,tmat(WOOD_D),x,0.95,-4.2));
     kitchen.add(sph(0.05,"#f6c945",x+0.45,1.0,-4.14));}
   kitchen.add(box(8.2,0.16,1.25,"#5d4030",1.9,1.98,-4.7));
   for(let i=0;i<4;i++){const x=0.2+i*1.55;
     kitchen.add(box(1.45,1.7,0.8,tmat(WOOD),x,4.9,-4.95));
     kitchen.add(box(1.2,1.4,0.06,tmat(WOOD_D),x,4.9,-4.52));}
   // stove, kettle, fruit bowl, jars on counter
   kitchen.add(box(1.3,0.08,1.0,"#333a40",-0.6,2.1,-4.7));
   kitchen.add(cyl(0.24,0.28,0.42,"#c8d2d8",-0.6,2.35,-4.7,16));
   kitchen.add(cyl(0.42,0.24,0.22,"#7a4a30",2.2,2.17,-4.6,18));
   for(let i=0;i<5;i++)kitchen.add(sph(0.13,i%2?"#f39c3c":"#d64541",2.0+(i%3)*0.2,2.36+Math.floor(i/3)*0.16,-4.6));
   for(let i=0;i<4;i++)kitchen.add(cyl(0.13,0.13,0.42,["#e8b13c","#d95f43","#fff0d0","#6aa84f"][i],3.6+i*0.42,2.28,-4.85,12));
   // fridge right with magnets + note
   kitchen.add(box(1.75,4.3,1.25,"#f0e8da",3.05,2.15,-4.6));
   kitchen.add(box(1.6,0.07,0.06,"#b8a894",3.05,3.1,-3.95));
   kitchen.add(box(0.55,0.7,0.03,"#ffffff",2.72,3.65,-3.94));
   for(let i=0;i<6;i++)kitchen.add(sph(0.055,["#d64541","#f6c945","#3f7f9a","#6aa84f"][i%4],
     3.35+((i*37)%40)/100,2.5+((i*53)%90)/100,-3.93));
   kitchen.add(cyl(0.035,0.035,0.8,"#9fb4ba",2.32,2.5,-3.92,8));
   // foreground table corner + mug + plant (depth layer)
   kitchen.add(box(3.6,0.18,1.9,tmat(WOOD),-4.3,1.02,2.6));
   for(const x of[-5.8,-2.8])kitchen.add(box(0.18,1.0,0.18,tmat(WOOD_D),x,0.5,2.6));
   kitchen.add(cyl(0.17,0.14,0.34,"#ffffff",-3.5,1.28,2.5,16));
   kitchen.add(cyl(0.15,0.15,0.03,"#6b422a",-3.5,1.45,2.5,16));
   kitchen.add(plant(-5.4,1.11,2.7,0.95));
   kitchen.add(pendant(0.5,5.6,-1.2),pendant(3.6,5.6,-2.6));
   for(let i=0;i<4;i++)kitchen.add(box(20,0.28,0.34,tmat(WOOD_D),0,6.9,-4.6+i*2.2));
   kitchen.add(box(20,0.5,0.12,"#5d4030",0,0.25,-5.2));
   const rug=cyl(1.25,1.25,0.035,"#a85a48",0.1,0.035,0.15,28);rug.scale.z=0.62;kitchen.add(rug);
   const ring=cyl(1.08,1.08,0.042,"#7a4a5a",0.1,0.038,0.15,28);ring.scale.z=0.62;kitchen.add(ring);
   const ring2=cyl(0.92,0.92,0.046,"#b06a52",0.1,0.04,0.15,28);ring2.scale.z=0.62;kitchen.add(ring2);
   kitchen.add(box(0.3,9,16,tmat(BRICK2),7.4,4.5,-1));
   kitchen.add(plant(-4.6,4.9,1.8,1.3));kitchen.add(cyl(0.02,0.02,1.6,"#3a2c24",-4.6,6.2,1.8,8));
   const shaft=box(2.6,4.6,0.04,new THREE.MeshBasicMaterial({color:"#ffe3a1",transparent:true,opacity:0.05,depthWrite:false}),-1.0,2.6,-3.4);
   shaft.rotation.z=0.35;kitchen.add(shaft);
   kitchen.add(box(1.15,1.4,0.08,tmat(WOOD_D),4.35,4.7,-5.25));
   kitchen.add(box(0.95,1.2,0.05,"#f7e7c2",4.35,4.7,-5.18));
   kitchen.add(sph(0.3,"#e88ca0",4.35,4.85,-5.12,1,1,0.3));
  }
  const milk=new THREE.Mesh(new THREE.CircleGeometry(0.8,26),
    mat("#ffffff",{emissive:new THREE.Color("#ffffff"),emissiveIntensity:0.22}));
  milk.rotation.x=-Math.PI/2;milk.position.set(0.55,0.045,0.9);milk.scale.set(1.5,0.85,1);
  kitchen.add(milk);
  // ---------------- BAKERY INTERIOR (v3 scenes 7,10-14) ----------------
  let shelf=new THREE.Group();
  {bakeryIn.add(box(20,0.1,16,tmat(TILE),0,-0.05,-1));
   bakeryIn.add(box(20,9,0.3,tmat(BRICK),0,4.5,-5.6));
   bakeryIn.add(box(0.3,9,16,tmat(BRICK2),-7.6,4.5,-1));
   bakeryIn.add(box(0.3,9,16,tmat(BRICK2),7.6,4.5,-1));
   // bread shelves back-right, three rows of loaves
   for(let r=0;r<3;r++){const y=2.5+r*1.25;
     bakeryIn.add(box(6.4,0.14,0.85,tmat(WOOD),2.4,y,-5.15));
     for(let i=0;i<7;i++)bakeryIn.add(loaf(-0.1+i*0.85,y+0.27,-5.15,1.12+((i+r)%3)*0.14));}
   bakeryIn.add(box(0.16,4.4,0.9,tmat(WOOD_D),-0.85,3.4,-5.15));
   bakeryIn.add(box(0.16,4.4,0.9,tmat(WOOD_D),5.65,3.4,-5.15));
   // jar shelf back-left (the one Sam fixes)
   shelf.position.set(-4.3,3.1,-5.2);
   for(let r=0;r<3;r++){shelf.add(box(3.6,0.13,0.7,tmat(WOOD),0,r*1.05,0));
     for(let i=0;i<6;i++){shelf.add(cyl(0.17,0.17,0.5,
       ["#e8b13c","#d95f43","#fff0d0","#b4713a","#6aa84f"][i%5],-1.45+i*0.58,r*1.05+0.32,0,12));
       shelf.add(cyl(0.18,0.18,0.08,"#7a4a30",-1.45+i*0.58,r*1.05+0.6,0,12));}}
   bakeryIn.add(shelf);
   // display case left with pastries under glass
   bakeryIn.add(box(4.4,1.25,1.35,tmat(WOOD_D),-3.9,0.63,-3.2));
   bakeryIn.add(box(4.6,0.14,1.5,"#fff0d0",-3.9,1.32,-3.2));
   const glass=box(4.4,0.95,1.3,new THREE.MeshLambertMaterial({color:"#cfe8f2",
     transparent:true,opacity:0.30,emissive:new THREE.Color("#9fd0e8"),emissiveIntensity:0.25}),-3.9,1.9,-3.2);
   bakeryIn.add(glass);
   for(let i=0;i<6;i++){bakeryIn.add(loaf(-5.7+i*0.72,1.55,-3.2,0.8));
     bakeryIn.add(sph(0.17,["#e88ca0","#f6c945","#d95f43"][i%3],-5.7+i*0.72,2.05,-3.2,1,0.75,1));}
   // menu boards + clock
   for(let i=0;i<2;i++){const mb=box(1.5,1.05,0.08,tmat(signTex(i?"FRESH":"MENU","#33413a","#ffe9b8")),
     -4.9+i*1.75,5.6,-5.42);bakeryIn.add(mb);}
   bakeryIn.add(cyl(0.42,0.42,0.09,"#ffffff",0.4,6.1,-5.42,24));
   // tables + chairs + plant
   for(const tx of[-4.6,4.9]){bakeryIn.add(cyl(0.85,0.85,0.1,"#9a6238",tx,1.12,-0.6,22));
     bakeryIn.add(cyl(0.09,0.13,1.1,"#4a3226",tx,0.55,-0.6,10));
     for(const s of[-1,1]){bakeryIn.add(box(0.62,0.09,0.58,tmat(WOOD_D),tx+s*1.25,0.72,-0.6));
       bakeryIn.add(box(0.62,0.95,0.09,tmat(WOOD_D),tx+s*1.52,1.2,-0.6));
       for(const lx of[-0.24,0.24])bakeryIn.add(box(0.08,0.72,0.08,"#4a3226",tx+s*1.25+lx,0.36,-0.6));}}
   bakeryIn.add(plant(-6.6,0,-3.4,1.25),plant(6.6,0,-3.8,1.1));
   bakeryIn.add(pendant(-2.6,5.4,-1.4),pendant(2.8,5.4,-1.4),pendant(0.1,5.7,-3.6));
   for(let i=0;i<4;i++)bakeryIn.add(box(20,0.28,0.34,tmat(WOOD_D),0,6.8,-4.8+i*2.2));
   bakeryIn.add(box(20,0.5,0.12,"#5d4030",0,0.25,-5.42));
   for(let i=0;i<13;i++){const bx=-3.6+i*0.6,by=6.05-Math.sin(i/12*Math.PI)*0.35;
     const flag=box(0.34,0.42,0.03,["#c94f38","#f6c945","#2e8a84","#e88ca0"][i%4],bx,by,-4.9);
     flag.rotation.z=(i%2?0.12:-0.12);bakeryIn.add(flag);}
   for(let r=0;r<3;r++)for(let i=0;i<7;i++)
     bakeryIn.add(box(0.34,0.2,0.03,"#fff3df",-0.1+i*0.85,2.32+r*1.25,-4.68));
   // door right with warm glass
   bakeryIn.add(box(1.7,3.9,0.22,tmat(WOOD_D),6.15,1.95,-5.35));
   bakeryIn.add(warmWindow(1.05,1.7,6.15,2.75,-5.2));
   bakeryIn.add(sph(0.07,"#f6c945",5.55,1.85,-5.18));
   bakeryIn.add(plant(4.9,0,2.9,1.35),plant(-5.1,0,2.7,1.15));
   bakeryIn.add(box(20,0.32,0.18,"#2b1b24",0,6.45,-5.35));
   const shaft2=box(3.0,4.8,0.04,new THREE.MeshBasicMaterial({color:"#ffe3a1",transparent:true,opacity:0.05,depthWrite:false}),1.6,2.8,-3.2);
   shaft2.rotation.z=-0.3;bakeryIn.add(shaft2);
  }
  const closedSign=new THREE.Mesh(new THREE.BoxGeometry(0.95,0.5,0.06),
    tmat(signTex("CLOSED","#33413a","#ffe9b8")));
  closedSign.position.set(6.15,2.5,-5.05);bakeryIn.add(closedSign);
  const flour=new THREE.Mesh(new THREE.CircleGeometry(1.05,26),
    mat("#fff8ec",{emissive:new THREE.Color("#ffffff"),emissiveIntensity:0.16}));
  flour.rotation.x=-Math.PI/2;flour.position.set(0.5,0.05,0.9);flour.scale.set(1.5,0.85,1);
  bakeryIn.add(flour);
  const wet=new THREE.Mesh(new THREE.CircleGeometry(0.85,26),
    mat("#8fc4d4",{emissive:new THREE.Color("#4a90a8"),emissiveIntensity:0.45}));
  wet.rotation.x=-Math.PI/2;wet.position.set(1.45,0.05,1.55);bakeryIn.add(wet);
  // mirror (scene 7)
  const mirror=new THREE.Group();
  mirror.add(box(1.9,3.9,0.16,tmat(WOOD_D),0,1.95,0));
  const mirTex=ctex(256,512,g=>{const gr=g.createLinearGradient(0,0,256,512);
    gr.addColorStop(0,"#dff3f8");gr.addColorStop(0.5,"#a8d4e2");gr.addColorStop(1,"#7fb2c4");
    g.fillStyle=gr;g.fillRect(0,0,256,512);
    g.fillStyle="rgba(255,255,255,0.35)";
    g.beginPath();g.moveTo(30,512);g.lineTo(150,0);g.lineTo(205,0);g.lineTo(90,512);g.fill();
    g.fillStyle="rgba(122,66,32,0.28)";g.fillRect(0,400,256,112);});
  mirror.add(box(1.6,3.55,0.06,new THREE.MeshLambertMaterial({map:mirTex,
    emissive:new THREE.Color("#8fc4d4"),emissiveIntensity:0.30,emissiveMap:mirTex}),0,1.95,0.08));
  mirror.add(box(2.05,0.28,0.2,tmat(WOOD_D),0,3.98,0));
  mirror.add(box(2.1,0.22,0.5,tmat(WOOD_D),0,0.11,0.1));
  mirror.position.set(0.82,0,-0.9);mirror.rotation.y=-0.10;bakeryIn.add(mirror);
  // ---------------- STREET / PLAZA (v3 scenes 3-6,8,9) ----------------
  const door=new THREE.Group();
  {street.add(skyBackdrop(false));const nightSky=skyBackdrop(true);nightSky.name="nightSky";nightSky.visible=false;street.add(nightSky);
   street.add(box(44,0.1,30,"#8a7a68",0,-0.08,-4));
   const walk=box(44,0.09,6.5,tmat(TILE),0,0.0,1.2);street.add(walk);
   street.add(box(44,0.07,5.4,"#3e4650",0,0.01,6.6)); // wet road
   for(let x=-16;x<17;x+=3)street.add(box(1.5,0.03,0.18,"#f7e7a0",x,0.06,6.6));
   // brick buildings row
   const bld=(w:number,h:number,x:number,z:number,tex:THREE.Texture)=>{
     const g=new THREE.Group();g.add(box(w,h,1.6,tmat(tex),0,h/2,0));
     g.add(box(w+0.4,0.35,1.9,"#4a3226",0,h+0.15,0));
     const cols=Math.max(2,Math.floor(w/1.7)),rows=Math.max(2,Math.floor(h/2.1));
     for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)
       g.add(warmWindow(0.95,1.35,-w/2+1.05+i*(w-2.1)/Math.max(1,cols-1),
         1.9+j*(h-2.6)/Math.max(1,rows-1),0.86,(i*7+j*3)%4!==0));
     g.position.set(x,0,z);return g;};
   street.add(bld(8,8.5,-8.6,-5.2,BRICK),bld(7.5,7.5,8.8,-5.4,BRICK2),
     bld(6,10,-15,-6.5,BRICK2),bld(6,9,15.2,-6.5,BRICK));
   // bakery hero centre: sign, striped awning, warm shopfront
   street.add(box(8.6,6.4,1.7,tmat(BRICK),0,3.2,-4.9));
   street.add(box(9,0.4,2,"#4a3226",0,6.55,-4.9));
   const sign=new THREE.Mesh(new THREE.BoxGeometry(3.55,0.82,0.22),
     new THREE.MeshLambertMaterial({map:signTex("SUNRISE BAKERY","#2e4a4a","#ffd98a"),
       emissive:new THREE.Color("#7a5a20"),emissiveIntensity:0.4}));
   sign.position.set(-0.55,5.30,-3.95);street.add(sign,glow(-0.55,5.30,-3.6,2.0));
   street.add(box(8.7,0.22,0.25,"#2b1b24",0,4.62,-3.98),box(0.22,6.4,0.25,"#2b1b24",-4.3,3.2,-3.98),box(0.22,6.4,0.25,"#2b1b24",4.3,3.2,-3.98));
   street.add(plant(-3.9,0,3.4,1.5),plant(4.1,0,3.2,1.3));
   const awnTex=ctex(512,128,g=>{for(let i=0;i<10;i++){g.fillStyle=i%2?"#fff3df":"#c94f38";
     g.fillRect(i*51.2,0,51.2,128);}g.fillStyle="rgba(0,0,0,0.15)";g.fillRect(0,100,512,28);},1,1);
   const awn=box(7.6,0.1,2.0,tmat(awnTex),0,4.15,-3.35);awn.rotation.x=0.38;street.add(awn);
   for(let i=0;i<9;i++)street.add(sph(0.17,i%2?"#fff3df":"#c94f38",-3.4+i*0.85,3.72,-2.48,1,0.7,0.5));
   // shop window with bread + Maya visible at night
   street.add(box(3.6,2.9,0.14,"#4a3226",1.55,1.85,-4.0));
   street.add(box(3.3,2.6,0.08,new THREE.MeshLambertMaterial({map:paneTex(true),
     emissive:new THREE.Color("#ffb84d"),emissiveIntensity:0.34,emissiveMap:paneTex(true)}),1.55,1.85,-3.95));
   street.add(box(0.08,2.6,0.1,"#4a3226",1.55,1.85,-3.88),box(3.3,0.08,0.1,"#4a3226",1.55,1.85,-3.88));
   for(let i=0;i<4;i++)street.add(loaf(0.45+i*0.75,1.05,-3.88,0.85));
   street.add(glow(1.55,1.9,-3.6,1.7));
   door.position.set(-2.2,0,-4.0);
   door.add(box(1.5,3.2,0.16,tmat(WOOD_D),0.75,1.6,0));
   door.add(warmWindow(0.95,1.5,0.75,2.25,0.12));
   door.add(sph(0.07,"#f6c945",1.32,1.55,0.14));
   street.add(door);
   street.add(warmWindow(1.1,1.5,-3.4,2.3,-4.0));
   // string lights + lamps + planters + crates
   for(let i=0;i<11;i++){const x=-5+i*1.0,y=4.75-Math.sin(i/10*Math.PI)*0.35;
     const b=sph(0.075,"#ffe3a1",x,y,-2.9);
     (b.material as THREE.MeshLambertMaterial).emissive=new THREE.Color("#ffb84d");
     (b.material as THREE.MeshLambertMaterial).emissiveIntensity=1.6;
     street.add(b,glow(x,y,-2.8,0.75));}
   for(const x of[-5.2,5.2]){const g=new THREE.Group();
     g.add(cyl(0.06,0.09,4.1,"#26343c",0,2.05,0,10));
     const bulb=sph(0.2,"#ffe3a1",0,4.25,0);
     (bulb.material as THREE.MeshLambertMaterial).emissive=new THREE.Color("#ffb84d");
     (bulb.material as THREE.MeshLambertMaterial).emissiveIntensity=1.7;g.add(bulb);
     const l=new THREE.PointLight("#ffb45e",8,9,1.8);l.position.y=4.25;g.add(l);
     g.add(glow(0,4.25,0.15,1.4));g.position.set(x,0,0.6);street.add(g);}
   for(const x of[-4.3,4.3]){street.add(cyl(0.34,0.26,0.55,"#a5522f",x,0.28,-2.6,14));
     street.add(plant(x,0.5,-2.6,1.15));}
   for(const [px,pz,ps] of [[-2.0,1.9,0.85],[1.9,2.4,1.0],[0.3,1.1,0.6],[-3.4,3.2,0.8]] as const){
     const pud=cyl(ps,ps,0.025,"#7fa8ba",px,0.06,pz,26);pud.scale.z=0.45;
     (pud.material as THREE.MeshLambertMaterial).emissive=new THREE.Color("#5f96a8");
     (pud.material as THREE.MeshLambertMaterial).emissiveIntensity=0.18;street.add(pud);
     const rim=cyl(ps*1.04,ps*1.04,0.018,"#4a5a66",px,0.045,pz,26);rim.scale.z=0.45;street.add(rim);
     street.add(box(ps*0.9,0.02,0.07,"#eaf7ff",px-ps*0.15,0.085,pz));}
   for(const [x,z] of [[-4.9,-3.2],[4.9,-3.3]] as const){
     street.add(box(0.85,0.6,0.85,tmat(WOOD),x,0.3,z));
     street.add(loaf(x,0.75,z,0.9));}
  }
  // bus + rain (scene 3)
  const bus=new THREE.Group();
  {bus.add(box(4.6,2.5,1.9,"#2e8a8a",0,1.75,0));
   bus.add(box(4.65,0.5,1.95,"#f2e3c2",0,0.75,0));
   for(let i=0;i<4;i++)bus.add(box(0.85,0.95,0.08,mat("#dff3ff",
     {emissive:new THREE.Color("#9fd0e8"),emissiveIntensity:0.7}),-1.65+i*1.1,2.25,0.98));
   bus.add(sph(0.17,"#ffe3a1",2.32,1.15,0.6),glow(2.5,1.15,0.6,1.5));
   for(const x of[-1.6,1.6]){const wh=cyl(0.48,0.48,0.24,"#22262b",x,0.48,0.95,20);
     wh.rotation.x=Math.PI/2;bus.add(wh);}
   bus.add(box(4.62,0.16,1.92,"#f6c945",0,1.28,0));
   bus.add(box(0.85,1.9,0.08,"#1f6a6a",1.95,1.45,0.98));
   for(const x of[-1.6,1.6]){const hub=cyl(0.20,0.20,0.28,"#c8d2d8",x,0.48,0.96,16);hub.rotation.x=Math.PI/2;bus.add(hub);}
   bus.add(box(1.4,0.42,0.08,tmat(signTex("BUS","#fff3df","#2e4a4a")),-0.6,2.95,0.98));
   bus.position.set(4.6,0,4.6);street.add(bus);}
  const rain=new THREE.Group();
  {const m=new THREE.LineBasicMaterial({color:"#bfe0f2",transparent:true,opacity:0.75});
   const pts:THREE.Vector3[]=[];
   for(let i=0;i<260;i++){const x=-7+((i*73)%140)/10,y=((i*97)%70)/10,z=-2+((i*41)%60)/10;
     pts.push(new THREE.Vector3(x,y,z),new THREE.Vector3(x-0.08,y-0.42,z));}
   rain.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),m));
   // splash crown
   for(let i=0;i<12;i++){const a=i/12*Math.PI*2;
     const drop=sph(0.06,"#dff3ff",Math.cos(a)*0.55,0.3+((i*37)%30)/100,Math.sin(a)*0.3);
     rain.add(drop);}
   rain.position.set(-0.15,0,1.55);street.add(rain);}
  // fountain (plaza scene 8)
  const fountain=new THREE.Group();
  {fountain.add(cyl(1.9,2.1,0.65,"#9a8a7a",0,0.33,0,26));
   fountain.add(cyl(1.7,1.7,0.12,"#8fc4d4",0,0.68,0,26));
   fountain.add(cyl(0.16,0.26,1.5,"#8a7a6a",0,1.3,0,14));
   fountain.add(cyl(0.85,0.55,0.3,"#9a8a7a",0,2.1,0,20));
   for(let i=0;i<16;i++){const a=i/16*Math.PI*2;
     fountain.add(sph(0.055,"#dff3ff",Math.cos(a)*(0.5+((i*29)%50)/60),
       2.35-((i*29)%50)/90,Math.sin(a)*(0.5+((i*29)%50)/60)));}
   fountain.position.set(1.65,0,-2.35);fountain.scale.setScalar(0.88);street.add(fountain);}
  // thought bubble (fashion / cake)
  const bubble=new THREE.Group();
  {for(const [x,y,r] of [[0,0,0.62],[-0.55,0.12,0.45],[0.55,0.1,0.48],[0,0.42,0.5],
      [-0.35,-0.35,0.4],[0.4,-0.32,0.42]] as const)
     bubble.add(sph(r,"#ffffff",x,y,0,1,0.92,0.55));
   bubble.add(sph(0.16,"#ffffff",-0.85,-0.85,0),sph(0.10,"#ffffff",-1.1,-1.2,0));
   const mini=makeCone();mini.scale.setScalar(0.85);mini.position.set(0,-0.32,0.42);bubble.add(mini);
   const runway=box(0.95,0.07,0.3,"#e88ca0",0,-0.42,0.40);bubble.add(runway);
   const cake=new THREE.Group();
   cake.add(box(0.72,0.34,0.3,"#fff3df",0,0,0),box(0.72,0.12,0.32,"#e88ca0",0,0.2,0),
     sph(0.11,"#d64541",0.16,0.36,0.05),box(0.74,0.06,0.34,"#cfe8f2",0,-0.2,0));
   cake.position.set(0,-0.05,0.48);cake.name="cake";bubble.add(cake);
   bubble.position.set(2.5,4.15,0.4);}
  // ---------------- cast & props ----------------
  const sam=new Puppet({robe:"#2f6fb2",trim:"#fff",art:"sam",url:staticFile,height:1.9,seed:7,shoe:"#d64541"});
  const mirrorSam=new Puppet({robe:"#2f6fb2",trim:"#fff",art:"sam",url:staticFile,height:1.9,seed:7,shoe:"#d64541"});
  const maya=new Puppet({robe:"#2e8a84",trim:"#fff3df",art:"maya",url:staticFile,height:1.78,seed:11,shoe:"#7a4a30"});
  const crowd=[1,2,3,4,5].map(i=>new Puppet({robe:"#888",trim:"#fff",art:`crowd${i}`,
    url:staticFile,height:1.5+(i%3)*0.09,seed:20+i,shoe:"#333a40"}));
  const cones=Array.from({length:6},()=>makeCone());
  const heldCone=makeCone();const cat=makeCat();
  const hat=new THREE.Group();
  {const brim=cyl(0.88,1.02,0.13,"#7a4fa0",0,0,0,28);brim.scale.z=0.82;
   const top=cyl(0.26,0.60,0.95,"#8f63b8",0.10,0.50,0,24);top.rotation.z=-0.34;
   const tip=sph(0.19,"#8f63b8",0.46,0.92,0,1.25,0.8,0.9);
   hat.add(inkHull(brim,1.03),inkHull(top,1.04),tip,cyl(0.62,0.66,0.18,"#f6c945",0,0.13,0,24));}
  const broom=new THREE.Group();
  {broom.add(cyl(0.035,0.035,2.15,"#a5713f",0,1.28,0,10));
   broom.add(cyl(0.09,0.13,0.22,"#8a4a34",0,0.30,0,12)); // socket
   for(let i=0;i<11;i++){const a=(i-5)*0.13;
     const br=box(0.045,0.52,0.045,i%2?"#e8c46a":"#d9ae4e",Math.sin(a)*0.30,0.02,0);
     br.rotation.z=-a;broom.add(br);}
   broom.add(box(0.52,0.09,0.10,"#c94f38",0,0.24,0));}
  const cup=new THREE.Group();
  cup.add(cyl(0.17,0.13,0.36,"#ffffff",0,0.18,0,16),cyl(0.15,0.15,0.03,"#6b422a",0,0.35,0,16));
  const spill=new THREE.Mesh(new THREE.CircleGeometry(0.75,24),mat("#6b422a"));
  spill.rotation.x=-Math.PI/2;spill.position.set(0.15,0.05,1.0);spill.scale.set(1.5,0.85,1);
  const coins=new THREE.Group();
  for(let i=0;i<3;i++){const cn=cyl(0.115,0.115,0.04,"#f6c945",(i-1)*0.19,(i%2)*0.15,0,22);
    cn.rotation.x=Math.PI/2;coins.add(cn);
    const dot=cyl(0.055,0.055,0.05,"#d99a1e",(i-1)*0.20,(i%2)*0.16,0.01,16);
    dot.rotation.x=Math.PI/2;coins.add(dot);}
  coins.add(glow(0,0.1,0.15,0.85));
  kitchen.position.z=1.35;bakeryIn.position.z=1.45;street.position.z=0.65;
  const shSam=shadowDisc(0,0,0.62);shSam.name="shSam";
  const shMaya=shadowDisc(0,0,0.55);shMaya.name="shMaya";
  const shCat=shadowDisc(0,0,0.5);shCat.name="shCat";
  scene.add(shSam,shMaya,shCat,kitchen,bakeryIn,street,sam.group,maya.group,mirrorSam.group,cat,hat,broom,
    cup,spill,heldCone,coins,bubble,...cones,...crowd.map(c=>c.group));
  return {scene,sam,maya,mirrorSam,crowd,cones,heldCone,cat,hat,broom,sun,amb,kitchen,
    bakeryIn,street,bus,rain,bubble,fountain,mirror,closedSign,wet,cup,spill,flour,milk,
    coins,shelf,door};
}
const FACES:Face[]=["shock","smug","smug","grin","grin","chew","angry","chew","chew","chew","shock","grin","grin","grin","shock","grin"];
const HEAD_TOP=2.06; // Sam hair top at height 1.9 (art card), cones sit into curls
function sceneIdx(t:number){let i=0;SCENES.forEach(([s],j)=>{if(t>=s)i=j;});return i;}
function direct(f:number,W:W,cam:THREE.PerspectiveCamera){
  const t=f/30,si=sceneIdx(t),st=SCENES[si][0],lt=t-st,n=conesAt(f);
  const inKitchen=[0,1,14,15].includes(si);
  const inBakery=[6,9,10,11,12,13].includes(si);
  const nightT=si===8?clamp(lt/2.2):0;
  W.kitchen.visible=inKitchen;W.bakeryIn.visible=inBakery;
  W.street.visible=!inKitchen&&!inBakery;
  const ns=W.street.getObjectByName("nightSky");if(ns)ns.visible=nightT>0.5;
  W.scene.background=new THREE.Color(inKitchen||inBakery?"#f2cf9e":
    nightT>0.5?"#1b2c47":si===2?"#7d94a8":"#f7d9ae");
  (W.scene.fog as THREE.Fog).color.copy(W.scene.background as THREE.Color);
  W.sun.intensity=lerp(si===2?0.95:1.65,0.07,nightT);
  W.amb.intensity=lerp(0.5,0.17,nightT);
  // camera: v3 framing, character large, pull back as tower grows
  const push=span(f,Math.round(st*30),Math.round(st*30)+100);
  const camX=[-0.1,0.1,-0.35,0.25,-0.2,-0.2,-0.35,0,-0.25,0,0,0.15,0.15,0.25,-0.1,-0.1][si];
  const baseDist=[6.9,7.2,8.2,8.8,8.0,8.0,7.8,9.4,8.5,7.9,7.9,7.9,7.9,7.7,7.2,7.1][si];
  const dist=baseDist+Math.max(0,n-4)*0.45-push*0.55;
  cam.position.set(camX+Math.sin(f*0.010)*0.22,2.5+Math.max(0,n-3)*0.22+push*0.12,dist);
  cam.lookAt(camX*0.6,1.95+Math.max(0,n-3)*0.24,0);
  cam.fov=43;cam.updateProjectionMatrix();
  // Sam
  const walk=si===7;
  const samX=[-0.2,-0.68,-0.9,-0.98,-0.3,-0.3,-0.9,Math.sin(lt*1.15)*0.7,-1.15,-0.75,-0.75,-0.75,-0.6,-0.55,-0.62,-0.55][si];
  const samZ=inBakery?0.55:0.75;
  const step=walk?Math.sin(f*0.30):0;
  const bob=walk?Math.abs(Math.cos(f*0.30))*0.07:Math.abs(Math.sin(f*0.14))*0.03;
  W.sam.group.position.set(samX,bob,samZ);
  const shS=W.scene.getObjectByName("shSam");if(shS)shS.position.set(samX,0.07,samZ+0.1);
  const point=[1,2,6].includes(si),sweep=si===11||si===15,catching=si===13;
  const fashion=si===3,clasp=si===9,hatHold=si===4;
  W.sam.setFace(FACES[si]);
  W.sam.update(cam,{
    headTilt:Math.sin(f*0.065)*0.06+(si===9?0.14:0)+(si===14?-0.08:0),
    blink:(f%97)<5?1:0,headPop:1+Math.sin(f*0.21)*0.015,
    lean:sweep?0.16:Math.sin(f*0.05)*0.025,
    talk:si===9?0.35+0.3*Math.sin(f*0.55):0,
    legL:walk?step*0.5:0.02*Math.sin(f*0.14),legR:walk?-step*0.5:-0.02*Math.sin(f*0.14),
    armR:point?[1.48,0]:fashion?[1.35,0]:hatHold?[2.75,0.25]:clasp?[0.55,0.85]:
      sweep?[0.95+Math.sin(f*0.30)*0.30,0.35]:catching?[1.15,0.55]:
      walk?[0.85+Math.sin(f*0.30)*0.45,0]:si===12?[2.5,0]:
      [0.28+Math.sin(f*0.10)*0.20,0],
    armL:hatHold?[-2.75,-0.25]:clasp?[-0.55,-0.85]:
      sweep?[-0.55-Math.sin(f*0.30)*0.25,-0.45]:catching?[-1.15,-0.55]:
      fashion?[-0.75,0]:walk?[-0.85-Math.sin(f*0.30)*0.45,0]:
      [-0.28-Math.sin(f*0.10)*0.20,0]});
  // exact cone stack on hair
  W.cones.forEach((c,i)=>{
    c.visible=i<n;
    const dropT=[1.6,9.2,10.4,11.6,21.4,26.8][i];
    const dp=clamp((t-dropT)/0.30),fall=(1-dp)*(1-dp)*3.4;
    const popOff=[38.2,41.2,43.2,46,48,50][5-i];
    c.position.set(samX+Math.sin(f*0.085+i*1.2)*0.035*(i+1),
      HEAD_TOP+bob+i*0.345+fall,samZ);
    c.scale.set(0.84,1,0.84);c.rotation.z=Math.sin(f*0.08+i*1.3)*0.045*(i+1);
    c.rotation.x=Math.cos(f*0.06+i)*0.025*i;
    void popOff;});
  W.heldCone.visible=si===13;
  if(si===13){const p=span(f,Math.round(49*30),Math.round(50.4*30));
    W.heldCone.position.set(lerp(samX,1.45,p),lerp(1.35,0.02,p)+Math.sin(p*Math.PI)*0.3,
      lerp(samZ+0.45,1.55,p));}
  // Maya
  W.maya.group.visible=si>=8&&si<=13;
  W.maya.group.position.set(si===8?1.55:1.25,Math.abs(Math.sin(f*0.13))*0.025,
    si===8?-1.15:0.45);
  W.maya.group.scale.setScalar(si===8?1.28:1);
  const shM=W.scene.getObjectByName("shMaya");if(shM){shM.visible=W.maya.group.visible;shM.position.set(W.maya.group.position.x,0.07,W.maya.group.position.z+0.1);}
  W.maya.setFace(si===8?"chew":si===9?"shock":"grin");
  W.maya.update(cam,{headTilt:Math.sin(f*0.06+2)*0.055,blink:(f%89)<5?1:0,
    headPop:1+Math.sin(f*0.2+1)*0.014,talk:si===10?0.3+0.25*Math.sin(f*0.5):0,
    legL:0.02*Math.sin(f*0.13),legR:-0.02*Math.sin(f*0.13),
    armR:si===8?[0.85+Math.sin(f*0.30)*0.28,0.35]:si===11?[-1.35,0]:si===13?[2.45,0]:[0.3,0],
    armL:si===8?[-0.55-Math.sin(f*0.30)*0.22,-0.4]:si===12?[-2.4,0]:[-0.3,0]});
  W.coins.visible=si===11;
  if(si===11)W.coins.position.set(0.80,1.22+Math.sin(f*0.2)*0.03,1.0);
  // crowd line right / plaza sides, straight pointing arms
  W.crowd.forEach((c,i)=>{
    c.group.visible=[3,7].includes(si);
    if(si===3)c.group.position.set(0.05+i*0.46,Math.abs(Math.sin(f*0.20+i*1.7))*0.06,-0.35-(i%2)*0.7);
    else c.group.position.set(i<3?-1.95+i*0.56:1.15+(i-3)*0.56,
      Math.abs(Math.sin(f*0.16+i))*0.04,-1.3-(i%2)*0.6);
    c.setFace(i%2?"grin":"shock");
    c.update(cam,{headTilt:Math.sin(f*0.11+i*2)*0.08,blink:(f+i*19)%101<5?1:0,
      legL:0.03*Math.sin(f*0.18+i),legR:-0.03*Math.sin(f*0.18+i),
      armR:[1.45+Math.sin(f*0.32+i)*0.22,0],armL:[-0.35,0]});});
  // cat front-facing, innocent
  W.cat.visible=[1,14,15].includes(si);
  W.cat.position.set(si===15?0.78:0.92,si===15?Math.abs(Math.sin(f*0.12))*0.025:0,1.0);
  const shC=W.scene.getObjectByName("shCat");if(shC){shC.visible=W.cat.visible;shC.position.set(W.cat.position.x,0.07,1.1);}
  W.cat.rotation.y=Math.sin(f*0.045)*0.12;
  W.milk.visible=si===1;
  // street props
  W.bus.visible=si===2;W.rain.visible=si===2;
  if(si===2){W.bus.position.x=lerp(3.2,0.55,span(f,240,330));W.bus.position.z=-0.35;W.bus.scale.setScalar(0.52);W.bus.rotation.y=-0.10;
    W.rain.position.y=-((f*0.22)%1.4);}
  W.bubble.visible=si===3||si===7;
  if(W.bubble.visible){W.bubble.position.set(samX+1.45,4.0+Math.sin(f*0.09)*0.08,0.3);
    const cake=W.bubble.getObjectByName("cake");if(cake)cake.visible=si===7;
    const s=0.62+0.13*span(f,Math.round(st*30),Math.round(st*30)+25);
    W.bubble.scale.setScalar(s);}
  W.fountain.visible=si===7;
  W.door.rotation.y=si===9?span(f,1005,1050)*-1.05:0;
  // hat attempt: lowers over tower, cones poke through
  W.hat.visible=si===4||si===5;
  if(W.hat.visible){const p=si===4?span(f,480,550):1;
    W.hat.position.set(samX,lerp(HEAD_TOP+2.4,HEAD_TOP+(si===5?0.10:0.22),p)+
      (si===5?Math.sin(f*0.3)*0.025:0),samZ);
    W.hat.rotation.z=si===5?0.14+Math.sin(f*0.24)*0.04:Math.sin(f*0.07)*0.035;}
  // mirror reflection points back
  W.mirror.visible=si===6;W.mirrorSam.group.visible=si===6;
  if(si===6){W.mirrorSam.group.position.set(0.82,0.06,0.72);
    W.mirrorSam.setFace("angry");
    W.mirrorSam.update(cam,{headTilt:-Math.sin(f*0.065)*0.06,blink:(f%97)<5?1:0,
      armL:[-1.48,0],armR:[0.28,0]});}
  // broom: Maya night sweep, Sam sweep + final mop (two-hand grip)
  W.broom.visible=si===8||si===11||si===15;
  if(W.broom.visible){
    const bx=si===8?1.95:si===11?-0.02:0.38,bz=si===8?-0.95:1.02;
    W.broom.position.set(bx,0.04,bz);
    W.broom.rotation.z=(si===15?0.20:0.34)+Math.sin(f*0.30)*0.16;W.broom.rotation.x=0.18;}
  W.flour.visible=inBakery;
  W.flour.scale.set(lerp(1.5,0.35,clamp((t-40)/4)),lerp(0.85,0.3,clamp((t-40)/4)),1);
  W.wet.visible=si===13;W.closedSign.visible=si===12||si===13;
  W.shelf.rotation.z=si<12?0.045:lerp(0.045,0,span(f,1335,1400));
  W.cup.visible=si===14||si===15;
  W.spill.visible=si>=14;
  if(si===14){const p=clamp((lt-0.7)/0.55);
    W.cup.position.set(-0.15,lerp(1.45,0.06,p*p),1.0);W.cup.rotation.z=p*1.85;}
  if(si===15){W.cup.position.set(0.15,0.06,1.0);W.cup.rotation.z=1.85;}
}
const Scene:React.FC=()=>{const f=useCurrentFrame();const{scene,camera,gl,advance}=useThree();
  const W=useMemo(makeWorld,[]);
  const [h]=useState(()=>delayRender("cone cast art"));
  useEffect(()=>{assetsReady().then(()=>{advance(performance.now());
    requestAnimationFrame(()=>{advance(performance.now());continueRender(h);});});},[h,advance]);
  gl.toneMapping=THREE.NeutralToneMapping;gl.toneMappingExposure=1.0;
  gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFSoftShadowMap;
  scene.background=W.scene.background;scene.fog=W.scene.fog;
  if(!scene.children.includes(W.scene))scene.add(W.scene);
  direct(f,W,camera as THREE.PerspectiveCamera);return null;};
export const Cone:React.FC=()=>{const f=useCurrentFrame();const{width,height}=useVideoConfig();
  const wi=Math.min(WORDS.length-1,Math.floor(f/1800*WORDS.length));
  const n=conesAt(f);
  return(<AbsoluteFill style={{backgroundColor:"#000"}}>
    <AbsoluteFill style={{filter:"saturate(1.03) contrast(1.03)"}}>
      <ThreeCanvas width={width} height={height} shadows camera={{fov:43,near:0.05,far:300}}
        gl={{antialias:true,preserveDrawingBuffer:true}}>
        <Scene/></ThreeCanvas></AbsoluteFill>
    <div style={{position:"absolute",top:44,right:36,background:"rgba(24,32,44,0.92)",color:"#fff",
      border:"4px solid rgba(255,255,255,0.35)",borderRadius:22,padding:"9px 22px",
      fontFamily:"Arial Black,Arial",fontSize:44,fontWeight:900,letterSpacing:1}}>CONES {n}</div>
    <div style={{position:"absolute",left:0,right:0,top:"84%",textAlign:"center",
      fontFamily:"Arial Black,Arial",fontSize:112,fontWeight:900,color:"#fff",
      WebkitTextStroke:"10px #2b1b24",paintOrder:"stroke fill",
      textShadow:"0 6px 0 rgba(0,0,0,0.35)"}}>{WORDS[wi]}</div>
  </AbsoluteFill>);};
export const CONE_SCENE_FRAMES=SCENES.map(([s])=>Math.round(s*30)+45);
