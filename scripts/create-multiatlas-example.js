'use strict';
// Reproducible synthetic fixture. Creates a new directory within the OS temporary root.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),zlib=require('node:zlib');
const root=path.resolve(__dirname,'..'),args=process.argv.slice(2),target=path.resolve(args[0]||'');
if(!args[0]||args.some(x=>x!=='--alternate'&&x!==args[0]))throw Error('Uso: node scripts/create-multiatlas-example.js <novo-diretorio-temporario> [--alternate]');
const temp=fs.realpathSync(os.tmpdir()),parent=fs.realpathSync(path.dirname(target)),relative=path.relative(temp,parent);
if(relative==='..'||relative.startsWith('..'+path.sep)||path.isAbsolute(relative)||parent===root)throw Error('Destino deve ficar dentro do diretório temporário');
fs.mkdirSync(target);fs.mkdirSync(path.join(target,'tilesets'));
const write=(name,data)=>fs.writeFileSync(path.join(target,name),data,{flag:'wx'});
for(const f of ['lumen_map.json','lumen.tsj','collision.tsj','tileset.png','collision.png'])write(f,fs.readFileSync(path.join(root,'assets/world',f)));
const table=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
function crc(b){let c=0xffffffff;for(const x of b)c=table[(c^x)&255]^(c>>>8);return (c^0xffffffff)>>>0}
function chunk(name,data){const t=Buffer.from(name),out=Buffer.alloc(12+data.length);out.writeUInt32BE(data.length);t.copy(out,4);data.copy(out,8);out.writeUInt32BE(crc(Buffer.concat([t,data])),8+data.length);return out}
function png(cols,rows,red){
 const w=cols*32,h=rows*32,raw=Buffer.alloc((w*4+1)*h),head=Buffer.alloc(13);
 head.writeUInt32BE(w);head.writeUInt32BE(h,4);head[8]=8;head[9]=6;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*(w*4+1))+1+x*4,k=Math.floor(y/32)*cols+Math.floor(x/32);raw.set([red,30+k*10,100+k*5,255],i)}
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',head),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
}
function atlas(name,columns,count,red){
 const height=Math.ceil(count/columns)*32;
 const ts={type:'tileset',name,tilewidth:32,tileheight:32,tilecount:count,columns,image:name+'.png',imagewidth:columns*32,imageheight:height,margin:0,spacing:0};
 write('tilesets/'+name+'.tsj',JSON.stringify(ts,null,2)+'\n');write('tilesets/'+name+'.png',png(columns,height/32,red));
}
atlas('experimental_a',8,16,200);atlas('experimental_b',4,15,50);
const map=JSON.parse(fs.readFileSync(path.join(root,'assets/world/lumen.tmj'),'utf8'));
const alt=args.includes('--alternate'),g=alt?{v:2,c:30,a:40,b:80}:{v:1,c:15,a:20,b:50};
const terrain=map.layers[0],physical=map.layers[1],oldv=map.tilesets[0].firstgid,oldc=map.tilesets[1].firstgid;
terrain.data=terrain.data.map(id=>id-oldv+g.v);physical.data=physical.data.map(id=>id===oldc?g.c:id);
const make=(name,id,visible,opacity)=>({id,name,type:'tilelayer',width:64,height:44,x:0,y:0,visible,opacity,data:Array(2816).fill(0)});
const details=make('details',11,true,.5),structures=make('structures',12,false,.75),foreground=make('foreground',13,true,1);
for(const [i,v] of [g.v,g.a,g.b,g.b+4,g.b+14].entries())terrain.data[8*64+2+i]=v;
details.data[10*64+4]=g.a;details.data[10*64+5]=g.b+4;
structures.data[10*64+6]=g.b;foreground.data[10*64+7]=g.a+15;
details.properties=[{name:'example',type:'string',value:'synthetic'}];
map.layers=[terrain,details,structures,foreground,physical];map.nextlayerid=14;
map.tilesets=[{firstgid:g.v,source:'lumen.tsj'},{firstgid:g.c,source:'collision.tsj'},
 {firstgid:g.a,source:'tilesets/experimental_a.tsj'},{firstgid:g.b,source:'tilesets/experimental_b.tsj'}];
if(alt)map.tilesets.reverse();
map.properties.push({name:'operationalExample',type:'string',value:'synthetic'});
write('lumen.tmj',JSON.stringify(map,null,2)+'\n');
console.log('Mapa sintético criado: '+target);
