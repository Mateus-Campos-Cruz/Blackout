// Deterministic composition over the audited, unmodified 005-F2 artistic map.
const fs = require('node:fs');
const path = 'assets/world/lumen_artistic.tmj';
const m = JSON.parse(fs.readFileSync(path, 'utf8'));
const layers = Object.fromEntries(m.layers.map(l => [l.name, l]));
const base = layers.terrain.data.slice(), out = layers.terrain.data, details = layers.details.data;
if (m.width !== 64 || m.height !== 44 || base.filter(x => x === 2).length !== 681 || details.some(Boolean)) throw Error('Expected the unmodified 005-F2 map');
const at = (x,y) => x < 0 || x >= 64 || y < 0 || y >= 44 ? 0 : base[y*64+x];
const isWalk = v => v === 1 || v === 13;
const isRoad = v => v === 2;
const hash = (x,y) => ((x*73+y*151+x*y*11) >>> 0) % 100;
for (let y=0;y<44;y++) for (let x=0;x<64;x++) {
  const i=y*64+x, v=base[i], h=hash(x,y);
  if (isWalk(v)) {
    out[i] = 16 + (h < 10 ? 5 : 4);
    // Inside block corners: the three adjacent road cells form a quadrant.
    const n=isRoad(at(x,y-1)), s=isRoad(at(x,y+1)), w=isRoad(at(x-1,y)), e=isRoad(at(x+1,y));
    if(e && s && isRoad(at(x+1,y+1)) && !n && !w) out[i]=24;
    else if(w && s && isRoad(at(x-1,y+1)) && !n && !e) out[i]=34;
    else if(w && n && isRoad(at(x-1,y-1)) && !s && !e) out[i]=35;
    else if(e && n && isRoad(at(x+1,y-1)) && !s && !w) out[i]=36;
  }
  if (!isRoad(v)) continue;
  out[i] = 16 + (h < 7 ? 1 : h < 12 ? 2 : h < 20 ? 3 : 0);
  // Use an edge piece only when the opposite side is asphalt and lateral
  // neighbors support continuation; irregular geometry stays plain asphalt.
  const n=isWalk(at(x,y-1)), s=isWalk(at(x,y+1)), w=isWalk(at(x-1,y)), e=isWalk(at(x+1,y));
  const count=+n + +s + +w + +e;
  if (count===1) {
    if(n && isRoad(at(x,y+1))) out[i]=16+6;
    if(s && isRoad(at(x,y-1))) out[i]=32;
    if(w && isRoad(at(x+1,y))) out[i]=16+7;
    if(e && isRoad(at(x-1,y))) out[i]=33;
  } else if(count===2) {
    if(n&&w) out[i]=16+9;
    if(n&&e) out[i]=32+5;
    if(s&&e) out[i]=32+6;
    if(s&&w) out[i]=32+7;
  }
}
// A closed metal loading pad occupies only existing road cells in the docks.
for(let y=31;y<=34;y++) for(let x=46;x<=51;x++) {
 const i=y*64+x; if(!isRoad(base[i])) throw Error('Industrial pad crosses protected terrain');
 let gid = 26;
 if(y===31 && x===46) gid=48; else if(y===31 && x===51) gid=49;
 else if(y===34 && x===46) gid=50; else if(y===34 && x===51) gid=51;
 else if(y===31) gid=41; else if(y===34) gid=40;
 else if(x===46) gid=42; else if(x===51) gid=43;
 else if((x+y)%4===0) gid=27;
 out[i]=gid;
}
// Ramps replace straight curbs at selected pedestrian crossings.
for (const [x,y,gid] of [[16,15,44],[23,15,44],[16,18,45],[23,18,45],[39,15,44],[44,15,44],[39,18,45],[44,18,45]]) {
 const i=y*64+x; if(out[i] === (gid===44 ? 22 : 32)) out[i]=gid;
}
// Crosswalks occupy road interiors; markings never hide protected geometry.
for(const [x,y,gid] of [[18,15,54],[19,15,55],[20,15,54],[21,15,55],[18,18,54],[19,18,55],[20,18,54],[21,18,55],[41,15,54],[42,15,55],[43,15,54],[41,18,54],[42,18,55],[43,18,54],[18,31,29],[18,32,29],[18,33,29],[18,34,29],[22,31,29],[22,32,29],[22,33,29],[22,34,29]]) if(isRoad(base[y*64+x])) details[y*64+x]=gid;
for(const [x,y,gid] of [[8,16,28],[28,17,28],[40,16,31],[12,32,31],[27,33,28],[45,32,31],[48,32,30],[50,33,30],[55,32,28],[19,7,28],[42,25,31]]) if(isRoad(base[y*64+x]) && !details[y*64+x]) details[y*64+x]=gid;
fs.writeFileSync(path, JSON.stringify(m,null,2)+'\n');
