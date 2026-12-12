"""Operational validator tests. Mutations are confined to a temporary world."""

import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

from tools import validate_map as validator


ROOT = Path(__file__).resolve().parents[1]
WORLD = ROOT / "assets/world"
OFFICIAL = "lumen.tmj"


class ValidatorTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory(prefix="blackout-validation-")
        self.addCleanup(temp.cleanup)
        self.world = Path(temp.name)
        for name in (*validator.FORMATS, "lumen.tsj", "collision.tsj", "tileset.png", "collision.png"):
            source = validator.FIXTURE if name == validator.FIXTURE.name else WORLD / name
            shutil.copyfile(source, self.world / name)
        self.path = self.world / OFFICIAL
        self.raw = json.loads(self.path.read_text(encoding="utf-8"))
        self.terrain, self.layer = self.raw["layers"]
        self.visual, self.logical = self.raw["tilesets"]

    def save(self):
        self.path.write_text(json.dumps(self.raw), encoding="utf-8")

    def reject(self, reason):
        self.save()
        with self.assertRaisesRegex(validator.ValidationError, reason):
            validator.validate(self.path)

    def generate(self):
        target = self.world / "generated.tmj"
        result = subprocess.run(
            ["node", ROOT / "scripts/generate-collision.js", self.world / "lumen_terrain.tmj",
             self.world / "lumen_map.json", target],
            capture_output=True, encoding="utf-8",
        )
        return result, target

    def test_generator_rejects_unauthorized_visual_source(self):
        source = self.world / "lumen_terrain.tmj"
        data = json.loads(source.read_text(encoding="utf-8"))
        data["tilesets"][0]["source"] = "other.tsj"
        shutil.copyfile(self.world / "lumen.tsj", self.world / "other.tsj")
        source.write_text(json.dumps(data), encoding="utf-8")
        result, target = self.generate()
        self.assertFalse(target.exists(), result.stdout)
        self.assertEqual(result.returncode, 1)
        self.assertIn("Tileset visual", result.stderr)

    def test_generator_rejects_invalid_logical_tileset_before_write(self):
        path = self.world / "collision.tsj"
        data = json.loads(path.read_text(encoding="utf-8"))
        data["name"] = "other"
        path.write_text(json.dumps(data), encoding="utf-8")
        result, target = self.generate()
        self.assertFalse(target.exists(), result.stdout)
        self.assertEqual(result.returncode, 1)
        self.assertIn("collision.tsj", result.stderr)

    def test_generator_valid_output_and_no_overwrite(self):
        result, target = self.generate()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(validator.read_map(target), validator.read_map(self.path))
        target.write_bytes(b"preserve")
        result, _ = self.generate()
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual(target.read_bytes(), b"preserve")

    def test_legacy(self):
        self.assertIn("(legacy)", validator.validate(self.world / "lumen_map.json")[0])

    def test_official(self):
        self.assertIn("(tiled-collision,", validator.validate(self.world / "lumen.tmj")[0])

    def test_official_uses_adapter_mask(self):
        data = validator.read_map(self.path)
        self.assertEqual(data["format"], "tiled-collision")
        self.assertEqual(data["logicalGid"], self.logical["firstgid"])
        mask = [cell for row in data["collision"] for cell in row]
        self.assertTrue(all(type(cell) is bool for cell in mask))
        self.assertEqual(mask, [gid != 0 for gid in self.layer["data"]])

    def test_visual_matrix(self):
        data = validator.read_map(self.path)
        self.assertEqual([cell for row in data["tiles"] for cell in row],
                         [gid - self.visual["firstgid"] for gid in self.terrain["data"]])

    def test_migration(self):
        lines, ok = validator.compare(self.world)
        self.assertTrue(ok, lines)
        self.assertEqual(sum("total=2816, livres=1709, bloqueadas=1107" in line for line in lines), 3)
        self.assertEqual(sum("divergencias=0" in line for line in lines), 4)

    def test_alternate_firstgid(self):
        original = validator.read_map(self.path)
        self.logical["firstgid"] = 72
        self.layer["data"] = [72 if gid else 0 for gid in self.layer["data"]]
        self.save()
        self.assertEqual(validator.read_map(self.path), dict(original, logicalGid=72))

    def test_shifted_visual_range(self):
        original = validator.read_map(self.path)
        self.visual["firstgid"] += 20
        self.terrain["data"] = [gid + 20 for gid in self.terrain["data"]]
        self.save()
        self.assertEqual(validator.read_map(self.path), original)

    def test_official_export_requires_collision(self):
        exported = self.world / "lumen_export.json"
        shutil.copyfile(self.path, exported)
        self.assertEqual(validator.read_map(exported), validator.read_map(self.path))
        shutil.copyfile(self.world / "lumen_terrain.tmj", exported)
        with self.assertRaisesRegex(validator.ValidationError, "Collision ausente"):
            validator.validate(exported)

    def test_visibility(self):
        original = validator.read_map(self.path)
        self.layer["visible"] = not self.layer["visible"]
        self.save()
        changed = validator.read_map(self.path)
        self.assertEqual(changed["collision"], original["collision"])
        self.assertEqual(changed["graphicLayers"], original["graphicLayers"])
        self.assertNotEqual(changed["collisionLayer"]["visible"], original["collisionLayer"]["visible"])

    def test_visual_change_preserves_mask(self):
        original = validator.read_map(self.path)
        # Borrow the artwork of a cell with the opposite legacy classification.
        other = next(i for i, gid in enumerate(self.layer["data"])
                     if gid != self.layer["data"][0])
        self.terrain["data"][0] = self.terrain["data"][other]
        self.save()
        edited = validator.read_map(self.path)
        self.assertEqual(edited["collision"], original["collision"])
        self.assertEqual(validator.differences(original["tiles"], edited["tiles"]), [(0, 0)])
        lines, ok = validator.compare(self.world)
        self.assertFalse(ok)
        self.assertIn(f"{OFFICIAL} x legado (tiles): divergencias=1", lines)

    def test_physical_change_is_valid_but_fails_migration(self):
        original = validator.read_map(self.path)
        index = 2 * self.layer["width"] + 7
        cells = self.layer["data"]
        cells[index] = 0 if cells[index] else self.logical["firstgid"]
        self.save()
        edited = validator.read_map(self.path)
        self.assertEqual(edited["tiles"], original["tiles"])
        self.assertEqual(validator.differences(original["collision"], edited["collision"]), [(7, 2)])
        command = [sys.executable, "-B", validator.__file__]
        self.assertEqual(subprocess.run(command + [self.path], capture_output=True).returncode, 0)
        result = subprocess.run(command + ["--compare", self.world], capture_output=True, text=True)
        self.assertEqual(result.returncode, 1)
        self.assertIn(f"{OFFICIAL} x legado (collision): divergencias=1", result.stdout)
        self.assertIn("(7, 2):", result.stdout)
        self.assertIn(f"{OFFICIAL} x legado (tiles): divergencias=0", result.stdout)

    def test_firstgid_overlap_or_invalid(self):
        for gid in (1, 14, 0, -1, 15.5, 0x10000000):
            with self.subTest(gid=gid):
                self.logical["firstgid"] = gid
                self.reject("firstgid de Collision")

    def test_bad_logical_gids(self):
        for gid in (1, 14, 16, -1, 1.5, True, "15", None, 0x8000000F, 0x1000000F):
            with self.subTest(gid=gid):
                self.layer["data"][0] = gid
                self.reject("GID")

    def test_bad_visual_gid(self):
        self.terrain["data"][0] = self.logical["firstgid"]
        self.reject("GID vazio ou fora")

    def test_missing_collision_does_not_fall_back(self):
        self.raw["layers"].pop()
        self.raw["tilesets"].pop()
        self.reject("Collision ausente")

    def test_duplicate_layers(self):
        self.raw["layers"].append(self.layer)
        self.reject("use terrain")

    def test_duplicate_id(self):
        self.layer["id"] = self.terrain["id"]
        self.reject("ID de camada duplicado")

    def test_map_contract(self):
        for key, value in (("width", 63), ("height", 45), ("tilewidth", 16),
                           ("tileheight", 16), ("infinite", True), ("orientation", "isometric")):
            with self.subTest(key=key):
                original = self.raw[key]
                self.raw[key] = value
                self.reject("ortogonal")
                self.raw[key] = original

    def test_layer_contract(self):
        for key, value in (("width", 65), ("height", 43), ("type", "objectgroup"),
                           ("name", "collision"), ("name", "extra"), ("visible", 1),
                           ("data", [0]), ("compression", "gzip"), ("encoding", "base64")):
            with self.subTest(key=key, value=value):
                self.raw["layers"][1] = {**self.layer, key: value}
                self.reject("Collision")

    def test_unauthorized_tilesets(self):
        self.raw["tilesets"].append({"firstgid": 100, "source": "other.tsj"})
        self.reject("tileset correspondente")
        self.raw["tilesets"].pop()
        for source in ("../collision.tsj", "https://example.org/a.tsj", "other.tsj"):
            with self.subTest(source=source):
                self.logical["source"] = source
                self.reject("referência ao tileset Collision")

    def test_unsafe_legacy_path(self):
        prop = next(p for p in self.raw["properties"] if p["name"] == "blackoutLegacy")
        prop["value"] = "../lumen_map.json"
        self.reject("caminho de recurso")

    def test_logical_tileset_content(self):
        path = self.world / "collision.tsj"
        original = json.loads(path.read_text(encoding="utf-8"))
        for key, value in (("name", "other"), ("tilecount", 2), ("tileheight", 16),
                           ("tilewidth", 16), ("image", "../collision.png"),
                           ("image", "tileset.png"), ("extra", True)):
            with self.subTest(key=key, value=value):
                path.write_text(json.dumps({**original, key: value}), encoding="utf-8")
                with self.assertRaisesRegex(validator.ValidationError, "Collision|collision|caminho"):
                    validator.validate(self.path)

    def test_visual_tileset_content(self):
        (self.world / "lumen.tsj").write_text("{}", encoding="utf-8")
        self.reject("tileset terrain")

    def test_image_integrity(self):
        shutil.copyfile(self.world / "tileset.png", self.world / "collision.png")
        self.reject("collision.png")
        (self.world / "collision.png").unlink()
        self.reject("collision.png")


if __name__ == "__main__":
    unittest.main()
