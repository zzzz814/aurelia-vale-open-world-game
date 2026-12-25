// Shared goldwork, text and pictograms for the instruments and the atlas.
export const ivory='#fff5d8', gold='#ffd273', ink='#112939', cyan='#64e4d6';
export const serif='Georgia, "Times New Roman", serif', sans='Arial, sans-serif';

export function finishPath(c,fill,stroke,width=1){
  if(fill){c.fillStyle=fill;c.fill();}
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke();}
}
export function plate(c,x,y,w,h,r,fill,stroke,width=1) {
  c.beginPath();c.roundRect(x,y,w,h,r);finishPath(c,fill,stroke,width);
}
export function disk(c,x,y,r,fill,stroke,width=1){
  c.beginPath();c.arc(x,y,r,0,2*Math.PI);finishPath(c,fill,stroke,width);
}
export function poly(c,points,fill,stroke,width=1){
  c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  if(fill)c.closePath();
  finishPath(c,fill,stroke,width);
}
export function diamond(c,x,y,r,fill,stroke,width=1){
  poly(c,[x,y-r,x+r,y,x,y+r,x-r,y],fill,stroke,width);
}
export function label(c,str,x,y,size,color=ivory,align='left',family=sans,weight=700,outline=null){
  c.font=weight+' '+size+'px '+family;
  c.textAlign=align;c.textBaseline='middle';
  if(outline){c.lineJoin='round';c.lineWidth=3.5;c.strokeStyle=outline;c.strokeText(str,x,y);}
  c.fillStyle=color;c.fillText(str,x,y);
}
export function track(c,str,x,y,size,spacing,color,align='left',family=sans){
  c.font='bold '+size+'px '+family;
  const w=c.measureText(str).width+spacing*(str.length-1);
  if(align==='center')x-=w/2;
  for(const k of str){
    label(c,k,x,y,size,color,'left',family);
    x+=c.measureText(k).width+spacing;
  }
}
export function sun(c,x,y,s,color=gold){
  c.save();c.translate(x,y);c.scale(s,s);
  for(let i=0;i<12;i++){
    c.rotate(Math.PI/6);
    poly(c,[-1.9,-9.3,0,i%2?-18:-13,1.9,-9.3],color);
  }
  disk(c,0,0,7,null,color,2);
  diamond(c,0,0,4.4,color);
  c.restore();
}
export function shard(c,x,y,s) {
  c.save();c.translate(x,y);c.scale(s,s);
  poly(c,[0,-15,9,0,0,15,-9,0],'#ffb127','#fff5af',1.6);
  poly(c,[0,-14,0,0,-8,0],'#fffbb1');
  poly(c,[8,0,0,14,0,0],'#f6821f');
  poly(c,[0,-14,8,0,0,0],'#fff06f');
  c.restore();
}
export function viewpoint(c,x,y,s=1) {
  c.save();c.translate(x,y);c.scale(s,s);
  disk(c,0,0,12,ink,cyan,1.5);
  disk(c,-5,-4,2,gold);
  poly(c,[-9,5,-4,-1,-1,2,3,-6,9,5],cyan);
  poly(c,[0,-.5,3,-6,6,-.5,3,-2],ivory);
  c.restore();
}
export function arrow(c,x,y,a,s=1) {
  c.save();c.translate(x,y);c.rotate(-a);c.scale(s,s);
  poly(c,[0,-16,10,10,0,6,-10,10],ivory,ink,4);
  poly(c,[0,-13,8,8,0,4,-8,8],'#38e6e6',ivory,2);
  c.restore();
}
export function crown(c,x,y,s,tint=gold) {
  c.save();c.translate(x,y);c.scale(s,s);
  poly(c,[-13,-7,-6,-1,0,-11,6,-1,13,-7,10,6,-10,6],tint);
  plate(c,-10,8,20,2.6,1,tint);
  diamond(c,0,1,3,ink);
  for(let j=-1;j<=1;j++)disk(c,13*j,j?-9:-12,1.75,tint);
  c.restore();
}
export function inset(c,x,y,w,h) {
  plate(c,x+1,y+4,w,h,13,'#0b14273d');
  const wash=c.createLinearGradient(x,y,x+w,y+h);
  wash.addColorStop(0,'#102e3af7');wash.addColorStop(1,'#132034f0');
  plate(c,x,y,w,h,13,wash,'#172331',2);
  plate(c,x+3,y+3,w-6,h-6,10,null,'#edc475a6',1.2);
  for(const d of [-1,1]){
    const u=x+(d<0?3:w-3);
    diamond(c,u,y+h*.5,3,gold);
  }
}
export function questMarker(c,x,y,r) {
  diamond(c,x,y,r+3,ink,gold,1.5);
  diamond(c,x,y,r,'#ffbc38','#fff6af',1.7);
  label(c,'!',x,y+1,r*1.27,ink,'center',sans,900);
}
