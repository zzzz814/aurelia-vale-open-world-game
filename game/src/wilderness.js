import {cubeGeo,pineGeo,rockGeo,gemGeo,box,tube,beam} from './low-poly.js';
import {randomStream,roadDistance,roads,distance,stops,shards} from './atlas.js';
import {ground,desert} from './world-terrain.js';

export function populateWilds(world,seed) {
  const rng=randomStream(seed*113);
  const rand=(a,b)=>a+rng()*(b-a),pick=a=>a[Math.floor(rng()*a.length)];
  const groves=[];
  function tree(x,z,s,conifer=true) {
    const y=ground(x,z);
    if(y<1.4||roadDistance(x,z)<4.7)return;
    const snow=y>64;
    world.obstacle(x,z,.36*s);
    groves.push({x,z,s,conifer});
    world.add(cubeGeo,0x614137,x,y+1.56*s,z,.52*s,4.3*s,.53*s,x);
    if(conifer) {
      const pair=pick([[0x126455,0x368953],[0x12584e,0x278165],[0x195250,0x246956],[0x42752c,0x769735]]);
      for(let j=0;j<3;j++){
        const w=(2.7-j*.56)*s;
        world.add(pineGeo,snow&&j>0?0xf4faff:pair[+(j>0)],x,y+(3.41+j*1.77)*s,z,w,4.62*s,w,z+j,.037*j);
      }
    } else {
      const pair=pick([[0x649532,0x99c73e],[0xd77521,0xffb829],[0x368344,0x63b434],[0xcb5129,0xf68b27]]);
      for(let j=0;j<4;j++){
        const d=j*2.1+x;
        const w=rand(1.9,2.65)*s;
        world.add(gemGeo,pair[+(j>1)],x+Math.cos(d)*s*1.34,y+(3.8+j*.69)*s,z+Math.sin(d)*s*1.3,w,2.16*s,w,d);
      }
    }
  }
  function clear(x,z) {
    if(roadDistance(x,z)<5||stops.some(p=>distance(p,{x,z})<12)||shards.some(p=>distance(p,{x,z})<3.2))return false;
    if(x>-68&&x<9&&z>42&&z<116 || x>-91&&x<-62&&z>-6&&z<28) return false;
    if(x>-84&&x<-26&&z<-87&&z>-147 || x>-78&&x<-32&&z>-96&&z<6) return false;
    if(x>32&&x<83&&z>48&&z<85 || x<-150&&x>-192&&z>-24&&z<14)return false;
    if(x>-24&&x<30&&z>110&&z<181)return false;
    return true;
  }
  for(let i=0;i<6100;i++) {
    const x=rand(-280,280),z=rand(-280,280);
    const y=ground(x,z);
    if(y<1.7||y>73||!clear(x,z))continue;
    if(desert(x,z)>.28) {
      if(rng()<.19){
        const h=rand(1.9,4.2);
        tube(world.root,0x398f5b,x,y+h/2,z,.37,.46,h,7);
        for(const d of [-1,1]){
          const a=y+rand(.32,.64)*h;
          box(world.root,0x389458,x+d*.61,a,z,1.34,.5,.51);
          tube(world.root,0x49a566,x+d*1.09,a+.46,z,.24,.32,1.25,7);
        }
        world.obstacle(x,z,.41);
      }
      continue;
    }
    const forest=Math.cos(x*.052+z*.041)+Math.cos(z*.085-x*.031)+Math.sin(x*.105);
    if(forest<.04&&rng()>.19||x<-80&&x>-136&&z>0&&z<66) continue;
    tree(x,z,rand(.63,1.51)*(z>32?.84:1.16),z<0||rng()<.79);
  }
  for(const [x,z,s,pine] of [[-18,144,1.06,true],[-22,138,.86,true],[22,148,1.08,true],[25,142,1.33,true],[15,121,1.17,false],[-44,117,1.29,false],[-18,112,1.03,false],[-55,59,1.05,false],[-17,54,1.27,true],[-70,89,1.48,false],[12,71,.93,false],[21,70,.98,true],[79,78,.82,true],[83,76,1.08,true],[-70,-50,1.34,true],[-39,-51,1.48,true]]){
    tree(x,z,s,pine);
  }
  for(let i=0;i<1900;i++){
    const x=rand(-273,273),z=rand(-273,273),y=ground(x,z);
    if(y<-.8||!clear(x,z))continue;
    const r=rand(.47,1.6)*(y>28?2.4:1);
    const tint=desert(x,z)>.27?0xc37350:y>70?0xc9dfef:pick([0x787387,0x9c9294,0x666978,0x757586]);
    world.add(rockGeo,tint,x,y+.14*r,z,1.27*r,r,.82*r,x*.3,.22);
    if(r>1)world.obstacle(x,z,r*.89);
  }

  for(let i=0;i<3000;i++) {
    const x=rand(-135,-82),z=rand(8,61);
    if(roadDistance(x,z)<4.3)continue;
    const h=rand(.6,1.28),y=ground(x,z);
    world.add(pineGeo,pick([0xffcf41,0xedab2f,0xffdd59]),x,y+h*.31,z,.39,h,.34,x,.18,false);
  }
  for(const road of roads) {
    const line=road.line;
    for(let i=0;i<line.length-1;i++){
      const p=line[i],q=line[i+1],a=Math.atan2(q.x-p.x,q.z-p.z);
      if(p.z>-53&&p.z<-8&&Math.abs(p.x+55)<5||p.z>61&&p.z<95&&p.x>-51&&p.x<-9)continue;
      for(let k=0;k<4;k++){
        const d=rand(-3.4,3.4);
        const x=p.x+Math.cos(a)*d,z=p.z-Math.sin(a)*d;
        const s=rand(.05,.21);
        world.add(rockGeo,pick([0xfbd28a,0xb97d45,0xd29254]),x,ground(x,z)+.097,z,s,.046,s*.72,x,0,false);
      }
    }
  }
  // Meadow clusters thicken near the paths, with a band of wildflowers on the overlook.
  for(let i=0;i<18000;i++){
    const focus=i<1900;
    const x=focus?rand(-19,24):rand(-245,245),z=focus?rand(123,172):rand(-237,219);
    const y=ground(x,z),d=roadDistance(x,z);
    if(y<1.5||y>47||desert(x,z)>.3||d<(focus?3.38:3.91)||x>-52&&x<-19&&z>64&&z<92)continue;
    const flower=rng()<(focus?.41:.24);
    const tint=pick([0xffed83,0xfffbdf,0xf24736,0xfd904e,0xd1a3ff]);
    for(let j=0;j<(focus?3:2);j++){
      const u=x+rand(-.62,.62),v=z+rand(-.61,.61),h=rand(.22,.58),b=ground(u,v);
      world.add(pineGeo,pick([0x6b9e23,0x93b823,0xcad53a,0x488832]),u,b+.32*h,v,.18,h*1.5,.13,x,rand(-.57,.57),false);
      if(flower)world.add(rockGeo,tint,u,b+h,v,h*.37,h*.3,h*.4,z,0,false);
    }
  }
  function splitRailFence(x,z,u,v,n) {
    let last;
    for(let i=0;i<=n;i++){
      const a=x+(u-x)*i/n,b=z+(v-z)*i/n,y=ground(a,b);
      box(world.root,0x854629,a,y+.65,b,.32,1.81,.32);
      if(last) for(const offset of [.45,1.11])beam(world.root,0xa35932,[a,y+offset,b],[last.x,last.y+offset,last.z],.19);
      last={x:a,z:b,y};
    }
  }
  splitRailFence(-5.6,155,1.95,143,4);
  splitRailFence(18,150,22,138,4);
  splitRailFence(-20,135,-4,140,5);
  splitRailFence(-85,33,-123,34,11);
  splitRailFence(-29,108,-50,113,6);
  sheepPastures(world);
  return groves;
}

function sheepPastures(world) {
  const wool=0xfff1d0,tips=0x453739;
  for(const [x,z] of [[-91,41],[-96,42],[-95,47],[-89,49],[-84,51],[12,102],[16,103],[17,106],[24,99],[22,101]]){
    const y=ground(x,z);
    world.add(gemGeo,wool,x,y+.89,z,.76,.72,1.01,x);
    const dx=Math.sin(x),dz=Math.cos(x);
    world.add(rockGeo,tips,x+.94*dx,y+.81,z+.94*dz,.41,.46,.42,x);
    for(const d of [-1,1])for(const a of [-1,1]){
      world.add(cubeGeo,tips,x+.4*d,y+.33,z+.36*a,.16,.72,.16,x);
    }
  }
  for(const [x,z] of [[-91,30],[-98,12],[-112,23],[-108,28],[-102,42]]){
    const y=ground(x,z);
    const bale=tube(world.root,0xffbf47,x,y+1.09,z,1.36,1.36,2.1,9);
    bale.rotation.z=1.57;
    for(const d of [-1,1])tube(world.root,0xa7652d,x+.71*d,y+1.09,z,1.38,1.38,.12,9).rotation.z=1.57;
  }
}
