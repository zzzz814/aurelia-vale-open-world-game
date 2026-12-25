import * as T from 'three';
import {buildIsland,floorAt} from './world-terrain.js';
import {Scenery} from './low-poly.js';
import {buildBellflower} from './village.js';
import {buildLandmarks} from './landmarks.js';
import {populateWilds} from './wilderness.js';
import {bringValeToLife} from './sky-and-water.js';
import {createTraveler} from './player.js';
import {beginCrownRoute} from './quests.js';
import {createHUD} from './hud.js';
import {createSoundscape} from './audio.js';
import {viewpoints,distance} from './atlas.js';

const get=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const seed=Number(params.get('seed'))||1;
const shot=['cover','quest','ride','map'].includes(params.get('shot'))?params.get('shot'):null;
const world=get('world'),menu=get('menu'),mute=get('mute');
const renderer=new T.WebGLRenderer({canvas:world,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
const camera=new T.PerspectiveCamera(54,1,.13,965);
const scene=new T.Scene();
const scenery=new Scenery(scene);
buildIsland(scene,seed);
const chimneyTops=buildBellflower(scenery);
const sails=buildLandmarks(scenery);
const groves=populateWilds(scenery,seed);
scenery.bake();
const weather=bringValeToLife(scene,chimneyTops,seed);

const sound=createSoundscape(seed);
const hud=createHUD(get('hud'),groves,mute,shot);
const keys=new Set();
let screen,dragging=false,time=0,lastChart=0,notice='',noticeEnd=0,previous=0,dirty=true;
function notify(message,priority=false) {
  if(!priority&&notice!==message&&time<noticeEnd-.64)return;
  notice=message;noticeEnd=time+2.5;
}
const traveler=createTraveler(scene,camera,scenery.barriers,shot,sound,notify);
const player=traveler.player;
const quest=beginCrownRoute(scene,player,sound,seed);

function discoverViews() {
  if(player.composed||player.discovered.size===viewpoints.length)return;
  viewpoints.forEach((view,i)=>{
    if(player.discovered.has(i)||distance(player.position,view)>view.radius)return;
    player.discovered.add(i);
    if(!shot)notify('Discovered: '+view.name,true);
  });
}
function celebrating() {
  return player.finish&&!player.finish.shown;
}
function switchScreen(next) {
  screen=next;keys.clear();dragging=false;dirty=true;
  menu.hidden=!['title','pause','victory'].includes(next);
  menu.classList.toggle('center',next!=='title');
  menu.classList.toggle('won',next==='victory');
  get('game').classList.toggle('chart',next==='map');
  mute.hidden=next==='map';
  mute.classList.toggle('instrument',next!=='title');
  get('restart').hidden=next==='title';
  if(next==='pause'||next==='victory'){
    const win=next==='victory';
    menu.querySelector('h1').textContent=win?'The Crown Rises':'Journey Paused';
    menu.querySelector('h2').textContent=win?'Six seals delivered':'Aurelia Vale';
    get('summary').textContent=(win?
      'Route time '+hud.duration(player.finish.time)+'  ·  '+player.finish.shards+' of 24 sun shards':
      'Elapsed '+hud.duration(player.elapsed)+'  ·  '+player.collected.size+' of 24 sun shards')+
      '  ·  '+player.discovered.size+' of '+viewpoints.length+' views';
    get('play').textContent=win?'Explore the vale':'Resume';
  }
}
function resize() {
  const w=innerWidth,h=innerHeight,pixelRatio=Math.min(2,devicePixelRatio||1);
  camera.aspect=w/h;camera.updateProjectionMatrix();
  renderer.setPixelRatio(pixelRatio);renderer.setSize(w,h,false);
  hud.resize(w,h,pixelRatio);dirty=true;
}
function startOrResume() {
  sound.start();
  switchScreen('playing');
}
function toggleMute() {
  sound.start();sound.toggle();
  mute.classList.toggle('silent',sound.muted);
  mute.title=sound.muted?'Unmute (B)':'Mute (B)';
  mute.setAttribute('aria-label',mute.title);mute.blur();dirty=true;
}
function keyDown(e) {
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  const code=e.code;
  // Let focused buttons handle native activation, including Restart and Mute.
  if((code==='Enter'||code==='Space')&&e.target instanceof HTMLButtonElement)return;
  if(code==='Space'&&screen==='playing')e.preventDefault();
  if(e.repeat)return;
  if(code==='KeyB'){toggleMute();return;}
  if(code==='Enter'&&['title','pause','victory'].includes(screen)){startOrResume();return;}
  if(screen==='title'||screen==='victory')return;
  if(screen==='map'&&(code==='Escape'||code==='KeyM')){
    switchScreen('playing');return;
  }
  if(code==='KeyP'||code==='Escape'){
    switchScreen(screen==='pause'?'playing':'pause');return;
  }
  if(screen!=='playing')return;
  if(code==='KeyM'){switchScreen('map');return;}
  if(celebrating())return;
  keys.add(code);
  if(code==='KeyE'){
    quest.interact();
    if(celebrating()){keys.clear();dragging=false;}
  }
  if(code==='KeyF')traveler.ride();
  if(code==='Space')traveler.jump();
}
get('play').addEventListener('click',startOrResume);
menu.addEventListener('click',()=>{if(screen==='title')startOrResume();});
get('restart').addEventListener('click',()=>{
  const url=new URL(location.href);
  url.searchParams.delete('shot');
  url.searchParams.set('seed',seed);
  location.replace(url);
});
mute.addEventListener('click',toggleMute);
window.addEventListener('keydown',keyDown);
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('resize',resize);
window.addEventListener('blur',()=>{keys.clear();dragging=false;});
world.addEventListener('pointerdown',e=>{
  sound.start();
  if(screen==='map'){switchScreen('playing');return;}
  if(screen!=='playing'||celebrating())return;
  world.setPointerCapture(e.pointerId);dragging=true;
});
world.addEventListener('pointermove',e=>{if(dragging)traveler.drag(e.movementX,e.movementY);});
world.addEventListener('lostpointercapture',()=>{dragging=false;});
world.addEventListener('wheel',e=>{if(screen==='playing'&&!celebrating())traveler.scroll(Math.sign(e.deltaY)*113);});
world.addEventListener('contextmenu',e=>e.preventDefault());

function frame(now) {
  const dt=previous?Math.min(.075,(now-previous)/1000):0;
  previous=now;
  const running=screen==='playing',title=screen==='title';
  const live=running||title||screen==='victory';
  if(live||dirty){
    const tick=live?dt:0;
    time+=tick;
    const traveling=running&&!celebrating();
    if(traveling){
      player.elapsed+=dt;
      if(!shot) {
        const night=player.hour<5||player.hour>20;
        player.hour=(player.hour+dt*(night?.094:.021))%24;
      }
      sound.update(time);
    }
    traveler.update(traveling?dt:0,time,keys,title);
    if(traveling)discoverViews();
    quest.update(tick,time,traveling);
    if(running&&celebrating()&&player.finish.delay<=0){
      player.finish.shown=true;switchScreen('victory');
    }
    scenery.showNearbyDetails(player.position);
    sails(time);
    weather(time,title?17.4:player.hour,player.position,camera,floorAt,shot==='ride');
    renderer.render(scene,camera);
    hud.paint(player,quest,camera,time,screen,noticeEnd>time?notice:'');
    dirty=false;
  }else if(screen==='map'&&now-lastChart>50){
    // Keep the chart alive while travel and the route timer are paused.
    lastChart=now;
    hud.paint(player,quest,camera,now/1000,screen,'');
  }
  requestAnimationFrame(frame);
}
resize();
switchScreen(shot==='map'?'map':shot?'playing':'title');
frame(0);
