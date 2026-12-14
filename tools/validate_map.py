"""Valida Lúmen com o adaptador do jogo e compara a migração quando solicitado."""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path


WORLD = Path("assets/world")
FORMATS = {
    "lumen_map.json": "legacy",
    "lumen_terrain.tmj": "tiled-terrain",
    "lumen.tmj": "tiled-collision",
}


class ValidationError(Exception):
    """A map violates the current BLACKOUT map contract."""


FIXTURE = Path(__file__).resolve().parents[1] / "tests/fixtures/lumen_terrain.tmj"


def read_map(path: Path, *, terrain=False, experimental=False) -> dict:
    """Use BlackoutMaps.load with a local, restricted transport."""
    try:
        result = subprocess.run(
            ["node", str(Path(__file__).with_name("read-map.js")), str(path.absolute())] + (["--terrain"] if terrain else []) + (["--experimental"] if experimental else []),
            capture_output=True, encoding="utf-8", check=False,
        )
    except OSError as exc:
        raise ValidationError(f"Node.js indisponível: {exc}") from exc
    if result.returncode:
        raise ValidationError(f"{path.name}: {result.stderr.strip()}")
    return json.loads(result.stdout)


def summary(name: str, data: dict) -> str:
    mask = data["collision"]
    total = sum(map(len, mask))
    blocked = sum(map(sum, mask))
    gid = f", firstgid={data['logicalGid']}" if "logicalGid" in data else ""
    return (f"OK: {name} ({data['format']}{gid}) {len(mask[0])}x{len(mask)}, "
            f"total={total}, livres={total - blocked}, bloqueadas={blocked}")


def validate(map_path: Path) -> list[str]:
    return [summary(map_path.name, read_map(map_path))]


def differences(reference: list, current: list) -> list[tuple[int, int]]:
    return [(x, y) for y, row in enumerate(current)
            for x, cell in enumerate(row) if cell != reference[y][x]]


def compare(directory: Path) -> tuple[list[str], bool]:
    """Check the initial migration only. Single-map validation permits edits."""
    lines = []
    maps = {}
    for name, expected in FORMATS.items():
        data = read_map(FIXTURE, terrain=True) if expected == "tiled-terrain" else read_map(directory / name)
        if data["format"] != expected:
            raise ValidationError(f"{name}: esperado {expected} na migração")
        lines.append(summary(name, data))
        maps[name] = data

    legacy = maps.pop("lumen_map.json")
    equivalent = True
    for name, data in maps.items():
        for key in ("collision", "tiles"):
            changed = differences(legacy[key], data[key])
            lines.append(f"{name} x legado ({key}): divergencias={len(changed)}")
            for x, y in changed:
                lines.append(f"  ({x}, {y}): {legacy[key][y][x]} -> {data[key][y][x]}")
            if changed:
                equivalent = False
    return lines, equivalent



def compare_full(reference: dict, current: dict, *, limit: int = 10) -> tuple[list[str], bool]:
    """Compare normalized semantics. Limit examples, never the total."""
    lines = []
    total = 0
    per_layer = {}
    def report(name, category, changes):
        nonlocal total
        total += len(changes)
        per_layer[name] = per_layer.get(name, 0) + len(changes)
        lines.append(f"Camada {name}: {category}, divergencias={len(changes)}")
        lines.extend("  " + detail for detail in changes[:limit])
        if len(changes) > limit:
            lines.append(f"  ... {len(changes) - limit} diferenças adicionais")
    def canonical(value):
        return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    # Compare stable identity and actual image content, not firstgid or declaration order.
    if "tilesets" in reference or "tilesets" in current:
        for key in ("width", "height", "tilewidth", "tileheight", "orientation"):
            if reference.get(key) != current.get(key):
                report("mapa", "metadados", [f"{key}: esperado={reference.get(key)!r}; encontrado={current.get(key)!r}"])
        def resources(data):
            return {v["id"]: {k: value for k, value in v.items() if k not in ("firstgid", "source")}
                    for v in data.get("tilesets", [])}
        a_resources, b_resources = resources(reference), resources(current)
        for ident in sorted(set(a_resources) | set(b_resources)):
            a_res, b_res = a_resources.get(ident), b_resources.get(ident)
            report("tileset " + ident, "descritor e imagem", [] if canonical(a_res) == canonical(b_res) else
                   [f"esperado={canonical(a_res)}; encontrado={canonical(b_res)}"])
    a, b = reference.get("entities"), current.get("entities")
    report("Entities", "entidades", [] if canonical(a) == canonical(b) else
           [f"esperado={canonical(a)}; encontrado={canonical(b)}"])
    left, right = reference["graphicLayers"], current["graphicLayers"]
    a, b = reference.get("mapProperties", []), current.get("mapProperties", [])
    report("mapa", "propriedades", [] if canonical(a) == canonical(b) else
           [f"esperado={canonical(a)}; encontrado={canonical(b)}"])
    report("gráficas", "ordem", [] if [l["name"] for l in left] == [l["name"] for l in right] else
           [f"esperado={[l['name'] for l in left]!r}; encontrado={[l['name'] for l in right]!r}"])
    lm, rm = {x["name"]: x for x in left}, {x["name"]: x for x in right}
    for name in dict.fromkeys([*lm, *rm]):
        a, b = lm.get(name), rm.get(name)
        if a is None or b is None:
            report(name, "estrutura", [f"esperado={'presente' if a else 'ausente'}; encontrado={'presente' if b else 'ausente'}"])
            continue
        changes = [f"{key}: esperado={a[key]!r}; encontrado={b[key]!r}"
                   for key in ("id", "order", "width", "height", "visible", "opacity", "tileset", "properties")
                   if canonical(a[key]) != canonical(b[key])]
        report(name, "metadados", changes)
        coords = differences(a["tiles"], b["tiles"]) if a["height"] == b["height"] and a["width"] == b["width"] else []
        report(name, "gráfica", [f"({x},{y}): esperado={json.dumps(a['tiles'][y][x])}; encontrado={json.dumps(b['tiles'][y][x])}" for x, y in coords])
    a, b = reference.get("collisionLayer"), current.get("collisionLayer")
    if a is None or b is None:
        report("Collision", "estrutura", [] if a is b else [f"esperado={a!r}; encontrado={b!r}"])
    else:
        changes = [f"{key}: esperado={a[key]!r}; encontrado={b[key]!r}"
                   for key in ("name", "id", "width", "height", "visible", "opacity", "tileset", "properties")
                   if canonical(a[key]) != canonical(b[key])]
        report("Collision", "metadados", changes)
    coords = differences(reference["collision"], current["collision"])
    report("Collision", "física", [f"({x},{y}): esperado={json.dumps(reference['collision'][y][x])}; encontrado={json.dumps(current['collision'][y][x])}" for x,y in coords])
    for name, count in per_layer.items():
        lines.append(f"Camada {name}: total={count}")
    lines.append(f"Total geral de divergências={total}")
    return lines, total == 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("map", nargs="?", type=Path)
    parser.add_argument("--compare", nargs="?", const=WORLD, type=Path, metavar="DIRETORIO",
                        help="comparar os três mapas com a referência legada")
    parser.add_argument("--terrain", action="store_true", help="validar a referência de uma camada")
    parser.add_argument("--roundtrip", type=Path, help="comparar o oficial com a reimportação")
    parser.add_argument("--source", type=Path, help="mapa original para comparar com --roundtrip")
    parser.add_argument("--experimental", action="store_true", help="autoriza explicitamente atlas sintéticos no fluxo local")
    args = parser.parse_args()
    if args.source and args.roundtrip is None:
        parser.error("--source requer --roundtrip")
    if sum(x is not None for x in (args.map, args.compare, args.roundtrip)) + args.terrain > 1:
        parser.error("selecione uma operação")
    try:
        if args.terrain:
            print(summary(FIXTURE.name, read_map(FIXTURE, terrain=True)))
            return 0
        if args.roundtrip is not None:
            original = read_map(args.source or WORLD / "lumen.tmj", experimental=args.experimental)
            exported = read_map(args.roundtrip / "lumen.tmj", experimental=args.experimental)
            lines, equivalent = compare_full(original, exported)
            for line in lines:
                print(line)
            return 0 if equivalent else 1
        if args.compare is not None:
            lines, equivalent = compare(args.compare)
        else:
            lines, equivalent = ([summary((args.map or WORLD / "lumen.tmj").name, read_map(args.map or WORLD / "lumen.tmj", experimental=True))] if args.experimental else validate(args.map or WORLD / "lumen.tmj")), True
        for line in lines:
            print(line)
        return 0 if equivalent else 1
    except ValidationError as exc:
        print(f"ERRO: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
