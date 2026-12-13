# BLACKOUT — Integração artística 005-F1

> Atualização 005-F4: a entrada separada `artistic.html` foi implementada para o cenário composto, com salvamento independente. A validação em Chrome e a aprovação jogável estão pendentes; consulte [Implementação 005-F4](IMPLEMENTACAO_005F4.md).

> Atualização 005-F3: o desenvolvedor aprovou visualmente a composição como terreno urbano experimental após inspeção de captura real do Tiled. A aprovação artística definitiva requer exame no Canvas e no gameplay; texturas repetidas e encontros com geometria histórica irregular continuam pendentes de avaliação. O estado atual, a referência congelada da 005-F2, a distinção entre demonstração e cenário permanente, os testes preparados e os resultados efetivamente executados estão em [Implementação 005-F3](IMPLEMENTACAO_005F3.md). O inventário real é de 32 tipos artísticos distintos, não 31. A 005-F4 não foi iniciada.

**Situação: aprovada com ressalvas.** Três atlas artísticos foram verificados, copiados sem alterações para o diretório de runtime e cadastrados somente na entrada experimental do adaptador. Não há TSJ artístico definitivo, mapa artístico jogável ou ativação de mapa misto na produção nesta etapa. O desenvolvedor aprovou posteriormente os três atlas para integração experimental; a aprovação definitiva depende do cenário composto e do gameplay.

## Recursos e integridade

| Identidade | Origem consolidada em `art/lumen/` | Cópia portátil em `assets/world/tilesets/lumen/` | Grade | SHA-256 |
| --- | --- | --- | --- | --- |
| `lumen_terrain_01` | `LUM-T01/atlas/lumen_terrain_01.png` | `lumen_terrain_01.png` | 4 × 4; 16 tiles | `7967396b2e6ba1aced5d44e1c1286f8c1a63049273a322af6a241a96dc166cf2` |
| `lumen_terrain_02` | `LUM-T02/atlas/lumen_terrain_02.png` | `lumen_terrain_02.png` | 4 × 4; 16 tiles | `e7d2f243177333355d661bd4c14420f56efa044f279c0a9b845e25a53c846dad` |
| `lumen_terrain_02_completion` | `LUM-T02-C01/atlas/lumen_terrain_02_completion.png` | `lumen_terrain_02_completion.png` | 4 × 2; 8 tiles | `7f1e126e87a5e0dda4d0ef6d8c95fbe77afe61d6d93b31cf0261db318b212d1a` |

Pillow 12.2.0 no Python do sistema identificou PNG RGBA, verificou e decodificou integralmente cada atlas. As dimensões foram 128 × 128, 128 × 128 e 128 × 64; os 40 arquivos individuais 32 × 32 coincidiram pixel a pixel com as respectivas células. Os hashes das cópias coincidem com os originais. A cópia T01 em `approved/` tem o mesmo hash; não há atlas correspondentes em `approved/` dos outros dois pacotes. Não foram copiadas prévias, demos ou recortes.

T01 00–11, T02 00–15 e C01 00–05 são opacos. T01 12–15 e C01 06–07 contêm alfa 0 e 255. Nenhuma imagem foi redimensionada ou regenerada. Os 92 arquivos preexistentes em `art/` permanecem preservados. A auditoria [ART-002](../art/lumen/VALIDACAO_BIBLIOTECA_TERRENOS.md) contém os resultados anteriores de continuidade e ressalvas artísticas.

## Contrato experimental

`map-adapter.js:convertExperimental` reconhece os caminhos controlados `tilesets/lumen/lumen_terrain_01.tsj`, `tilesets/lumen/lumen_terrain_02.tsj` e `tilesets/lumen/lumen_terrain_02_completion.tsj`, com imagens de mesmo nome na mesma pasta, nomes e identidades exatos. Os TSJs mencionados são apenas nomes de referências no contrato: **não foram criados arquivos TSJ**. Os testes passam descritores em memória; os três primeiros exigem respectivamente tilecount 16, 16 e 8, quatro colunas, tiles 32 × 32 e dimensões indicadas acima. O limite experimental é de cinco descritores: quatro gráficos e um lógico. Identidades desconhecidas, imagens alternativas, dimensões e contagens incompatíveis, intervalos sobrepostos e GIDs inválidos são rejeitados. Os descritores continuam autenticados pelo `WeakSet` do adaptador.

O catálogo existente `lumen`, `experimental_a`, `experimental_b` e `collision` foi preservado. O fluxo normal `BlackoutMaps.load` continua rejeitando mapas mistos; nomes de arquivo, parâmetros de URL e propriedades TMJ não habilitam a entrada experimental. `tools/read-multi-map.js` mantém sua lista operacional sintética da 005-E e **ainda não carrega os caminhos artísticos**; a integração e exportação dos TSJs artísticos pertencem à 005-F2. Não existe fallback para o atlas histórico.

## Camadas e semântica

| Atlas | terrain | details |
| --- | --- | --- |
| T01 | 00–11 | 12–15 |
| T02 | 00–15 | — |
| T02-C01 | 00–05 | 06–07 |

`game.js:mapColor` usa a identidade e o índice local para a classificação artística. As cores históricas de `lumen` permanecem iguais. T01: 00–03 asfalto, 04–05 calçada, 06–09 transição urbana, 10 metal, 11 grade industrial, 12–15 detalhe. T02: 00–07 transição urbana, 08–11 transição industrial, 12–15 rampa visual. C01: 00–03 transição industrial, 04–05 transição urbana, 06–07 detalhe. Detalhes têm cor neutra se consultados isoladamente; no cenário futuro devem ser colocados sobre terrain, sem substituir seu preenchimento. A semântica não define solidez e os tiles com índices locais iguais em atlas distintos não assumem a identidade histórica.

A camada `Collision` não integra o registro gráfico. `collision.js`, o tratamento físico e visual do portão e o gameplay não foram alterados. Rampas e diagonais são visuais; sua condição física continuará determinada pelo mapa.

## Testes reais e evidências

Antes das alterações passaram **91 JavaScript, 37 Python e 106 Chrome = 234 testes**, além de 12 verificações de inicialização. Integração Tiled oficial, round trip sintético, reprodução histórica e os oito quadros oficiais também passaram. Os navegadores foram executados em sequência e com perfis temporários; não é possível concluir a causa definitiva da instabilidade intermitente anterior.

Após a alteração passaram **97 JavaScript, 37 Python e 114 Chrome = 248 testes, zero falhas e zero bloqueados**, mais 12 verificações de inicialização. Os seis testes JavaScript novos cobrem identidades, 40 índices, autenticação, limites, GIDs inválidos e bloqueio do carregamento normal. No Chrome, oito testes adicionais usam os PNGs artísticos reais: quatro imagens gráficas distintas carregadas e decodificadas; registro atômico; 40 tiles comparados em RGBA usando `drawGraphicLayer` real; sobreposições transparentes, inclusive entre atlas; semântica; física e portão; descritor forjado; e falhas reais por imagem ausente ou corrompida, sem registro parcial. Collision não entra no registro de imagens.

A prancha técnica e a composição foram capturadas do Canvas real em perfil isolado:

- `C:\Users\lilmu\AppData\Local\Temp\blackout-f1-evidence-pw6ouq8a\sheet.png`
- `C:\Users\lilmu\AppData\Local\Temp\blackout-f1-evidence-pw6ouq8a\composition.png`

Essas imagens são evidências técnicas, não substituem aprovação artística. Os testes oficiais mantiveram os oito quadros idênticos ao commit corrigido `300f9b2`, campanha em 833 quadros de caminhada, save v1 e 2.816 células no mapa ampliado. Integração oficial Tiled e round trip sintético passaram sem divergências. A ressalva da 005-E permanece: Tiled 1.12.2 normaliza um TSJ sintético de 15 para 16 tiles; o fluxo mantém o descritor original validado.

Comandos:

```powershell
node --test --test-isolation=none tests/collision.test.js tests/collision-map.test.js tests/map-structure.test.js tests/map-conversion.test.js tests/graphic-layers.test.js tests/multi-tilesets.test.js tests/tileset-images.test.js tests/multiatlas-operational.test.js tests/artistic-atlases.test.js
.\.venv\Scripts\python.exe -X utf8 -B -m unittest discover -s tests -p "test_*.py"
.\.venv\Scripts\python.exe -X utf8 -B -u tests/rehearse_promotion.py
.\.venv\Scripts\python.exe -X utf8 -B -u tests/rehearse_multiatlas.py <diretorio-exportado>
.\.venv\Scripts\python.exe -X utf8 -B -u tests/rehearse_artistic.py
powershell -NoProfile -File scripts/test-integration.ps1
git diff --check
```

## Preparação para 005-F2

Criar os três TSJ definitivos somente na etapa seguinte; confirmar suas identidades e caminhos portáveis; ampliar de forma controlada a lista operacional para os descritores artísticos; importar no Tiled o atlas histórico, os três atlas artísticos e o tileset lógico; preparar mapa experimental com geometria oficial sem modificar o oficial; validar e exportar pelo fluxo da 005-E, verificando os quatro atlas gráficos, índices, transparência, semântica e máscara física. A ativação de protótipo artístico jogável permanece prevista para 005-F4. Não antecipar composição urbana definitiva. DEF-001, DEF-002, DEF-003, VIS-001 e PERF-001 permanecem no backlog; DEF-004 segue corrigido. Medir desempenho novamente quando existir cenário artístico real.


## Implementação 005-F2 — TSJ e mapa preparado

Foram criados `assets/world/tilesets/lumen/lumen_terrain_01.tsj`, `lumen_terrain_02.tsj` e `lumen_terrain_02_completion.tsj`, ao lado de seus PNGs. Os descritores usam nomes e imagens relativos, tiles de 32 × 32, quatro colunas, margem e espaçamento zero; as contagens e dimensões são respectivamente 16 em 128 × 128, 16 em 128 × 128 e 8 em 128 × 64. Não há objetos físicos dentro dos tilesets. A classificação visual da 005-F1 permanece no runtime, sem uma tabela semântica paralela nos TSJs.

O mapa separado é `assets/world/lumen_artistic.tmj`. Sua estrutura é ortogonal, 64 × 44, tiles 32 × 32; a ordem é terrain, details, structures, foreground, Collision. Terrain mantém integralmente os GIDs históricos; as três camadas adicionais estão vazias; Collision começa oculta e mantém as 2.816 células do oficial, 1.709 livres e 1.107 bloqueadas. As posições de gameplay continuam no legado existente, sem alterações. Seus tilesets e firstgids locais desta instância são:

| Tileset | Firstgid | Intervalo |
| --- | ---: | --- |
| lumen | 1 | 1–14 |
| collision | 15 | 15 |
| lumen_terrain_01 | 16 | 16–31 |
| lumen_terrain_02 | 32 | 32–47 |
| lumen_terrain_02_completion | 48 | 48–55 |

Firstgid não é identidade persistente. O leitor `tools/read-multi-map.js` autoriza exatamente os três caminhos artísticos adicionais, além dos anteriores, com o adaptador real, checagens de caminhos e PNGs já existentes. `scripts/validate-lumen.ps1 -Experimental -Map Artistic` valida explicitamente o mapa; `scripts/test-multiatlas.ps1 -Artistic` realiza o round trip em destino temporário novo. O modo normal continua rejeitando o mapa misto antes de habilitar os controles.

O Tiled 1.12.2 abriu programaticamente o mapa e exportou os cinco TSJ e o TMJ; o resultado foi reaberto e exportado novamente. As duas comparações por identidade, índice, metadados, hash de imagem e física apresentaram **zero divergências**. Os três atlas artísticos preenchidos mantiveram 16, 16 e 8 tiles. O teste sintético da 005-E continuou demonstrando normalização 15 → 16 pelo Tiled, com preservação do descritor validado. Na execução automatizada original ainda não havia confirmação de inspeção visual humana; a inspeção posterior está registrada abaixo.

Uma cópia exclusivamente temporária, criada por `scripts/create-artistic-demonstration.js`, colocou amostras de asfalto, calçada, meio-fio, cantos, transição industrial, rampa e overlays nos três atlas, incluindo índices zero e os últimos tiles. Ela foi exportada e reaberta pelo Tiled com zero divergências. `tests/rehearse_artistic_roundtrip.py` carregou esses arquivos efetivamente exportados em Chrome isolado: TMJ → cinco TSJs → adaptador → quatro PNGs → gerenciador → Canvas real. Comparações RGBA de terreno e overlays, máscara e portão passaram; o fluxo normal rejeitou o mapa e manteve controles desabilitados. Captura técnica: `C:\Users\lilmu\AppData\Local\Temp\blackout-f2-evidence-xnhd_9ex\artistic-export.png`.

A referência executada teve 248 testes. A execução final passou com **103 JavaScript, 40 Python e 119 Chrome = 262 testes, zero falhas e zero bloqueios**, além de 12 verificações de inicialização. As suítes Chrome foram sequenciais; os ensaios oficial e sintético Tiled passaram, assim como a reprodução histórica, oito quadros oficiais, campanha de 833 quadros e save v1. A ressalva histórica sobre instabilidade inicial intermitente do Chrome permanece; nenhuma causa definitiva foi estabelecida. Os três PNGs artísticos e os arquivos protegidos da 005-F1 conferiram com o snapshot anterior; 91 hashes de arquivos `art/` conferiram com o relatório ART-002 e seu relatório geral permaneceu presente.

### Inspeção manual informada pelo desenvolvedor

Para abrir o mapa preparado no Tiled:

```powershell
Set-Location C:\Mateus\Blackout
Start-Process -FilePath (Join-Path $env:ProgramFiles 'Tiled\tiled.exe') -ArgumentList '"C:\Mateus\Blackout\assets\world\lumen_artistic.tmj"'
```

No painel de tilesets, selecionar lumen, collision, lumen_terrain_01, lumen_terrain_02 e lumen_terrain_02_completion; verificar imagens e índices. No painel de camadas, conferir as cinco camadas e ativar Collision temporariamente para inspecionar sua sobreposição. Ao terminar, fechar sem salvar qualquer alteração acidental. O mapa oficial é `assets/world/lumen.tmj` e não foi modificado.

### Planejamento 005-F3 — sem executar

No legado, o tile histórico 1 (`road`) aparece em 681 células e é candidato a asfalto normal e variantes rachada/molhada escolhidas com parcimônia. Os tiles 0 (`pavement`, 852) e 12 (`bright-pavement`, 65) são candidatos a calçadas; o tile 9 (`plaza`, 86) requer avaliação própria. A posição de Maia (18,13) usa tile 1 e início/checkpoint (10,12) usa tile 0: preservar acesso e legibilidade. A barreira (34,18) usa tile histórico 4 e o interruptor fica em (37,18); manter tratamentos e linhas de tiro. Registro (45,30), saída (59,35) e célula (25,27) devem manter seus acessos. Distribuir meios-fios, cantos, rampas, faixas, bueiros e drenagem somente após verificar adjacências e composição; considerar superfícies industriais na região das docas sem substituir indiscriminadamente prédios, água, barreiras, muros ou seus elementos procedurais. Manter Collision, testes de percurso e posições especiais inalterados. Os três atlas têm aprovação para integração experimental; a aprovação definitiva depende do cenário composto e do gameplay.


## Encerramento 005-F1 e 005-F2 — inspeção e aprovação experimental

Conforme relato do desenvolvedor, as capturas da inspeção manual no Tiled confirmaram a abertura do mapa artístico, orientação ortogonal, 64 × 44 células de 32 × 32 pixels, as cinco camadas em ordem, o atlas histórico, os atlas LUM-T01 e LUM-T02 com 16 tiles cada e LUM-T02-C01 com oito, além da alternância de Collision e sua sobreposição sobre a geometria física. A inspeção é evidência manual relatada, distinta dos testes automatizados; não substitui a comparação integral da máscara.

O desenvolvedor aprovou os três atlas para integração experimental após avaliar as capturas reais do Canvas da 005-F1. A aprovação artística definitiva depende do cenário composto e do gameplay. Os resultados automatizados de 005-F1 e 005-F2 continuam os registrados acima; não são apresentados como nova execução. Após a inspeção, o validador operacional do mapa artístico passou: 2.816 células, 1.709 livres e 1.107 bloqueadas. A comparação direta com o oficial constatou zero divergências nas 2.816 células de Collision e de terrain. Permanecem as ressalvas da normalização de tilecount pelo Tiled e da instabilidade inicial dos testes Chrome. A 005-F3 não foi iniciada.

Na conferência de integridade, os 91 hashes listados na ART-002 coincidiram. O 92º arquivo é o próprio relatório art/lumen/VALIDACAO_BIBLIOTECA_TERRENOS.md: seu SHA-256 atual é 08cea12c6344963bcffd3de3e0cceb0b2997b83e28a8cd0c3b294a36a9349b68; não há hash anterior disponível no próprio relatório para comparar sua integridade histórica.


## Encerramento da 005-F3 — validação externa e aprovação experimental

**Aprovada técnica e visualmente para integração experimental**, conforme relato do desenvolvedor. A aprovação artística definitiva depende da avaliação jogável nas etapas 005-F4 e 005-F5. A inspeção visual no Tiled e a avaliação das 18 capturas comparativas do Canvas foram realizadas pelo desenvolvedor; não são apresentadas como inspeção do Codex. O desenvolvedor informou bom contraste de personagens, legibilidade dos inimigos, coerência de ruas e calçadas, diferenciação industrial, melhoria dos mapas de interface e distinção dos estados do portão. As capturas estão no diretório temporário indicado no encerramento; sua presença foi conferida, sem repetir a avaliação visual.

O desenvolvedor informou a execução externa de **274 testes aprovados e zero reprovados**: 108 JavaScript, 40 Python, 91 Chrome oficial, 10 de gerenciamento de imagens, oito de atlas artísticos, cinco do round trip artístico, cinco multiatlas sintético e sete da composição permanente. Foram relatadas mais 12 verificações de inicialização aprovadas. No ensaio da composição, os sete resultados informados cobrem a física integral, personagens e armazenamento isolado, desenho real dos índices artísticos, 33 overlays, estados do portão, mapas de interface e movimento e colisão reais. Também foram relatados round trips Tiled sem divergências, oito quadros oficiais preservados, campanha oficial em 833 quadros e save v1 preservado. Esses resultados externos não foram executados novamente pelo Codex neste encerramento.

Na conferência deste encerramento, o Codex comparou as 2.816 células físicas com o mapa oficial e encontrou zero divergências, com 1.709 livres e 1.107 bloqueadas. Foram conferidas 1.598 células de terrain alteradas, 1.218 históricas preservadas, 33 detalhes e 32 tipos artísticos. Os 91 hashes listados na ART-002 e o hash registrado do próprio relatório coincidiram. Mapas oficiais e legados, recursos históricos e artísticos versionados e código de física e jogo não diferem do commit 5670d86. As alterações pessoais permaneceram fora do escopo.

Os bloqueios anteriores de subprocessos e Chrome pertencem às execuções anteriores no ambiente do Codex; os resultados da auditoria externa foram relatados pelo desenvolvedor sem desativação de proteções. Permanecem as ressalvas técnicas sobre normalização de tilecount no caso sintético e instabilidade inicial de Chrome, bem como DEF-001, DEF-002, DEF-003, VIS-001 e PERF-001; DEF-004 permanece corrigido. A repetição de calçadas, construções e objetos provisórios, futura ordenação por Y, iluminação provisória e recursos históricos do canal e ponte continuam limitações conhecidas. Capturas estáticas não substituem campanha experimental completa. A 005-F4 não foi iniciada.


## Encerramento da implementação 005 — protótipo e narrativa

O criador aprovou os novos terrenos para o protótipo após testar a entrada artística no navegador, além de aprovar movimentação, combate, utilidade de Íon, intuitividade dos poderes e interesse pela exploração. Essa aprovação não encerra a direção artística definitiva da Rua 9. O cânone vigente preserva Matteo, sua esposa Bruny, Íon, Rua 9, Lúmen e Registro 19-A.

Na auditoria externa mais recente, o desenvolvedor informou sete testes aprovados e zero reprovados em tests/rehearse_artistic_playable.py: páginas e física, falha sem fallback, isolamento e validação de saves, campanha artística com combate, PEM, laser, save e continuação, restauração ao reabrir, mapa ampliado e medição do renderizador. A campanha experimental durou 833 quadros de caminhada. Houve aviso WinError 10053 durante uma conexão de style.css, sem impedir a aprovação informada. Evidências: diretório temporário blackout-f4-play-84b2e4b75b554463a10b50c98bf4211d. Esses resultados foram informados pelo desenvolvedor, não executados pelo Codex neste encerramento.

O inventário consolidado informado reúne 292 testes: 119 JavaScript, 40 Python, 91 Chrome oficial, dez de gerenciamento de imagens, oito de atlas artísticos, cinco de round trip artístico, cinco multiatlas sintético, sete de composição artística e sete do protótipo jogável. Os sete últimos são a auditoria externa mais recente; os demais são resultados registrados anteriormente. Mantêm-se 12 verificações complementares de inicialização. As suítes não foram repetidas neste encerramento.

Na medição preliminar informada, o oficial teve 2,4916666667 ms e 578 chamadas de desenho; o experimental teve 3,3233333339 ms e 589 chamadas. Não são garantias de desempenho: PERF-001 permanece aberto para avaliação em dispositivos reais. Permanecem as demais pendências técnicas já registradas e as limitações visuais das construções e objetos provisórios, iluminação e ordenação por Y futuras. A 006 não foi iniciada.

A inspeção de integridade deste encerramento confirmou zero diferenças nas 2.816 células de Collision entre os mapas oficial e artístico, além de 91 hashes da biblioteca ART-002 coincidentes e o hash registrado do relatório. Os recursos de mundo, sprites e collision.js versionados permanecem iguais ao commit de referência.
