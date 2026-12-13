"""Semantic comparison for the actual artistic experimental descriptors."""
import copy
import json
import subprocess
import tempfile
import unittest
from pathlib import Path
from tools.validate_map import compare_full, read_map

ROOT=Path(__file__).resolve().parents[1]

class ArtisticMapComparison(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp=tempfile.TemporaryDirectory(prefix="blackout-f2-compare-")
        cls.world=Path(cls.temp.name)/"demo"
        subprocess.run(["node",str(ROOT/"scripts/create-artistic-demonstration.js"),str(cls.world)],check=True,capture_output=True)
        cls.file=cls.world/"lumen_artistic.tmj"
        cls.original=read_map(cls.file,experimental=True)

    @classmethod
    def tearDownClass(cls): cls.temp.cleanup()

    def test_firstgid_changes_are_semantically_equivalent(self):
        raw=json.loads(self.file.read_text(encoding="utf-8"))
        ranges=[(1,14,5),(15,15,120),(16,31,20),(32,47,40),(48,55,60)]
        for layer in raw["layers"]:
            def remap(g):
                if not g:return 0
                a,b,n=next(x for x in ranges if x[0]<=g<=x[1])
                return n+g-a
            layer["data"]=[remap(g) for g in layer["data"]]
        for ref,(_,_,n) in zip(raw["tilesets"],ranges):ref["firstgid"]=n
        raw["tilesets"].reverse()
        alternate=self.world/"alternate.tmj";alternate.write_text(json.dumps(raw),encoding="utf-8")
        result=read_map(alternate,experimental=True)
        lines,ok=compare_full(self.original,result)
        self.assertTrue(ok,"\n".join(lines))
        self.assertIn("Total geral de divergências=0",lines)

    def test_local_zero_different_atlas_is_reported(self):
        changed=copy.deepcopy(self.original)
        changed["graphicLayers"][0]["tiles"][8][2]={"tilesetId":"lumen_terrain_02","localId":0}
        lines,ok=compare_full(self.original,changed)
        self.assertFalse(ok)
        message="\n".join(lines)
        self.assertIn("(2,8)",message)
        self.assertIn("lumen_terrain_01",message)
        self.assertIn("lumen_terrain_02",message)

    def test_physics_and_descriptor_differences_are_distinct(self):
        changed=copy.deepcopy(self.original)
        changed["collision"][0][0]=not changed["collision"][0][0]
        next(x for x in changed["tilesets"] if x["id"]=="lumen_terrain_01")["imageSha256"]="0"*64
        lines,ok=compare_full(self.original,changed)
        self.assertFalse(ok)
        message="\n".join(lines)
        self.assertIn("Collision: física, divergencias=1",message)
        self.assertIn("tileset lumen_terrain_01: descritor e imagem, divergencias=1",message)

if __name__=="__main__":unittest.main()
