# Integração BLACKOUT × Tiled

## Ambiente confirmado

- Tiled instalado em `C:\Program Files\Tiled\tiled.exe`.
- Versão observada no metadado do executável: **1.12.2**.
- O binário Windows não emitiu stdout para `--version` e `--help` nesta máquina; a versão foi lida pelo `FileVersionInfo`. Os comandos foram confirmados por execução real dos fluxos abaixo.
- Sintaxe documentada pelo Tiled 1.12: `--export-map [format] <source> <target>`, `--export-tileset [format] <source> <target>` e `--evaluate <script>`.

## Arquivos

- `assets/world/lumen.tmj`: mapa editável, JSON Tiled.
- `assets/world/lumen.tsj`: tileset externo.
- `assets/world/tileset.png`: imagem oficial, 448×32, 14 tiles.
- `assets/world/lumen_map.json`: metadados legados e posições persistentes ainda usados pelo jogo.
- `tiled/BLACKOUT.tiled-project`: projeto Tiled portátil, com extensões relativas.
- `tiled/scripts/blackout-smoke.js`: demonstração mínima da API de scripting.
- `tools/validate_map.py`: validador sem dependências externas.
- `scripts/`: atalhos PowerShell para abrir, exportar, validar e testar.

## Contrato atual

O jogo aceita hoje somente um mapa ortogonal finito de 64×44 células, com tiles de 32×32, `renderorder: right-down`, uma camada `tilelayer` chamada `terrain` e 2.816 GIDs em JSON sem compressão. O `firstgid` oficial é 1 e os GIDs válidos são 1–14; GID 0, flips e rotações não são aceitos. O adaptador converte GID global para ID local subtraindo `firstgid`.

A propriedade de mapa `blackoutLegacy` aponta para `lumen_map.json`. Esse arquivo preserva colisões e posições de gameplay (`npc`, `gate`, `switch`, `archive`, `exit`, `cell`, `start` e `checkpoint`). O runtime carrega Tiled por padrão e mantém `?map=legacy` para diagnóstico.

### Suportado

- uma camada de terreno;
- tileset externo local;
- caminhos relativos dentro de `assets/world`;
- validação de dimensões, GIDs, tileset, PNG, camadas e referências.

### Planejado, ainda não suportado

- múltiplas camadas, object layers e templates;
- AutoMapping de ruas/quarteirões;
- geração automática de colisões;
- posicionamento de inimigos e pontos de interesse a partir de objetos Tiled;
- exportadores específicos do BLACKOUT e toolkit completo.

## Operação

```powershell
.\scripts\open-lumen.ps1
.\scripts\validate-lumen.ps1
.\scripts\export-lumen.ps1
.\scripts\export-lumen.ps1 -ExportTileset
& 'C:\Program Files\Tiled\tiled.exe' --evaluate tiled/scripts/blackout-smoke.js
.\scripts\test-integration.ps1
```

As tarefas equivalentes estão em `.vscode/tasks.json`. O comando de exportação grava arquivos `*_export` apenas quando solicitado; eles não fazem parte do runtime.
