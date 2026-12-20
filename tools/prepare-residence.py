"""Build the experimental residence from delivered T13 components, preserving source art."""
from pathlib import Path
import json, shutil, hashlib
root=Path(__file__).resolve().parents[1]
art=root/'art/lumen/LUM-T13'
for line in (art/'SHA256SUMS.txt').read_text('utf8').splitlines():
    digest,relative=line.split('  ',1)
    assert hashlib.sha256((art/relative).read_bytes()).hexdigest()==digest,relative
registry=json.loads((art/'metadata/TILE_REGISTRY_LUM_T13.json').read_text('utf8'))
resources={r['id']:r for r in registry['resources']}
demo=json.loads((art/'validation/DEMO_COMPOSITION_SOURCES.json').read_text('utf8'))['demos'][4]
world=root/'assets/world'
out=world/'interiors';tiles=world/'tilesets/residential'
out.mkdir(exist_ok=True);tiles.mkdir(exist_ok=True)
def write(path,value):
    path.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
refs=[];gid={};specs=[];next_gid=1
for family,f in registry['families'].items():
    name=f['atlas'][:-4];w,h=f['cell_px'];cols,rows=f['grid']
    shutil.copyfile(art/'atlas'/f['atlas'],tiles/f['atlas'])
    desc=dict(type='tileset',version='1.10',name=name,tilewidth=w,tileheight=h,
              tilecount=cols*rows,columns=cols,margin=0,spacing=0,image=f['atlas'],
              imagewidth=cols*w,imageheight=rows*h)
    write(tiles/(name+'.tsj'),desc)
    source='tilesets/residential/'+name+'.tsj'
    refs.append(dict(firstgid=next_gid,source=source))
    specs.append(dict(source=source,**desc))
    for r in resources.values():
        if r['family']==family:gid[r['id']]=next_gid+r['local_index']
    next_gid+=cols*rows
refs.append(dict(firstgid=next_gid,source='collision.tsj'))
W,H=demo['grid'];terrain=[gid[demo['default_floor']]]*(W*H)
for region in demo['floor_regions']:
    x0,y0,x1,y1=region['grid_rect_inclusive']
    for y in range(y0,y1+1):
        for x in range(x0,x1+1):
            idx=region['floor_id']
            variants=region.get('variants')
            if variants and (x*7+y*3)%11==0:idx='LUM-T13-A-'+str(variants[0]).zfill(2)
            terrain[y*W+x]=gid[idx]
structure=[0]*(W*H);collision=[0]*(W*H);objects=[];objid=1
def props(**values):
    return [dict(name=k,type='bool' if isinstance(v,bool) else 'int' if isinstance(v,int) else 'float' if isinstance(v,float) else 'string',value=v) for k,v in values.items()]
def point(name,kind,x,y,**values):
    global objid
    objects.append(dict(id=objid,name=name,type=kind,x=x,y=y,width=0,height=0,point=True,rotation=0,visible=True,properties=props(**values)));objid+=1
def graphic(name,kind,rid,x,y,**values):
    global objid
    r=resources[rid];w,h=r['size_px']
    objects.append(dict(id=objid,name=name,type=kind,gid=gid[rid],x=x,y=y+h,width=w,height=h,rotation=0,visible=True,properties=props(resource=rid,**values)));objid+=1
doors=[]
for item in demo['walls_and_doors']:
    x,y=item['grid'];rid=item['id']
    if '-B-' in rid:
        structure[y*W+x]=gid[rid];collision[y*W+x]=next_gid
    else:
        name='door_'+str(len(doors)).zfill(2)
        graphic(name,'door',rid,*item['sprite_top_left'],open=True,orientation=resources[rid]['orientation'])
        doors.append((name,x,y))
# Sprites are placed at their documented native positions. Surface objects inherit their parent.
parents=[]
for i,item in enumerate(demo['sprites']):
    r=resources[item['id']];x,y=item['position'];name='prop_'+str(i).zfill(2)
    if r['family'] in ('D','E'):
        bx0,by0,bx1,by1=r['visual_bbox_xyxy_exclusive'];parents.append((name,x+bx0,y+by0,x+bx1,y+by1))
for i,item in enumerate(demo['sprites']):
    r=resources[item['id']];x,y=item['position'];values={}
    if item['id']=='LUM-T13-G-04':
        objid+=1 # Keep the remaining Tiled IDs and persistent names stable.
        continue
    if item['layer']=='surface':
        cx=x+r['size_px'][0]/2;cy=y+r['size_px'][1]/2
        candidates=[p for p in parents if p[0]!='prop_'+str(i).zfill(2) and p[1]-10<=cx<=p[3]+10 and p[2]-10<=cy<=p[4]+10]
        if candidates:values['parent']=min(candidates,key=lambda p:(cx-(p[1]+p[3])/2)**2+(cy-(p[2]+p[4])/2)**2)[0]
    graphic('prop_'+str(i).zfill(2),'prop',item['id'],x,y,**values)
# Deliberate interaction objects placed in free corridor positions.
graphic('luz_residencial','toggle','LUM-T13-G-12',348,300,on=True)
graphic('caixa_visitante','collectible','LUM-T13-F-10',350,365,collected=False)
point('entrada_principal','arrival',336,432,direction='up',ionX=0,ionY=-32)
point('retorno_quarto','arrival',112,352,direction='down',ionX=0,ionY=32)
point('sair_residencia','portal',336,464,targetMap='rua9',targetSpawn='retorno_residencia',interaction='manual',enabled=True)
# Authored physical occupation for large furniture. Recommendations are reviewed against access routes.
for item in demo['sprites']:
    r=resources[item['id']]
    if r['family'] not in ('D','E') or r['mount']!='floor':continue
    box=r['suggested_occupancy_rect_xywh']
    if not box:continue
    x,y=item['position'];bx,by,bw,bh=box
    for yy in range(H):
        for xx in range(W):
            overlap=max(0,min(x+bx+bw,(xx+1)*32)-max(x+bx,xx*32))*max(0,min(y+by+bh,(yy+1)*32)-max(y+by,yy*32))
            if overlap>=320:collision[yy*W+xx]=next_gid
# The six authored door openings remain free in the base mask.
for name,x,y in doors:collision[y*W+x]=0
for x,y in [(10,13),(10,12),(10,11),(10,10),(10,9),(10,8),(10,7)]:collision[y*W+x]=0
def layer(id,name,data,visible=True):
    return dict(id=id,name=name,type='tilelayer',width=W,height=H,x=0,y=0,opacity=1,visible=visible,data=data)
layers=[layer(1,'terrain',terrain),layer(2,'details',[0]*(W*H)),layer(3,'structures',structure),layer(4,'foreground',[0]*(W*H)),
        dict(id=5,name='Entities',type='objectgroup',objects=objects,opacity=1,visible=True,x=0,y=0),layer(6,'Collision',collision,False)]
tmj=dict(type='map',version='1.10',orientation='orthogonal',renderorder='right-down',infinite=False,width=W,height=H,
         tilewidth=32,tileheight=32,nextlayerid=7,nextobjectid=objid,tilesets=refs,layers=layers)
write(world/'residence_demo.tmj',tmj)
# The connection overlay is separately editable in Tiled and never changes Rua 9 geometry.
links=dict(type='map',version='1.10',orientation='orthogonal',renderorder='right-down',infinite=False,width=64,height=44,
           tilewidth=32,tileheight=32,nextlayerid=2,nextobjectid=4,layers=[dict(id=1,name='Entities',type='objectgroup',x=0,y=0,opacity=1,visible=True,objects=[
 dict(id=1,name='inicio',type='arrival',point=True,x=336,y=400,width=0,height=0,properties=props(direction='down',ionX=24,ionY=-40)),
 dict(id=2,name='retorno_residencia',type='arrival',point=True,x=784,y=336,width=0,height=0,properties=props(direction='down',ionX=0,ionY=32)),
 dict(id=3,name='entrada_residencia',type='portal',point=True,x=784,y=304,width=0,height=0,properties=props(targetMap='residencia_demo',targetSpawn='entrada_principal',interaction='manual',enabled=True))
 ])])
write(world/'rua9_connections.tmj',links)
write(out/'resources.json',dict(resources=resources,doors=json.loads((art/'metadata/DOOR_STATES_LUM_T13.json').read_text('utf8'))))
emissions=json.loads((art/'metadata/LIGHT_EMITTERS_LUM_T13.json').read_text('utf8'))['emitters']
light_rules=[]
for e in emissions:
    r=resources[e['sprite']];mask=Path(e['mask']).name
    shutil.copyfile(art/e['mask'],out/mask)
    light_rules.append(dict(source=r['atlas'].split('/')[-1][:-4],rect=r['rect_xywh'],crop=[0,0,*r['size_px']],
                            mask=mask,points=[e['center_px']],color=e['suggested_color'],radius=e['suggested_radius_world_px'],intensity=e['suggested_intensity']))
write(out/'lights.json',dict(rules=light_rules,masks=sorted({r['mask'] for r in light_rules})))
write(world/'maps.json',dict(version=1,initial='rua9',transitionMs=240,maps=[
 dict(id='rua9',name='Lúmen / Rua 9',kind='artistic',file='lumen_artistic.tmj',connections='rua9_connections.tmj',
      width=64,height=44,tileSize=32,arrivals=['inicio','retorno_residencia'],dependencies=['lighting']),
 dict(id='residencia_demo',name='Residência experimental',kind='residential',file='residence_demo.tmj',
      width=W,height=H,tileSize=32,arrivals=['entrada_principal','retorno_quarto'],dependencies=['lighting','t13'],
      tilesets=specs,lighting=dict(ambient='#89828a',opacity=.48,intensity=1.2),resources='interiors/resources.json',lights='interiors/lights.json')
]))
print('Residence',W,H,'objects',len(objects),'doors',len(doors))
