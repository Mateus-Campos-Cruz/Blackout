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


def read_map(path: Path, *, terrain=False) -> dict:
    """Use BlackoutMaps.load with a local, restricted transport."""
    try:
        result = subprocess.run(
            ["node", str(Path(__file__).with_name("read-map.js")), str(path.absolute())] + (["--terrain"] if terrain else []),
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


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("map", nargs="?", type=Path)
    parser.add_argument("--compare", nargs="?", const=WORLD, type=Path, metavar="DIRETORIO",
                        help="comparar os três mapas com a referência legada")
    parser.add_argument("--terrain", action="store_true", help="validar a referência de uma camada")
    parser.add_argument("--roundtrip", type=Path, help="comparar o oficial com a reimportação")
    args = parser.parse_args()
    if sum(x is not None for x in (args.map, args.compare, args.roundtrip)) + args.terrain > 1:
        parser.error("selecione uma operação")
    try:
        if args.terrain:
            print(summary(FIXTURE.name, read_map(FIXTURE, terrain=True)))
            return 0
        if args.roundtrip is not None:
            original = read_map(WORLD / "lumen.tmj")
            exported = read_map(args.roundtrip / "lumen.tmj")
            for key in ("tiles", "collision"):
                count = len(differences(original[key], exported[key]))
                print(f"Reimportação ({key}): divergencias={count}")
                if count:
                    return 1
            return 0
        if args.compare is not None:
            lines, equivalent = compare(args.compare)
        else:
            lines, equivalent = validate(args.map or WORLD / "lumen.tmj"), True
        for line in lines:
            print(line)
        return 0 if equivalent else 1
    except ValidationError as exc:
        print(f"ERRO: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
