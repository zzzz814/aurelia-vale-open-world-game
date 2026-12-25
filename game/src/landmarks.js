import * as T from 'three';
import {box,beam,group,gem,tube,place,ring,lit,shape,rockGeo} from './low-poly.js';
import {TAU,deckHeight} from './atlas.js';

const red=0xd23833, gold=0xffb733,blue=0x1f456e,oak=0x643839,cream=0xffeed0,stone=0xc6babe;

function tidewatch(world) {
  const g=place(world.root,72,69);
  world.obstacle(72,69,4.8);
  tube(g,0x677382,0,-.5,0,5.2,6.4,7);
  for(let i=0;i<6;i++){
    const r=4.93-.36*i;
    tube(g,i%2?red:cream,0,5.6+i*5.2,0,r-.36,r,5.24,16);
    box(g,blue,0,5.5+i*5.2,r-.21,1,2,.31);
  }
  for(const h of [34.3,35.7,39.5]) tube(g,blue,0,h,0,4.39,4.32,.53,16);
  tube(g,0xffb332,0,37.4,0,2.9,2.9,4,12);
  tube(world.scene,lit(0xfff39e),72,g.position.y+37.58,69,2.98,2.98,2.8,12);
  for(let i=0;i<12;i++){
    const a=i*TAU/12;
    box(g,blue,3*Math.cos(a),37.5,3*Math.sin(a),.28,4.5,.28);
  }
  tube(g,red,0,41.33,0,.4,4.6,3.4,16);
  tube(g,blue,0,44,0,.11,.26,2.5);
  gem(g,gold,0,45.38,0,.48);
}
function honeywind(world) {
  const g=place(world.root,-78,10,.39);
  world.obstacle(-78,10,5.9);
  tube(g,cream,0,9,0,4.15,6.12,19,12);
  tube(g,oak,0,19,0,5,5.3,1.5,12);
  tube(g,red,0,23.7,0,.4,5.8,8.4,12);
  tube(g,oak,0,6.7,0,7.6,7.32,.6,16);
  ring(g,oak,0,8.1,0,7,.13).rotation.x=Math.PI/2;
  for(let i=0;i<16;i++){
    const h=group(g);h.rotation.y=i*TAU/16;
    box(h,oak,0,7.33,7,.19,1.68,.19);
    if(i%2) box(h,blue,0,10,5.13,1.31,2.2,.34);
  }
  const pivot=place(world.scene,-78,10,.39);
  const mill=group(pivot,0,18,6.8);
  tube(mill,oak,0,0,-2,1.23,1.19,5).rotation.x=Math.PI/2;
  gem(mill,gold,0,0,.76,1);
  for(let i=0;i<4;i++){
    const sail=group(mill);sail.rotation.z=i*TAU/4;
    box(sail,oak,0,7.83,0,.41,16,.44);
    box(sail,cream,1.51,9.8,0,2.81,11.8,.19);
    box(sail,red,1.51,14.4,.16,2.84,.86,.16);
    for(let j=0;j<6;j++) box(sail,oak,1.5,4+j*2.33,.2,3.3,.16,.21);
  }
  return mill;
}
function swallowtail(g,x,y,z,size) {
  const pole=group(g,x,y,z);pole.scale.setScalar(size);
  box(pole,oak,0,2.7,0,.14,6,.14);
  gem(pole,gold,0,5.96,0,.29);
  for(let i=0;i<8;i++){
    box(pole,red,i*.61+.4,4.35+.25*Math.cos(i*.68),Math.sin(i*.8)*.34,.71,2.2-i*.17,.34);
  }
}
function highsunKeep(world) {
  const keep=place(world.root,-55,-121);
  function turret(x,z,r,h,roof) {
    const p=group(keep,x,0,z);
    world.obstacle(-55+x,-121+z,r);
    tube(p,stone,0,h/2-2,0,r*.94,r,h+4,12);
    tube(p,0x887d93,0,h-2,0,r*1.15,r,.92,12);
    tube(p,cream,0,h-.6,0,r*1.13,r*1.13,2.42,12);
    tube(p,0x907f8c,0,2,0,r,r*1.22,5,12);
    for(let i=0;i<12;i++){
      const b=group(p);b.rotation.y=i*TAU/12;
      box(b,stone,0,h+1,r,r*.32,2.18,1.04);
      if(i%2===0) for(let j=0;j<2;j++) box(b,0x353958,0,h-6.2-j*6,r*.96,1.1,3.52,.2);
    }
    if(roof) {
      tube(p,blue,0,h+1.75*r,0,.16,r*1.32,3.56*r,12);
      tube(p,0x347bb0,0,h+1.44*r,0,.59*r,.75*r,1.62,12);
      gem(p,gold,0,h+r*3.43,0,.74,1.3,.74);
      swallowtail(p,0,h+r*3.48,0,1.34);
    }
  }
  for(const x of [-1,1]){
    turret(x*22,14,5.55,22,true);turret(x*20,-13,5.1,31,true);
    turret(x*7.6,19,4.17,18,false);
    box(keep,stone,x*15,6,16,15,14.5,4.3);
    box(keep,stone,x*21,6,0,4.3,14,29);
    box(keep,red,x*7.6,11,23.26,3.03,9,.19);
    box(keep,gold,x*7.6,11,23.49,1.69,1.69,.19).rotation.z=Math.PI/4;
    for(let j=0;j<6;j++) box(keep,cream,x*(9+j*2.34),13.8,16,1.51,1.84,3.8);
    for(let j=0;j<4;j++) world.obstacle(-55+21*x,-132+j*7,4);
    world.obstacle(-55+x*15,-105,5.2);
  }
  box(keep,stone,0,11,19,10,6,4.5);
  box(keep,oak,0,4,19,9,9,1);
  for(let j=-4;j<=4;j++) box(keep,0x392539,j,4,19.64,.22,9,.34);
  world.obstacle(-55,-102,4);
  box(keep,0xdfcbb7,0,10,0,28,22,22);
  box(keep,blue,0,22,0,29,3,23);
  world.obstacle(-55,-121,15);
  turret(0,-2,7.15,40,true);turret(-10,6,3.5,30,true);turret(11,2,3.7,34,true);
}
function echoRuins(world) {
  const g=place(world.root,-172,-4);
  for(let i=0;i<12;i++){
    if(i===1||i===2) continue;
    const x=Math.sin(TAU*i/12)*12,z=Math.cos(TAU*i/12)*12;
    const h=[4,8,5,11,15,15,5,7,12,12,8,4][i];
    world.obstacle(x-172,z-4,1.43);
    tube(g,stone,x,.7,z,1.95,2.3,1.6,8);
    for(let j=0;j<h-1;j+=2) tube(g,j%4?0xe1c89e:0xd5bb99,x,j+1.7,z,1.29,1.35,1.96,8);
    tube(g,0xb4ab96,x,h+.21,z,1.75,1.57,1,8);
    if(i===4||i===8) {
      const a=(i+.5)*TAU/12;
      box(g,stone,Math.sin(a)*11.65,h+1.37,Math.cos(a)*11.65,10,1.9,3.1).rotation.y=a;
    }
  }
  ring(g,0x6b928c,0,6,0,5.52,.78,12);
  ring(g,gold,0,6,0,4.71,.19,12);
  shape(g,rockGeo,0x55ead3,0,6,0,1.7,3.4,1.7);
}
function crownShrine(world) {
  const g=place(world.root,46,-201);
  for(let i=0;i<4;i++) tube(g,i%2?gold:cream,0,i*.47,0,9-i,9.5-i,.5,10);
  for(const d of [-1,1]){
    tube(g,blue,5*d,9,0,1,1.86,17,8);
    tube(g,gold,5*d,19,0,.01,1.94,5.5,8);
    world.obstacle(46+d*5,-201,1.6);
  }
  ring(g,gold,0,11,0,6,.46);
  ring(g,cream,0,11,0,5,.23);
  for(let i=-2;i<=2;i++) tube(g,gold,i*1.2,11,0,.05,.84,6-Math.abs(i%2)*2,6);
  tube(g,gold,0,8.6,0,3.2,2.66,1.55);
}
function cedarBridge(world) {
  const g=world.root;
  // The two rows of fabric share a waving surface, pinched in at the fly.
  const cloth=new T.PlaneGeometry(1,1,10,2);
  const silk=new T.MeshLambertMaterial({color:red,side:T.DoubleSide});
  const glass=lit(0xffd47a);
  for(let i=0;i<55;i++){
    const z=-51.6+i*.8,y=deckHeight(z);
    const plank=box(g,[0xb4693f,0xb87546,0xc68651,0xd59054][i%4],-55,y-.2,z,9.54,.4,.79);
    plank.rotation.x=.135*Math.sin((z+30)*Math.PI/44);
    if(i%5!==2)continue;
    for(const d of [-1,1]){
      const x=-55+d*4.46;
      box(g,oak,x,y*.5-1.25,z,.58,y+5.79,.61);
      box(g,0xe2a365,x,y+1.59,z,.74,.18,.72);
      if(i%15===2){
        tube(g,oak,x,y+4.8,z,.042,.081,6.4,8);
        gem(g,gold,x,y+8,z,.105);
        tube(g,blue,x,y+2.88,z,.26,.18,.14,8);
        tube(world.scene,glass,x,y+3.21,z,.22,.185,.55,8);
        for(let j=0;j<4;j++){
          const a=j*TAU/4;
          tube(g,blue,x+.205*Math.cos(a),y+3.21,z+.205*Math.sin(a),.022,.022,.59,5);
        }
        tube(g,blue,x,y+3.63,z,.066,.38,.31,8);
        tube(g,gold,x,y+3.8,z,.087,.087,.068,8);
        const flag=shape(world.scene,cloth,silk,x,y+7.5,z);
        flag.rotation.y=d>0?.28:Math.PI-.28;
      }
      if(i<52)for(const offset of [1.24,.52]){
        beam(g,0x8e4932,[x,y+offset,z],[x,deckHeight(z+4)+offset,z+4],.32);
      }
    }
  }
  for(let i=0;i<10;i++){
    const z=56+i;
    box(g,0xb37340,40,1.42,z,6,.36,.96);
    if(i%3===0)for(const d of [-1,1]) tube(g,oak,40+2.74*d,.34,z,.22,.25,4,7);
  }
  return t=>{
    const {position,uv}=cloth.attributes;
    for(let i=0;i<position.count;i++){
      const u=uv.getX(i),v=uv.getY(i)-.5;
      const wave=u*7-t*3.4;
      position.setXYZ(i,1.32*u-(v===0?.36*u**3:0),
        v*(.68-.19*u)+u*(.065*Math.sin(wave)-.1),.16*u*Math.cos(wave));
    }
    position.needsUpdate=true;
    cloth.computeVertexNormals();
  };
}
export function buildLandmarks(world) {
  tidewatch(world);highsunKeep(world);echoRuins(world);crownShrine(world);
  const flags=cedarBridge(world);
  const mill=honeywind(world);
  return t=>{mill.rotation.z=.67+t*.37;flags(t);};
}
