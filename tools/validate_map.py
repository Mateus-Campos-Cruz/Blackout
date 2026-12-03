"""Validate a BLACKOUT Tiled map without third-party dependencies."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path


WIDTH = 64
HEIGHT = 44
TILE_SIZE = 32
TILE_COUNT = 14
SUPPORTED_LAYERS = {"terrain"}
LEGACY_NAME = "lumen_map.json"
TILESET_NAME = "lumen.tsj"
IMAGE_NAME = "tileset.png"


class ValidationError(Exception):
    """A map violates the current BLACKOUT map contract."""


def load_json(path: Path) -> dict:
    try:
        with path.open(encoding="utf-8") as stream:
            value = json.load(stream)
    except (OSError, json.JSONDecodeError) as exc:
        raise ValidationError(f"JSON inválido ou inacessível: {path}: {exc}") from exc
    if not isinstance(value, dict):
        raise ValidationError(f"o arquivo deve conter um objeto JSON: {path}")
    return value


def require(condition: bool, message: str) -> None:
    if not condition:
        raise ValidationError(message)


def validate(map_path: Path) -> list[str]:
    root = map_path.parent.resolve()
    data = load_json(map_path)
    require(data.get("type") == "map", "type deve ser map")
    require(data.get("orientation") == "orthogonal", "orientation deve ser orthogonal")
    require(data.get("infinite") is False, "mapa infinito não é suportado")
    require(data.get("width") == WIDTH and data.get("height") == HEIGHT,
            f"dimensões devem ser {WIDTH}x{HEIGHT}")
    require(data.get("tilewidth") == TILE_SIZE and data.get("tileheight") == TILE_SIZE,
            "a grade deve usar tiles de 32x32")
    require(data.get("renderorder") == "right-down", "renderorder deve ser right-down")

    tilesets = data.get("tilesets")
    require(isinstance(tilesets, list) and len(tilesets) == 1,
            "o mapa deve referenciar exatamente um tileset")
    reference = tilesets[0]
    require(reference.get("firstgid") == 1, "firstgid deve ser 1 no mapa oficial")
    require(reference.get("source") == TILESET_NAME,
            f"tileset externo deve ser {TILESET_NAME}")
    tileset_path = root / reference["source"]
    require(tileset_path.is_file(), f"tileset ausente: {tileset_path}")
    tileset = load_json(tileset_path)
    require(tileset.get("tilewidth") == TILE_SIZE and tileset.get("tileheight") == TILE_SIZE,
            "tileset deve usar tiles de 32x32")
    require(tileset.get("tilecount") == TILE_COUNT and tileset.get("columns") == TILE_COUNT,
            f"tileset deve conter {TILE_COUNT} tiles em uma linha")
    require(tileset.get("image") == IMAGE_NAME, f"imagem deve ser {IMAGE_NAME}")
    image_path = tileset_path.parent / tileset["image"]
    require(image_path.is_file(), f"imagem do tileset ausente: {image_path}")

    properties = data.get("properties", [])
    legacy = next((item for item in properties
                   if isinstance(item, dict) and item.get("name") == "blackoutLegacy"), None)
    require(legacy is not None and legacy.get("type") == "file" and
            legacy.get("value") == LEGACY_NAME,
            f"propriedade blackoutLegacy deve apontar para {LEGACY_NAME}")
    require((root / LEGACY_NAME).is_file(), f"metadados legados ausentes: {LEGACY_NAME}")

    layers = data.get("layers")
    require(isinstance(layers, list) and len(layers) == 1, "apenas a camada terrain é suportada")
    layer = layers[0]
    require(layer.get("name") in SUPPORTED_LAYERS and layer.get("type") == "tilelayer",
            "a única camada suportada é um tilelayer chamado terrain")
    require(layer.get("width") == WIDTH and layer.get("height") == HEIGHT,
            "dimensões da camada terrain incompatíveis")
    require(all(layer.get(key, default) == default for key, default in
                (("x", 0), ("y", 0), ("offsetx", 0), ("offsety", 0),
                 ("opacity", 1), ("visible", True), ("parallaxx", 1), ("parallaxy", 1))),
            "a camada terrain tem deslocamento ou estado não suportado")
    require("encoding" not in layer and "compression" not in layer and
            isinstance(layer.get("data"), list), "dados devem ser JSON sem compressão")
    cells = layer["data"]
    require(len(cells) == WIDTH * HEIGHT,
            f"terrain deve conter exatamente {WIDTH * HEIGHT} células")
    for index, gid in enumerate(cells):
        require(isinstance(gid, int) and not isinstance(gid, bool),
                f"GID não inteiro na célula {index}")
        require(1 <= gid <= TILE_COUNT,
                f"GID fora do intervalo 1..{TILE_COUNT} na célula {index}: {gid}")

    return [f"OK: {map_path.name} {WIDTH}x{HEIGHT}, {len(cells)} células, "
            f"tileset {TILESET_NAME}, asset {IMAGE_NAME}"]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("map", nargs="?", type=Path,
                        default=Path("assets/world/lumen.tmj"))
    args = parser.parse_args()
    try:
        for line in validate(args.map):
            print(line)
    except ValidationError as exc:
        print(f"ERRO: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
