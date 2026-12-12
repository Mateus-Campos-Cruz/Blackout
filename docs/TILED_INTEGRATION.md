# Integração BLACKOUT × Tiled

## Auditoria 003-C4

Consulte o [relatório técnico](AUDITORIA_003_C4.md) para reproduzir as suítes e o Chrome com perfil temporário. O gameplay ainda usa os IDs visuais. O gerador de migração agora verifica o candidato em memória pelo leitor local antes de criar um arquivo novo. Ele aceita como origem o terreno oficial de uma camada com `lumen.tsj`.

A presença de `Collision` determina a fonte física na conversão. A obrigação de ter essa camada é adicional e depende do papel do arquivo. O carregador exige a camada em `lumen_collision_candidate.tmj` e o validador local também em `lumen_collision_candidate_export.json`. Uma cópia com outro nome sem camada nem referência lógica pode ter a estrutura válida do formato antigo. Preserve os nomes ao testar a migração. Antes de promover o candidato será preciso tornar a camada obrigatória no novo oficial.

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
- `tools/validate_map.py` e `tools/read-map.js` validam os arquivos locais com Python da `.venv` e Node.js no `PATH`, sem pacotes adicionais.
- `scripts/`: atalhos PowerShell para abrir, exportar, validar e testar.

## Contrato do adaptador na 003-C2

Carregue `collision.js` antes de `map-adapter.js` no navegador. As páginas do jogo e de teste já usam essa ordem. O módulo expõe `window.BlackoutCollision`. O adaptador expõe `window.BlackoutMaps` e mantém a resposta `{ map, imageUrl }`. A imagem retornada continua sendo `tileset.png`.

| Chamada | Entrada | Origem da máscara |
| --- | --- | --- |
| `load('legacy')` | `lumen_map.json` | `fromLegacy` sobre os IDs locais legados |
| `load('tiled')` ou `load()` | `lumen.tmj` oficial | `fromLegacy` sobre os IDs locais convertidos de `terrain` |
| `load('tiled', { mapName: 'lumen_collision_candidate.tmj' })` | Candidato com `terrain` e `Collision` | Somente os GIDs de `Collision`, validados e copiados por `copyMask` |

Os caminhos são relativos a `assets/world/`. A propriedade `blackoutLegacy` aponta para `lumen_map.json`. O adaptador preserva os campos legados, inclusive `props`, `notes` e `collisionTiles`. A matriz visual `map.tiles[y][x]` guarda os IDs locais. A matriz booleana independente `map.collision[y][x]` tem 44 linhas congeladas de 64 células. O valor `true` indica bloqueio estático. A matriz também é congelada. A célula do portão (34, 18) permanece bloqueada no candidato. A consulta dinâmica é responsabilidade de `BlackoutCollision.create(map).isSolid`.

`inspectStructure` valida um mapa ortogonal finito, grade de 32 × 32, ordem `right-down`, IDs de camada positivos e distintos, dados JSON sem compressão, sem deslocamentos ou transformações. A única camada visual é `terrain`, visível. A camada opcional `Collision` vem depois dela e pode ser oculta ou visível no editor.

O tileset visual `lumen.tsj` (ou o equivalente incorporado) contém 14 peças. O ID local é o GID menos o primeiro GID visual. O tileset externo `collision.tsj` possui uma peça de 32 × 32 e referencia `collision.png`. Seu `firstgid` no mapa deve estar fora do intervalo visual. Em `Collision`, zero significa livre e somente esse `firstgid` significa bloqueado. A ausência da camada no candidato, dados inválidos ou falhas HTTP interrompem o carregamento. A conversão direta `convertTiled(map, tileset, legacy, tilesetUrl, root, logicalTileset)` exige o conteúdo do TSJ lógico no sexto argumento quando há camada física.

O jogo segue usando o mapa oficial e suas consultas físicas atuais. Para executar os testes unitários do adaptador e do módulo físico, use a raiz do projeto.

```powershell
node --test --test-isolation=none tests/collision.test.js tests/collision-map.test.js tests/map-structure.test.js tests/map-conversion.test.js
```

A suíte de navegador em `tests/tiled.html` compara o legado e o mapa oficial via servidor HTTP, com salvamento em memória.

### Planejado, ainda não suportado

- múltiplas camadas gráficas, object layers e templates;
- AutoMapping de ruas/quarteirões;
- uso da máscara física pelo gameplay;
- posicionamento de inimigos e pontos de interesse a partir de objetos Tiled;
- exportadores específicos do BLACKOUT e toolkit completo.

## Operação na 003-C3

### Validar um mapa

Execute na raiz do projeto. O atalho sem parâmetros continua validando o mapa oficial.

```powershell
.\scripts\validate-lumen.ps1 -Map Legacy
.\scripts\validate-lumen.ps1
.\scripts\validate-lumen.ps1 -Map Candidate
.\.venv\Scripts\python.exe tools/validate_map.py assets/world/lumen_collision_candidate.tmj
```

Os formatos aceitos são o JSON legado, o Tiled com `terrain` e o Tiled com `terrain` seguido de `Collision`. Todos descrevem Lúmen com 64 × 44 células de 32 × 32 pixels, em um mundo de 2048 × 1408 pixels. Para os dois formatos Tiled, a projeção deve ser ortogonal e o mapa finito. Mantenha `Collision` oculta por padrão. Mostrar a camada no editor preserva a mesma máscara.

O PowerShell chama o validador Python. A leitura passa pelas funções `inspectStructure` e `load` do próprio adaptador, com um leitor local em Node.js que só fornece os recursos conhecidos da pasta do mapa. Não há acesso à rede. Os cinco IDs sólidos continuam definidos em `collision.js`. A verificação local também confere a assinatura, o cabeçalho e as dimensões dos PNGs dos tilesets Tiled. O candidato e sua exportação exigem a camada lógica. O GID de bloqueio vem do `firstgid` da referência a `collision.tsj`.

### Conferir a migração

```powershell
.\scripts\validate-lumen.ps1 -Compare
.\.venv\Scripts\python.exe tools/validate_map.py --compare assets/world
```

Ambos os comandos comparam cada mapa Tiled com o legado, célula por célula, em `collision` e `tiles`. A saída informa totais, contagens de divergências, coordenadas `(x, y)` a partir de zero e valores anterior e atual. A referência inicial tem 2.816 células, 1.709 livres e 1.107 bloqueadas. Uma divergência retorna código 1 nesse teste de migração. A validação individual aceita mudanças intencionais na matriz física sem exigir que reproduzam a arte. O gerador inicial `scripts/generate-collision.js` não é executado na validação.

### Exportar com o Tiled

```powershell
.\scripts\open-lumen.ps1
.\scripts\export-lumen.ps1
.\scripts\export-lumen.ps1 -ExportTileset
.\scripts\export-lumen.ps1 -Candidate
.\scripts\export-lumen.ps1 -Candidate -ExportTileset
```

O primeiro comando abre o mapa oficial. Os demais validam a entrada e geram, na ordem, `lumen_export.json`, `lumen_export.tsj`, `lumen_collision_candidate_export.json` e `collision_export.tsj`. A exportação manual grava ao lado das fontes e recusa um destino existente. Para trabalhar sobre uma cópia, passe `-World` com o caminho da pasta copiada aos scripts de exportação ou validação.

### Executar os testes operacionais

```powershell
.\.venv\Scripts\python.exe -B -m unittest discover -s tests -p test_validate_map.py -v
.\scripts\test-integration.ps1
```

A suíte Python usa cópias temporárias para testar entradas inválidas, outros GIDs, visibilidade e alterações independentes nas duas matrizes. A integração compara os três mapas, exporta cópias dos dois TMJs e dos dois TSJs pelo Tiled e revalida as saídas juntas em outra pasta temporária. Em seguida, executa `--evaluate` com `blackout-smoke.js`, remove os temporários e confere os hashes SHA-256 dos sete arquivos de origem. O teste de integração inclui a equivalência da migração atual.

Para repetir os testes históricos, execute `.\scripts\serve-game.ps1` e abra `http://127.0.0.1:8000/tests/tiled.html` no Chrome com perfil temporário. A comparação visual dessa suíte abrange o legado e o oficial. A verificação do candidato é feita pelos dados das matrizes e pelos testes do adaptador.
