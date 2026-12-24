/* DOC-T02 atlas adapter; world coordinates use the package's native pivot. */
(function(root){'use strict';
const BASE='assets/world/docks/crane/';
async function load({io,fetcher=fetch,ImageClass=root.Image}={}){
 const folder='docks/crane/';
 async function manifest(){
  if(io)return io.json(folder+'animations.json');
  const response=await fetcher(BASE+'animations.json');
  if(!response.ok)throw Error('Animações DOC-T02 indisponíveis');
  return response.json();
 }
 const data=await manifest(),clips=Object.fromEntries(Object.entries(data.clips).filter(([id])=>/^C\d\d$/.test(id)));
 const images=Object.create(null);
 function image(name,height){
  if(io)return io.image(folder+name,1024,height);
  return new Promise((resolve,reject)=>{const im=new ImageClass();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Atlas DOC-T02 indisponível: '+name));im.src=BASE+name;});
 }
 await Promise.all(Object.entries(clips).map(async([id,clip])=>{
  const name=clip.sheet.split('/').at(-1);
  if(!/^g9_c\d\d_[a-z0-9_]+\.png$/.test(name))throw Error('Atlas DOC-T02 inválido');
  const height=Math.ceil(clip.frames.length/4)*256;
  const [color,mask]=await Promise.all([image(name,height),image(name.replace('.png','_emission.png'),height)]);
  if(color.naturalWidth!==mask.naturalWidth||color.naturalHeight!==mask.naturalHeight||color.naturalWidth!==1024)throw Error('Dimensões DOC-T02 inválidas');
  images[id]={color,mask};
 }));
 function frame(id,time){const clip=clips[id];if(!clip||!Number.isFinite(time)||time<0)throw Error('Quadro DOC-T02 inválido');let ms=time*1000;if(clip.loop)ms%=clip.duration_ms;else ms=Math.min(ms,clip.duration_ms-0.001);let index=0;while(index<clip.ms.length-1&&ms>=clip.ms[index])ms-=clip.ms[index++];return {index,sx:(index%4)*256,sy:Math.floor(index/4)*256,anchor:clip.anchor,image:images[id].color,mask:images[id].mask};}
 function draw(ctx,id,time,x,y,lighting){const f=frame(id,time),left=Math.round(x-f.anchor[0]),top=Math.round(y-f.anchor[1]);ctx.drawImage(f.image,f.sx,f.sy,256,256,left,top,256,256);lighting?.spriteEmission?.(f.mask,f.sx,f.sy,256,256,left,top,256,256,f.image);return f;}
 function drawEncounter(ctx,encounter,time,x,y,lighting){
  const {state,elapsed,pattern}=encounter.view();
  const clip={inactive:'C00',intro:'C01',telegraph:'C03',attack:pattern===0?'C04':'C05',low:'C05',recovery:'C06',vulnerable:'C08',phase:'C11',defeat:'C13',defeated:'C13'}[state];
  const duration=clips[clip].duration_ms/1000;
  const clock=state==='inactive'?time:state==='low'||state==='defeated'?duration-.001:
   encounter.config[state]?elapsed/encounter.config[state]*duration:elapsed;
  return draw(ctx,clip,clock,x,y,lighting);
 }
 return Object.freeze({frame,draw,drawEncounter});
}
const api=Object.freeze({load});if(typeof module!=='undefined'&&module.exports)module.exports=api;root.BlackoutCraneNineArt=api;
})(globalThis);
