import * as T from 'three';
import {ground} from './world-terrain.js';

const geometries=new Map(),paints=new Map();
function geometry(key,make) {
  if(!geometries.has(key)) geometries.set(key,make());
  return geometries.get(key);
}
export function paint(color) {
  if(color.isMaterial) return color;
  if(!paints.has(color)) paints.set(color,new T.MeshLambertMaterial({color,flatShading:true}));
  return paints.get(color);
}
export function lit(color,opacity=1){
  return new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1});
}
export function group(parent,x=0,y=0,z=0){
  const g=new T.Group();
  parent.add(g);g.position.set(x,y,z);
  return g;
}
export function place(parent,x,z,yaw=0){
  const g=group(parent,x,ground(x,z),z);g.rotation.y=yaw;return g;
}
export function shape(parent,geo,color,x,y,z,w=1,h=1,d=1){
  const o=new T.Mesh(geo,paint(color));
  parent.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);
  o.castShadow=o.receiveShadow=!o.material.isMeshBasicMaterial;
  return o;
}
export const cubeGeo=new T.BoxGeometry();
export const gemGeo=new T.DodecahedronGeometry();
export const rockGeo=new T.IcosahedronGeometry();
export const pineGeo=new T.ConeGeometry(1,1,7);
export const box=(p,c,x,y,z,w,h,d)=>shape(p,cubeGeo,c,x,y,z,w,h,d);
export const gem=(p,c,x,y,z,w,h=w,d=w)=>shape(p,gemGeo,c,x,y,z,w,h,d);
export function tube(p,c,x,y,z,top,bottom,h,n=10) {
  const ratio=top/bottom;
  const geo=geometry('tube'+ratio+'_'+n,()=>new T.CylinderGeometry(ratio,1,1,n));
  return shape(p,geo,c,x,y,z,bottom,h,bottom);
}
export function beam(p,c,a,b,w,d=w) {
  const v=new T.Vector3(...a),u=new T.Vector3(...b);
  const center=v.clone().lerp(u,.5);
  const beam=box(p,c,...center.toArray(),w,v.distanceTo(u),d);
  beam.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),u.sub(v).normalize());
  return beam;
}
export function ring(p,c,x,y,z,r,thick,n=24){
  const geo=geometry('ring'+thick/r+'_'+n,()=>new T.TorusGeometry(1,thick/r,5,n));
  return shape(p,geo,c,x,y,z,r,r,r);
}

export class Scenery {
  constructor(scene) {
    this.scene=scene;
    this.root=new T.Group();
    this.batches=new Map();
    this.detailTiles=[];
    this.barriers=[];
    this.scratch=new T.Object3D();
  }
  obstacle(x,z,r) {this.barriers.push({x,z,r});}
  batch(geo,c,matrix,shadow=true) {
    // Cull small stones and blades in patches instead of submitting every meadow.
    const ix=Math.floor(matrix.elements[12]/54),iz=Math.floor(matrix.elements[14]/54);
    const key=geo.id+':'+(shadow?'solid':ix+','+iz);
    if(!this.batches.has(key)) this.batches.set(key,{geo,shadow,matrices:[],colors:[]});
    const b=this.batches.get(key);
    b.matrices.push(matrix.clone());
    b.colors.push(c);
  }
  add(geo,c,x,y,z,sx,sy,sz,angle=0,tilt=0,shadow=true){
    const o=this.scratch;
    o.position.set(x,y,z);o.scale.set(sx,sy,sz);
    o.rotation.set(0,angle,tilt);
    o.updateMatrix();
    this.batch(geo,c,o.matrix,shadow);
  }
  showNearbyDetails(focus) {
    for(const tile of this.detailTiles){
      const bounds=tile.boundingSphere;
      tile.visible=focus.distanceTo(bounds.center)<bounds.radius+92;
    }
  }
  bake() {
    this.root.updateMatrixWorld(true);
    this.root.traverse(o=>{
      if(o.isMesh) this.batch(o.geometry,o.material.color,o.matrixWorld);
    });
    const material=new T.MeshLambertMaterial({flatShading:true}),tint=new T.Color();
    for(const {geo,shadow,matrices,colors} of this.batches.values()){
      const inst=new T.InstancedMesh(geo,material,colors.length);
      inst.castShadow=shadow;inst.receiveShadow=true;
      matrices.forEach((m,i)=>{inst.setMatrixAt(i,m);inst.setColorAt(i,tint.set(colors[i]));});
      if(!shadow) {
        inst.computeBoundingSphere();
        this.detailTiles.push(inst);
      }
      this.scene.add(inst);
    }
    this.batches.clear();this.root.clear();
  }
}

const disc=lit(0x291c41,.29);
const circle=new T.CircleGeometry(1,24);
export function contactShadow(parent,w,d) {
  const o=shape(parent,circle,disc,0,.05,0,w,d,1);
  o.rotation.x=-Math.PI/2;
  return o;
}

// A batch of camera-facing puffs with independent radii and fades.
export function puffCloud(scene,color,capacity) {
  const geometry=new T.InstancedBufferGeometry();
  const quad=new T.PlaneGeometry(2,2);
  geometry.setIndex(quad.index);
  geometry.setAttribute('position',quad.attributes.position);
  const centers=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4);
  const fades=new T.InstancedBufferAttribute(new Float32Array(capacity),1);
  geometry.setAttribute('centerRadius',centers);
  geometry.setAttribute('fade',fades);
  geometry.instanceCount=0;
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{tint:{value:new T.Color(color)}},
    vertexShader:`
      attribute vec4 centerRadius;
      attribute float fade;
      varying vec2 offset;
      varying float alpha;
      void main(){
        vec4 center=modelViewMatrix*vec4(centerRadius.xyz,1.);
        offset=position.xy;
        alpha=fade*(1.-smoothstep(95.,280.,-center.z));
        center.xy+=offset*centerRadius.w;
        gl_Position=projectionMatrix*center;
      }`,
    fragmentShader:`
      uniform vec3 tint;
      varying vec2 offset;
      varying float alpha;
      void main(){
        gl_FragColor=vec4(tint,alpha*(1.-smoothstep(.06,1.,length(offset))));
        #include <colorspace_fragment>
      }`
  });
  const mesh=new T.Mesh(geometry,material);
  mesh.frustumCulled=false;
  scene.add(mesh);
  return {
    set(i,x,y,z,r,alpha){centers.setXYZW(i,x,y,z,r);fades.setX(i,alpha);},
    update(count=capacity){
      geometry.instanceCount=count;
      centers.needsUpdate=fades.needsUpdate=true;
    }
  };
}
