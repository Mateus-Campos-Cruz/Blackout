"""Native T16 integrity and non-destructive NPC overlays."""
from pathlib import Path
import hashlib,json,struct,subprocess,unittest
ROOT=Path(__file__).resolve().parents[1];WORLD=ROOT/'assets/world';ART=ROOT/'art/lumen/LUM-T16'
def read(p):return json.loads(p.read_text('utf8'))
class Narrative(unittest.TestCase):
    def test_native_runtime_images_and_documented_rectangles(self):
        appearances=read(WORLD/'narrative/appearances.json')['appearances'];source=read(ART/'metadata/ANIMATIONS_LUM_T16.json');self.assertEqual(len(appearances),7)
        for a in appearances.values():
            for key,size in [('sheet',(512,320)),('portrait',(96,96))]:
                runtime=WORLD/a[key];relative=Path(*runtime.relative_to(WORLD/'narrative').parts);self.assertEqual(runtime.read_bytes(),(ART/relative).read_bytes());self.assertEqual(struct.unpack('>II',runtime.read_bytes()[16:24]),size)
            for sequence in source['animation_records']:
                if sequence['id']==a['sourceId']:
                    key=source['direction_map'][sequence['direction']]+'_'+sequence['animation'];self.assertEqual(a['sequences'][key],[{'rect':f['rect_xywh'],'ms':f['duration_ms']} for f in sequence['frames']])
    def test_approved_interiors_scenery_and_physics_remain_unchanged(self):
        for name,digest in read(WORLD/'definitive/approved-interiors.json')['files'].items():self.assertEqual(hashlib.sha256((WORLD/name).read_bytes()).hexdigest(),digest,name)
        for name in ['lumen.tmj','lumen_artistic.tmj','rua9_review_010.tmj','oficina_matteo_010.tmj','mercado_010.tmj','eletronica_010.tmj','deposito_010.tmj','residence_demo.tmj']:
            path='assets/world/'+name;current=subprocess.check_output(['git','hash-object','--path='+path,path],cwd=ROOT,text=True).strip();approved=subprocess.check_output(['git','rev-parse','d8a4148:'+path],cwd=ROOT,text=True).strip();self.assertEqual(current,approved,path)
    def test_overlays_are_separate_point_entities_and_do_not_add_collision(self):
        actors=[]
        for d in read(WORLD/'maps_010.json')['maps']:
            if not d.get('npcs'):continue
            overlay=read(WORLD/d['npcs']);self.assertEqual((overlay['width'],overlay['height']),(d['width'],d['height']));self.assertEqual(len(overlay['layers']),1);self.assertEqual(overlay['layers'][0]['name'],'Entities');self.assertEqual(overlay['tilesets'],[])
            for n in overlay['layers'][0]['objects']:self.assertTrue(n['point']);self.assertEqual(n['type'],'npc');self.assertNotIn('gid',n);actors.append((d['id'],n['name']))
        self.assertEqual(len(actors),8);self.assertEqual(len(set(actors)),8);self.assertFalse(any(m=='oficina_matteo' for m,n in actors))
if __name__=='__main__':unittest.main()
