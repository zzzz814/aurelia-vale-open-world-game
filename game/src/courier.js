import * as T from 'three';
import {group,box,beam,gem,tube,shape,rockGeo,ring,contactShadow} from './low-poly.js';
const navy=0x13304c, gold=0xffc349,boot=0x562d32, coat=0x0e7984, red=0xeb2834, skin=0xffae6c,cream=0xffe6a6;
const leather=0xa24720;

function sunEmblem(parent,x,y,z,size) {
  const badge=group(parent,x,y,z);
  badge.scale.setScalar(size);
  ring(badge,gold,0,0,0,.74,.095,12);
  box(badge,gold,0,0,.02,.68,.68,.06).rotation.z=.7854;
  for(let j=0;j<4;j++){
    const point=group(badge);
    point.rotation.z=j*1.5708;
    box(point,gold,0,1.01,0,.21,.21,.06).rotation.z=.7854;
  }
}
// Local forward is -Z. The shoulders, hips and neck have independent pivots.
export function dressCourier(scene) {
  const root=group(scene), body=group(root), torso=group(body,0,.89,0);
  tube(torso,coat,0,.36,0,.38,.326,.68,9).scale.z*=.78;
  tube(torso,navy,0,.015,0,.339,.453,.34,9);
  tube(torso,gold,0,-.13,0,.449,.456,.045,9);
  tube(torso,boot,0,.19,0,.38,.385,.115);
  const head=group(torso,0,1,0);
  gem(head,skin,0,0,0,.346,.36,.343);
  gem(head,boot,0,.095,.08,.38,.39,.34);
  for(const d of [-1,1]){
    gem(head,navy,.14*d,-.007,-.312,.039,.071,.023);
    gem(head,skin,.324*d,0,0,.068,.1,.087);
    gem(head,0x713125,.24*d,-.08,.168,.119,.22,.113);
  }
  const cap=group(head,0,.21,.02);cap.rotation.z=-.1;
  tube(cap,navy,0,0,0,.54,.547,.091,12);
  tube(cap,gold,0,-.022,0,.553,.553,.029,12);
  gem(cap,coat,0,.093,.036,.45,.294,.415);
  tube(cap,red,0,.064,0,.433,.452,.086,12);
  const feather=group(cap,.34,.1,0);
  feather.rotation.z=-.67;
  shape(feather,rockGeo,cream,0,.298,0,.112,.382,.055);
  box(feather,gold,0,.25,.05,.023,.62,.016);
  gem(cap,gold,.366,.077,.212,.077);
  gem(torso,red,0,.715,.005,.47,.19,.398);
  const cape=group(torso,0,.686,.24);
  for(const d of [-1,1]){
    const panel=box(cape,d>0?0xdc1d30:red,d*.193,-.405,.119,.439,.883,.106);
    panel.rotation.z=.19*d;panel.rotation.x=-.24;
    box(cape,gold,.266*d,-.801,.241,.459,.048,.109).rotation.z=d*.19;
  }
  sunEmblem(cape,-.075,-.406,.231,.176);
  const scarf=group(torso,-.28,.76,.2);
  const tails=[];
  for(let i=0;i<2;i++){
    let next=group(scarf,0,0,0);next.rotation.y=-.87+i*.28;
    for(let j=0;j<5;j++){
      const l=i?.235:.345;
      const ribbon=group(next,0,0,j?l:0);
      box(ribbon,j===4&&i?gold:red,0,0,l/2,.047,.168-i*.044,l+.018);
      tails.push(ribbon);
      next=ribbon;
    }
  }
  const bag=group(torso,.385,.02,.265);
  bag.rotation.z=-.14;
  box(bag,boot,0,0,0,.489,.418,.27);
  box(bag,leather,0,.049,.075,.481,.324,.217);
  box(bag,0xee8835,0,.122,.174,.5,.191,.059);
  box(bag,gold,0,.039,.213,.118,.112,.032);
  beam(torso,boot,[-.31,.69,.284],[.39,.13,.498],.08,.042);
  const limbs=[];
  for(const side of [-1,1]){
    const leg=group(body,side*.176,.883,0),shin=group(leg,0,-.36,0);
    box(leg,navy,0,-.21,0,.249,.41,.261);
    box(shin,boot,0,-.234,0,.224,.445,.224);
    box(shin,0x833e2a,0,-.09,0,.26,.105,.265);
    box(shin,boot,0,-.427,-.07,.255,.184,.386);
    const arm=group(torso,.374*side,.594,0);
    gem(arm,coat,0,-.12,0,.175,.29,.173);
    box(arm,cream,0,-.345,-.039,.185,.248,.204);
    gem(arm,boot,0,-.546,-.112,.139,.18,.159);
    limbs.push({side,leg,shin,arm});
  }
  const shadow=contactShadow(root,.54,.38);
  function pose(t,phase,movement,mounted,jump) {
    shadow.visible=!mounted;
    body.position.y=mounted?1.04:.036*Math.sin(phase*2)*movement;
    torso.rotation.x=-.09*movement-.021*Math.sin(t*2)-.09*Number(mounted);
    head.rotation.y=.11*Math.sin(1.46*t)-.17*Number(mounted);
    cape.rotation.x=-.08-.22*movement-.14*Math.sin(t*3);
    tails.forEach((r,i)=>{
      r.rotation.x=.234*Math.sin(4*t-i*1.4)+(i%5===0?.13:0);
      r.rotation.y=-.115+.11*Math.cos(i*.77+t*3);
    });
    for(const {leg,shin,arm,side} of limbs){
      const stride=side*Math.sin(phase)*movement;
      leg.position.x=side*(mounted?.484:.171);
      leg.rotation.x=mounted?1.09:stride*.76+jump*.41;
      leg.rotation.z=mounted?side*.42:0;
      shin.rotation.x=mounted?-1.14:-Math.max(0,-stride)*.76-jump*.8;
      arm.rotation.x=mounted?1.01:-stride*.81;
      arm.rotation.z=side*(.1+.46*jump);
    }
  }
  root.scale.setScalar(1.085);
  return {root,pose};
}

export function saddleHorse(scene) {
  const root=group(scene),body=group(root);
  const bay=0xb4522b,mane=0x311c29,white=0xffe8c0;
  gem(body,bay,0,1.43,0,.716,.746,1.41);
  gem(body,0x92361d,0,1.36,.786,.709,.774,.795);
  gem(body,bay,0,1.444,-.793,.675,.781,.746);
  const neck=group(body,0,1.64,-.89);
  gem(neck,bay,0,.446,-.283,.442,.94,.569).rotation.x=-.47;
  for(let i=0;i<6;i++)gem(neck,mane,0,.01+i*.227,.28-i*.11,.213,.28,.269);
  const head=group(neck,0,.968,-.712);
  head.rotation.x=-.28;
  gem(head,bay,0,0,-.16,.403,.459,.705);
  gem(head,0xd8895c,0,-.087,-.633,.34,.333,.39);
  gem(head,white,0,.312,-.495,.099,.086,.4);
  for(const d of [-1,1]){
    gem(head,mane,d*.36,.046,-.321,.056,.072,.08);
    gem(head,0x321725,d*.226,-.06,-.923,.061,.078,.066);
    tube(head,bay,.212*d,.507,-.078,.016,.143,.496,5).rotation.z=-d*.2;
    beam(neck,boot,[d*.396,.895,-.992],[d*.464,.323,.553],.057);
    gem(body,mane,d*.583,1.64,0,.064,.36,.445);
    box(body,0x0c6476,d*.568,1.608,.29,.19,.71,1.15);
    box(body,gold,d*.677,1.31,.29,.055,.072,1.13);
    box(body,leather,d*.671,1.48,.719,.33,.51,.54);
    box(body,boot,d*.671,1.642,.719,.361,.218,.589);
    box(body,gold,d*.851,1.59,.756,.046,.107,.103);
  }
  tube(head,boot,0,-.053,-.674,.361,.362,.115).rotation.x=1.57;
  gem(body,boot,0,1.919,.072,.689,.3,.882);
  tube(body,0x337c8d,0,2.004,.744,.194,.194,1.35).rotation.z=1.57;
  for(const d of [-1,1]) tube(body,boot,d*.44,2.005,.745,.212,.212,.087).rotation.z=1.57;
  const legs=[];
  for(const x of [-1,1])for(const z of [-1,1]){
    const hip=group(body,x*.394,1.335,z*.829),knee=group(hip,0,-.597,0);
    gem(hip,bay,0,-.194,0,.238,.547,.297);
    tube(knee,0x722a20,0,-.193,0,.144,.113,.477,7);
    tube(knee,white,0,-.473,0,.119,.14,.238,7);
    box(knee,mane,0,-.637,-.038,.295,.203,.357);
    legs.push({x,z,hip,knee});
  }
  const tail=group(body,0,1.737,1.322);
  for(let i=0;i<3;i++)gem(tail,mane,0,-.269-i*.363,.18+i*.131,.224-i*.025,.476,.241);
  contactShadow(root,.77,1.76);
  return {root,pose(t,phase,movement){
    body.position.y=.067*Math.sin(phase*2)*movement;
    neck.rotation.x=.034*Math.sin(t*2)+.11*Math.sin(phase)*movement;
    tail.rotation.x=-.09-movement*.38;
    tail.rotation.z=.31*Math.sin(t*2.47+.5);
    for(const {x,z,hip,knee} of legs) {
      const stride=Math.sin(phase+x*.35)*x*z*movement;
      hip.rotation.x=stride*.67+z*.08;
      knee.rotation.x=-Math.max(0,-stride)*.87;
    }
  }};
}

export function townsfolk(scene,stop,i) {
  const g=group(scene),fabric=stop.color;
  const hair=i===0?0xffecd5:[0x522b29,0x84422b,0x583857][i%3];
  for(const d of [-1,1]) {
    box(g,boot,d*.187,.24,.01,.27,.47,.32);
    box(g,boot,d*.187,.096,.084,.296,.185,.439);
    gem(g,fabric,d*.387,1.21,0,.212,.382,.211).rotation.z=d*.31;
    gem(g,skin,d*.478,.927,.12,.151,.196,.159);
  }
  tube(g,fabric,0,.94,0,.344,.54,1.18,10);
  tube(g,gold,0,.391,0,.551,.55,.082);
  tube(g,boot,0,.934,0,.489,.49,.134);
  gem(g,cream,0,1.44,0,.479,.139,.434);
  const head=group(g,0,1.754,0);
  gem(head,skin,0,0,0,.396,.429,.364);
  gem(head,hair,0,.105,-.127,.417,.434,.34);
  for(const d of [-1,1]) {
    gem(head,navy,d*.146,.035,.33,.036,.053,.019);
    box(head,hair,d*.159,.109,.319,.154,.052,.056).rotation.z=d*.14;
    gem(head,skin,d*.366,0,0,.075,.096,.08);
    if(i===0)ring(head,0x7e4b2c,d*.151,.025,.36,.109,.014,12);
  }
  gem(head,skin,0,-.033,.374,.076,.078,.077);
  if(i===0||i===2) {
    tube(head,hair,0,-.369,.251,.327,.042,.571,8);
    for(const d of [-1,1])gem(head,hair,d*.134,-.116,.342,.206,.086,.099).rotation.z=-d*.29;
  }
  tube(head,fabric,0,.376,0,.321,.417,.217);
  tube(head,gold,0,.296,0,.428,.428,.063);
  beam(g,boot,[.59,0,.27],[.508,1.923,.24],.089);
  gem(g,gold,.506,1.91,.24,.146,.196,.146);
  contactShadow(g,.631,.41);
  g.scale.setScalar(1.12);
  return {root:g,head};
}
