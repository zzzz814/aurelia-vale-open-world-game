// World coordinates use metres. North is -Z on both maps.
import * as T from 'three';

export const TAU = Math.PI * 2;
export const clamp = (x,a=0,b=1) => Math.min(b,Math.max(a,x));
export const mix = (a,b,t) => a+(b-a)*t;
export const smooth = (a,b,x) => {
  const t = clamp((x-a)/(b-a));
  return t*t*(3-2*t);
};
export const distance = (p,q) => Math.hypot(p.x-q.x,p.z-q.z);
export function randomStream(seed) {
  let s = seed|0;
  return () => {
    s = (Math.imul(s,1664525)+1013904223)>>>0;
    return s/4294967296;
  };
}

export const stops = [
  {x:-34,z:79,place:'Bellflower',name:'Elder Oren',role:'Village elder',task:'Meet the village elder',item:'The royal dispatch',color:0x287876,
    greeting:'The tide returned a letter sealed with the lost crown. Will you ride for us?',
    farewell:'Take it to the keeper. Her light can reveal the hidden ink.'},
  {x:65,z:73,place:'Tidewatch',name:'Keeper Nia',role:'Light keeper',task:'Bring the sealed letter',item:'The glimmering letter',color:0xcb5141,
    greeting:'Hold it up to the lantern. Look, a wind rose under the wax!',
    farewell:'Seek the miller. He remembers the names of the winds.'},
  {x:-73,z:19,place:'Honeywind Mill',name:'Miller Bram',role:'Wind reader',task:'Find the wind reader',item:'The wind rose',color:0x477ea0,
    greeting:'The west wind! It sang through the old arches before my mill was built.',
    farewell:'Show this rose to the scholar at the western ruins.'},
  {x:-164,z:4,place:'Echo Ruins',name:'Scholar Ilys',role:'Archivist',task:'Deliver the wind rose',item:'The stone cipher',color:0x7553ae,
    greeting:'These stones tell of a crown sunk beneath the ice. The letter is a key.',
    farewell:'Cross the cedar bridge. The guard holds the last piece of the seal.'},
  {x:-55,z:-94,place:'Highsun Keep',name:'Captain Sera',role:'Gate captain',task:'Reach the castle gate',item:'The broken seal',color:0x354778,
    greeting:'Our oath is fulfilled. With these halves joined, the summit will open.',
    farewell:'Ride east to the pass, then follow the snow road to the shrine.'},
  {x:46,z:-192,place:'Crown Shrine',name:'Oracle Alba',role:'Sun oracle',task:'Restore the sun seal',item:'The sun seal',color:0xe19b29,
    greeting:'A hundred winters end with your arrival. Lay the seal beneath the arch.',
    farewell:'The Sunken Crown rises. Dawn belongs to the vale once more!'}
];
export const stable = {x:-18,z:92};
export const dock = {x:40,z:71};
export const bridge = {x:-55,z:-30};
export const viewpoints = [
  {name:'Bellflower Rise',x:0,z:156,radius:10},
  {name:'Gullwater Reach',x:72,z:18,radius:15},
  {name:'Wheatgold Hill',x:-110,z:14,radius:10},
  {name:'Cedar Crossing',x:-55,z:-47,radius:9},
  {name:'Saffron Crest',x:-198,z:154,radius:12},
  {name:'Pinewatch Pass',x:-145,z:-140,radius:12},
  {name:'Sunward Bluffs',x:189,z:-38,radius:12},
  {name:'Crown Outlook',x:69,z:-165,radius:10}
];
export const bridgeDeck = (x,z) => Math.abs(x+55)<4.65 && z>=-52 && z<=-8;
export const deckHeight = z => 3.9+1.9*Math.cos((z+30)*Math.PI/44);
export const onPier = (x,z) => Math.abs(x-40)<3 && z>=56 && z<=72;

const village=[-34,79], light=[65,73], mill=[-73,19], ruins=[-164,4], fork=[-55,-5],
      castle=[-55,-94], peak=[46,-192], lookout=[0,156], ferry=[40,78];
export const roads = [];
function road(a,b,points) {
  const curve = new T.CatmullRomCurve3([a,...points,b].map(([x,z])=>new T.Vector3(x,0,z)));
  const line = curve.getSpacedPoints(Math.ceil(curve.getLength()/1.35));
  roads.push({a,b,line,length:curve.getLength()});
}
road(lookout,village,[[10,151],[16,144],[12,137],[-6,133],[-20,128],[-27,114],[-23,100],[-28,88]]);
road(village,ferry,[[-16,80],[2,84],[22,80]]);
road(ferry,light,[[52,78]]);
road(village,mill,[[-42,66],[-55,54],[-64,38]]);
road(mill,ruins,[[-92,23],[-110,14],[-137,18],[-152,12]]);
road(ruins,fork,[[-147,-8],[-122,-5],[-97,-10],[-74,-5]]);
road(mill,fork,[[-66,8]]);
road(fork,castle,[[-55,-10],[-55,-50],[-55,-60],[-49,-73]]);
road(castle,peak,[[-32,-91],[-9,-98],[3,-120],[31,-126],[63,-122],[88,-136],[87,-157],[62,-168],[33,-163],[18,-175],[28,-189]]);
road(light,peak,[[90,91],[139,87],[175,60],[205,20],[204,-23],[177,-52],[167,-101],[129,-138],[106,-178],[76,-197]]);
road(lookout,light,[[40,168],[81,150],[112,116],[92,106]]);
road(lookout,ruins,[[-28,181],[-77,195],[-118,167],[-164,165],[-210,146],[-219,96],[-186,68],[-153,50]]);
road(ruins,mill,[[-130,52],[-92,58],[-83,41]]);
road(castle,peak,[[-98,-86],[-137,-115],[-144,-159],[-97,-191],[-41,-174],[-17,-205],[10,-212]]);

const buckets = new Map();
const tile = (x,z) => Math.floor(x/10)+100*Math.floor(z/10);
for(const r of roads) for(const p of r.line) {
  for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) {
    const k=tile(p.x,p.z)+i+100*j;
    if(!buckets.has(k)) buckets.set(k,[]);
    buckets.get(k).push(p);
  }
}
export function roadDistance(x,z) {
  let best=400;
  const nearby=buckets.get(tile(x,z));
  if(nearby) for(const p of nearby) best=Math.min(best,(p.x-x)**2+(p.z-z)**2);
  return Math.sqrt(best);
}

// Each delivery follows the same junctions on the ground and the two charts.
const itinerary = [[1],[2,3],[-3,-2,4],[5],[6,8],[9]];
export const legs=itinerary.map(indices=>indices.flatMap(i=>{
  const line=roads[Math.abs(i)-1].line;
  return i<0?[...line].reverse():line;
}));
export const shards = [
  [11,150],[-27,112],[-48,76],[16,81],[41,60],[78,73],[151,78],[202,21],
  [172,-69],[106,-176],[58,-180],[-15,-203],[-135,-159],[-89,-85],[-58,-37],[-52,-24],
  [-100,-8],[-176,1],[-132,53],[-72,35],[-208,108],[-168,161],[-85,191],[51,162]
].map(([x,z])=>({x,z}));
