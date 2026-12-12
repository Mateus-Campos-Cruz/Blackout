"""Integration tests for normalized multilayer comparisons in isolated worlds."""
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from tools import validate_map as v

ROOT=Path(__file__).resolve().parents[1]
WORLD=ROOT/'assets/world'
NAMES=('lumen_map.json','lumen.tsj','collision.tsj','tileset.png','collision.png')

class MultilayerTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory(prefix='blackout-004d-test-')
        self.addCleanup(self.temp.cleanup)
        self.root=Path(self.temp.name)
        self.a=self.root/'a'
        self.b=self.root/'b'
        self.a.mkdir()
        for name in NAMES:
            shutil.copyfile(WORLD/name,self.a/name)
        result=subprocess.run(['node',ROOT/'scripts/create-multilayer-example.js',self.a/'lumen.tmj'],capture_output=True,text=True)
        self.assertEqual(result.returncode,0,result.stderr)
        shutil.copytree(self.a,self.b)
        self.path=self.b/'lumen.tmj'
        self.map=json.loads(self.path.read_text(encoding='utf8'))

    def save(self):
        self.path.write_text(json.dumps(self.map,ensure_ascii=False),encoding='utf8')

    def comparison(self):
        return v.compare_full(v.read_map(self.a/'lumen.tmj'),v.read_map(self.path))

    def test_layer_matrices_and_metadata(self):
        normalized=v.read_map(self.a/'lumen.tmj')
        layers=normalized['graphicLayers']
        self.assertEqual([x['name'] for x in layers],['terrain','details','structures','foreground'])
        self.assertEqual(layers[1]['tiles'][12][11],0)
        self.assertIsNone(layers[1]['tiles'][12][10])
        self.assertEqual([layers[1]['opacity'],layers[2]['visible'],layers[3]['opacity']],[0,False,.5])
        self.assertEqual(normalized['logicalGid'],72)
        self.assertEqual(self.comparison()[-1],True)

    def test_one_cell_in_every_layer_and_null_zero(self):
        for idx in range(5):
            with self.subTest(layer=idx):
                self.map=json.loads((self.a/'lumen.tmj').read_text(encoding='utf8'))
                data=self.map['layers'][idx]['data']
                pos=12*64+10
                data[pos]=72 if idx==4 else (18 if idx==0 else 17)
                self.save()
                lines,ok=self.comparison()
                self.assertFalse(ok)
                self.assertTrue(any('(10,12)' in line and 'esperado=' in line for line in lines),lines)
                name=self.map['layers'][idx]['name']
                self.assertTrue(any('Camada '+name+':' in line and 'divergencias=1' in line for line in lines),lines)
                if idx==1:self.assertTrue(any('esperado=null; encontrado=0' in line for line in lines),lines)

    def test_metadata_presence_and_collision_metadata(self):
        for mutation,expected in [
            (lambda m:m['layers'][1].update(visible=False),'visible'),
            (lambda m:m['layers'][1].update(opacity=.5),'opacity'),
            (lambda m:m['layers'].pop(1),'ausente'),
            (lambda m:m['layers'][-1].update(visible=True),'Collision'),
            (lambda m:m['layers'][1].update(id=99),'id'),
            (lambda m:m['layers'][1]['properties'][0].update(value='alterado'),'properties'),
            (lambda m:m['properties'][-1].update(value='alterado'),'mapa'),
        ]:
            self.map=json.loads((self.a/'lumen.tmj').read_text(encoding='utf8'))
            mutation(self.map);self.save()
            lines,ok=self.comparison()
            self.assertFalse(ok);self.assertIn(expected,' '.join(lines))

    def test_summary_counts_and_metadata_dimensions(self):
        original=v.read_map(self.a/'lumen.tmj')
        changed=json.loads(json.dumps(original))
        for i in range(30):changed['graphicLayers'][1]['tiles'][0][i]=0
        changed['graphicLayers'][1]['tileset']='other'
        lines,ok=v.compare_full(original,changed,limit=3)
        self.assertFalse(ok)
        self.assertIn('Camada details: gráfica, divergencias=30',lines)
        self.assertTrue(any('27 diferenças adicionais' in x for x in lines))
        self.assertTrue(any('tileset:' in x for x in lines))
        self.assertIn('Total geral de divergências=31',lines)
        changed['graphicLayers'][1]['width']=63
        lines,ok=v.compare_full(original,changed)
        self.assertTrue(any('width:' in x for x in lines))

    def test_semantic_equivalence_and_invalid_map(self):
        # Same local IDs with different firstgids and textual formatting.
        for l in self.map['layers'][:-1]:
            l['data']=[gid-16 if gid else 0 for gid in l['data']]
        self.map['tilesets'][0]['firstgid']=1
        self.map['layers'][-1]['data']=[15 if gid else 0 for gid in self.map['layers'][-1]['data']]
        self.map['tilesets'][1]['firstgid']=15
        self.save()
        self.assertTrue(self.comparison()[1])
        for mutate in [
            lambda m:m['layers'].reverse(),
            lambda m:m['tilesets'][1].update(source='../collision.tsj'),
            lambda m:m['layers'][1]['data'].__setitem__(0,15),
            lambda m:m['layers'][1]['data'].pop(),
        ]:
            self.map=json.loads((self.a/'lumen.tmj').read_text(encoding='utf8'))
            mutate(self.map);self.save()
            with self.assertRaises(v.ValidationError):v.read_map(self.path)

    def test_cli_and_no_overwrite(self):
        command=[sys.executable,'-X','utf8','-B',str(ROOT/'tools/validate_map.py')]
        self.map['layers'][1]['data'][12*64+10]=17
        self.save()
        self.assertEqual(subprocess.run(command+[str(self.path)],capture_output=True).returncode,0)
        result=subprocess.run(command+['--roundtrip',str(self.b),'--source',str(self.a/'lumen.tmj')],stdout=subprocess.PIPE,stderr=subprocess.PIPE,encoding='utf8')
        self.assertEqual(result.returncode,1)
        self.assertIn('esperado=null; encontrado=0',result.stdout)
        old=self.path.read_bytes()
        result=subprocess.run(['node',ROOT/'scripts/create-multilayer-example.js',self.path],capture_output=True,text=True)
        self.assertNotEqual(result.returncode,0)
        self.assertEqual(self.path.read_bytes(),old)

if __name__=='__main__':unittest.main()
