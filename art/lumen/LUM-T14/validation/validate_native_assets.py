from pathlib import Path
from PIL import Image
import numpy as np, json, hashlib, zipfile
from collections import Counter
P=Path('LUM-T14');M=P/'metadata';V=P/'validation'
def read(p):return json.loads(p.read_text(encoding='utf8'))
def rgba(p):return np.asarray(Image.open(p).convert('RGBA'))
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
reg=read(M/'TILE_REGISTRY_LUM_T14.json');rs=reg['resources'];resources={r['id']:r for r in rs}
assert len(rs)==len(resources)==124
expected={'A':(16,128,128,32,32),'B':(16,256,256,64,64),'C':(16,256,256,64,64),'D':(16,256,256,64,64),'E':(24,192,128,32,32),'F':(16,128,128,32,32),'G':(8,256,192,64,96),'H':(8,256,192,64,96),'X':(4,None,None,64,64)}
assert dict(Counter(r['family'] for r in rs))=={k:v[0] for k,v in expected.items()}
files=list(P.rglob('*.png'));mode_count=Counter()
for p in files:
 with Image.open(p) as im:
  assert im.format=='PNG' and im.mode=='RGBA',(p,im.mode);im.verify()
 with Image.open(p) as im:im.load();mode_count[im.mode]+=1
# exact native assets and atlas crops, alpha semantics, bounds, authored palette
prior=set()
for p in Path('ref_unpacked').rglob('*.png'):
 if any(x in p.parts for x in ('previews','preview','originals','validation')) or any(x in p.name for x in ('preview','test','demo','indices')):continue
 a=rgba(p);prior.update(map(tuple,a[a[:,:,3]>0,:3].tolist()))
for path in [*Path('LUM-T12/atlas').glob('*.png'),*Path('LUM-T13/atlas').glob('*.png')]:
 a=rgba(path);prior.update(map(tuple,a[a[:,:,3]>0,:3].tolist()))
used=set();cropchecks=0;opaque=0;transparent=0;seams=0
for f,(n,aw,ah,w,h) in expected.items():
 if f!='X':
  fm=reg['families'][f];at=Image.open(P/fm['atlas']);assert at.size==(aw,ah) and fm['margin']==fm['spacing']==0
  assert fm['grid'][0]*fm['grid'][1]==n
 for r in [r for r in rs if r['family']==f]:
  p=P/r['file'];im=Image.open(p);assert im.size==(w,h)==tuple(r['size_px']);a=np.asarray(im)
  assert list(im.getbbox())==r['visual_bbox_xyxy_exclusive'] and set(np.unique(a[:,:,3]))<= {0,255}
  assert np.any(a[:,:,3]>0);used.update(map(tuple,a[a[:,:,3]>0,:3].tolist()))
  if f=='A' or r['id']=='LUM-T14-X-00':assert np.all(a[:,:,3]==255);opaque+=1
  else:assert np.any(a[:,:,3]==0);transparent+=1
  if f=='A':
   assert np.array_equal(a[0],a[-1]) and np.array_equal(a[:,0],a[:,-1]),r['id'];seams+=2
  if f!='X':
   x,y,w0,h0=r['rect_xywh'];assert (w0,h0)==(w,h) and x==r['local_index']%reg['families'][f]['grid'][0]*w and y==r['local_index']//reg['families'][f]['grid'][0]*h
   assert np.array_equal(a,np.asarray(at.crop((x,y,x+w,y+h)))),r['id'];cropchecks+=1
  ax,ay=r['anchor_px'];assert 0<=ax<w and 0<=ay<h
  fp=r['recommended_footprint_xywh']
  if fp:
   x,y,ww,hh=fp;assert min(x,y)>=0 and ww>0 and hh>0 and x+ww<=w and y+hh<=h,(r['id'],fp)
assert used<=prior,used-prior
# verify modular repeated wall fixtures endpoints match exactly by orientation
fixture_checks=0
for k,axis in [(2,1),(3,0),(4,1),(5,0),(6,1)]:
 a=rgba(P/resources[f'LUM-T14-F-{k:02}']['file'])
 assert np.array_equal(a.take(0,axis=axis),a.take(-1,axis=axis)),k;fixture_checks+=1
# exact emission positions, off states preserve all outside pixels, never illuminate alpha0
maskmeta=read(M/'EMISSIVE_MASKS_LUM_T14.json')['masks'];emits=read(M/'LIGHT_EMITTERS_LUM_T14.json')['emitters']
assert len(maskmeta)==len(emits)==42
maskpx=0
for mm in maskmeta:
 r=resources[mm['id']];a=rgba(P/mm['base']);m=rgba(P/mm['mask']);o=rgba(P/mm['off_sprite'])
 assert a.shape==m.shape==o.shape and tuple(a.shape[:2][::-1])==tuple(r['size_px'])
 sel=m[:,:,3]>0;assert sel.any() and np.all(a[sel,3]==255) and np.all(m[sel,:3]==255)
 assert set(np.unique(m[:,:,3]))=={0,255};assert np.array_equal(a[:,:,3],o[:,:,3])
 changed=np.any(a!=o,axis=2);assert np.array_equal(sel,changed),mm['id']
 assert int(sel.sum())==mm['visible_pixel_count'];maskpx+=int(sel.sum())
 x,y,w,h=mm['rect_xywh'];mat=Image.open(P/mm['mask_atlas']);assert np.array_equal(m,np.asarray(mat.crop((x,y,x+w,y+h))))
 assert mm['id'] in {j['id'] for j in emits};assert r['state']=='powered_default'
for f in ('A','B','C','D','E','F','G','H'):
 path=P/f'emissive/lumen_t14_{f.lower()}_emissive.png'
 if not path.exists():assert not any(m['id'].split('-')[2]==f for m in maskmeta);continue
 at=rgba(path);n,aw,ah,w,h=expected[f];assert at.shape[:2]==(ah,aw)
 for r in (r for r in rs if r['family']==f and 'emissive_mask' not in r):
  x,y,_,_=r['rect_xywh'];assert not at[y:y+h,x:x+w,3].any()
for k in (0,1,2,3,6,7):assert 'emissive_mask' not in resources[f'LUM-T14-H-{k:02}']
# Roof intact exact source match and undamaged outer border; alpha aperture verified.
source=next(Path('ref_unpacked').rglob('lumen_bld_01_workshop_roof.png'));x00=rgba(P/resources['LUM-T14-X-00']['file']);x01=rgba(P/resources['LUM-T14-X-01']['file']);x02=rgba(P/resources['LUM-T14-X-02']['file'])
assert np.array_equal(x00,rgba(source)[32:96,96:160])
for axis in (0,1):
 for idx in (0,-1):assert np.array_equal(x00.take(idx,axis),x01.take(idx,axis))
assert x01[32,32,3]==x02[32,32,3]==0 and np.any(x02[:,:,3]>0)
assert np.all(x02[0,:,3]==0) and np.all(x02[-1,:,3]==0) and np.all(x02[:,0,3]==0) and np.all(x02[:,-1,3]==0)
# prior pack verified against authentic earlier ZIP; no modifications.
for v in ('13','12'):
 with zipfile.ZipFile(f'BLACKOUT_LUM-T{v}_v1.0.zip') as z:
  for p in Path(f'LUM-T{v}/atlas').glob('*.png'):
   assert z.read(str(p))==p.read_bytes(),str(p)
# depth/collision metadata exactly correspond to registry
for file,key in [('DEPTH_ANCHORS_LUM_T14.json','anchors'),('COLLISION_HINTS_LUM_T14.json','hints')]:
 arr=read(M/file)[key];assert len(arr)==124 and {q['id'] for q in arr}==set(resources)
 for q in arr:
  r=resources[q['id']]
  if key=='anchors':assert q['anchor_px']==r['anchor_px'] and q['support_rect_xywh']==r['recommended_footprint_xywh']
  else:assert q['hint_rect_xywh']==r['recommended_footprint_xywh']
# all compositions refer to actual resources; power pair geometry equality and visual change
demodir=P/'previews/demonstrations';manifests=list(demodir.glob('*_composition.json'));assert len(manifests)==5
prevdb={r['id'] for r in read(Path('LUM-T13/metadata/TILE_REGISTRY_LUM_T13.json'))['resources']}
for p in manifests:
 a=read(p);assert a['floor_default'] in resources and all(z['id'] in resources for z in a['floor_regions'])
 assert all(z['id'] in resources for z in a['objects']) and all(z['id'] in prevdb for z in a['previous_walls_and_door'])
 u=Image.open(p.with_name(p.name.replace('_composition.json','_native.png')));v=Image.open(p.with_name(p.name.replace('_composition.json','_2x.png')))
 assert tuple(a['pixel_size'])==u.size and np.array_equal(np.asarray(v),np.asarray(u.resize(v.size,Image.Resampling.NEAREST)))
a=read(demodir/'01_oficina_ativa_composition.json');b=read(demodir/'02_oficina_apagao_composition.json')
assert a['powered'] and not b['powered'];del a['powered'];del b['powered'];assert a==b
on=rgba(demodir/'01_oficina_ativa_native.png');down=rgba(demodir/'02_oficina_apagao_native.png');assert np.array_equal(on[:,:,3],down[:,:,3]);assert np.any(on!=down)
for h in range(8):assert f'LUM-T14-H-{h:02}' in {r['id'] for r in a['objects']}
ion=read(V/'ION_FIT_CHECK.json')
for q in ion['frames']:
 p=Path('t14_reference_ion')/q['source'];raw=p.read_bytes()
 assert hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()==q['git_blob_sha1']
 im=Image.open(p).convert('RGBA');assert im.size==(72,58);b=im.resize((65,58),Image.Resampling.NEAREST).getbbox();b=[v-1 for v in b]
 assert b==q['visible_bbox_in_platform'] and q['fits'] and 4<=b[0] and 8<=b[1] and b[2]<=60 and b[3]<=52
assert len(ion['frames'])==8 and not list((P/'approved').iterdir())
jss=list(P.rglob('*.json'))
for p in jss:read(p)
# procedural native masters are inspected along with 2x/3x displays; record objective outcomes.
report=f"""# VALIDAÇÃO LUM-T14 — BLACKOUT v1.0

**Resultado:** pacote técnico validado localmente, pendente de aprovação artística e integração experimental. Data: 19/12/2026.

## Inventário
| Família | Recursos | Célula | Atlas |
|---|---:|---|---|
| A — superfícies | 16 | 32×32 | 128×128 |
| B — mobiliário comercial | 16 | 64×64 | 256×256 |
| C — oficina de Matteo | 16 | 64×64 | 256×256 |
| D — equipamento industrial | 16 | 64×64 | 256×256 |
| E — ferramentas e props | 24 | 32×32 | 192×128 |
| F — infraestrutura | 16 | 32×32 | 128×128 |
| G — estruturas grandes | 8 | 64×96 | 256×192 |
| H — montagem robótica | 8 | 64×96 | 256×192 |
| X — complementos de telhado | 4 | 64×64 | independentes |
| **Total** | **124** | | **8 atlas principais** |

Além dos 124 recursos-base: 42 máscaras emissivas neutras individuais, 42 estados desligados correspondentes e atlas auxiliares de emissão; não contabilizados como recursos-base. Os humanoides desligados H00–H03, H06 e o robô H07 são decoração ambiental.

## Verificações executadas
| Verificação | Resultado observado |
|---|---|
| Inventário e dimensões | 124 IDs únicos, contagem explícita por família, oito atlas exatos, quatro complementos. |
| PNG, RGBA e decodificação | {len(files)} PNGs, todos RGBA, abertura, verify e load bem-sucedidos. |
| Recortes | {cropchecks}/120 iguais pixel a pixel entre atlas e arquivo individual; margem e espaçamento zero. |
| Transparência | {opaque} bases opacas por função; {transparent} com transparência real; alfa binário em todos os 124 sprites-base. |
| Continuidade dos pisos | {seams}/32 comparações de borda oposta idênticas (16 pisos × 2 eixos); padrões de repetição inspecionados visualmente nas cenas. |
| Infraestrutura modular | {fixture_checks}/5 comparações de extremidades idênticas (canaleta, cabos e tubulações verticais/horizontais). |
| Compatibilidade de paleta | {len(used)} cores RGB não transparentes, todas presentes nos atlas anteriores disponíveis (T01–T13; {len(prior)} cores de referência coletadas). |
| Âncoras e ocupações | 124 âncoras dentro da célula; retângulos sugeridos dentro dos limites; metadados coerentes entre tabelas. Não são colisões definitivas. |
| Máscaras e estados | 42/42 máscaras e estados com dimensões idênticas e alfa coerente; {maskpx} pixels emissivos exatos; diferença entre on/off restrita à máscara e correspondência exata com recorte auxiliar; slots sem emissão vazios. |
| Robótica | 8/8 recursos H no atlas, individuais, âncoras e ocupações; H00–H03/H06/H07 não emitem; H05 diagnóstico tem máscara. |
| Íon | 8/8 sprites hover originais do repositório conferidos em 65×58; encaixe visual dentro do pad C07 de 56×44. |
| Telhado | X00 idêntico ao recorte nativo de T06; X01 preserva quatro bordas e tem abertura alfa 0; X02 aro vazado e independente. |
| Cenas | 5 composições estáticas, IDs conferidos, uso dos recortes reais de T13; par oficina ligada/desligada com geometria idêntica e diferença luminosa; versões 2× nearest idênticas à ampliação dos nativos. Comparação extra de telhado entregue. |
| Integridade de referências | Atlas T12 e T13 locais comparados byte a byte com ZIPs anteriores; nenhum foi alterado. |
| JSON | {len(jss)} JSONs analisados sem erro; referências de registros, máscaras, composição e IDs coerentes. |
| SHA-256 | Manifesto para todo arquivo do pacote, exceto o manifesto em si; verificação pós-compactação deve passar antes da entrega. |

## Inspeção artística e limitações
Os atlas e as cinco cenas foram inspecionados em resolução nativa e em prévias nearest. Os recursos são originais em pixels nativos, com tecnologia funcional desgastada, tons de petróleo e metal, luz discreta, sem fundo conceitual em runtime. As marcas pequenas são padrões gráficos, não índices. Famílias verticais usam suporte na base; os humanoides são equipamentos estáticos, sem animação, IA ou função narrativa.

- Coerência visual, ergonomia dos espaços e aprovação artística final dependem do diretor do projeto; a composição da oficina é proposta não canônica.
- A malha das paredes e da porta é reutilizada do T13 apenas em prévias. O telhado deriva da textura real T06; encaixe exato com a fachada, posição de ruptura e evento narrativo devem ser definidos na integração futura.
- Encaixe de Íon prova apenas a caixa visível nos oito quadros hover, em escala do código consultado. Não comprova pouso, colisão, laser ou versão local mais recente.
- Máscaras definem posições; cor, intensidade, raio e dependência de energia são propostas artísticas. O efeito demonstrativo usa buffer analítico local e não representa iluminação real do motor.
- Não foram executados testes de Tiled, Canvas, desempenho, colisão ou gameplay. Nenhum código/mapa/pacote anterior editado, nenhum GID global definido.
- `approved/` está vazia. Não houve aprovação definitiva, e não há produção LUM-T15.

## Evidência adicional
Consulte `ION_FIT_CHECK.json`, prévias 2×/3×, manifestações de composição, registro de recursos, metadados e `SHA256SUMS.txt`.
"""
(V/'VALIDACAO_LUM_T14.md').write_text(report,encoding='utf8')
print('PASSED',len(files),'PNGs',cropchecks,'crops',len(maskmeta),'masks',maskpx,'pixels',len(used),'palette RGB',len(jss),'JSONs')
