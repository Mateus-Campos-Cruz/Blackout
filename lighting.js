/* Canvas lighting for validated artwork. No gameplay, Collision or save mutations. */
(function(root){
'use strict';
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function animationFrame(animation,time){
  let ms=time*1000;
  if(ms<0)return null;
  if(animation.repeat==='loop')ms%=animation.total_duration_ms;
  else if(ms>=animation.total_duration_ms)return null;
  for(const frame of animation.frames){if(ms<frame.duration_ms)return frame.id;ms-=frame.duration_ms;}
  return null;
}
function rayRect(x,y,dx,dy,r){
  let near=0,far=Infinity;
  for(const [p,d,lo,hi] of [[x,dx,r.x,r.x+r.w],[y,dy,r.y,r.y+r.h]]){
    if(Math.abs(d)<1e-9){if(p<lo||p>hi)return Infinity;continue;}
    let a=(lo-p)/d,b=(hi-p)/d;if(a>b)[a,b]=[b,a];
    near=Math.max(near,a);far=Math.min(far,b);
    if(near>far)return Infinity;
  }
  return near;
}
function architecturalWalls(map,graphics){
  const result=[...(map.visualOccluders||[])],claimed=new Set();
  for(const e of map.entities||[])if(e.type==='building'||e.type==='facade'){
    result.push({x:e.x-e.width/2,y:e.y-e.height,w:e.width,h:e.height});
    for(let y=(e.y-e.height)/32;y<e.y/32;y++)for(let x=(e.x-e.width/2)/32;x<(e.x+e.width/2)/32;x++)claimed.add(y*map.width+x);
  }
  const terrain=map.graphicLayers.find(l=>l.name==='terrain');
  for(let y=0;y<map.height;y++){
    let start=-1;
    for(let x=0;x<=map.width;x++){
      const t=x<map.width?graphics.catalog[terrain.tiles[y][x]]:null;
      const wall=t&&['lumen_facades_03','lumen_roofs_05'].includes(t.id)&&!claimed.has(y*map.width+x);
      if(wall&&start<0)start=x;
      if(!wall&&start>=0){result.push({x:start*32,y:y*32,w:(x-start)*32,h:32});start=-1;}
    }
  }
  for(const e of map.entities||[])if(e.type==='urban'&&e.atlasId==='lumen_urban_tall_07c'&&[3,6,7].includes(e.localId))
    result.push({x:e.x-12,y:e.y-28,w:24,h:28});
  // Industrial machinery footprints come from artwork, never from the physics mask.
  const details=map.graphicLayers.find(l=>l.name==='details');
  for(let y=0;y<map.height;y++)for(let x=0;x<map.width;x++){
    const t=graphics.catalog[details.tiles[y][x]];
    if(t?.id==='lumen_energy_equipment_09c'&&t.localId%2===0&&Math.floor(t.localId/8)%2===0)
      result.push({x:x*32,y:y*32,w:64,h:64});
  }
  return result;
}
function visibility(x,y,radius,walls,samples=64){
  let ox=x,oy=y;
  // A luminous window is on a facade. Project its halo outside its own building.
  const own=walls.find(r=>x>r.x&&x<r.x+r.w&&y>r.y&&y<r.y+r.h);
  if(own){
    const sides=[{d:x-own.x,x:own.x-.5,y},{d:own.x+own.w-x,x:own.x+own.w+.5,y},
      {d:y-own.y,x,y:own.y-.5},{d:own.y+own.h-y,x,y:own.y+own.h+.5}];
    sides.sort((a,b)=>a.d-b.d);ox=sides[0].x;oy=sides[0].y;
  }
  const nearby=walls.filter(r=>r!==own&&r.x<ox+radius&&r.x+r.w>ox-radius&&r.y<oy+radius&&r.y+r.h>oy-radius);
  if(own)nearby.push(own);
  const points=[];
  for(let i=0;i<samples;i++){
    const a=i*TAU/samples,dx=Math.cos(a),dy=Math.sin(a);
    let dist=radius;
    for(const rect of nearby)dist=Math.min(dist,rayRect(ox,oy,dx,dy,rect));
    points.push([ox+dx*dist,oy+dy*dist]);
  }
  return points;
}
function pointInPolygon(x,y,points){
  let inside=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [ax,ay]=points[i],[bx,by]=points[j];
    if(((ay>y)!==(by>y))&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
  }
  return inside;
}
async function load({baseUrl,fetcher=fetch,ImageClass=root.Image}={}){
  const base=new URL('assets/lighting/',baseUrl||root.document.baseURI);
  const response=await fetcher(new URL('config.json',base),{cache:'no-store'});
  if(!response.ok)throw Error('Configuração de iluminação indisponível');
  const config=await response.json();
  const images={};
  async function image(key,file,w,h){
    if(!/^[a-zA-Z0-9_.-]+\.png$/.test(file))throw Error('Imagem luminosa inválida');
    const im=await new Promise((resolve,reject)=>{const i=new ImageClass();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('Falha de iluminação: '+file));i.src=new URL(file,base).href;});
    if(im.decode)await im.decode();
    if(w&&(im.naturalWidth!==w||im.naturalHeight!==h))throw Error('Dimensões de iluminação inválidas: '+file);
    images[key]=im;
  }
  await Promise.all([...Object.entries(config.images).map(([k,v])=>image(k,v.file,v.width,v.height)),
    ...config.masks.map(f=>image(f,f))]);
  for(const rule of config.rules)if(rule.mask){
    const im=images[rule.mask],[x,y,w,h]=rule.crop;
    if(x<0||y<0||x+w>im.naturalWidth||y+h>im.naturalHeight)throw Error('Recorte emissivo inválido');
  }
  return {config,images};
}
function create({map,graphics,assets,pack,width=960,height=576,document=root.document}){
  const {config,images}=pack,settings={...config.settings},imageInfo=new WeakMap(),rules=new Map();
  const anims=new Map(config.animations.map(a=>[a.id,a])),walls=architecturalWalls(map,graphics);
  const make=(w=width,h=height)=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').imageSmoothingEnabled=false;return c};
  const lightMap=make(),emission=make(),glowMap=make(),lit=lightMap.getContext('2d'),em=emission.getContext('2d'),glow=glowMap.getContext('2d');
  const tinted=new Map(),polygons=new Map(),pool=[],stats={},unlitMasks=new WeakMap();
  let ctx,native,game,camx=0,camy=0,owner=null,collecting=false,previousTime=0,epoch=null,frame=0,fresh=false,needsRefresh=false,hasEmission=false;
  const sources=new Map(),active=[],staticAtmosphere=[],sourceOverrides=new Map();
  let bufferScale=1;
  for(const t of graphics.catalog)imageInfo.set(t.image,t.id);
  for(const [path,im] of Object.entries(assets))if(im&&typeof im==='object'&&path.includes('/environment/'))
    imageInfo.set(im,path.split('/').pop().replace('.png',''));
  for(const rule of config.rules){
    const key=rule.source+'|'+rule.rect.join(',');
    if(!rules.has(key))rules.set(key,[]);
    rules.get(key).push(rule);
  }
  function configure(values={}){
    if(values.enabled===true&&!settings.enabled)needsRefresh=true;
    for(const k of ['enabled','occlusion','reducedMotion','emissive','atmosphere','reflections'])if(typeof values[k]==='boolean')settings[k]=values[k];
    for(const k of ['opacity','intensity'])if(Number.isFinite(values[k]))settings[k]=clamp(values[k],0,k==='intensity'?2:1);
    if(/^#[0-9a-f]{6}$/i.test(values.ambient||''))settings.ambient=values.ambient;
    if(['high','low'].includes(values.quality)&&values.quality!==settings.quality){
      settings.quality=values.quality;polygons.clear();bufferScale=values.quality==='low'?.5:1;
      for(const c of [lightMap,glowMap]){c.width=Math.ceil(width*bufferScale);c.height=Math.ceil(height*bufferScale);c.getContext('2d').imageSmoothingEnabled=false;}
    }
    settings.maxLights=settings.quality==='low'?24:48;
    settings.maxAtmosphere=settings.quality==='low'?4:8;
    return {...settings};
  }
  function tile(id){return config.resources[id]}
  function tint(id,color){
    const key=id+'|'+color;
    if(tinted.has(key))return tinted.get(key);
    const r=tile(id),[sx,sy,w,h]=r.rect_xywh,c=make(w,h),cctx=c.getContext('2d');
    cctx.drawImage(images[r.family],sx,sy,w,h,0,0,w,h);
    cctx.globalCompositeOperation='source-in';cctx.fillStyle=color;cctx.fillRect(0,0,w,h);
    tinted.set(key,c);return c;
  }
  function sprite(target,id,x,y,alpha=1){
    const r=tile(id),[sx,sy,w,h]=r.rect_xywh;
    target.globalAlpha=alpha;target.drawImage(images[r.family],sx,sy,w,h,Math.round(x),Math.round(y),w,h);
  }
  function source(key,x,y,color,radius,intensity,mask='LUM-T12-A-00',rotation=0){
    let s=sources.get(key);
    if(!s){s={key,strength:0};sources.set(key,s);}
    Object.assign(s,{x,y,color,radius,intensity,mask,rotation,seen:frame});
    return s;
  }
  function capture(im,args){
    if(!collecting||!im)return;
    let sx,sy,sw,sh,x,y,w,h;
    if(args.length===8)[sx,sy,sw,sh,x,y,w,h]=args;
    else if(args.length===4){[x,y,w,h]=args;sx=sy=0;sw=im.naturalWidth;sh=im.naturalHeight;}
    else return;
    if(!sw||!sh||w<=1||h<=1)return;
    // Erase previous emission with the current sprite alpha, in the same Y order.
    if(hasEmission){
      em.save();em.setTransform(ctx.getTransform());
      em.globalCompositeOperation='destination-out';em.globalAlpha=ctx.globalAlpha;
      em.drawImage(im,sx,sy,sw,sh,x,y,w,h);em.restore();
    }
    em.globalCompositeOperation='source-over';
    if(owner?.state==='off')return;
    const list=rules.get(imageInfo.get(im)+'|'+[sx,sy,sw,sh].join(','));
    if(!list)return;
    for(const rule of list){
      if(rule.owner&&owner?.preset!==rule.owner)continue;
      // Grid power is shared by the experimental world. Campaign devices and
      // emergency/candle light remain independent; diagnostic LUZ is separate.
      const domestic=rule.source.startsWith('lumen_interior_');
      const independent=domestic?(rule.source==='lumen_interior_personal_props_13f'&&rule.rect[0]===64&&rule.rect[1]===64)||(rule.source==='lumen_interior_technology_13g'&&rule.rect[1]===96&&[32,64].includes(rule.rect[0])):!['lumen_openings_04','lumen_urban_equipment_07b','lumen_urban_tall_07c','lumen_signs_08a','lumen_signage_08b','lumen_neon_08c','lumen_industrial_pipes_09a','lumen_energy_equipment_09c'].includes(rule.source);
      if(game.cityPowered===false&&(rule.power==='grid'||(rule.power!=='independent'&&!independent))){
        let dark=unlitMasks.get(rule);
        if(!dark){const [cx,cy,cw,ch]=rule.crop;dark=make(cw,ch);const dc=dark.getContext('2d');if(rule.mask)dc.drawImage(images[rule.mask],cx,cy,cw,ch,0,0,cw,ch);else{const r=tile(rule.overlay);dc.drawImage(images[r.family],...r.rect_xywh,0,0,cw,ch);}dc.globalCompositeOperation='source-in';dc.fillStyle='#26303b';dc.fillRect(0,0,cw,ch);unlitMasks.set(rule,dark);}
        native.call(ctx,dark,0,0,dark.width,dark.height,x,y,dark.width/sw*w,dark.height/sh*h);
        continue;
      }
      const [cx,cy,cw,ch]=rule.crop,dx=x,dy=y;
      let id=rule.overlay;
      if(rule.animation&&!settings.reducedMotion){
        let time=game.time+(x+y)*.007;
        id=animationFrame(anims.get(rule.animation),time)||id;
      }
      em.globalAlpha=ctx.globalAlpha;
      if(rule.mask)em.drawImage(images[rule.mask],cx,cy,cw,ch,Math.round(dx-camx),Math.round(dy-camy),cw/sw*w,ch/sh*h);
      else{
        const r=tile(id),[rx,ry,rw,rh]=r.rect_xywh;
        em.drawImage(images[r.family],rx,ry,rw,rh,Math.round(dx-camx),Math.round(dy-camy),rw,rh);
      }
      hasEmission=true;stats.emissions++;
      const e=rule.light;
      const pts=e?[e.light_anchor_in_overlay_px]:rule.points||[];
      for(let n=0;n<pts.length;n++){
        if(rule.halo===false)continue;
        const [px,py]=pts[n],color=e?.color_suggested||rule.color;
        let strength=e?.intensity_suggested??rule.intensity;
        if(rule.animation==='LIGHT-FLICKER'&&!settings.reducedMotion)strength*=.9+.1*Math.sin(game.time*4+x);
        const s=source(rule.source+'|'+Math.round(dx)+','+Math.round(dy)+'|'+n,dx+px,dy+py,
          color,(e?.radius_px_suggested||rule.radius)*1.7,strength,e?.mask_id);
        s.surface=id;
      }
    }
    em.globalAlpha=1;
  }
  // Bounded environmental instances at actual pipe/machinery positions.
  const details=map.graphicLayers.find(l=>l.name==='details');
  let pipes=0,machines=0;
  for(let y=0;y<map.height;y++)for(let x=0;x<map.width;x++){
    const t=graphics.catalog[details.tiles[y][x]];
    if(t?.id==='lumen_industrial_pipes_09a'&&pipes++%3===0)
      staticAtmosphere.push({x:x*32+16,y:y*32+12,id:'vapor_tubulacao',phase:x*.7+y});
    if(t?.id==='lumen_energy_equipment_09c'&&t.localId%2===0&&Math.floor(t.localId/8)%2===0&&machines++%2===0)
      staticAtmosphere.push({x:x*32+32,y:y*32+14,id:'fumaca_industrial',phase:y*.31+x});
  }
  for(const [x,y] of config.dustCells)
    staticAtmosphere.push({x:x*32,y:y*32,id:'poeira_suspensa',phase:x*.13});
  function event(id,x,y,time){
    const item=pool.find(p=>!p.active)||pool[pool.length<12?pool.push({})-1:0];
    Object.assign(item,{active:true,id,x,y,start:time});
  }
  function begin(context,state){
    ctx=context;game=state;frame++;camx=Math.round(game.camx||0);camy=Math.round(game.camy||0);owner=null;hasEmission=false;
    fresh=epoch!==game||needsRefresh;needsRefresh=false;
    if(fresh){epoch=game;previousTime=game.time;for(const p of pool)p.active=false;for(const s of sources.values())s.strength=0;}
    stats.start=performance.now();stats.lights=0;stats.emissions=0;stats.particles=0;stats.reflections=0;stats.walls=walls.length;
    em.setTransform(1,0,0,1,0,0);em.clearRect(0,0,width,height);
    if(!settings.enabled)return;
    native=ctx.drawImage;
    collecting=true;
    ctx.drawImage=function(im,...args){native.call(ctx,im,...args);capture(im,args);};
  }
  function ground(){
    if(!settings.enabled||settings.reflections===false)return;
    const terrain=graphics.terrain;
    ctx.save();
    const x0=Math.max(0,Math.floor(camx/32)),y0=Math.max(0,Math.floor(camy/32));
    let count=0;
    for(let y=y0;y<Math.min(map.height,Math.ceil((camy+height)/32));y++)for(let x=x0;x<Math.min(map.width,Math.ceil((camx+width)/32));x++){
      const t=graphics.catalog[terrain.tiles[y][x]];
      if(!t||!((t.id==='lumen_terrain_01'&&[2,10].includes(t.localId))||(t.id==='lumen'&&[5,6].includes(t.localId))))continue;
      let nearest=null,d=180;
      for(const s of active){
        const tx=x*32+16,ty=y*32+16,dd=Math.hypot(s.x-tx,s.y-ty);
        if(dd>=Math.min(d,s.radius)||s.strength<=.03)continue;
        const shape=polygons.get(s.key);
        if(settings.occlusion&&shape&&!pointInPolygon(tx,ty,shape.points))continue;
        nearest=s;d=dd;
      }
      if(!nearest||count>=(settings.quality==='low'?32:96))continue;
      count++;
      const id=t.localId===10?'LUM-T12-E-03':t.id==='lumen'?'LUM-T12-E-07':'LUM-T12-E-02';
      ctx.globalAlpha=.25*(1-d/180);ctx.drawImage(tint(id,nearest.color),x*32,y*32,32,32);
    }
    ctx.restore();stats.reflections=count;
  }
  function setOwner(e){owner=e||null}
  const spriteEmissionCache=new WeakMap();
  function spriteEmission(mask,sx,sy,sw,sh,x,y,w,h,sourceAtlas){
    if(!settings.enabled||settings.emissive===false||!mask)return;
    let frames=spriteEmissionCache.get(mask);if(!frames){frames=new Map();spriteEmissionCache.set(mask,frames);}
    const key=[sx,sy,sw,sh].join(',');let colored=frames.get(key);
    if(!colored){colored=make(sw,sh);const color=colored.getContext('2d');color.drawImage(mask,sx,sy,sw,sh,0,0,sw,sh);color.globalCompositeOperation='source-in';if(sourceAtlas)color.drawImage(sourceAtlas,sx,sy,sw,sh,0,0,sw,sh);else{color.fillStyle='#37c9f3';color.fillRect(0,0,sw,sh);}frames.set(key,colored);}
    em.save();em.setTransform(ctx.getTransform());em.globalAlpha=ctx.globalAlpha*.55;
    em.globalCompositeOperation='source-over';em.drawImage(colored,0,0,sw,sh,x,y,w,h);em.restore();
    hasEmission=true;stats.emissions++;
  }
  function dynamics(){
    const ion=game.ion,empAge=game.time-game.player.empAt,emp=empAge>=0?Math.max(0,1-empAge/.48):0;
    if(ion.active!==false)source('ion',ion.x,ion.y-5,'#56dfe9',ion.laserUntil>game.time?155:112,.78,'LUM-T12-A-00');
    if(emp>0)source('emp',game.player.x,game.player.y,'#63e6f4',100+50*(1-emp),emp*.85,'LUM-T12-A-02');
    if(ion.laserUntil>game.time&&ion.laserTo){
      const a=ion.laserFrom||ion,b=ion.laserTo;
      source('laser',(a.x+b.x)/2,(a.y+b.y)/2,'#8cebf0',Math.min(170,Math.hypot(a.x-b.x,a.y-b.y)),.6,'LUM-T12-A-03',Math.atan2(b.y-a.y,b.x-a.x));
    }
    const g=map.props.gate;
    if(!game.gateOpen)source('gate',(g[0]+.5)*32,(g[1]+.5)*32,game.gateStun>game.time?'#36d7da':'#c95966',65,.42,'LUM-T12-A-04');
    const cp=game.checkpoint;
    if(!map.interior)source('checkpoint',cp.x-6,cp.y,'#36d7da',70,.32,'LUM-T12-A-03');
    if(game.time-game.player.empAt>=0&&game.time-game.player.empAt<.05&&previousTime<=game.player.empAt)
      event('fragmentos_energia',game.player.x,game.player.y,game.player.empAt);
    if(game.ion.laserUntil>game.time&&previousTime<=game.player.laserAt&&game.ion.laserTo)
      event('faiscas_ocasionais',game.ion.laserTo.x,game.ion.laserTo.y,game.player.laserAt);
  }
  function atmosphere(){
    if(settings.reducedMotion||settings.atmosphere===false)return;
    let n=0;
    for(let index=0;index<pool.length+staticAtmosphere.length;index++){
      const p=index<pool.length?pool[index]:staticAtmosphere[index-pool.length];
      if(p.start!==undefined&&!p.active)continue;
      if(p.x<camx-40||p.x>camx+width+40||p.y<camy-50||p.y>camy+height+40)continue;
      const a=anims.get(p.id),time=p.start!==undefined?game.time-p.start:game.time+p.phase;
      const id=animationFrame(a,time);
      if(!id){p.active=false;continue;}
      if(n++>=settings.maxAtmosphere)break;
      const [ax,ay]=a.frame_anchor_px;
      sprite(ctx,id,p.x-camx-ax,p.y-camy-ay,.32);
    }
    ctx.globalAlpha=1;stats.particles=Math.min(n,settings.maxAtmosphere);
  }
  function finish(){
    if(!settings.enabled){stats.ms=performance.now()-stats.start;previousTime=game.time;return;}
    ctx.drawImage=native;collecting=false;
    dynamics();
    const dt=clamp(game.time-previousTime,0,.1),smoothing=fresh?1:1-Math.exp(-dt*12);
    active.length=0;
    for(const [key,s] of sources){
      const override=sourceOverrides.get(key);
      if(override){for(const k of ['color','radius','intensity'])if(override[k]!==undefined)s[k]=override[k];}
      const target=s.seen===frame&&override?.enabled!==false?s.intensity:0;
      s.strength+=(target-s.strength)*smoothing;
      if(frame-s.seen>180){sources.delete(key);polygons.delete(key);continue;}
      if(s.strength<.003||s.x+s.radius<camx||s.y+s.radius<camy||s.x-s.radius>camx+width||s.y-s.radius>camy+height)continue;
      active.push(s);
    }
    active.sort((a,b)=>(a.key==='ion'?-1:b.key==='ion'?1:0)||b.strength-a.strength);
    lit.setTransform(bufferScale,0,0,bufferScale,0,0);lit.globalCompositeOperation='source-over';lit.globalAlpha=1;
    lit.fillStyle=settings.ambient;lit.fillRect(0,0,width,height);
    glow.setTransform(bufferScale,0,0,bufferScale,0,0);glow.clearRect(0,0,width,height);
    for(let lightIndex=0;lightIndex<Math.min(active.length,settings.maxLights);lightIndex++){
      const s=active[lightIndex];
      const r=s.radius,ox=s.x-camx,oy=s.y-camy;
      lit.save();lit.globalCompositeOperation='lighter';lit.globalAlpha=clamp(s.strength*settings.intensity,0,1);
      if(settings.occlusion){
        const stamp=[s.x,s.y,r,settings.quality].join(',');
        let cached=polygons.get(s.key);
        if(!cached||cached.stamp!==stamp){cached={stamp,points:visibility(s.x,s.y,r,walls,settings.quality==='low'?40:72)};polygons.set(s.key,cached);}
        lit.beginPath();cached.points.forEach(([x,y],i)=>i?lit.lineTo(x-camx,y-camy):lit.moveTo(x-camx,y-camy));lit.closePath();lit.clip();
      }
      const mask=tint(s.mask||'LUM-T12-A-00',s.color);
      lit.translate(ox,oy);lit.rotate(s.rotation||0);lit.drawImage(mask,-r,-r,r*2,r*2);lit.restore();
      if(settings.quality==='high'){glow.save();glow.globalAlpha=clamp(s.strength*settings.intensity*.17,0,.28);glow.globalCompositeOperation='screen';
      const polygon=polygons.get(s.key);
      if(settings.occlusion&&polygon){glow.beginPath();polygon.points.forEach(([x,y],i)=>i?glow.lineTo(x-camx,y-camy):glow.moveTo(x-camx,y-camy));glow.closePath();glow.clip();}
      glow.translate(ox,oy);glow.rotate(s.rotation||0);glow.drawImage(mask,-r,-r,r*2,r*2);glow.restore();}
      stats.lights++;
    }
    // All world passes are complete. Restore the screen transform for composition.
    ctx.save();ctx.setTransform(1,0,0,1,0,0);
    ctx.beginPath();ctx.rect(-camx,-camy,map.width*32,map.height*32);ctx.clip();
    atmosphere();
    ctx.globalCompositeOperation='multiply';ctx.globalAlpha=settings.opacity;ctx.drawImage(lightMap,0,0,width,height);
    ctx.globalAlpha=1;ctx.globalCompositeOperation='screen';if(settings.quality==='high')ctx.drawImage(glowMap,0,0,width,height);
    ctx.globalAlpha=.85;if(settings.emissive!==false)ctx.drawImage(emission,0,0);
    ctx.restore();
    stats.ms=performance.now()-stats.start;stats.sources=sources.size;stats.cachedMasks=tinted.size;
    previousTime=game.time;
  }
  const api={begin,ground,setOwner,spriteEmission,finish,configure,settings,stats,walls,
    reset(){sources.clear();polygons.clear();pool.length=0;active.length=0;epoch=null;previousTime=0;needsRefresh=true;},
    dispose(){sources.clear();polygons.clear();pool.length=0;active.length=0;tinted.clear();for(const c of [lightMap,emission,glowMap]){c.width=1;c.height=1;}},
    setSource(key,values){
      if(typeof key!=='string')throw Error('Identidade luminosa inv?lida');
      const override={};
      if(typeof values.enabled==='boolean')override.enabled=values.enabled;
      if(/^#[0-9a-f]{6}$/i.test(values.color||''))override.color=values.color;
      for(const k of ['radius','intensity'])if(Number.isFinite(values[k]))override[k]=clamp(values[k],0,k==='radius'?256:2);
      sourceOverrides.set(key,override);
    },
    diagnostics(){return {...stats,settings:{...settings},visible:(settings.enabled?active:[]).map(s=>({key:s.key,x:s.x,y:s.y,intensity:s.strength}))}},
    load};
  return api;
}
const api=Object.freeze({load,create,animationFrame,visibility,rayRect,architecturalWalls,pointInPolygon});
if(typeof module==='object'&&module.exports)module.exports=api;
else root.BlackoutLighting=api;
})(typeof window!=='undefined'?window:globalThis);
