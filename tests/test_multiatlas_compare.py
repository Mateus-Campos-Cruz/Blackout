"""Semantic comparison of the actual experimental adapter output."""
import copy
import subprocess
import tempfile
import unittest
from pathlib import Path

from tools.validate_map import compare_full, read_map

ROOT = Path(__file__).resolve().parents[1]

class MultiatlasComparison(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory(prefix="blackout-005e-compare-")
        cls.a = Path(cls.temp.name) / "a"
        cls.b = Path(cls.temp.name) / "b"
        for folder, args in ((cls.a, []), (cls.b, ["--alternate"])):
            subprocess.run(["node", str(ROOT/"scripts/create-multiatlas-example.js"), str(folder), *args], check=True, capture_output=True)
        cls.left = read_map(cls.a/"lumen.tmj", experimental=True)
        cls.right = read_map(cls.b/"lumen.tmj", experimental=True)

    @classmethod
    def tearDownClass(cls):
        cls.temp.cleanup()

    def test_firstgid_and_declaration_order_are_not_identity(self):
        lines, ok = compare_full(self.left, self.right)
        self.assertTrue(ok, "\\n".join(lines))
        self.assertIn("Total geral de divergências=0", lines)

    def test_different_atlas_with_same_local_index_is_reported(self):
        altered = copy.deepcopy(self.right)
        altered["graphicLayers"][0]["tiles"][8][3] = {"tilesetId":"experimental_b","localId":0}
        lines, ok = compare_full(self.left, altered)
        self.assertFalse(ok)
        text = "\\n".join(lines)
        self.assertIn("(3,8)", text)
        self.assertIn("experimental_a", text)
        self.assertIn("experimental_b", text)
        self.assertIn("localId", text)

    def test_image_content_and_metadata_are_compared(self):
        altered = copy.deepcopy(self.right)
        altered["tilesets"][0]["imageSha256"] = "0"*64
        lines, ok = compare_full(self.left, altered)
        self.assertFalse(ok)
        self.assertIn("descritor e imagem, divergencias=1", "\\n".join(lines))

    def test_structure_properties_and_physical_mask_are_distinguished(self):
        altered = copy.deepcopy(self.right)
        altered["graphicLayers"].pop(1)
        altered["mapProperties"] = []
        altered["collision"][0][0] = not altered["collision"][0][0]
        lines, ok = compare_full(self.left, altered)
        self.assertFalse(ok)
        text = "\\n".join(lines)
        self.assertIn("estrutura, divergencias=1", text)
        self.assertIn("propriedades, divergencias=1", text)
        self.assertIn("Collision: física, divergencias=1", text)

if __name__ == "__main__":
    unittest.main()
