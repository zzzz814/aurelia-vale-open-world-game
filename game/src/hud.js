import * as T from 'three';
import {stops,distance,clamp,viewpoints} from './atlas.js';
import {surveyIsland} from './cartography.js';
import {gold,ivory,ink,cyan,serif,sans,track,label,disk,poly,diamond,plate,sun,shard,inset,questMarker,viewpoint} from './insignia.js';

const pad=v=>String(Math.floor(v)).padStart(2,'0');
const duration=seconds=>pad(seconds/60)+':'+pad(seconds%60);
const clock=hour=>pad(hour)+':'+pad((hour%1)*60);
const glass='#102535ea';
function drawQuestPanel(c,player,x,y) {
  const {step,position}=player,stop=stops[step];
  c.save();c.translate(x,y);
  inset(c,0,0,330,178);
  sun(c,35,32,1.23);
  label(c,'Aurelia Vale',67,32,31,ivory,'left',serif);
  poly(c,[20,59,310,59],null,'#d4a9619c',1.2);
  diamond(c,306,59,3.6,gold);
  track(c,'THE SUNKEN CROWN ROUTE',20,80,12.4,1.32,gold);
  label(c,stop?.task??'The crown rises',20,106,21);
  label(c,stop?.place??'All six deliveries complete',21,131,16,cyan);
  if(stop)label(c,Math.ceil(distance(position,stop))+' m',308,131,17,gold,'right');
  for(let j=0;j<6;j++){
    const x=20+j*49;
    plate(c,x,151,42,6,3,j<step?cyan:j===step?gold:'#52636a');
    if(j===step)diamond(c,x+21,154,5,gold);
  }
  c.restore();
}
function keycap(c,key,x,y,w) {
  plate(c,x,y-12,w,24,5,'#fff3ce');
  label(c,key,x+w/2,y+1,12,ink,'center',sans,800);
}
const statusWidth=shot=>shot?244:334;
function drawStamina(c,player,width,y) {
  const w=Math.min(220,width-1052),x=(width-w)/2;
  const color=player.exhausted?'#ff9274':player.stamina<.3?gold:cyan;
  plate(c,x,y-20,w,40,12,glass,'#ffe09977');
  track(c,player.exhausted?'RECOVERING':'STAMINA',width/2,y-6,11,1.6,ivory,'center');
  const length=w-28,fill=length*player.stamina;
  plate(c,x+14,y+5,length,6,3,'#45606b');
  if(fill>0)plate(c,x+14,y+5,fill,6,3,color);
}
function drawInstruments(c,player,width,height,muted) {
  const x=26,y=height-46;
  plate(c,x,y-23,player.mode==='boat'?399:486,46,12,glass,'#ffe09977');
  let u=x+14;
  const controls=[['WASD','Move',53],['SHIFT',player.mode==='horse'?'Gallop':'Sprint',51],['E','Talk',24],['F',player.mode==='foot'?'Ride':player.mode==='boat'?'Leave':'Dismount',24]];
  for(const [key,task,w] of controls) {
    if(key==='SHIFT'&&player.mode==='boat')continue;
    keycap(c,key,u,y,w);
    label(c,task,u+w+8,y+1,14,ivory);
    u+=w+([53,51].includes(w)?69:key==='E'?57:78);
  }
  const w=statusWidth(player.shot),left=width-26-w;
  plate(c,left,y-23,w,46,12,glass,'#ffe09977');
  sun(c,left+24,y,.79);
  label(c,clock(player.hour),left+45,y+1,18,ivory);
  poly(c,[left+112,y-12,left+112,y+12],null,'#ffe1a88a',1);
  shard(c,left+139,y,1);
  label(c,String(player.collected.size),left+162,y+1,21,gold);
  label(c,'/ 24',left+227,y+1,16,ivory,'right');
  if(!player.shot){
    poly(c,[left+242,y-12,left+242,y+12],null,'#ffe1a88a',1);
    viewpoint(c,left+266,y);
    label(c,player.discovered.size+' / '+viewpoints.length,left+319,y+1,16,cyan,'right');
    if(player.mode!=='boat')drawStamina(c,player,width,y);
  }
  const speaker=left-35;
  disk(c,speaker,y,21,glass,'#ffe09977',1.3);
  poly(c,[speaker-10,y-4,speaker-6,y-4,speaker,y-9,speaker,y+9,speaker-6,y+4,speaker-10,y+4],ivory);
  if(muted) {
    for(const d of [-1,1])poly(c,[speaker+4,y+4*d,speaker+12,y-4*d],null,gold,2.1);
  }else for(const radius of [6,11]) {
    c.beginPath();c.arc(speaker,y,radius,-.85,.85);c.strokeStyle=gold;c.lineWidth=1.9;c.stroke();
  }
}
function lines(c,str,x,y,w,size) {
  c.font='500 '+size+'px '+sans;
  let line='';
  for(const word of str.split(' ')){
    const next=(line?line+' ':'')+word;
    if(c.measureText(next).width>w){
      label(c,line,x,y,size,ivory,'left',sans,500);
      line=word;y+=size*1.38;
    }else line=next;
  }
  label(c,line,x,y,size,ivory,'left',sans,500);
}
function dialogueCard(c,player,width,height) {
  const {dialogue}=player;
  const x=width-484,y=height-233;
  inset(c,x,y,457,145);
  diamond(c,x+25,y+29,6,gold);
  label(c,dialogue.speaker,x+42,y+29,22,gold,'left',serif);
  label(c,dialogue.role,x+427,y+29,14,cyan,'right');
  lines(c,dialogue.line,x+23,y+65,406,17);
  if(stops[player.step]&&distance(stops[player.step],player.position)<5.4){
    keycap(c,'E',x+24,y+117,25);
    label(c,player.step===0?'Accept dispatch':player.step===5?'Restore the seal':'Deliver parcel',x+61,y+118,14,gold);
  }
}
function locationPins(c,player,quest,camera,t,width,height) {
  const v=new T.Vector3();
  function project(p,offset) {
    v.copy(p);v.y+=offset;v.project(camera);
    return {x:(1+v.x)*width/2,y:(1-v.y)*height/2,visible:v.z<1&&v.z>0&&Math.abs(v.x)<.96};
  }
  const target=stops[player.step];
  if(target) {
    const dist=distance(target,player.position);
    const p=project(quest.people[player.step].root.position,dist>16?Math.min(33,dist*.34):3.45);
    if(dist>16&&p.visible){
      const y=clamp(p.y,63,height-114);
      questMarker(c,p.x,y+3*Math.sin(t*2),18);
      const tag=Math.ceil(dist)+' m';
      plate(c,p.x-33,y+27,66,24,6,glass,'#efd88c');
      label(c,tag,p.x,y+40,14,gold,'center');
    }else if(!p.visible){
      const a=Math.atan2(target.x-player.position.x,player.position.z-target.z)+camera.rotation.y;
      const d=Math.sin(a)<0?-1:1;
      questMarker(c,width*.5+d*(width*.5-40),height*.5,14);
    }
  }
  quest.people.forEach(({root},j)=>{
    const d=distance(player.position,root.position);
    if(d>21||j===player.step&&d>16)return;
    const {x,y,visible}=project(root.position,2.96);
    if(!visible||y<8)return;
    const name=stops[j].name;
    c.font='bold 17px '+sans;
    const w=c.measureText(name).width+32;
    plate(c,x-w/2,y-22,w,32,9,glass,gold,1.5);
    label(c,name,x,y-5,17,ivory,'center');
    if(j>=player.step)questMarker(c,x,y-57+4*Math.sin(t*2),20);
  });
  for(const g of quest.sunstones) {
    if(!g.visible||distance(g.position,player.position)>48)continue;
    const {x,y,visible}=project(g.position,0);
    if(!visible)continue;
    const r=clamp(540/g.position.distanceTo(camera.position),10,75);
    const halo=c.createRadialGradient(x,y,0,x,y,r);
    halo.addColorStop(0,'#ffffa4bb');halo.addColorStop(.48,'#ffcd2c55');halo.addColorStop(1,'#fff03800');
    disk(c,x,y,r,halo);
    for(let i=0;i<5;i++){
      const u=x+Math.sin(t*1.54+i*6.8)*r*.78, v=y+(i-2)*r*.39;
      diamond(c,u,v,(1+Math.sin(i+t*2))*.061*r,'#fffec6');
    }
  }
}
function prompt(c,text,x,y) {
  c.font='bold 16px '+sans;
  const w=c.measureText(text).width+44;
  plate(c,x-w/2,y-19,w,38,8,glass,'#ffcf77');
  label(c,text,x,y+1,16,ivory,'center');
}

export function createHUD(canvas,groves,soundButton,shot) {
  const chart=surveyIsland(groves);
  const c=canvas.getContext('2d');
  let width,height;
  function resize(w,h,dpr) {
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    const scale=Math.min(w/1180,h/690,Math.max(1,w/1500));
    width=w/scale;height=h/scale;
    soundButton.style.setProperty('--mute-size',42*scale+'px');
    soundButton.style.setProperty('--mute-right',(40+statusWidth(shot))*scale+'px');
    soundButton.style.setProperty('--mute-bottom',25*scale+'px');
    c.setTransform(scale*dpr,0,0,scale*dpr,0,0);
    c.lineCap='round';c.lineJoin='round';
  }
  function paint(player,quest,camera,t,screen,notice) {
    c.clearRect(0,0,width,height);
    if(screen==='map'){chart.worldMap(c,player,width,height,t);return;}
    if(screen==='title')return;
    locationPins(c,player,quest,camera,t,width,height);
    drawQuestPanel(c,player,26,24);
    chart.compass(c,player,width-142,142);
    drawInstruments(c,player,width,height,soundButton.classList.contains('silent'));
    const close=stops[player.step]&&distance(stops[player.step],player.position)<5.4;
    if(player.dialogue)dialogueCard(c,player,width,height);
    else if(close)prompt(c,'E    Speak to '+stops[player.step].name,width/2,height-105);
    else if(player.mode==='foot'){
      if(distance(player.position,player.horse)<4.8)prompt(c,'F    Ride Bracken',width/2,height-105);
      else if(distance(player.position,player.boat)<6)prompt(c,'F    Board sailboat',width/2,height-105);
    }
    if(notice)prompt(c,notice,width/2,55);

  }
  return {paint,resize,duration};
}
