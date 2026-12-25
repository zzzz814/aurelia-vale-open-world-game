import * as T from 'three';
import {dressCourier,saddleHorse} from './courier.js';
import {group,box,tube,beam,puffCloud} from './low-poly.js';
import {stable,clamp,mix,distance,bridgeDeck,onPier} from './atlas.js';
import {ground,floorAt,coast,lake} from './world-terrain.js';

const blend=(rate,dt)=>1-Math.exp(-rate*dt);
const angleDelta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const smoothTurn=(a,b,t)=>a+t*angleDelta(a,b);
const heading=(x,z)=>Math.atan2(-x,-z);

function hoofDust(scene) {
  const puffs=Array.from({length:8},()=>({age:1}));
  const cloud=puffCloud(scene,0xffd8a1,puffs.length);
  let next=0;
  return {
    step(position,yaw){
      const p=puffs[next],side=next%2?.38:-.38;
      next=(next+1)%puffs.length;
      p.x=position.x+Math.sin(yaw)+side*Math.cos(yaw);
      p.z=position.z+Math.cos(yaw)-side*Math.sin(yaw);
      p.y=floorAt(p.x,p.z)+.14;
      p.age=0;
    },
    update(dt){
      let count=0;
      for(const p of puffs){
        if(p.age>=1)continue;
        const f=p.age;
        cloud.set(count++,p.x+f*.24,p.y+f*.57,p.z,.24+.68*f,.55*(1-f)**2);
        p.age+=dt/.56;
      }
      cloud.update(count);
    }
  };
}

function launchSailboat(scene) {
  const hull=group(scene,39,0,53);
  tube(hull,0xa65231,0,.44,0,1.4,1,1,8).scale.z*=2.36;
  tube(hull,0xffd584,0,.92,0,1.44,1.421,.18,8).scale.z*=2.35;
  tube(hull,0x713934,0,1,0,1.21,1.21,.071,8).scale.z*=2.51;
  box(hull,0x593233,0,4,-.78,.14,6.7,.14);
  beam(hull,0x822f29,[0,7.11,-.78],[0,.94,-3.22],.066);
  for(let i=0;i<16;i++){
    const w=.22+i*.179;
    box(hull,i%7===6?0xe04635:0xffedc9,w*.49,6.74-i*.292,-.74+.16*Math.cos(i*.34),w,.301,.072);
  }
  return hull;
}
const scenes={
  cover:{x:0,z:156,yaw:-.98,mode:'horse',hour:17.45,step:0,view:[-.071,.134,10.6,5.83,-.43,56]},
  map:{x:0,z:156,yaw:-.98,mode:'horse',hour:17.45,step:0,view:[-.071,.134,10.6,5.83,-.43,56]},
  quest:{x:-31.51,z:82.03,yaw:.69,mode:'foot',hour:12.16,step:0,view:[1.017,-.047,5.24,1.62,-1.11,56]},
  ride:{x:-56.55,z:-17,yaw:-.51,mode:'horse',hour:18.46,step:4,view:[-.068,-.179,9.25,2.45,-1.8,69]},
  start:{x:-25,z:94,yaw:.54,mode:'foot',hour:9.15,step:0}
};
export function createTraveler(scene,camera,barriers,shot,sound,notify) {
  const start=scenes[shot]??scenes.start;
  const courier=dressCourier(scene),horse=saddleHorse(scene),boat=launchSailboat(scene);
  const dust=hoofDust(scene);
  horse.root.position.set(stable.x,floorAt(stable.x,stable.z),stable.z);
  horse.root.rotation.y=-1;
  const position=new T.Vector3(start.x,floorAt(start.x,start.z)+.14,start.z);
  const focus=position.clone();
  const [a,p,d,h,side,fov]=start.view??[start.yaw,.285,6.65,3.56,0,54];
  const player={position,horse:horse.root.position,boat:boat.position,mode:start.mode,yaw:start.yaw,
    step:start.step,hour:start.hour,shot,composed:!!start.view,elapsed:0,collected:new Set(),
    discovered:new Set(),stamina:1,exhausted:false};
  let azimuth=a,pitch=p,range=d,velocityY=0,jump=0,timeToStep=0,phase=1.03;
  let cameraHeight=h,offset=side,zoom=1,fovKick=0;
  const velocity=new T.Vector3();
  camera.fov=fov;camera.updateProjectionMatrix();

  function drag(dx,dy) {
    player.composed=false;
    azimuth-=dx*.005;
    pitch=clamp(pitch+dy*.004,-.18,.96);
  }
  function scroll(delta) {
    player.composed=false;
    zoom=clamp(zoom+delta*.001,.68,1.77);
  }
  function landingSpot(mode) {
    for(let r=2;r<5.1;r+=.75)for(let i=0;i<16;i++){
      const a=player.yaw+Math.PI*.125*(i+4),x=position.x+Math.sin(a)*r,z=position.z+Math.cos(a)*r;
      if(floorAt(x,z)<-.18||barriers.some(b=>Math.hypot(x-b.x,z-b.z)<b.r+.6))continue;
      if(mode==='horse'&&Math.abs(floorAt(x,z)-position.y)>1.9)continue;
      return {x,z};
    }
  }
  function ride() {
    const {mode}=player;
    if(jump>0)return;
    const vehicle=mode==='foot'?distance(position,player.horse)<4.8?'horse':distance(position,player.boat)<6?'boat':null:mode;
    if(!vehicle){notify('Find your horse at the stable or a sailboat at the pier.');return;}
    if(mode==='foot'){
      position.copy(player[vehicle]);
      player.yaw=vehicle==='horse'?horse.root.rotation.y:boat.rotation.y;
      player.mode=vehicle;
      notify(vehicle==='horse'?'Bracken  ·  Hold Shift to gallop':'Sailing  ·  Return to shore to step off');
    }else{
      const shore=landingSpot(mode);
      if(!shore){notify('Move closer to the bank to step ashore.');return;}
      position.set(shore.x,floorAt(shore.x,shore.z)+.14,shore.z);
      player.mode='foot';
    }
    player.composed=false;velocity.setScalar(0);
  }

  function canTravel(x,z) {
    if(coast(x,z)<.6){notify('Edge of the vale  ·  Follow the coast home');return false;}
    if(player.mode==='boat')return lake(x,z)>.3&&ground(x,z)<-.08&&!onPier(x,z);
    if(bridgeDeck(position.x,position.z)&&position.z>-51&&position.z<-9&&Math.abs(x+55)>3.96)return false;
    if(floorAt(x,z)<-.56) {notify('Deep water  ·  Use the bridge or sailboat');return false;}
    const radius=player.mode==='horse'?.82:.43;
    for(const b of barriers){
      const dx=x-b.x,dz=z-b.z;
      if(dx*dx+dz*dz<(radius+b.r)**2)return false;
    }
    return true;
  }
  function move(dt,keys) {
    const horse=player.mode==='horse',sailing=player.mode==='boat';
    const forward=Number(keys.has('KeyW'))-Number(keys.has('KeyS'));
    const right=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
    const sprint=!sailing&&!player.exhausted&&(forward||right)&&(keys.has('ShiftLeft')||keys.has('ShiftRight'));
    const paceFactor=player.exhausted?.78:1;
    const topSpeed=sailing?13:sprint?(horse?25:9.6):(horse?15:5.3)*paceFactor;
    if(forward||right)player.composed=false;
    const dx=-forward*Math.sin(azimuth)+right*Math.cos(azimuth);
    const dz=-forward*Math.cos(azimuth)-right*Math.sin(azimuth);
    const pace=topSpeed/Math.max(1,Math.hypot(dx,dz));
    velocity.x=mix(velocity.x,dx*pace,blend(10,dt));
    velocity.z=mix(velocity.z,dz*pace,blend(10,dt));
    const desired=velocity.length(),startX=position.x,startZ=position.z;
    if(desired>.07){
      player.yaw=smoothTurn(player.yaw,heading(velocity.x,velocity.z),blend(horse?8:14,dt));
      const substeps=Math.max(1,Math.ceil(desired*dt/.28));
      for(let j=0;j<substeps;j++){
        const x=position.x+velocity.x*dt/substeps,z=position.z+velocity.z*dt/substeps;
        if(canTravel(x,position.z))position.x=x;
        if(canTravel(position.x,z))position.z=z;
      }
    }
    // Use actual travel so pushing against scenery costs no stamina or hoofbeats.
    const speed=Math.hypot(position.x-startX,position.z-startZ)/dt;
    const pushing=sprint&&speed>1;
    if(!shot){
      player.stamina=clamp(player.stamina+dt*(pushing?-.12:.25));
      if(!player.stamina)player.exhausted=true;
      if(player.stamina>=.3)player.exhausted=false;
    }
    const gallop=horse&&pushing&&speed>15;
    fovKick=sailing?5*clamp(speed/13):gallop?7*clamp((speed-15)/10):0;
    velocityY-=24*dt;jump=Math.max(0,jump+velocityY*dt);
    if(!jump)velocityY=0;
    position.y=(sailing?1.05:floorAt(position.x,position.z)+.14)+jump;
    phase+=dt*speed*(horse?.83:1.93);
    timeToStep-=dt;
    if(speed>1&&!jump&&!sailing&&timeToStep<0){
      sound.step(horse);timeToStep=(horse?2.44:1.67)/speed;
      if(gallop)dust.step(position,player.yaw);
    }
    dust.update(dt);
    return clamp(speed/(horse?15:5.3));
  }

  function animateTraveler(t,motion) {
    const mounted=player.mode==='horse';
    const sailing=player.mode==='boat';
    const gait=player.composed&&shot==='ride'?.89:motion;
    if(mounted)horse.root.position.copy(position);
    if(sailing){
      boat.position.set(position.x,0,position.z);boat.rotation.y=player.yaw;
    }
    boat.position.y=.07*Math.sin(1.9*t);
    boat.rotation.z=.036*Math.sin(1.3*t);
    const x=Math.sin(player.yaw),z=Math.cos(player.yaw);
    const grade=(floorAt(position.x+x,position.z+z)-floorAt(position.x-x,position.z-z))/2;
    const tilt=jump||sailing?0:-clamp(Math.atan(grade),-.39,.39);
    if(mounted)horse.root.rotation.set(tilt,player.yaw,0,'YXZ');
    horse.pose(t,phase,mounted?gait:0);
    courier.root.position.copy(position);
    courier.root.rotation.set(mounted?tilt:tilt*.21,player.yaw,0,'YXZ');
    if(mounted)courier.root.position.y+=.067*Math.sin(phase*2)*gait;
    if(sailing)courier.root.position.y+=boat.position.y;
    courier.pose(t,phase,gait,mounted,clamp(jump));
  }
  function follow(dt,t,title) {
    if(title){
      camera.position.set(5+Math.sin(t*.071)*26,42+Math.sin(t*.11)*4,165+Math.cos(t*.071)*11);
      camera.lookAt(0,17,20);return;
    }
    if(!player.composed){
      const ride=player.mode!=='foot',base=ride?10.1:6.65;
      range=mix(range,base*zoom*Math.cos(pitch),blend(6,dt));
      cameraHeight=mix(cameraHeight,(ride?2.29:1.62)+base*zoom*Math.sin(pitch),blend(7,dt));
      offset=mix(offset,0,blend(5,dt));
      camera.fov=mix(camera.fov,ride?59+fovKick:54,blend(6,dt));camera.updateProjectionMatrix();
    }
    focus.lerp(position,blend(14,dt));
    const vx=Math.sin(azimuth)*range-Math.cos(azimuth)*offset;
    const vz=Math.cos(azimuth)*range+Math.sin(azimuth)*offset;
    let scale=1;
    if(!player.composed) {
      for(const b of barriers){
        const radius=b.r+.35;
        const x=b.x-focus.x,z=b.z-focus.z;
        const along=(vx*x+vz*z)/(range*range);
        if(along<=0||along>=1.6||x*x+z*z<radius*radius)continue;
        const edge=radius*radius-(x-along*vx)**2-(z-along*vz)**2;
        if(edge>0)scale=Math.min(scale,Math.max(.25,along-Math.sqrt(edge)/range));
      }
    }
    camera.position.set(focus.x+vx*scale,focus.y+cameraHeight*scale+(1-scale)*1.75,focus.z+vz*scale);
    camera.position.y=Math.max(camera.position.y,floorAt(camera.position.x,camera.position.z)+.55);
    const lift=camera.position.y-focus.y-cameraHeight*scale-(1-scale)*1.75;
    camera.rotation.set(-pitch-Math.atan2(lift,range*scale),azimuth,0,'YXZ');
  }
  return {player,drag,scroll,ride,
    jump(){if(player.mode!=='boat'&&!jump){player.composed=false;velocityY=8.63;jump=.02;}},
    update(dt,t,keys,title) {
      const gait=dt?move(dt,keys):0;
      animateTraveler(t,gait);follow(dt,t,title);
    }};
}
