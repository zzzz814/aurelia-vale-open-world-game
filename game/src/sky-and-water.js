import * as T from 'three';
import {group,box,beam,gem,tube,lit,rockGeo,shape,puffCloud} from './low-poly.js';
import {smooth,randomStream,TAU,roadDistance} from './atlas.js';

const skyFragment=`
  varying vec3 ray;
  uniform vec3 horizon, zenith, sunshine;
  uniform float dusk, night, time;
  void main(){
    vec3 v=normalize(ray);
    float sun=length(v-sunshine);
    vec3 sky=mix(horizon,zenith,smoothstep(-.026,.354+.57*smoothstep(.53,.82,dusk),v.y));
    sky+=vec3(.95,.41,.065)*pow(max(0.,1.-sun),6.)*(.46+dusk*.68);
    float halo=exp(-48.*sun*sun);
    sky+=vec3(.52,.23,.04)*halo+vec3(.64,.38,.17)*pow(halo,4.);
    sky+=vec3(1.,.78,.55)*(1.-smoothstep(.028,.064,sun));
    if(night>0.){
      // Hash directions on the sky dome so the stars remain fixed as the camera turns.
      vec3 cell=floor(v*215.);
      vec3 grid=fract(v*215.)-.5;
      float star=fract(sin(dot(cell,vec3(23.33,11.7,43.73)))*6211.52);
      float pulse=.64+.32*sin(2500.*star+time*1.5);
      float moon=distance(v,normalize(vec3(-.37,.43,-.93)));
      sky*=1.-night*.23;
      sky+=vec3(.8,.87,1.)*night*(step(.991,star)*pulse*(1.-smoothstep(.08,.35,length(grid)))
        +1.-smoothstep(.035,.038,moon)+.15*pow(max(0.,1.-moon),17.));
    }
    gl_FragColor=vec4(sky,1.);
    #include <colorspace_fragment>
  }`;
const waterFragment=`
  varying vec3 point;
  uniform float time, dusk, night;
  uniform vec3 sunshine, horizon;
  float wave(vec2 uv) {
    return sin(uv.x+sin(uv.y*1.72+time))*cos(uv.y*3.+sin(uv.x*2.1-time*.7));
  }
  void main(){
    vec3 view=normalize(point-cameraPosition);
    float depth=length(point-cameraPosition);
    vec2 uv=point.xz;
    float swell=wave(uv*.28+time*.15);
    float ripple=wave(uv*vec2(1.3,2.7)+time*.31)*.62+.38*swell;
    float glint=max(0.,dot(reflect(view,vec3(0.,1.,0.)),sunshine));
    vec3 sea=mix(vec3(.002,.27,.57),vec3(.002,.88,.76),clamp(.58+.24*swell+view.y*.31,.0,1.));
    sea=mix(sea,vec3(.12,.16,.45),dusk*.15);
    sea+=vec3(.52,.74,.78)*smoothstep(.63,.69,ripple)*.82;
    sea+=vec3(1.,.49,.11)*pow(glint,144.)*(.39+ripple*.87);
    sea*=mix(vec3(1.),vec3(.2,.21,.38),night);
    gl_FragColor=vec4(mix(sea,horizon,smoothstep(230.,540.,depth)),1.);
    #include <colorspace_fragment>
  }`;

function buildBalloon(scene) {
  const craft=group(scene);
  const points=[[2,0],[3,1],[5,4],[7,7],[7.8,10.5],[7.4,13.7],[5.6,16.1],[2.6,17.7],[0,18]].map(p=>new T.Vector2(...p));
  for(let i=0;i<16;i++){
    const strip=new T.LatheGeometry(points,1,i*TAU/16,TAU/16+.001);
    shape(craft,strip,i%2?0xef3d31:0xffcb48,0,0,0);
  }
  tube(craft,0xb13c2e,0,.32,0,2.36,2.18,.78,16);
  box(craft,0x875035,0,-4.77,0,3.62,2.3,3.6);
  box(craft,0x4b2931,0,-3.83,0,3.91,.31,3.91);
  for(const x of [-1,1]) for(const z of [-1,1])
    beam(craft,0x52303b,[1.79*x,-4,1.78*z],[2*x,2,2*z],.15);
  return craft;
}

export function bringValeToLife(scene,smoke,seed) {
  const rng=randomStream(427+seed);
  const horizon=new T.Color(),zenith=new T.Color(),sunshine=new T.Vector3();
  const uniforms={horizon:{value:horizon},zenith:{value:zenith},sunshine:{value:sunshine},time:{value:0},dusk:{value:0},night:{value:0}};
  const sky=new T.Mesh(new T.SphereGeometry(730,32,20),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms,fragmentShader:skyFragment,
    vertexShader:`varying vec3 ray;
      void main(){ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
  }));
  sky.renderOrder=-20;
  const water=new T.Mesh(new T.PlaneGeometry(1300,1300),new T.ShaderMaterial({
    uniforms,fragmentShader:waterFragment,vertexShader:`varying vec3 point;
    void main(){point=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);}`
  }));
  water.rotation.x=-Math.PI/2;
  const sun=new T.DirectionalLight(0xffeac7,2.05);
  const ambient=new T.HemisphereLight(0xfffaff,0xffdbbf,1.83);
  const rim=new T.DirectionalLight(0xfff8c4,.65);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-59,right:59,top:59,bottom:-59,near:1,far:300});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(2048,2048);
  sun.shadow.bias=-.00038;sun.shadow.normalBias=.055;
  scene.add(sky,water,sun,ambient,sun.target,rim);
  scene.fog=new T.Fog(0xbadce4,72,540);
  const clouds=[];
  const cloudPaint=new T.MeshLambertMaterial({flatShading:true,fog:false});
  for(let i=0;i<34;i++){
    const a=(i+1)*2.4,r=302+rng()*147;
    const g=group(scene,Math.sin(a)*r,58+rng()*78,Math.cos(a)*r);
    for(let j=0;j<7;j++){
      const puff=gem(g,cloudPaint,(j-3)*9,rng()*5,rng()*9,12+rng()*6,3+rng()*11,12);
      puff.castShadow=puff.receiveShadow=false;
    }
    clouds.push({g,x:g.position.x});
  }
  const range=group(scene);
  for(let i=0;i<54;i++){
    const a=i*2.4,r=329+rng()*77;
    const x=Math.sin(a)*r,z=Math.cos(a)*r,h=90+rng()*185;
    const mass=tube(range,0x7187ad,x,5,z,.3,rng()*100+50,h,7);
    mass.rotation.z=(rng()-.5)*.51;
    mass.castShadow=mass.receiveShadow=false;
  }
  const balloon=buildBalloon(scene);
  const gulls=[];
  for(let i=0;i<16;i++){
    const bird=group(scene);
    for(const d of [-1,1]){
      const wing=group(bird);
      beam(wing,0x31304a,[0,0,0],[d*.87,.29,0],.11,.41);
      beam(wing,0x373349,[d*.87,.29,0],[d*1.52,.13,.22],.083,.21);
    }
    gulls.push(bird);
  }
  const fumes=puffCloud(scene,0xffefe3,smoke.length*7);
  const fireflies=new T.InstancedMesh(rockGeo,lit(0xfff383),170);
  const tuftGeometry=new T.ConeGeometry(.064,.51,4);
  const blades=new T.InstancedMesh(tuftGeometry,new T.MeshLambertMaterial({color:0x779f20}),520);
  const temp=new T.Object3D();
  scene.add(fireflies,blades);
  const motes=Array.from({length:blades.count},()=>({x:rng()*52-26,z:rng()*52-26,h:rng()*4}));
  function stamp(mesh,i,x,y,z,r,angle=0){
    temp.position.set(x,y,z);temp.rotation.z=angle;
    temp.scale.setScalar(r);temp.updateMatrix();mesh.setMatrixAt(i,temp.matrix);
  }
  for(const mesh of [fireflies,blades])mesh.frustumCulled=false;
  return function animateWeather(t,hour,focus,camera,floor,framedSun) {
    const dusk=smooth(15.6,19.6,hour)+smooth(8,5,hour);
    const night=smooth(19.13,20.42,hour)+smooth(6,4.82,hour);
    uniforms.night.value=night;
    uniforms.time.value=t;
    uniforms.dusk.value=dusk;
    const angle=(hour-6)*Math.PI/13.05;
    sunshine.set(-Math.cos(angle)*.44,Math.sin(angle)*.61+(framedSun?.47:0),-.84).normalize();
    sky.position.copy(camera.position);
    horizon.set(0xfff1d9).lerp(new T.Color(0xff733e),dusk);
    zenith.set(0x218cdb).lerp(new T.Color(0x532d89),dusk*dusk);
    scene.fog.color.set(0xbadbe9).lerp(new T.Color(0xffbd94),dusk);
    cloudPaint.color.set(0xffffef).lerp(new T.Color(0xffb59e),dusk);
    ambient.color.set(0xe2f3ff).lerp(new T.Color(0xffdeed),dusk);
    ambient.groundColor.set(0xffdbbe).lerp(new T.Color(0xffad90),dusk);
    ambient.intensity=1.91-.39*dusk;
    sun.color.set(0xfff2ce).lerp(new T.Color(0xffb864),dusk);
    sun.target.position.copy(focus);
    sun.position.copy(focus).add(new T.Vector3(70,110-dusk*65,41));
    sun.intensity=2.16-.13*dusk;
    rim.position.copy(sunshine);rim.intensity=.47+dusk*.72;
    if(night>0) {
      horizon.lerp(new T.Color(0x686aa8),night);
      zenith.lerp(new T.Color(0x0c163f),night);
      scene.fog.color.lerp(new T.Color(0x4a5280),night);
      ambient.color.lerp(new T.Color(0x9bbffc),night);
      ambient.groundColor.lerp(new T.Color(0x837daf),night);
      cloudPaint.color.lerp(new T.Color(0x6a6591),night);
      sun.color.lerp(new T.Color(0x9ebdff),night);
      sun.intensity*=1-.44*night;
      rim.intensity*=1-.8*night;
    }
    clouds.forEach(({g,x},i)=>g.position.x=x+Math.sin(t*.011+i)*37);
    balloon.position.set(46+14*Math.sin(t*.075),48+2*Math.sin(t*.3),11+13*Math.cos(t*.056));
    balloon.rotation.y=t*.09;
    gulls.forEach((bird,i)=>{
      const a=t*.16+i*.19;
      bird.position.set(Math.sin(a)*51-4,33+Math.sin(i*41)*4+i*.74,Math.cos(a)*29-13);
      bird.rotation.y=a+1.57;
      bird.children.forEach((wing,j)=>wing.rotation.z=Math.sin(5*t+i)*.4*(j?1:-1));
    });
    smoke.forEach((p,i)=>{
      for(let j=0;j<7;j++){
        const f=(t*.145+i*.21+j/7)%1;
        const eddy=t*1.1+i+f*8;
        const drift=f*(3.6*f+.52*Math.sin(eddy));
        const alpha=.48*smooth(0,.09,f)*(1-smooth(.16,1,f));
        fumes.set(i*7+j,p.x+drift,p.y+.14+6.3*f,p.z+f*(.44*Math.cos(eddy)-1.2),.48+.79*f,alpha);
      }
    });
    fumes.update();
    fireflies.visible=dusk>.44;
    let stems=0;
    motes.forEach((m,i)=>{
      const x=Math.round(focus.x/13)*13+m.x,z=Math.round(focus.z/13)*13+m.z;
      const y=floor(x,z);
      if(i<fireflies.count&&fireflies.visible)stamp(fireflies,i,x+Math.sin(t+i),y+.7+m.h+.44*Math.sin(i+t),z,.054+.043*Math.sin(i+t*3));
      if(y>1&&y<40&&roadDistance(x,z)>4.5&&Math.hypot(x+34,z-79)>14)
        stamp(blades,stems++,x,y+.14,z,1,Math.sin(2*t+x+z)*.5);
    });
    blades.count=stems;
    for(const mesh of [fireflies,blades])mesh.instanceMatrix.needsUpdate=true;
  };
}
