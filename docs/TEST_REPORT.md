# Relatório de testes — Implementação 002

Data da execução: 2026-12-03.

## Passaram

- `tools/validate_map.py assets/world/lumen.tmj`: PASS — mapa 64×44, 2.816 células, tileset e PNG encontrados.
- `python -m py_compile tools/validate_map.py build_map.py`: PASS.
- `git diff --check`: PASS.
- Tiled 1.12.2: `--export-map json`: PASS, arquivo temporário criado.
- Tiled 1.12.2: `--export-tileset json`: PASS, arquivo temporário criado.
- Tiled 1.12.2: `--evaluate tiled/scripts/blackout-smoke.js`: PASS, código 0.

## Não validado

- Abertura visual e edição manual no Tiled: o executável foi localizado e os comandos CLI passaram, mas a UI não foi automatizada nesta execução.
- Testes JavaScript em `tests/tiled.html`: PASS no navegador via servidor HTTP; todos os casos exibidos como PASS.
- Compatibilidade futura com múltiplas camadas, AutoMapping, object layers, colisões geradas e toolkit completo: fora do contrato desta implementação.

Os testes de exportação usaram diretório temporário fora do repositório; nenhum arquivo exportado foi mantido ou usado pelo runtime.
