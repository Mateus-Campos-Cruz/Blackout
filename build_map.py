from pathlib import Path
import json,random
p=Path(__file__).parent/'assets'/'world'/'lumen_map.json'
W,H=64,44
rng=random.Random(7726)
tiles=[[0 for x in range(W)] for y in range(H)]
# Main city floor variations.
for y in range(H):
 for x in range(W):
  if (x+y)%13==0:tiles[y][x]=12
  if y in [15,16,17,18,31,32,33,34] or x in [18,19,20,21,41,42,43]: tiles[y][x]=1
  if 23<=x<=31 and 20<=y<=28: tiles[y][x]=9 if rng.random()>.13 else 6
for x in range(W):tiles[0][x]=10;tiles[1][x]=10;tiles[H-1][x]=10
for y in range(H):tiles[y][0]=10;tiles[y][W-1]=10

def rect(x,y,w,h,t):
 for yy in range(y,y+h):
  for xx in range(x,x+w):
   if 0<=yy<H and 0<=xx<W:tiles[yy][xx]=t
# Urban blocks
for r in [(2,2,16,7),(23,2,15,7),(44,2,16,7),(2,20,12,10),(43,20,16,7),(2,36,17,6),(23,36,11,6)]: rect(*r,2)
# Roads cut through / park areas.
rect(22,20,10,9,9)
for (x,y) in [(25,20),(28,23),(29,26),(24,27)]:tiles[y][x]=6
# Water canal in lower central/right city
rect(36,26,5,17,3)
rect(35,33,7,3,5)
# Electrical security wall splits east district from Rua 19
for y in range(9,43):tiles[y][34]=4
# Gate is still blocked at initial state; when activated becomes pavement
# Lamp and scenic points are informational props (collision separately).
props={
 'lamps':[[7,12],[16,15],[25,11],[30,18],[40,12],[45,13],[50,30],[23,32],[55,36],[12,33],[30,30]],
 'trees':[[25,24],[29,22],[27,27],[22,25]],
 'crates':[[22,11],[24,11],[50,28],[51,28],[52,28],[47,12]],
 'panels':[[20,12],[32,18],[43,17],[50,35]],
 'signs':[[8,10,'OFICINA 19'],[26,10,'SETOR LÚMEN'],[44,10,'ZONA RESTRITA'],[52,27,'DOCAS →']],
 'npc':[18,13], 'gate':[34,18], 'switch':[37,18], 'archive':[45,30], 'exit':[59,35], 'cell':[25,27],
 'start':[10,12], 'checkpoint':[10,12]
}
json.dump({'width':W,'height':H,'tileSize':32,'tiles':tiles,'props':props,'collisionTiles':[2,3,4,10,11], 'notes':'Solid map tiles are the collision source of truth; gate tile 4 becomes passable after PEM + Ion laser.'},open(p,'w'),ensure_ascii=False,indent=2)
print('map:',W,'x',H)
