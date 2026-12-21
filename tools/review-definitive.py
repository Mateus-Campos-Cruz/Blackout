"""Join the approved 009 exterior and approved 010 interiors without repainting either."""
from pathlib import Path
import copy
import json,hashlib
ROOT=Path(__file__).resolve().parents[1];WORLD=ROOT/'assets/world';OUT=WORLD/'definitive'
def read(p):return json.loads(p.read_text('utf8'))
def write(p,v):p.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
APPROVED={
 'oficina_matteo_010.tmj':'dc417fb76dd2947d68b337e7de25ae22d59824761d363068f2cc589ca16e7736',
 'mercado_010.tmj':'79bccc41931d6ab45558dc0e414f589eeabb9bb460cb7a245ed2dce1bb0b1936',
 'eletronica_010.tmj':'c8d99ae6fe88bab10414384041019863ef1077d128ad7b2cb714fccc2b2ac0e8',
 'deposito_010.tmj':'4f75e44a8bcf3fb37c86782c91ad79ef354007ea3ed9eb728984f2bf0f0588a0',
 'residence_demo.tmj':'f0014e63d98c791ff87954e70e9805db1175c991ddf21ec828fd40ef42f49f96'}
for name,digest in APPROVED.items():assert hashlib.sha256((WORLD/name).read_bytes()).hexdigest()==digest,('Approved interior changed',name)
manifest=OUT/'approved-interiors.json'
if not manifest.exists():
    paths=[WORLD/p for p in APPROVED]+[p for p in OUT.rglob('*') if p.is_file() and p.name not in ('level-plan.json','approved-interiors.json','crosswalks.json')]
    write(manifest,dict(schema=1,approval='Director approved 010 interiors; exterior rejected',files={p.relative_to(WORLD).as_posix():hashlib.sha256(p.read_bytes()).hexdigest() for p in paths}))
for name,digest in read(manifest)['files'].items():assert hashlib.sha256((WORLD/name).read_bytes()).hexdigest()==digest,('Approved runtime changed',name)
original=read(WORLD/'maps.json');catalog=read(WORLD/'maps_010.json');descriptors={d['id']:d for d in catalog['maps']}
links=read(WORLD/'rua9_connections.tmj');objects=links['layers'][0]['objects']
def point(name,kind,x,y,**kw):
    objects.append(dict(id=max(o['id'] for o in objects)+1,name=name,type=kind,point=True,x=x,y=y,width=0,height=0,rotation=0,visible=True,properties=[dict(name=k,type='bool' if isinstance(v,bool) else 'int' if isinstance(v,int) else 'string',value=v) for k,v in kw.items()]))
for name,x,y in [('retorno_oficina',4,10),('retorno_mercado',28,10),('retorno_eletronica',33,10),('retorno_deposito',52,10)]:point(name,'arrival',(x+.5)*32,(y+.5)*32,direction='down',ionX=24,ionY=-32)
for name,x,y,target,building in [('oficina',4,9,'oficina_matteo','building_01'),('mercado',28,9,'mercado','building_03'),('eletronica',33,9,'eletronica','building_04'),('deposito',52,9,'deposito','building_06')]:point('entrada_'+name,'portal',(x+.5)*32,(y+.5)*32,targetMap=target,targetSpawn='entrada',interaction='manual',enabled=True,buildingRef=building)
point('janela_oficina_exterior','anchor',176,240,role='window_view',buildingRef='building_01',heading='south')
point('vela_terceiro_andar','anchor',144,752,role='future_candle',buildingRef='district_03',floor=3,active=False)
point('impacto_oficina_exterior','anchor',192,144,role='future_roof_impact',buildingRef='building_01',active=False)
links['nextobjectid']=max(o['id'] for o in objects)+1;write(WORLD/'rua9_connections_010.tmj',links)
# The director authorized relocating crosswalk paint only, on a separate exterior.
exterior=read(WORLD/'lumen_artistic.tmj');review=copy.deepcopy(exterior)
terrain=next(l['data'] for l in review['layers'] if l['name']=='terrain')
details=next(l['data'] for l in review['layers'] if l['name']=='details')
collision=next(l['data'] for l in review['layers'] if l['name']=='Collision')
def gid(source,local):return next(t['firstgid'] for t in review['tilesets'] if t['source']==source)+local
horizontal=[gid('tilesets/lumen/lumen_terrain_02_completion.tsj',i) for i in (6,7)]
vertical=gid('tilesets/lumen/lumen_terrain_01.tsj',13)
removed=[];paint=[]
for i,g in enumerate(details):
 if g in horizontal or g==vertical:removed.append([i%64,i//64]);details[i]=0
# Mark the approaches, outside the intersection, across asphalt from curb to curb.
# Pedestrians move E/W on vertical roads; their zebra bars run N/S (T01-13).
for xs in ([19,20],[42]):
 for y in (13,20):
  for x in xs:paint.append(dict(x=x,y=y,orientation='east_west',gid=vertical))
# Pedestrians move N/S on the main road; zebra bars run E/W (C01-06/07).
for x in (16,23,39,45):
 for y in (16,17):paint.append(dict(x=x,y=y,orientation='north_south',gid=horizontal[y-16]))
# Match the northern layout at the southwest junction. The southern crossing
# uses row 35: row 36 would lead straight into the existing residential wall.
for y in (29,35):
 for x in (19,20):paint.append(dict(x=x,y=y,orientation='east_west',gid=vertical))
for x in (16,23):
 for y in (32,33):paint.append(dict(x=x,y=y,orientation='north_south',gid=horizontal[y-32]))
for p in paint:
 i=p['y']*64+p['x'];assert not collision[i] and not details[i]
 assert terrain[i] in [gid('tilesets/lumen/lumen_terrain_01.tsj',n) for n in range(4)],'Crosswalk must be on asphalt'
 details[i]=p['gid']
assert all(a==b for a,b in zip(exterior['layers'][0]['data'],terrain))
write(WORLD/'rua9_review_010.tmj',review)
write(OUT/'crosswalks.json',dict(reference='lumen_artistic.tmj',map='rua9_review_010.tmj',removed=removed,paint=paint,collisionChanged=False))
street={**original['maps'][0],'file':'rua9_review_010.tmj','connections':'rua9_connections_010.tmj','exploration':True,'arrivals':[o['name'] for o in objects if o['type']=='arrival']}
if descriptors['rua9'].get('npcs'):street['npcs']=descriptors['rua9']['npcs']
catalog['initial']='rua9';catalog['maps']=[street]+[descriptors[k] for k in ('oficina_matteo','mercado','eletronica','deposito','residencia_demo')]
write(WORLD/'maps_010.json',catalog)
write(OUT/'level-plan.json',dict(schema=2,entry='definitive.html',saveKey='blackout_rua9_010_revision_v1',reference='lumen_artistic.tmj / approved 009',exteriorModified='crosswalk paint only, director requested',collisionModified=False,
    sightline=dict(fromMap='oficina_matteo',fromAnchor='janela_observacao',fromExterior=[176,240],heading='south',toMap='rua9',toAnchor='vela_terceiro_andar',referenceBuilding='district_03',floor=3,projection='009 facade preserved; floor and framing prepared as metadata for 012'),
    preparedEvents=dict(roof=dict(anchor='impacto_telhado',exteriorAnchor='impacto_oficina_exterior',intact='LUM-T14-X-00',damaged='LUM-T14-X-01',opening='LUM-T14-X-02',debris='LUM-T14-X-03'),drone='entrada_drone',tutorial='tutorial_inicial'),
    restoredGameplay=['enemy_0','enemy_1','enemy_2','enemy_3','enemy_4','enemy_5','gate','switch','archive','cell','checkpoint','exit'],
    note='No new facade, floor, collision or narrative event. Old saves are retained under their original keys.'))
entry=(ROOT/'definitive.html').read_text('utf8').replace('RUA 9 DEFINITIVA INICIAL // EXPLORAÇÃO 010','RUA 9 APROVADA + INTERIORES // REVISÃO 010').replace('INICIAR EXPLORAÇÃO','INICIAR CAMPANHA')
entry=entry.replace('Explore a oficina de Matteo, a Rua 9 e seus interiores conectados.','A Rua 9 aprovada está de volta, com a oficina e os interiores da 010.')
entry=entry.replace('Cenário experimental 010. NPCs e eventos do prólogo ficam reservados às etapas 011 e 012. Use E nas entradas e painéis.','Campanha experimental preservada: Maia, inimigos, PEM, laser e Registro 19-A. Use E nas entradas para visitar os interiores aprovados.')
(ROOT/'definitive.html').write_text(entry,encoding='utf8')
print('010 revised: approved 64x44 exterior, unchanged interiors,',len(objects),'connection/arrival/anchor objects. No physical changes.')
