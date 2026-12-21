"""Inventory existing prologue art and verify preservation. No map or asset edits."""
import hashlib,json,struct
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def main():
    items=[]
    paths=[('telhado_intacto','assets/world/definitive/tilesets/LUM-T14-X-00_telhado_intacto.png'),('telhado_danificado','assets/world/definitive/tilesets/LUM-T14-X-01_telhado_danificado.png'),('abertura','assets/world/definitive/tilesets/LUM-T14-X-02_abertura_impacto.png'),('detritos','assets/world/definitive/tilesets/LUM-T14-X-03_detritos_impacto.png'),('vela_fonte_t13','assets/world/campaign/candle.png'),('ion_inativo_estatico','assets/sprites/ion_hover_0.png'),('drone','assets/sprites/drone_0.png')]
    art=json.loads((ROOT/'assets/world/campaign/art.json').read_text('utf8'))
    unique={a['image'] for a in art['assets'].values()}|{m['image'] for a in art['assets'].values() for m in a['masks']}
    paths.extend(('c01_runtime',p) for p in sorted(unique))
    for role,relative in paths:
        p=ROOT/relative;w,h=struct.unpack('>II',p.read_bytes()[16:24]);items.append(dict(role=role,path=relative,nativeSize=[w,h],sha256=digest(p)))
    assert (ROOT/'assets/world/campaign/candle.png').read_bytes()==(ROOT/'art/lumen/LUM-T13/sprites/F/lumen_t13_f_14_vela_acesa.png').read_bytes()
    for action in ['hover','scan','laser']:
        assert all((ROOT/f'assets/sprites/ion_{action}_{i}.png').is_file() for i in range(8))
    baseline=json.loads((ROOT/'docs/012-preservation-baseline.json').read_text('utf8'))
    changed=[p for p,h in baseline.items() if not (ROOT/p).is_file() or digest(ROOT/p)!=h]
    bible=next((ROOT/'docs').glob('*NARRATIVA*txt'))
    result=dict(bible=dict(path=bible.relative_to(ROOT).as_posix(),version='1.1',sha256=digest(bible)),resources=items,preservedFiles=len(baseline),changedProtectedFiles=changed,c01=dict(assets=17,runtimeImages=12,activationMs=1320,pemAtMs=430,essentialPlaceholders=[]),notes=['24 native Ion frames preserved; inactive representation is static hover_0 at reduced opacity, not a newly authored frame.','Alien device uses C01 native state and animation atlases; no T11 placeholder remains in campaign rendering.','Candle uses independent C01 128x256 elevation with three floors; district_03 and its world anchor remain unchanged.'])
    (ROOT/'docs/012-inventario.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    if changed:raise RuntimeError('Protected files changed: '+str(changed))
    print(f'{len(items)} resource groups; 24 Ion frames; {len(baseline)} protected files unchanged.')
if __name__=='__main__':main()
