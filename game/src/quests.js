import * as T from 'three';
import {stops,shards,legs,distance,TAU,randomStream} from './atlas.js';
import {floorAt} from './world-terrain.js';
import {shape,group,lit,ring,rockGeo,tube} from './low-poly.js';
import {townsfolk} from './courier.js';

function sunbeam(scene){
  const light=group(scene);
  for(let i=0;i<4;i++){
    const mat=lit(i?0xffc12e:0xfffbc2,[.82,.3,.14,.066][i]);
    mat.blending=T.AdditiveBlending;
    const ray=tube(light,mat,0,23,0,.21+i*.73,.21+i*.64,46,16);
    ray.renderOrder=3;
  }
  for(let i=0;i<3;i++)ring(light,lit(0xffde50,.86),0,.15,0,1.57,.059).rotation.x=Math.PI*.5;
  return light;
}
function gildedTrail(scene){
  const glow=lit(0xffbd32,.34);
  const stripe=lit(0xfff7a6,.7);
  const geometry=new T.SphereGeometry(.5,10,6);
  const center=new T.InstancedMesh(geometry,stripe,140),border=new T.InstancedMesh(geometry,glow,140);
  center.renderOrder=1;
  scene.add(center,border);
  const brush=new T.Object3D();
  let lastStep=-1;
  return (step,t)=>{
    const pulse=Math.sin(t*2.3);
    glow.opacity=.34+.065*pulse;
    stripe.opacity=.7+.08*pulse;
    if(lastStep===step)return;
    lastStep=step;
    const line=legs[step]??[];
    let count=0;
    for(let k=0;k<line.length-1;k+=2) {
      const a=line[k],b=line[k+1],start=new T.Vector3(a.x,floorAt(a.x,a.z)+.26,a.z);
      const end=new T.Vector3(b.x,floorAt(b.x,b.z)+.26,b.z);
      brush.position.copy(start).lerp(end,.5);
      brush.lookAt(end);
      for(const m of [border,center]){
        const bright=m===center;
        brush.scale.set(bright?.17:.32,bright?.05:.035,start.distanceTo(end)*(bright?.62:.8));
        brush.updateMatrix();m.setMatrixAt(count,brush.matrix);
      }
      count++;
    }
    for(const m of [border,center]){
      m.count=count;m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();
    }
  };
}
function celebration(scene,seed) {
  const particles=new T.InstancedMesh(rockGeo,lit(0xffffff),600);
  const scratch=new T.Object3D(),rng=randomStream(seed+27);
  particles.frustumCulled=false;
  scene.add(particles);
  const sparks=[];
  function burst(p,n,force) {
    for(let i=0;i<n;i++){
      const a=rng()*TAU,b=rng()*Math.PI;
      const speed=force*(.44+rng()*.57);
      const velocity=new T.Vector3(Math.cos(a)*Math.sin(b),Math.cos(b),Math.sin(a)*Math.sin(b)).multiplyScalar(speed);
      const color=new T.Color([0xffbf27,0xfffaad,0x71ffff,0xff406a,0xffffff][i%5]);
      sparks.push({position:p.clone(),velocity,color,life:1.33});
    }
  }
  let cooldown=0;
  return {burst,update(dt,final){
    if(final&&((cooldown-=dt)<=0)){
      burst(new T.Vector3(32+rng()*31,109+rng()*16,-207+rng()*13),91,11);
      cooldown=.43;
    }
    let n=0;
    for(let i=sparks.length-1;i>=0;i--){
      const p=sparks[i];
      p.life-=dt;
      if(p.life<=0||n>=600){sparks.splice(i,1);continue;}
      p.velocity.y-=dt*5;p.position.addScaledVector(p.velocity,dt);
      scratch.position.copy(p.position);
      scratch.scale.setScalar(.107*p.life);
      scratch.updateMatrix();
      particles.setMatrixAt(n,scratch.matrix);particles.setColorAt(n++,p.color);
    }
    particles.count=n;particles.instanceMatrix.needsUpdate=true;
    if(particles.instanceColor)particles.instanceColor.needsUpdate=true;
  }};
}

export function beginCrownRoute(scene,player,sound,seed) {
  const beacon=sunbeam(scene),trail=gildedTrail(scene),fireworks=celebration(scene,seed);
  const people=stops.map((stop,i)=>{
    const npc=townsfolk(scene,stop,i);
    npc.root.position.set(stop.x,floorAt(stop.x,stop.z)+.16,stop.z);
    return npc;
  });
  const crystal=new T.OctahedronGeometry(.5);
  const sunstones=shards.map(p=>{
    const g=group(scene,p.x,floorAt(p.x,p.z)+1.56,p.z);
    shape(g,crystal,lit(0xff9a13),0,0,0,.97,1.77,.97);
    shape(g,crystal,lit(0xffff9a),0,0,0,.57,1.84,.57);
    shape(g,crystal,lit(0xffd64b,.24),0,0,0,1.34,2.28,1.34);
    ring(g,lit(0xffdd53),0,0,0,.675,.037,8);
    return g;
  });
  let arrived=false;
  player.dialogue=null;
  function say(stop,line,seconds) {
    player.dialogue={speaker:stop.name,role:stop.role,line,seconds};
  }
  function interact() {
    const next=stops[player.step];
    if(next&&distance(player.position,next)<5.4){
      const i=player.step++;
      arrived=false;
      player.composed=false;
      say(next,next.farewell,6);
      fireworks.burst(people[i].root.position.clone().add(new T.Vector3(0,2,0)),53,4.3);
      const final=player.step===stops.length;
      sound.delivery(final);
      if(final)player.finish={time:player.elapsed,shards:player.collected.size,delay:2.6};
    }
  }
  function update(dt,t,traveling) {
    trail(player.step,t);
    const target=stops[player.step];
    if(player.dialogue&&(player.dialogue.seconds-=dt)<=0)player.dialogue=null;
    if(target){
      const range=distance(target,player.position);
      if(traveling&&!arrived&&range<6.6){
        arrived=true;
        say(target,target.greeting,player.shot==='quest'&&player.composed?Infinity:8);
      }
      if(range>9&&arrived){arrived=false;player.dialogue=null;}
      beacon.position.copy(people[player.step].root.position);
      beacon.visible=range>12;
      beacon.scale.y=Math.min(2.7,Math.max(1,range/124));
      beacon.children.slice(4).forEach((halo,i)=>{
        halo.position.y=.17+((t*.69+i*.333)%1)*3.46;
      });
    }else beacon.visible=false;
    people.forEach(({root,head},i)=>{
      const a=player.position;
      root.rotation.y=Math.atan2(a.x-root.position.x,a.z-root.position.z);
      head.rotation.x=.052*Math.sin(t*2+i);
      head.rotation.y=.074*Math.sin(t+i);
    });
    sunstones.forEach((g,i)=>{
      if(!g.visible)return;
      g.position.y=floorAt(g.position.x,g.position.z)+1.54+.24*Math.sin(2*t+i);
      g.rotation.y=t*1.6+i;
      if(traveling&&distance(player.position,g.position)<2.28&&Math.abs(player.position.y-g.position.y)<4){
        player.collected.add(i);g.visible=false;fireworks.burst(g.position,28,3);
        sound.pickup();
      }
    });
    if(player.finish)player.finish.delay-=dt;
    fireworks.update(dt,!!player.finish&&player.finish.delay>-18);
  }
  return {interact,update,sunstones,people};
}
