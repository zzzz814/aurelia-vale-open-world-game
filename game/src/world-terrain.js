import * as T from 'three';
import {clamp, smooth, mix, randomStream, roads, bridgeDeck, deckHeight, onPier} from './atlas.js';

const {sin,cos,abs,hypot,exp,min,max}=Math;
const bell=(x,z,w,d)=>exp(-((x/w)**2+(z/d)**2));
export const riverZ=x=>-30+smooth(12,72,abs(x+55))*9*sin(x/23);
export const desert=(x,z)=>smooth(68,22,hypot((x+172)*.6,(z-150)*.76));
export const coast=(x,z)=>277+14*cos(x*.044+z*.026)+9*sin(z*.075)-hypot(x*.97,z);
export const lake=(x,z)=>68*(1-hypot((x-72)/83,(z+3)/71))+2*sin(x*.09+z*.03)+sin(z*.2);

function sculptVale(x,z) {
  const hills=sin(x*.045+z*.012)*cos(z*.048)*2.4+cos(x*.092-z*.087)*.7;
  let y=6+hills+1.5*cos(z/14);
  y+=29*bell(x-3,z-166,64,42)+13*bell(x+93,z-27,42,38);
  y+=13*bell(x+195,z+7,35,68)+25*bell(x-208,z+63,49,65);
  y+=31*bell(x+75,z+129,88,60)+33*bell(x+158,z+162,50,51);
  y+=76*bell(x-46,z+209,62,60)+34*bell(x-45,z+215,26,26);
  y+=34*bell(x-126,z+214,40,41)+23*bell(x-210,z-143,55,55);
  y+=desert(x,z)*(5+4*sin(x*.13+z*.06+sin(z*.1))+1.5*cos(z*.123));
  y+=smooth(14,65,y)*(2.5*sin(.16*x+.07*z)+2*sin(z*.19));
  const level=(cx,cz,r,R,h)=>y=mix(y,h,smooth(R,r,hypot(x-cx,z-cz)));
  level(-34,79,29,43,6);
  level(-55,-119,31,49,36);
  level(-78,11,12,24,18);
  level(-171,-3,17,30,10);
  level(46,-201,13,25,102);

  const river=abs(z-riverZ(x))-11-1.5*sin(x*.08);
  if(x<57){
    const crossing=smooth(28,6,abs(x+55))*smooth(39,21,abs(z+30));
    y=mix(y,3.8,crossing);
    y=mix(y,clamp(.44*river,-6,y),smooth(11,0,river));
  }
  y=mix(y,clamp(-lake(x,z)*.46,-8,y),smooth(-10,0,lake(x,z)));
  level(72,69,7,13,3.6);
  return mix(y,clamp(coast(x,z)*.46,-12,y),smooth(24,-2,coast(x,z)));
}

const radius=322, step=2, size=radius+1;
const heights=new Float32Array(size*size);
for(let j=0;j<size;j++) for(let i=0;i<size;i++) heights[i+size*j]=sculptVale(i*step-radius,j*step-radius);

// Sample the precise triangle under each foot, building, and road vertex.
export function ground(x,z) {
  const a=clamp((x+radius)/step,0,size-1.001), b=clamp((z+radius)/step,0,size-1.001);
  const u=a%1,v=b%1,i=(a|0)+size*(b|0),h=heights;
  return u+v<=1?h[i]*(1-u-v)+h[i+1]*u+h[i+size]*v:
    h[i+size+1]*(u+v-1)+h[i+1]*(1-v)+h[i+size]*(1-u);
}
export function floorAt(x,z) {
  if(bridgeDeck(x,z)) return deckHeight(z);
  if(onPier(x,z)) return max(1.6,ground(x,z));
  return ground(x,z);
}

export function meadowColor(x,z,y) {
  if(y<-.5) return 0x278e96;
  if(y<1.35+.34*cos(x*.32)) return 0xf7d78a;
  if(y>72+5*sin(x*.17+z*.09)+2*sin(z*.4)) return 0xe6f6fc;
  if(y>52+4*sin(x*.08)) return 0x787892;
  if(desert(x,z)>.28) return 0xeeb668;
  if(x<-79&&z>6&&z<62&&x>-137) return 0xe3b040;
  if(y>39||z<-105) return 0x659565;
  if(sin(x*.083)+cos(z*.122)+cos(x*.041-z*.036)>.79) return 0x88bf42;
  return 0xa7cd4c;
}

export function buildIsland(scene,seed) {
  const rng=randomStream(seed);
  const positions=[],colors=[],color=new T.Color();
  function face(a,b,c){
    const x=step*((a%size+b%size+c%size)/3)-radius;
    const z=step*(((a/size|0)+(b/size|0)+(c/size|0))/3)-radius;
    const y=(heights[a]+heights[b]+heights[c])/3;
    if(y<-1.5) return;
    const steep=Math.max(abs(heights[a]-heights[b]),abs(heights[b]-heights[c]),abs(heights[c]-heights[a]));
    const rock=steep>2.1&&y>11&&y<83;
    color.set(rock?0x85829a:meadowColor(x,z,y)).multiplyScalar(.91+.15*rng()+.055*cos(z*.28+x*.21));
    for(const i of [a,b,c]){
      positions.push((i%size)*step-radius,heights[i],(i/size|0)*step-radius);
      colors.push(color.r,color.g,color.b);
    }
  }
  for(let j=0;j<size-1;j++) for(let i=0;i<size-1;i++){
    const k=i+j*size;
    face(k,k+size,k+1);face(k+1,k+size,k+1+size);
  }
  const mesh=coloredSurface(positions,colors);
  scene.add(mesh);
  layCoachRoads(scene,rng);
}
export function coloredSurface(positions,colors,basic=false){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const options={vertexColors:true,side:T.DoubleSide};
  if(!basic) geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,basic?new T.MeshBasicMaterial(options):new T.MeshLambertMaterial({...options,flatShading:true}));
  mesh.receiveShadow=!basic;
  return mesh;
}

function layCoachRoads(scene,rng) {
  const positions=[],colors=[];
  const shades=[0xb57b43,0xe8ab61,0xf3bc72,0xeab067,0xf5c37e,0xecad63,0xb77e48];
  for(const road of roads) {
    let previous;
    for(let i=0;i<road.line.length;i++){
      const p=road.line[i], q=road.line[max(i-1,0)],r=road.line[min(i+1,road.line.length-1)];
      const angle=Math.atan2(r.x-q.x,r.z-q.z);
      const width=road===roads[0] ? .69+.27*smooth(151,130,p.z) : 1;
      const row=[-3.86-rng()*.18,-3.48,-2.28,-1.05,1.05,2.28,3.48,3.86+rng()*.18].map(d=>{
        const x=p.x+width*d*cos(angle), z=p.z-width*d*sin(angle);
        return [x,ground(x,z)+.09,z];
      });
      if(previous&&!bridgeDeck(p.x,p.z)){
        for(let j=0;j<7;j++){
          const tint=new T.Color(shades[j]).multiplyScalar(.94+rng()*.1);
          for(const v of [previous[j],row[j],row[j+1],previous[j],row[j+1],previous[j+1]]){
            positions.push(...v);colors.push(tint.r,tint.g,tint.b);
          }
        }
      }
      previous=row;
    }
  }
  const ribbon=coloredSurface(positions,colors);
  ribbon.material.polygonOffset=true;
  ribbon.material.polygonOffsetFactor=-1;
  ribbon.material.polygonOffsetUnits=-2;
  scene.add(ribbon);
}
