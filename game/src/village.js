import {box,beam,gem,tube,place,group,shape,rockGeo,ring} from './low-poly.js';

import {TAU} from './atlas.js';
const oak=0x653b32,beamwood=0x8a4831,linen=0xffeac3,brick=0xb45c42;
const roofs=[0xd43d34,0x206d85,0xee773a,0x3f8294,0xbb344d];
const panes=0x31435b;

function timberCottage(world,smoke,x,z,yaw,id,s=1) {
  const house=place(world.root,x,z,yaw);
  house.scale.setScalar(s);
  world.obstacle(x,z,5.1*s);
  const roof=roofs[id%5];
  box(house,0x908082,0,.12,0,9.6,1.9,8.1);
  box(house,id%3===0?0xf9cb92:linen,0,3.5,0,9,6,7.6);
  for(const d of [-1,1]){
    for(const u of [-4.34,0,4.34]) box(house,oak,u,3.4,d*3.84,.28,6.4,.25);
    for(const h of [1,3.45,6.35]) box(house,beamwood,0,h,d*3.85,9.3,.26,.28);
    for(const h of [1,3.45,6.35]) box(house,oak,4.52*d,h,0,.25,.24,7.7);
    for(let i=0;i<7;i++){
      box(house,roof,d*(i+.5)*.77,10.29-i*.64,0,1.23,.45,9.6).rotation.z=-d*.695;
      if(i<6) box(house,linen,0,6.6+i*.63,0,8.8-i*1.48,.68,7.58);
    }
    beam(house,oak,[0,10.45,4],[d*5.28,6,4],.32,.35);
    for(const h of [2.2,4.95]){
      box(house,panes,2.31*d,h,3.98,1.31,1.73,.21);
      box(house,0xffc96b,2.31*d,h,4.1,.94,1.39,.08);
      box(house,oak,2.31*d,h,4.16,.12,1.47,.08);
      box(house,oak,2.31*d,h+.12,4.16,1.22,.13,.08);
      box(house,oak,2.31*d,h-.9,4.12,2,.21,.56);
      for(const j of [-1,1]){
        box(house,roof,2.31*d+j*.89,h,3.99,.37,1.6,.14);
        box(house,panes,4.56*d,h,j*1.8,.2,1.7,1.46);
        box(house,0xffc673,4.68*d,h,j*1.8,.07,1.36,1.1);
        box(house,oak,4.74*d,h,j*1.8,.08,1.37,.1);
      }
    }
    box(house,beamwood,d*2.32,4,4.32,2,.46,.41);
    for(let j=0;j<6;j++) gem(house,j%2?0xf75065:0x609739,d*2.32+(j-2.5)*.3,4.32,4.36,.28);
  }
  box(house,oak,0,8,3.82,.24,4.4,.24);
  box(house,oak,0,10.72,0,.52,.42,10);
  box(house,oak,0,1.62,4,2.12,3.24,.35);
  box(house,0x397d80,0,1.48,4.21,1.61,2.95,.19);
  gem(house,0xffb842,.54,1.5,4.39,.14);
  box(house,roof,0,3.5,4.57,3,.22,1.5).rotation.x=.29;
  box(house,0x98808a,0,.16,4.44,2.8,.34,1.38);
  ring(house,oak,0,7.74,3.97,.72,.16,10);
  tube(house,0xf9a843,0,7.74,4,.6,.6,.12).rotation.x=1.57;
  box(house,brick,2.6,9,-1.4,1.34,4.3,1.29);
  box(house,0x663e3c,2.6,11.24,-1.4,1.6,.42,1.58);
  smoke.push(house.localToWorld(house.position.clone().set(2.6,11.45,-1.4)));
}

function marketCanopy(world,x,z,a,color) {
  const stall=place(world.root,x,z,a);
  for(const i of [-1,1]) for(const j of [-1,1])
    box(stall,oak,i*2.65,1.73,j*1.48,.18,3.74,.18);
  box(stall,beamwood,0,.64,0,5.8,1.22,2.7);
  box(stall,oak,0,1.25,0,6,.2,3);
  for(let j=-4;j<=4;j++){
    const tint=j%2?linen:color;
    for(const d of [-1,1]){
      box(stall,tint,j*.74,3.92,d, .75,.13,2.32).rotation.x=.47*d;
      box(stall,tint,j*.74,3.25,2*d,.75,.5,.12);
      shape(stall,rockGeo,tint,j*.74,3.01,2*d,.44,.28,.09);
    }
    for(let k=0;k<3;k++) gem(stall,[0xef4923,0xffb328,0x89b629][k],j*.57,1.51,k*.61-.4,.32);
  }
  world.obstacle(x,z,2.55);
}
function fountain(world) {
  const g=place(world.root,-41,82);
  world.obstacle(-41,82,2.7);
  tube(g,0xb8a6a0,0,.48,0,2.66,2.96,.88,12);
  tube(g,0x4aded6,0,.95,0,2.34,2.34,.15,12);
  tube(g,0xe3cbac,0,1.58,0,.38,.75,1.66);
  tube(g,0xf1dec1,0,2.53,0,1.35,.6,.58);
  tube(g,0x85eee3,0,2.82,0,1.17,1.18,.1);
  gem(g,0xef9e33,0,3.19,0,.36,.71,.36);
  for(let i=0;i<8;i++) {
    const a=i*TAU/8;
    beam(g,0x9af3ee,[Math.cos(a)*1.3,2.81,Math.sin(a)*1.3],[Math.cos(a)*1.75,.95,Math.sin(a)*1.75],.1);
  }
}
function stringOfFlags(g,start,end,count) {
  let last=start;
  for(let j=1;j<=count;j++){
    const t=j/count;
    const p=start.map((v,i)=>v+(end[i]-v)*t-(i===1?Math.sin(t*Math.PI)*1.33:0));
    beam(g,oak,last,p,.045);
    if(j<count) tube(g,[0xf1493c,0xffbc2c,0x1aa6a5,linen][j%4],p[0],p[1]-.52,p[2],.56,.018,1.05,3).rotation.y=.48;
    last=p;
  }
}
export function buildBellflower(world) {
  const smoke=[];
  const houses=[
    [-56,78,1.38,0,1.15],[-59,66,1.12,1,.96],[-47,92,2.47,2,1],
    [-30,63,-.42,0,1.13],[-16,67,-.67,3,.94],[-3,67,-.33,2,1.1],
    [-7,96,-2.4,4,1.05],[7,95,-2.91,1,.95],[-40,106,2.8,3,.85],
    [-63,92,2.1,4,1.17],[-66,48,.68,2,.8],[-11,47,.14,4,1]
  ];
  houses.forEach(args=>timberCottage(world,smoke,...args));
  const groundSquare=place(world.root,-34,79);
  tube(groundSquare,0xeabd86,0,.055,0,13.4,13.5,.14,18);
  layMarketStones(groundSquare);
  appleCart(world);
  for(let i=0;i<18;i++){
    const arch=group(groundSquare);
    arch.rotation.y=i*TAU/18;
    box(arch,0xd8a675,0,.12,12.6,4.15,.06,.62);
  }
  marketCanopy(world,-43.1,74,1.13,0xde3545);
  marketCanopy(world,-28,72,-.59,0x168fa2);
  marketCanopy(world,-23,86,-2,0xed7d2d);
  fountain(world);
  stringOfFlags(world.root,[-54,14,75],[-29,14,65],18);
  stringOfFlags(world.root,[-30,14,65],[-4,13,68],17);
  stringOfFlags(world.root,[-55,13,77],[-45,14,94],13);
  const barn=place(world.root,-15,99,Math.PI);
  box(barn,0x9a4733,0,2,0,10,4,6);
  box(barn,0x513137,0,1.88,3.13,7.5,3.76,.25);
  for(const d of [-1,1]){
    box(barn,0x3c6574,0,4.86,d*1.95,11,.38,4.92).rotation.x=.52*d;
    box(barn,linen,d*3.99,2,3.25,.41,4,.35);
  }
  world.obstacle(-15,99,4.7);
  return smoke;
}

// Three concentric courses leave a warm stone border between the market stalls.
function layMarketStones(plaza) {
  for(let n=0;n<8;n++) {
    const radius=1.41+n*1.51, count=Math.round(radius*TAU/1.68);
    for(let i=0;i<count;i++) {
      const slab=group(plaza);
      slab.rotation.y=TAU*(i+(n%2)*.5)/count;
      const tone=[0xe3b47d,0xefc68f,0xf1c287,0xe7bb8b,0xeec08f][(i+7*n)%5];
      box(slab,tone,0,.127,radius,1.59,.032,1.44);
    }
  }
}
function appleCart(world) {
  const wagon=place(world.root,-35,70,.14);
  world.obstacle(-35,70,1.15);
  box(wagon,oak,0,.78,0,2.84,.23,1.62);
  for(const d of [-1,1]) {
    box(wagon,beamwood,0,1.06,d*.75,2.89,.39,.16);
    box(wagon,beamwood,d*1.37,1.05,0,.13,.39,1.51);
    ring(wagon,oak,0,.694,.91*d,.642,.095,12);
    for(let j=0;j<4;j++)box(wagon,oak,0,.694,.91*d,.052,1.24,.06).rotation.z=j*.7854;
    gem(wagon,brick,0,.694,.96*d,.143);
  }
  for(let i=0;i<24;i++)gem(wagon,i%3?0xe52a2f:0xc5d733,(i%6-2.5)*.406,1.27+.12*Math.sin(i),((i/6|0)-1.5)*.32,.236);
}
