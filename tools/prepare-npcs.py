"""Prepare native T16 runtime data and separate Tiled NPC overlays; never edit scenery."""
from pathlib import Path
import hashlib,json,shutil
ROOT=Path(__file__).resolve().parents[1];ART=ROOT/'art/lumen/LUM-T16';WORLD=ROOT/'assets/world';OUT=WORLD/'narrative'
def read(p):return json.loads(p.read_text('utf8'))
def write(p,value):p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
def prepare():
    hashes={}
    for line in (ART/'SHA256SUMS.txt').read_text('utf-8-sig').splitlines():
        if not line.strip():continue
        digest,name=line.split(maxsplit=1);name=name.lstrip('* ').removeprefix('./');p=ART/name
        assert p.is_file() and hashlib.sha256(p.read_bytes()).hexdigest()==digest,name
        hashes[name]=digest
    registry=read(ART/'metadata/NPC_REGISTRY_LUM_T16.json');animations=read(ART/'metadata/ANIMATIONS_LUM_T16.json');anchors=read(ART/'metadata/DEPTH_ANCHORS_LUM_T16.json')
    appearances={};aliases=['legacy_maia','resident_a','resident_b','elder','merchant','technician','industrial_worker','community_resident']
    for alias,c in zip(aliases,registry['characters']):
        if alias=='legacy_maia':continue  # Maia's visual proposal has no artistic approval.
        for source in [c['spritesheet'],c['portrait']]:
            target=OUT/source;target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(ART/source,target)
        a=next(a for a in anchors['entries'] if a['id']==c['id']);sequences={}
        for sequence in animations['animation_records']:
            if sequence['id']!=c['id']:continue
            direction=animations['direction_map'][sequence['direction']]
            sequences[direction+'_'+sequence['animation']]=[dict(rect=f['rect_xywh'],ms=f['duration_ms']) for f in sequence['frames']]
        appearances[alias]=dict(id=alias,sourceId=c['id'],sheet='narrative/'+c['spritesheet'],portrait='narrative/'+c['portrait'],size=c['cell_px'],sheetSize=c['sheet_px'],anchor=a['foot_anchor_px'],sequences=sequences)
    write(OUT/'appearances.json',dict(version=1,appearances=appearances))
    write(OUT/'asset-audit.json',dict(package='LUM-T16',verifiedFiles=len(hashes),runtimeCharacters=7,maia='Existing appearance retained; NPC-01 not copied',runtimeHashes={str(p.relative_to(OUT)).replace('\\','/'):hashlib.sha256(p.read_bytes()).hexdigest() for folder in ['spritesheets','portraits'] for p in (OUT/folder).glob('*.png')}))
    roles={
        'resident_initial':('Morador','A iluminação da rua faz falta. Estou evitando os trechos mais escuros.','Com os postes acesos, consigo enxergar melhor o caminho.'),
        'neighbor_initial':('Moradora','As janelas continuam aqui, mesmo com a rua apagada.','É um alívio enxergar as entradas novamente.'),
        'elder_initial':('Morador idoso','Prefiro esperar aqui, onde ainda consigo reconhecer a passagem.','Com luz fica mais fácil atravessar sem tropeçar.'),
        'community_initial':('Integrante da comunidade','Estamos atentos uns aos outros enquanto a rua está sem luz.','As luzes ajudam, mas ainda precisamos cuidar dos caminhos.'),
        'merchant_initial':('Comerciante','Sem iluminação, o atendimento precisa de mais cuidado.','Agora consigo conferir melhor os produtos no balcão.'),
        'technician_initial':('Técnico de eletrônica','Com a rede apagada, não dá para tratar todo equipamento como energizado.','Os indicadores voltaram, mas ainda preciso conferir os equipamentos.'),
        'worker_initial':('Trabalhador industrial','Mantenho distância das máquinas quando não consigo verificar seu estado.','A iluminação técnica ajuda a conferir a área de serviço.')}
    dialogues={}
    for identity,(speaker,off,on) in roles.items():
        dialogues[identity]=dict(id=identity,preliminary=True,start=[dict(when=dict(cityPowered=True,completed=identity),node='return_on'),dict(when=dict(cityPowered=False,completed=identity),node='return_off'),dict(when=dict(archive=True),node='archive'),dict(when=dict(gateOpen=True),node='gate'),dict(when=dict(cityPowered=True),node='on'),dict(node='off')],nodes=[
            dict(id='on',text=on,next='question'),dict(id='off',text=off,next='question'),
            dict(id='return_on',text='Você voltou. Por aqui, a iluminação continua ajudando.',next='question'),
            dict(id='return_off',text='Você voltou. Ainda precisamos de cuidado no escuro.',next='question'),
            dict(id='archive',text='A investigação continua. Por aqui, seguimos atentos à rua.',next='question'),
            dict(id='gate',text='O acesso foi liberado. Ainda é melhor olhar por onde se anda.',next='question'),
            dict(id='question',text='Sobre o que você quer perguntar?',choices=[dict(id='energy',text='Como está a energia?',next='energy'),dict(id='services',text='E os serviços daqui?',next='services'),dict(id='access',text='O acesso leste está fechado?',next='access',when=dict(gateOpen=False)),dict(id='leave',text='Vou continuar a investigação.',next='end')]),
            dict(id='energy',text='A diferença entre luz e apagão aparece em cada entrada e equipamento.',next='end'),
            dict(id='services',text='Com cuidado e atenção ao que está funcionando, seguimos por aqui.',next='end'),
            dict(id='access',text='Há um computador ao lado da barreira. A passagem precisa ser liberada por ali.',next='end'),
            dict(id='end',text='Cuide-se ao atravessar a rua.',next=None)])
    initial=[('MAIA','A Rua 9 continua habitada. Mas o mapa da cidade diz que aqui não mora ninguém.'),('MATTEO','O protocolo foi alterado depois que a Mesa entregou o controle ao REGENTE.'),('MAIA','O computador ao lado da barreira pede uma variável. Consulte o pequeno droide na oficina.')]
    repeat=[('MAIA','O droide da oficina conhece a variável. Use o computador ao lado da barreira.')]
    for identity,lines in [('maia_initial',initial),('maia_repeat',repeat)]:
        dialogues[identity]=dict(id=identity,preliminary=False,start=[dict(node='line_0')],nodes=[dict(id='line_'+str(i),speaker=speaker,text=text,next='line_'+str(i+1) if i+1<len(lines) else None) for i,(speaker,text) in enumerate(lines)])
    write(OUT/'dialogues.json',dict(version=1,dialogues=dialogues))
    catalog=read(WORLD/'maps_010.json')
    # Cell centers and small author-defined areas, independent of scenery artwork.
    configs={
        'rua9':[
            ('npc','Maia','legacy_maia','stationary','maia_initial',18,13,[17,12,3,3],[]),
            ('resident_rua9_01','Morador','resident_a','patrol','resident_initial',12,10,[10,9,6,5],[[12,10],[14,10],[14,13],[12,13]]),
            ('neighbor_rua9_01','Moradora','resident_b','wander','neighbor_initial',27,12,[25,11,5,4],[]),
            ('elder_rua9_01','Morador idoso','elder','stationary','elder_initial',15,10,[14,9,3,3],[]),
            ('community_rua9_01','Integrante da comunidade','community_resident','community_resident','community_initial',8,31,[5,30,9,2],[])],
        'mercado':[('merchant_rua9_01','Comerciante','merchant','merchant','merchant_initial',6,5,[5,4,4,3],[])],
        'eletronica':[('technician_rua9_01','Técnico de eletrônica','technician','stationary','technician_initial',10,5,[9,4,3,3],[])],
        'deposito':[('worker_rua9_01','Trabalhador industrial','industrial_worker','patrol','worker_initial',9,6,[7,5,6,3],[[9,6],[12,6],[12,7],[9,7]])]}
    for descriptor in catalog['maps']:
        objects=[]
        for i,(identity,label,appearance,behavior,dialogue,x,y,area,route) in enumerate(configs.get(descriptor['id'],[]),1):
            props=dict(label=label,appearanceId=appearance,behaviorId=behavior,dialogueId=dialogue,direction='down',enabled=True,area=json.dumps(dict(x=area[0]*32,y=area[1]*32,w=area[2]*32,h=area[3]*32)),route=json.dumps([dict(x=(x+.5)*32,y=(y+.5)*32) for x,y in route]),speed=32)
            objects.append(dict(id=i,name=identity,type='npc',point=True,x=(x+.5)*32,y=(y+.5)*32,width=0,height=0,rotation=0,visible=True,properties=[dict(name=k,type='bool' if isinstance(v,bool) else 'int' if isinstance(v,int) else 'string',value=v) for k,v in props.items()]))
        name=descriptor['id']+'_npcs_011.tmj';descriptor['npcs']=name
        write(WORLD/name,dict(type='map',version='1.10',tiledversion='1.12.2',orientation='orthogonal',renderorder='right-down',width=descriptor['width'],height=descriptor['height'],tilewidth=32,tileheight=32,infinite=False,nextlayerid=2,nextobjectid=len(objects)+1,tilesets=[],layers=[dict(id=1,name='Entities',type='objectgroup',visible=True,opacity=1,draworder='topdown',objects=objects)]))
    write(WORLD/'maps_010.json',catalog)
    print('LUM-T16:',len(hashes),'hashes valid; 7 sheets and portraits; 8 NPCs including legacy Maia; six separate overlays.')
if __name__=='__main__':prepare()
