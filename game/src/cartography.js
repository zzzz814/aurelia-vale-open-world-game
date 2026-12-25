import {stops,legs,roads,shards,viewpoints,randomStream} from './atlas.js';
import {ground,coast,desert} from './world-terrain.js';
import {ink,ivory,gold,cyan,serif,sans,inset,plate,disk,poly,label,track,crown,shard,sun,arrow,diamond,viewpoint} from './insignia.js';

function landTint(x,z,h){
  if(h<0){
    if(h>-.96)return 0x6fdbcc;
    if(h>-3)return 0x369ea2;
    if(coast(x,z)>-1)return 0x197e94;
    if(coast(x,z)>-6)return 0x1c6676;
    if(coast(x,z)>-14)return 0x164859;
    return 0x123649;
  }
  if(h<1.74)return 0xffdf98;
  if(desert(x,z)>.28)return h>9?0xe3a658:0xf1c879;
  if(h>70)return 0xf1f5ed;
  if(h>54)return 0xa5b8b5;
  if(h>34)return 0x789486;
  if(h>21)return 0x80a76c;
  if(h>13)return 0x96b961;
  if(h>7)return 0xb1c96c;
  return 0x9ec267;
}
const chartRadius=328;
function drawRelief(groves) {
  const canvas=document.createElement('canvas');
  const n=chartRadius*3;
  canvas.width=canvas.height=n;
  const c=canvas.getContext('2d');
  const pixels=c.createImageData(n,n),rng=randomStream(24);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=(i-n/2)/1.5,z=(j-n/2)/1.5,h=ground(x,z);
    const tint=landTint(x,z,h),relief=(h-ground(x-1,z-1));
    const shade=(h>0?Math.min(1.21,Math.max(.69,1+relief*.102)):1)+rng()*.051-.025;
    const k=(j*n+i)*4;
    pixels.data[k]=(tint>>16)*shade;
    pixels.data[k+1]=((tint>>8)&255)*shade;
    pixels.data[k+2]=(tint&255)*shade;
    pixels.data[k+3]=255;
  }
  c.putImageData(pixels,0,0);
  c.translate(n/2,n/2);c.scale(1.5,1.5);
  for(let j=0;j<650;j++){
    const x=rng()*622-311,z=rng()*626-313;
    if(ground(x,z)>-1)continue;
    poly(c,[x-4,z,x-1,z-1,x+1,z,x+4,z-1],null,'#94dfdb77',.95);
  }
  for(const {x,z,s,conifer} of groves) {
    if(!conifer)disk(c,x,z,2.44*s,'#61944a','#527f45',.73);
    else{
      const w=2.74*s;
      poly(c,[x,z-2*w,x-w,z+w,x+w,z+w],'#296449','#578552',.56);
      poly(c,[x,z-2*w,x-w,z+w,x,z],'#609853');
    }
  }
  for(let j=0;j<66;j++){
    const x=rng()*345-166,z=-rng()*171-76;
    const y=ground(x,z);
    if(y<42)continue;
    const w=rng()*8+5;
    poly(c,[x-w,z,x,z-w*1.5,x+w,z],'#73888c','#556e71',.74);
    poly(c,[x-w,z,x,z-w*1.5,x+1,z-w*.34],'#adbcb3');
    poly(c,[x-w*.57,z-w*.69,x,z-w*1.5,x+w*.63,z-w*.56,x+1,z-w*.85,x-1,z-w*.55],'#f4f2da');
  }
  for(let i=0;i<32;i++) {
    const x=-179+rng()*148-73,z=119+rng()*74;
    if(desert(x,z)>.33&&coast(x,z)>12)poly(c,[x-8,z+3,x,z-3,x+9,z+3,x,z],'#bd7e4caa');
  }
  for(let j=0;j<6;j++)plate(c,-130,26+j*3,37,2.4,.5,'#e8ae41');
  c.lineCap='round';c.lineJoin='round';
  for(const [w,color] of [[4.9,'#795336'],[3.1,'#ffe1a2']]){
    for(const {line} of roads){
      c.beginPath();
      for(const p of line)c.lineTo(p.x,p.z);
      c.lineWidth=w;c.strokeStyle=color;c.stroke();
    }
  }
  for(let j=0;j<14;j++)plate(c,-59,-51+j*3.1,8,2.55,.3,'#b6784d','#6d4b38',.68);
  return canvas;
}

function marker(c,i,x,y,r,active,done) {
  c.save();c.translate(x,y);c.scale(r/18,r/18);
  disk(c,0,2,19.7,'#102a3a7a');
  disk(c,0,0,18.6,active?'#e59927':done?'#227e77':ink,ink,2.8);
  disk(c,0,0,17.4,null,active?'#fff4b0':gold,1.65);
  const p=active?ink:ivory;
  if(i===0){
    poly(c,[-12,-1,0,-11,12,-1,9,-1,9,9,-9,9,-9,-1],p);
    plate(c,-2,2,4,8,0,active?gold:ink);
  }else if(i===1){
    poly(c,[-6,10,-3,-5,3,-5,6,10],p);
    plate(c,-4,-9,8,3,0,p);
    for(const d of [-1,1])poly(c,[6*d,-7,13*d,-10,13*d,-4],p);
  }else if(i===2){
    poly(c,[-6,11,-2,1,2,1,6,11],p);
    for(let k=0;k<4;k++){c.rotate(Math.PI/2);poly(c,[0,0,-3,-9,0,-13,2,-11],p);}
  }else if(i===3){
    for(let j=-1;j<=1;j++)plate(c,j*6-1.56,-5,3.12,13,0,p);
    poly(c,[-11,-6,0,-12,11,-6],p);plate(c,-11,8,22,2,0,p);
  }else if(i===4){
    plate(c,-10,-5,20,14,0,p);
    for(let j=-1;j<=1;j++)plate(c,j*8-2,j?-10:-12,4,8,0,p);
    plate(c,-2,2,4,8,1,ink);
  }else crown(c,0,1,.82,p);
  c.restore();
}

function highlightTrail(c,paths,color,w) {
  c.beginPath();
  for(const line of paths){
    c.moveTo(line[0].x,line[0].z);
    for(const p of line)c.lineTo(p.x,p.z);
  }
  c.strokeStyle=color;c.lineWidth=w;c.stroke();
}
function legendRose(c,x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);
  disk(c,0,0,39,null,'#d9bf78aa',1);
  disk(c,0,0,33,null,'#d9bf78aa',1);
  for(let i=0;i<8;i++){
    const h=i%2?30:48;
    poly(c,[-6,0,0,-h,6,0],i===0?gold:ivory);
    poly(c,[0,0,0,-h,6,0],'#a77b3f');
    c.rotate(Math.PI/4);
  }
  for(const [j,k] of ['N','E','S','W'].entries()){
    label(c,k,Math.sin(j*Math.PI/2)*57,-Math.cos(j*Math.PI/2)*57,14,gold,'center',serif);
  }
  disk(c,0,0,6,ink,gold,2);c.restore();
}
const anchors=[[0,34],[0,34],[-5,-35],[-19,34],[-21,-34],[34,-33]];
const viewAnchors=[[0,42],[90,32],[-19,72],[91,-13],[-19,43],[-88,-5],[7,-64],[107,12]];
export function surveyIsland(groves) {
  const chart=drawRelief(groves);
  function plot(c,player,scale,full,time=0) {
    const {step,position}=player;
    const u=1/scale;
    c.lineCap='round';c.lineJoin='round';
    c.drawImage(chart,-chartRadius,-chartRadius,2*chartRadius,2*chartRadius);
    const path=full?legs:legs.slice(step,step+1);
    highlightTrail(c,path,'#704121',5*u);
    c.setLineDash([6*u,6*u]);
    highlightTrail(c,path,'#ffdd42',3.6*u);
    c.setLineDash([]);
    for(let j=0;j<shards.length;j++){
      const p=shards[j];
      if(player.collected.has(j))continue;
      diamond(c,p.x,p.z,(full?4.8:3.2)*u,'#fff98d','#784c0d',1.4*u);
    }
    c.save();c.scale(u,u);
    if(full) {
      label(c,'Azuremere',78*scale,-20*scale,18,'#c4fffa','center',serif,700,'#186477');
      label(c,'Saffron Dunes',-163*scale,136*scale,17,'#673e29','center',serif,700,'#fed68c');
      label(c,'Cedar Bridge',-116*scale,-40*scale,13,ivory,'center',sans,700,ink);
      track(c,'S O U T H   S E A',46*scale,300*scale,12,2,'#76b5c5','center',serif);
      for(const i of player.discovered){
        const {name,x,z}=viewpoints[i], [dx,dy]=viewAnchors[i];
        const px=x*scale,py=z*scale,lx=px+dx,ly=py+dy;
        c.font='bold 13px '+sans;
        const w=c.measureText(name).width+39;
        poly(c,[px,py,lx,ly],null,ink,3);
        poly(c,[px,py,lx,ly],null,cyan,1.3);
        disk(c,px,py,4,cyan,ink,1.6);
        plate(c,lx-w/2,ly-11,w,22,7,ink,cyan);
        viewpoint(c,lx-w/2+13,ly,.72);
        label(c,name,lx+10,ly+.5,13,ivory,'center');
      }
    }else if(!player.composed){
      // Nearby, uncharted views give explorers a hint without revealing the atlas.
      viewpoints.forEach(({x,z},i)=>{
        if(!player.discovered.has(i)&&Math.hypot(position.x-x,position.z-z)<76)
          viewpoint(c,x*scale,z*scale,.6);
      });
    }
    for(let i=0;i<stops.length;i++){
      const p=stops[i],x=p.x*scale,y=p.z*scale;
      if(i===step)disk(c,x,y,full?24+2*Math.sin(time*3):15,'#ffdc4d77','#fff891',2);
      marker(c,i,x,y,full?17:9,i===step,i<step);
      if(full){
        const [dx,dy]=anchors[i];
        c.font='bold 16px '+sans;
        const w=c.measureText(p.place).width+19;
        plate(c,x+dx-w/2,y+dy-12,w,24,5,ink,i===step?gold:'#e1c08377',1.5);
        label(c,p.place,x+dx,y+dy+.4,16,i===step?gold:ivory,'center');
      }
    }
    for(const [key,glyph] of [['horse','H'],['boat','S']]){
      if(player.mode===key)continue;
      const p=player[key];
      disk(c,p.x*scale,p.z*scale,7.4,ink,cyan,1);
      label(c,glyph,p.x*scale,p.z*scale,10,cyan,'center');
    }
    arrow(c,position.x*scale,position.z*scale,player.yaw,full?1.12:.88);
    c.restore();
  }
  function compass(c,player,x,y){
    disk(c,x,y+4,108,'#11203363');
    disk(c,x,y,105,ink,ink,2.7);
    disk(c,x,y,101,null,gold,2);
    c.save();disk(c,x,y,93,ink);c.clip();
    c.translate(x,y);
    const s=.732;
    c.scale(s,s);
    c.translate(-player.position.x,-player.position.z);
    plot(c,player,s,false);
    c.restore();
    disk(c,x,y,93,null,'#ffdc8a',1.2);
    for(let i=0;i<40;i++){
      const a=i*Math.PI/20,s=Math.sin(a),d=Math.cos(a),r=i%5?97:94;
      poly(c,[x+s*r,y-d*r,x+s*100,y-d*100],null,i%5?'#edd79f91':gold,1.7);
    }
    disk(c,x,y-98,13,ink,gold,1.5);
    label(c,'N',x,y-97,15,gold,'center',serif);
    plate(c,x-42,y+88,84,26,7,ink,gold);
    label(c,'M   MAP',x,y+102,13,ivory,'center');
    const target=stops[player.step];
    if(target){
      const dx=(target.x-player.position.x)*.732,dz=(target.z-player.position.z)*.732,r=Math.hypot(dx,dz);
      if(r>89)diamond(c,x+dx*89/r,y+dz*89/r,8,gold,ink,2);
    }
  }
  function worldMap(c,player,width,height,time) {
    plate(c,0,0,width,height,0,'#061927ab');
    c.save();c.translate(width/2,height/2);
    const scale=Math.min((width-42)/1172,(height-30)/710);
    c.scale(scale,scale);
    inset(c,-586,-355,1172,710);
    c.save();plate(c,-214,-342,787,684,8,'#123649');c.clip();
    c.translate(173,0);
    c.scale(1.07,1.07);plot(c,player,1.07,true,time);
    c.restore();
    for(let j=0;j<8;j++) {
      const x=-169+100*j;
      label(c,'ABCDEFGH'[j],x,-327,11,'#94b6b2','center');
    }
    legendRose(c,479,-233,.94);
    plate(c,-201,283,136,45,9,'#0d2531b3');
    poly(c,[-184,303,-184,309,-80,309,-80,303],null,ivory,2);
    label(c,'100 m',-132,295,13,ivory,'center');
    plate(c,415,284,137,38,9,ink,'#d4b97d',1);
    label(c,'M    CLOSE',483,304,14,ivory,'center');
    poly(c,[-219,-333,-219,333],null,'#d7ad68',1.3);
    sun(c,-536,-295,1.34);
    track(c,'ROYAL COURIER',-495,-295,13,3,gold);
    label(c,'Aurelia Vale',-553,-232,45,ivory,'left',serif);
    track(c,'WORLD MAP',-550,-187,14,4,cyan);
    poly(c,[-549,-156,-252,-156],null,'#b79257',1.2);
    diamond(c,-405,-156,4,gold);
    label(c,'The Sunken Crown Route',-551,-119,21,gold,'left',serif);
    stops.forEach((p,i)=>{
      const y=-72+i*45,active=player.step===i;
      if(active)plate(c,-560,y-21,315,42,8,'#375054','#dba752');
      if(i!==5)poly(c,[-533,y,-533,y+45],null,'#ffd67f6e',2);
      marker(c,i,-533,y,13,active,i<player.step);
      label(c,p.place,-505,y+1,18,active?gold:ivory);
      label(c,i<player.step?'DONE':'0'+(i+1),-262,y+1,13,i<player.step?cyan:gold,'right');
    });
    poly(c,[-549,196,-252,196],null,'#b79257',1.2);
    shard(c,-535,221,.82);
    label(c,'Sun shards',-508,221,17);
    label(c,player.collected.size+' / 24',-261,221,17,gold,'right');
    viewpoint(c,-535,254);
    label(c,'Vale discoveries',-508,254,17);
    label(c,player.discovered.size+' / '+viewpoints.length,-261,254,17,cyan,'right');
    arrow(c,-535,287,.15,.68);
    label(c,'Your position',-508,287,16,cyan);
    label(c,'H   Horse      S   Sailboat',-545,318,14,'#b4cacc');
    c.restore();
  }
  return {compass,worldMap};
}
