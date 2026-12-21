"""Verify DOC-T01 manifest coverage and every SHA-256 value."""
import hashlib,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]/'art/lumen/DOC-T01'
manifest=ROOT/'SHA256SUMS.txt'; listed={}
for line in manifest.read_text(encoding='utf-8').splitlines():
 if not line.strip():continue
 digest,name=line.split(maxsplit=1);name=name.lstrip('* ')
 if name in listed:raise SystemExit('duplicate manifest entry: '+name)
 listed[name]=digest.lower()
actual={p.relative_to(ROOT).as_posix():p for p in ROOT.rglob('*') if p.is_file() and p!=manifest}
missing=set(listed)-set(actual);unlisted=set(actual)-set(listed);bad=[name for name,digest in listed.items() if name in actual and hashlib.sha256(actual[name].read_bytes()).hexdigest()!=digest]
if missing or unlisted or bad:raise SystemExit(f'DOC-T01 integrity failed missing={len(missing)} unlisted={len(unlisted)} hash={len(bad)}')
print(f'PASS DOC-T01 SHA256 coverage: {len(listed)} files, 0 missing, 0 unlisted, 0 mismatches')
