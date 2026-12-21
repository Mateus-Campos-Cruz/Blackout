/* Native C01 recrops, timing and neutral emissive masks. No gameplay effects. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.BlackoutCampaignArt=api;})(globalThis,()=>{
'use strict';
function frameAt(pack,ms){let t=Math.max(0,ms);for(const f of pack.activation.frames){if(t<f.ms)return f.asset;t-=f.ms;}return pack.activation.frames.at(-1).asset;}
function validate(pack){
 const fail=()=>{throw Error('Metadados C01 inválidos');};
 if(pack?.version!==1||pack.package!=='LUM-PRO-C01'||!pack.assets||Object.keys(pack.assets).length!==17)fail();
 for(const [id,a] of Object.entries(pack.assets)){if(id!==a.id||!/^PRO-C01-(DEVICE|ACT|FACADE)-\d\d$/.test(id)||!/^assets\/world\/campaign\/pro-c01\/[a-z0-9_\/-]+\.png$/.test(a.image)||a.image.includes('..')||!Array.isArray(a.rect)||a.rect.length!==4||a.rect.some(v=>!Number.isInteger(v)||v<0)||!Array.isArray(a.anchor)||a.anchor.length!==2||a.anchor.some((v,i)=>!Number.isFinite(v)||v<0||v>a.rect[i+2]))fail();
  for(const m of a.masks||[])if(!/^assets\/world\/campaign\/pro-c01\/[a-z0-9_\/-]+\.png$/.test(m.image)||m.image.includes('..')||JSON.stringify(m.rect)!==JSON.stringify(a.rect)||!/^#[a-f0-9]{6}$/i.test(m.color))fail();
 }
 const anim=pack.activation;if(!anim||!Array.isArray(anim.frames)||anim.frames.length!==8||anim.frames.some(f=>!pack.assets[f.asset]||!Number.isInteger(f.ms)||f.ms<=0)||anim.frames.reduce((n,f)=>n+f.ms,0)!==anim.durationMs||anim.durationMs!==1320||anim.pemAtMs!==anim.frames.slice(0,anim.triggerFrame).reduce((n,f)=>n+f.ms,0)||anim.triggerFrame!==3)fail();return pack;
}
async function load(){const r=await fetch('assets/world/campaign/art.json');if(!r.ok)throw Error('Arte C01 indisponível');const pack=validate(await r.json()),images=new Map(),tints=new Map();const paths=new Set(Object.values(pack.assets).flatMap(a=>[a.image,...a.masks.map(m=>m.image)]));
 await Promise.all([...paths].map(async path=>{images.set(path,await new Promise((ok,fail)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>fail(Error('Imagem C01 indisponível: '+path));im.src=path;}));}));
 for(const a of Object.values(pack.assets))for(const descriptor of [{image:a.image,rect:a.rect},...a.masks]){const im=images.get(descriptor.image),[x,y,w,h]=descriptor.rect;if(x+w>im.naturalWidth||y+h>im.naturalHeight)throw Error('Recorte C01 fora do atlas');}
 function tint(mask){const key=mask.image+'|'+mask.rect.join(',')+'|'+mask.color;if(tints.has(key))return tints.get(key);const c=document.createElement('canvas'),[x,y,w,h]=mask.rect;c.width=w;c.height=h;const ctx=c.getContext('2d');ctx.drawImage(images.get(mask.image),x,y,w,h,0,0,w,h);ctx.globalCompositeOperation='source-in';ctx.fillStyle=mask.color;ctx.fillRect(0,0,w,h);tints.set(key,c);return c;}
 function draw(ctx,id,x,y,scale=1,emissive=1){const a=pack.assets[id];if(!a)throw Error('Recurso C01 desconhecido');ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(images.get(a.image),...a.rect,x,y,a.size[0]*scale,a.size[1]*scale);ctx.globalCompositeOperation='lighter';for(const m of a.masks){if(m.kind==='target_window')continue;ctx.globalAlpha=Math.min(.55,emissive*.4);ctx.drawImage(tint(m),x,y,a.size[0]*scale,a.size[1]*scale);}ctx.restore();}
 return {pack,draw,frameAt:ms=>frameAt(pack,ms),get:id=>pack.assets[id],imageCount:images.size};
}
return {frameAt,validate,load};
});
