# Implementação 005-F3 — composição experimental

O mapa `assets/world/lumen_artistic.tmj` foi composto sobre a referência 005-F2 do commit `5670d8619a6cb43afa94b379bdc13ab1d2508a13`. `scripts/compose-005f3.js` registra o procedimento determinístico e exige como entrada o mapa 005-F2 sem composição; não deve ser executado novamente sobre o mapa já composto. A cópia de recuperação anterior à edição foi guardada no diretório temporário do usuário como `blackout-005f3-audited-5670d861.tmj`. O mapa oficial e o legado permanecem intactos. O fluxo normal continua recusando o mapa experimental, pois 005-F4 não foi iniciada.

Foram convertidas superfícies históricas de rua e pavimento, preservando construções e outros tipos de terreno. As bordas usam orientação conforme a posição da calçada; quinas internas são usadas nos cantos de quarteirão. Duas orientações de faixas, rampas visuais, bueiros e drenagem pontuam os cruzamentos. Uma plataforma industrial retangular em x=46–51, y=31–34 usa transições e os quatro cantos industriais de C01. As coordenadas são índices de células a partir de zero. As rampas não mudam a física. A textura e as emendas junto a geometrias históricas irregulares precisam de avaliação visual humana.

Inventário de índices locais efetivamente usados (terrain / details): 32 tipos distintos de 40 disponíveis (26 em terrain e seis em details), corrigindo a contagem de 31 anteriormente informada.

| Atlas | Índices e quantidade |
| --- | --- |
| T01 terrain | 00:300, 01:15, 02:46, 03:20, 04:805, 05:98, 06:93, 07:40, 08:3, 10:6, 11:2 |
| T01 details | 12:5, 13:8, 14:2, 15:4 |
| T02 terrain | 00:92, 01:43, 02:4, 03:4, 04:3, 08:4, 09:4, 10:2, 11:2, 12:4, 13:4 |
| C01 terrain | 00:1, 01:1, 02:1, 03:1 |
| C01 details | 06:8, 07:6 |

Verificações executadas: validador experimental passou; Collision apresenta zero divergências em relação ao oficial, com 1.709 células livres e 1.107 bloqueadas; integração Tiled oficial passou; exportação e reabertura Tiled do mapa artístico e seus cinco TSJ tiveram zero divergências; 89 testes JavaScript independentes e 40 Python passaram; `git diff --check` passou. O teste JavaScript de mapa artístico e o multiatlas exigem subprocesso Node e ficaram bloqueados por `EPERM`. Sua suíte anterior também pressupunha details vazio; essa expectativa foi atualizada para a composição. O Chrome falhou na inicialização com acesso negado a Crashpad/Mojo; nenhum resultado de navegador ou captura foi considerado aprovado. A validação e a aprovação visual finais permanecem pendentes.

Para completar externamente, em PowerShell na raiz, sem alterar configurações de segurança. O round trip da demonstração usa a referência 005-F2 isolada; o ensaio específico posterior usa o mapa permanente composto:

```powershell
# Execute na raiz do repositório.
node --test --test-isolation=none tests/collision.test.js tests/collision-map.test.js tests/map-structure.test.js tests/map-conversion.test.js tests/graphic-layers.test.js tests/multi-tilesets.test.js tests/tileset-images.test.js tests/multiatlas-operational.test.js tests/artistic-atlases.test.js tests/artistic-map.test.js tests/artistic-composition.test.js
.\.venv\Scripts\python.exe -X utf8 -B -m unittest discover -s tests -p "test_*.py"
.\.venv\Scripts\python.exe -X utf8 -B -u tests/rehearse_promotion.py
.\.venv\Scripts\python.exe -X utf8 -B -u tests/rehearse_artistic.py
$export = Join-Path $env:TEMP ('blackout-005f3-final-' + [guid]::NewGuid().ToString('N'))
powershell -NoProfile -File scripts/test-multiatlas.ps1 -World assets/world -Destination $export -Artistic
$demo = Join-Path $env:TEMP ('blackout-005f2-demo-' + [guid]::NewGuid().ToString('N'))
node scripts/create-artistic-demonstration.js $demo
$demoExport = Join-Path $env:TEMP ('blackout-005f2-demo-export-' + [guid]::NewGuid().ToString('N'))
powershell -NoProfile -File scripts/test-multiatlas.ps1 -World $demo -Destination $demoExport -Artistic
.\.venv\Scripts\python.exe -X utf8 -B -u tests/rehearse_artistic_roundtrip.py $demoExport
$sintetico = Join-Path $env:TEMP ('blackout-005f3-sintetico-' + [guid]::NewGuid().ToString('N'))
node scripts/create-multiatlas-example.js $sintetico
$sinteticoExport = Join-Path $env:TEMP ('blackout-005f3-sintetico-export-' + [guid]::NewGuid().ToString('N'))
powershell -NoProfile -File scripts/test-multiatlas.ps1 -World $sintetico -Destination $sinteticoExport
.\.venv\Scripts\python.exe -X utf8 -B -u tests/rehearse_multiatlas.py $sinteticoExport
$capturas = Join-Path $env:TEMP ('blackout-005f3-canvas-' + [guid]::NewGuid().ToString('N'))
.\.venv\Scripts\python.exe -X utf8 -B -u tests/rehearse_artistic_composition.py $capturas
powershell -NoProfile -File scripts/test-integration.ps1
git diff --check
```

O ensaio anterior exportado produz captura de uma demonstração técnica. O novo ensaio `rehearse_artistic_composition.py` carrega o mapa permanente e produz 18 imagens reais do Canvas, em pares `historico-*` e `artistico-*`, no diretório informado por `$capturas`. Cada par usa as mesmas posições de jogador e câmera; os estados fechado e aberto do portão, minimapa e mapa ampliado têm imagens próprias. O ensaio instrumenta uma cópia em memória do `game.js`, chama seu renderizador, usa armazenamento inteiramente em memória e um perfil Chrome temporário; não habilita o mapa no jogo oficial. As imagens permanecem para diagnóstico se uma verificação falhar. Uma captura da tela inteira do mundo não está incluída: as imagens são recortes de câmera e o mapa ampliado é a interface real do jogo.

Para a comparação no Tiled, copie a referência para junto dos tilesets antes de abri-la, pois seus caminhos são relativos:

```powershell
Copy-Item -LiteralPath tests/fixtures/lumen_artistic_005f2.tmj -Destination assets/world/lumen_005f3_antes.tmj
Start-Process -FilePath (Join-Path $env:ProgramFiles 'Tiled\tiled.exe') -ArgumentList ('"' + (Join-Path (Get-Location) 'assets/world/lumen_005f3_antes.tmj') + '"')
Start-Process -FilePath (Join-Path $env:ProgramFiles 'Tiled\tiled.exe') -ArgumentList ('"' + (Join-Path (Get-Location) 'assets/world/lumen_artistic.tmj') + '"')
```

No Tiled, sem salvar alterações, capture a área inicial (10,12), ruas e cruzamentos (20,16), calçadas, área industrial (48,32), portão (34,18) e a visão ampliada de todo o mapa. Remova depois somente a cópia `lumen_005f3_antes.tmj`. Não tratar capturas do Tiled como capturas do jogo.

## Complementação da validação

O desenvolvedor informou aprovação visual preliminar da composição como cenário experimental de terrenos urbanos após captura real do Tiled. Essa inspeção não constitui aprovação artística definitiva: repetição de texturas, transições em geometrias irregulares, enquadramentos do Canvas e legibilidade em gameplay ainda precisam de avaliação. Nenhuma nova inspeção visual foi realizada pelo Codex nesta complementação.

A auditoria constatou que o teste da 005-F3 havia substituído a condição original de `details` vazio e que o gerador da demonstração lia o mapa permanente. A referência original foi recuperada byte a byte do commit auditado em `tests/fixtures/lumen_artistic_005f2.tmj` (SHA-256 `16bc3da3019d5f260732dfc862751d2bed505ba55827887f48ad421e9f9d3a87`, blob Git `c8bb9094b57e59d7cbd998d375be46a68dd949fd`). A demonstração agora usa essa referência e o teste da preparação volta a exigir as três camadas extras vazias, terrain histórico e Collision equivalente. O teste da composição é distinto. `tests/test_artistic_map.py`, `tests/artistic-roundtrip-browser.js`, `tests/rehearse_artistic_roundtrip.py` e `scripts/create-artistic-map.js` não foram alterados nesta complementação. O round trip do navegador continua sendo um teste da demonstração, não substitui o novo ensaio da composição.

Quatro verificações JavaScript independentes passaram nesta complementação: referência 005-F2, inventário por identidade, hashes dos seis arquivos artísticos e preservação de Collision, terreno histórico e camadas não usadas. Os 40 testes Python passaram novamente. Sintaxe JavaScript e Python dos novos ensaios passou. O novo ensaio Chrome está preparado, mas não foi executado: a limitação de ambiente de acesso negado já havia sido diagnosticada. Sua contagem de testes e as capturas não são resultados aprovados. Os demais resultados históricos registrados acima pertencem às execuções anteriores e não foram reexecutados nesta complementação.


## Encerramento da 005-F3 — validação externa e aprovação experimental

**Aprovada técnica e visualmente para integração experimental**, conforme relato do desenvolvedor. A aprovação artística definitiva depende da avaliação jogável nas etapas 005-F4 e 005-F5. A inspeção visual no Tiled e a avaliação das 18 capturas comparativas do Canvas foram realizadas pelo desenvolvedor; não são apresentadas como inspeção do Codex. O desenvolvedor informou bom contraste de personagens, legibilidade dos inimigos, coerência de ruas e calçadas, diferenciação industrial, melhoria dos mapas de interface e distinção dos estados do portão. As capturas estão no diretório temporário indicado no encerramento; sua presença foi conferida, sem repetir a avaliação visual.

O desenvolvedor informou a execução externa de **274 testes aprovados e zero reprovados**: 108 JavaScript, 40 Python, 91 Chrome oficial, 10 de gerenciamento de imagens, oito de atlas artísticos, cinco do round trip artístico, cinco multiatlas sintético e sete da composição permanente. Foram relatadas mais 12 verificações de inicialização aprovadas. No ensaio da composição, os sete resultados informados cobrem a física integral, personagens e armazenamento isolado, desenho real dos índices artísticos, 33 overlays, estados do portão, mapas de interface e movimento e colisão reais. Também foram relatados round trips Tiled sem divergências, oito quadros oficiais preservados, campanha oficial em 833 quadros e save v1 preservado. Esses resultados externos não foram executados novamente pelo Codex neste encerramento.

Na conferência deste encerramento, o Codex comparou as 2.816 células físicas com o mapa oficial e encontrou zero divergências, com 1.709 livres e 1.107 bloqueadas. Foram conferidas 1.598 células de terrain alteradas, 1.218 históricas preservadas, 33 detalhes e 32 tipos artísticos. Os 91 hashes listados na ART-002 e o hash registrado do próprio relatório coincidiram. Mapas oficiais e legados, recursos históricos e artísticos versionados e código de física e jogo não diferem do commit 5670d86. As alterações pessoais permaneceram fora do escopo.

Os bloqueios anteriores de subprocessos e Chrome pertencem às execuções anteriores no ambiente do Codex; os resultados da auditoria externa foram relatados pelo desenvolvedor sem desativação de proteções. Permanecem as ressalvas técnicas sobre normalização de tilecount no caso sintético e instabilidade inicial de Chrome, bem como DEF-001, DEF-002, DEF-003, VIS-001 e PERF-001; DEF-004 permanece corrigido. A repetição de calçadas, construções e objetos provisórios, futura ordenação por Y, iluminação provisória e recursos históricos do canal e ponte continuam limitações conhecidas. Capturas estáticas não substituem campanha experimental completa. A 005-F4 não foi iniciada.
