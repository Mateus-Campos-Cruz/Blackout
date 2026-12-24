"""Validate 010 layout, native T14 runtime copies and prior map preservation."""
import json,unittest,sys,hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];sys.path.insert(0,str(ROOT/'tools'))
from validate_definitive import validate
WORLD=ROOT/'assets/world';ART=ROOT/'art/lumen/LUM-T14'
def read(p):return json.loads(p.read_text('utf8'))
class Definitive(unittest.TestCase):
    def test_all_new_scenarios_are_connected(self):
        reports=validate()
        self.assertEqual({r['id'] for r in reports}, {
            'rua9', 'oficina_matteo', 'mercado', 'eletronica', 'deposito', 'residencia_demo',
            'docas_ferrugem', 'docas_admin', 'docas_armazem', 'docas_oficina', 'docas_seguranca',
        })
        for r in reports:
            if r['id'] not in ('residencia_demo','rua9'):self.assertEqual(r['free'],r['reachable'])
        street=next(r for r in reports if r['id']=='rua9');self.assertEqual((street['width'],street['height'],street['free'],street['blocked']),(64,44,1709,1107))
        # The historical residence retains its existing 1-cell enclosed void.
        residence=next(r for r in reports if r['id']=='residencia_demo')
        self.assertEqual(residence['free']-residence['reachable'],1)
    def test_native_t14_atlases_and_off_states_are_preserved(self):
        for source in (ART/'atlas').glob('*.png'):
            self.assertEqual(source.read_bytes(),(WORLD/'definitive/tilesets'/source.name).read_bytes())
        for source in (ART/'emissive/states').glob('*.png'):
            self.assertEqual(source.read_bytes(),(WORLD/'definitive/states'/source.name).read_bytes())
    def test_selected_masks_reference_native_rectangles_and_dimensions(self):
        import struct
        registry={r['id']:r for r in read(ART/'metadata/TILE_REGISTRY_LUM_T14.json')['resources']}
        rules=read(WORLD/'definitive/lights.json')['rules'];self.assertEqual(len(rules),26)
        for rule in rules:
            rid=rule['mask'][len('emission_'):-4].upper();self.assertIn(rid,registry)
            r=registry[rid];self.assertEqual(rule['rect'],r['rect_xywh']);self.assertEqual(rule['crop'][2:],r['size_px'])
            data=(WORLD/'definitive'/rule['mask']).read_bytes();self.assertEqual(struct.unpack('>II',data[16:24]),tuple(r['size_px']))
    def test_narrative_anchors_and_reference_third_floor(self):
        plan=read(WORLD/'definitive/level-plan.json');self.assertEqual(plan['sightline']['floor'],3)
        office=read(WORLD/'oficina_matteo_010.tmj');entities=next(l['objects'] for l in office['layers'] if l['name']=='Entities')
        self.assertEqual(len([o for o in entities if o['type']=='anchor']),5)
        self.assertFalse(any(o['type'] in ('npc','drone','humanoid') for o in entities))
        links=read(WORLD/'rua9_connections_010.tmj');objects=links['layers'][0]['objects'];candle=next(o for o in objects if o['name']=='vela_terceiro_andar')
        self.assertTrue(any(p['name']=='floor' and p['value']==3 for p in candle['properties']));self.assertTrue(any(p['name']=='active' and p['value'] is False for p in candle['properties']))
        for name,digest in read(WORLD/'definitive/approved-interiors.json')['files'].items():self.assertEqual(hashlib.sha256((WORLD/name).read_bytes()).hexdigest(),digest,name)
    def test_definitive_entry_keeps_previous_page_and_scoped_save(self):
        html=(ROOT/'definitive.html').read_text('utf8');self.assertIn('data-blackout-world="010"',html);self.assertIn('href="artistic.html"',html)
        self.assertIn('blackout_rua9_010_revision_v1',(ROOT/'game.js').read_text('utf8'))
if __name__=='__main__':unittest.main()
