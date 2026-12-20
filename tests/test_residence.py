"""Validate delivered T13 runtime copies and authored room accessibility."""
import hashlib,json,struct,unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
WORLD=ROOT/'assets/world'
class Residence(unittest.TestCase):
    def setUp(self):
        self.map=json.loads((WORLD/'residence_demo.tmj').read_text('utf8'))
        self.layers={l['name']:l for l in self.map['layers']}
    def test_native_atlases_match_originals(self):
        specs=json.loads((WORLD/'maps.json').read_text('utf8'))['maps'][1]['tilesets']
        self.assertEqual(len(specs),7)
        for d in specs:
            runtime=(WORLD/'tilesets/residential'/d['image']).read_bytes()
            self.assertEqual(runtime,(ROOT/'art/lumen/LUM-T13/atlas'/d['image']).read_bytes())
            self.assertEqual(struct.unpack('>II',runtime[16:24]),(d['imagewidth'],d['imageheight']))
    def test_emission_masks_match_delivered_pixels(self):
        rules=json.loads((WORLD/'interiors/lights.json').read_text('utf8'))['rules']
        self.assertEqual(len(rules),15)
        for r in rules:
            self.assertEqual((WORLD/'interiors'/r['mask']).read_bytes(),(ROOT/'art/lumen/LUM-T13/emissive'/r['mask']).read_bytes())
    def test_all_rooms_have_connected_walkable_routes(self):
        data=self.layers['Collision']['data'];width=self.map['width'];start=(10,13);queue=[start];seen={start}
        for x,y in queue:
            for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
                p=(x+dx,y+dy)
                if 0<=p[0]<width and 0<=p[1]<self.map['height'] and p not in seen and not data[p[1]*width+p[0]]:
                    seen.add(p);queue.append(p)
        for point in ((3,5),(3,10),(13,5),(18,10),(18,7),(10,14)):
            self.assertIn(point,seen)
    def test_entity_identities_unique_and_no_embedded_global_gids_in_metadata(self):
        objects=self.layers['Entities']['objects'];self.assertEqual(len(objects),76)
        self.assertFalse(any(p['name']=='resource' and p['value']=='LUM-T13-G-04' for o in objects for p in o.get('properties',[])))
        self.assertEqual(len({o['name'] for o in objects}),len(objects))
        registry=json.loads((WORLD/'interiors/resources.json').read_text('utf8'))
        self.assertEqual(len(registry['resources']),132)
        self.assertNotIn('firstgid',json.dumps(registry))
    def test_official_and_rua9_physics_equal_historical_fixture(self):
        official=json.loads((WORLD/'lumen.tmj').read_text('utf8'))
        artistic=json.loads((WORLD/'lumen_artistic.tmj').read_text('utf8'))
        a=next(l['data'] for l in official['layers'] if l['name']=='Collision')
        b=next(l['data'] for l in artistic['layers'] if l['name']=='Collision')
        self.assertEqual(len(a),2816);self.assertEqual([bool(v) for v in a],[bool(v) for v in b])
if __name__=='__main__':unittest.main()
