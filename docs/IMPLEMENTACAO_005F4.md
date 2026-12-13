# BLACKOUT — Lúmen: Rua 9 e Arredores — Protótipo Experimental

**Estado: aprovado para o protótipo experimental, conforme validação externa e avaliação manual do criador.** A referência inicial informada pelo desenvolvedor foi o commit `bccd5e1e300f32f1f8d6c60671f426c1712ff10f`, na branch `main`. O usuário relatou 274 testes aprovados na 005-F3; esses são resultados anteriores, não uma execução desta etapa.

Este cenário representa a Rua 9 e seus arredores, não a totalidade de Lúmen. O cânone atual está em [Cânone BLACKOUT](CANONE_BLACKOUT.md), em consonância com a Bíblia Narrativa Oficial v1.1 informada pelo criador. A conclusão da missão do protótipo não é a conclusão da campanha narrativa definitiva.

## Jogar localmente

Na raiz do repositório, inicie o servidor existente:

```powershell
.\.venv\Scripts\python.exe -m http.server 8000
```

Abra `http://localhost:8000/` para a versão oficial ou `http://localhost:8000/artistic.html` para o protótipo artístico. No protótipo, escolha **Iniciar campanha**, avance os diálogos e procure Maia. O mapa e os controles exigem HTTP; abrir o HTML como arquivo não é suportado. Ambas as páginas responderam HTTP 200 em teste local na porta 18765; esse resultado não comprova o carregamento completo no Chrome.

| Controles | Ação |
| --- | --- |
| WASD ou setas | Movimento, inclusive diagonal |
| J | Ataque |
| K | PEM |
| L | Laser de Íon |
| Shift | Esquiva |
| E | Interação e avanço de diálogo |
| Enter ou espaço | Avanço de diálogo |
| Q | Alternar modo do PEM |
| M | Abrir ou fechar mapa ampliado |
| P | Salvar |
| Esc | Pausar |

Há joystick e botões de ataque, PEM, laser, esquiva, interação e modo PEM na interface de toque; o mapa não tem botão próprio de toque. Não foram feitas medições em dispositivo móvel.

## Arquitetura e isolamento

`artistic.html` marca explicitamente o modo artístico e utiliza os mesmos `game.js`, `collision.js`, adaptador, gerenciador de imagens e CSS. A entrada oficial continua usando `BlackoutMaps.load`, que recusa multiatlas, e não lê essa marca. O parâmetro `map` da URL não seleciona o modo artístico. O carregador específico busca apenas `lumen_artistic.tmj`, `lumen_map.json` e os cinco caminhos TSJ previstos; ele exige as cinco identidades, valida descritores, caminhos e GIDs pelo adaptador e compara cada célula física com a matriz legada. O gerenciador existente carrega atomicamente os quatro atlas gráficos, verifica dimensões e decodificação e não desenha Collision. Falhas são apresentadas no menu com início e continuação desabilitados; não existe fallback para o mapa oficial.

O oficial lê e grava somente `blackout_lumen_v1`; o artístico usa `blackout_lumen_artistic_v1`. Ambos mantêm formato v1 e a lógica existente de confirmação e gravação da nova partida. Nenhum usa `localStorage.clear()`, migra dados ou consulta a chave do outro. Testes usam armazenamento em memória ou perfil Chrome temporário, nunca o perfil pessoal.

Os mapas, o legado, os PNGs e TSJs não foram alterados. A comparação física apresenta 2.816 células, 1.709 livres, 1.107 bloqueadas e zero diferenças. O legado confirma início/checkpoint (10,12), Maia (18,13), portão (34,18), interruptor (37,18), registro (45,30), saída (59,35) e célula (25,27). Os 91 hashes ART-002 e o hash registrado do próprio relatório coincidiram.

## Verificações realizadas e pendentes

- Passaram 97 testes JavaScript de dados, carregamento e regressões independentes e quatro novos ensaios de lógica de jogo: **101 JavaScript ao todo**, além de **40 Python**. Os round trips Tiled oficial e artístico e o validador artístico passaram; o artístico foi exportado e reaberto com zero divergências. `git diff --check` passou.
- No ensaio Node com DOM e imagens simulados, os saves ficaram independentes, o portão preservou os estados fechado, PEM ativo/expirado e aberto, e a campanha artística percorreu as fases 0–4 com combate e save restaurado em **833 quadros de caminhada**. Isso não é uma execução de navegador real.
- O teste JavaScript da preparação artística foi bloqueado no hook de subprocesso Node (`spawnSync` retornou `null`, associado ao `EPERM` já observado); seus sete testes não são considerados aprovados. Os oito testes multiatlas que também dependem de subprocessos não foram reexecutados nesta etapa.
- O ensaio Chrome de 005-F4 foi tentado, mas o Chrome não abriu DevTools neste ambiente. Nenhuma captura nova, resultado de navegador, comparação dos oito quadros oficiais ou medição de desempenho é declarada aprovada. A campanha oficial em 833 quadros e os oito quadros idênticos são resultados anteriores informados pelo desenvolvedor.
- O novo ensaio Chrome usa os dois documentos reais e a mesma lógica do jogo em iframes, com armazenamento em memória. Ele prepara teste de falha de boot, independência de saves, campanha, reabertura, mapa e métricas de renderização; quando conseguir executar, grava capturas Canvas no diretório informado. Essas capturas não incluem os diálogos e menus HTML. Tela inicial, diálogos e o comportamento jogável interativo devem ser capturados e avaliados no navegador real pelo desenvolvedor. Os valores de tempo de carregamento, decodificação, memória e desempenho móvel ainda não foram medidos; PERF-001 permanece aberto.

### Retomada após a Atualização Narrativa 001

O desenvolvedor informou validação externa de 119 testes JavaScript, 40 Python, 91 Chrome oficial e dez de imagens, além de 12 inicializações complementares: **260 testes aprovados**, sem contar novamente as inicializações. Informou também campanha oficial em 833 quadros, oito referências visuais aprovadas com adaptação textual controlada e 159 hashes preservados. São resultados relatados, não novas execuções nesta retomada; substituem a pendência histórica acima quanto aos testes oficiais cobertos, mas não demonstram a missão artística no navegador.

O ensaio `tests/rehearse_artistic_playable.py` foi novamente tentado nesta retomada, com diretório de evidências novo sob o temporário. O Chrome não abriu DevTools; o processo terminou com erro antes de produzir resultados ou imagens. Os sete testes previstos nesse ensaio e o isolamento dos saves no navegador real continuam pendentes. A lógica de ambos os modos usa chaves independentes e a verificação anterior em Node usou armazenamento simulado; isso ainda não comprova o comportamento no navegador real. O ensaio instrumenta o motor em iframes e armazena dados em memória: não equivale a uma inspeção manual da página completa nem captura os menus e diálogos HTML. A Bíblia Narrativa Oficial v1.1 foi informada pelo criador; nenhum arquivo com esse título foi localizado neste diretório de trabalho.

Para concluir a verificação pendente no PowerShell externo, na raiz do projeto:

```powershell
$evidencias = Join-Path $env:TEMP ('blackout-f4-play-' + [guid]::NewGuid().ToString('N'))
.\.venv\Scripts\python.exe -X utf8 -B -u tests/rehearse_artistic_playable.py $evidencias
```

O argumento precisa ser um diretório ainda inexistente cujo diretório pai exista. O ensaio imprime resultados, métricas e, quando disponíveis, o caminho das capturas Canvas. Revise as falhas antes de considerar a etapa aprovada. O primeiro teste manual deve abrir `artistic.html`, iniciar, falar com Maia, percorrer a Rua 9 e seus arredores, usar PEM e laser no portão, recuperar o Registro 19-A, chegar à saída e testar salvar e continuar. A entrada oficial continua separada; use um perfil temporário para inspecionar o comportamento de saves sem acessar dados pessoais.

## Completar externamente

Na raiz do repositório, em PowerShell externo, sem desativar proteções:

```powershell
node --test --test-isolation=none tests/collision.test.js tests/collision-map.test.js tests/map-structure.test.js tests/map-conversion.test.js tests/graphic-layers.test.js tests/multi-tilesets.test.js tests/tileset-images.test.js tests/multiatlas-operational.test.js tests/artistic-atlases.test.js tests/artistic-map.test.js tests/artistic-composition.test.js tests/artistic-entry.test.js tests/artistic-gameplay.test.js
.\.venv\Scripts\python.exe -X utf8 -B -m unittest discover -s tests -p "test_*.py"
.\.venv\Scripts\python.exe -X utf8 -B -u tests/rehearse_promotion.py
.\.venv\Scripts\python.exe -X utf8 -B -u tests/rehearse_artistic.py
$demo = Join-Path $env:TEMP ('blackout-f2-demo-' + [guid]::NewGuid().ToString('N'))
node scripts/create-artistic-demonstration.js $demo
$demoExport = Join-Path $env:TEMP ('blackout-f2-export-' + [guid]::NewGuid().ToString('N'))
powershell -NoProfile -File scripts/test-multiatlas.ps1 -World $demo -Destination $demoExport -Artistic
.\.venv\Scripts\python.exe -X utf8 -B -u tests/rehearse_artistic_roundtrip.py $demoExport
$artExport = Join-Path $env:TEMP ('blackout-f4-export-' + [guid]::NewGuid().ToString('N'))
powershell -NoProfile -File scripts/test-multiatlas.ps1 -World assets/world -Destination $artExport -Artistic
$synthetic = Join-Path $env:TEMP ('blackout-f4-synthetic-' + [guid]::NewGuid().ToString('N'))
node scripts/create-multiatlas-example.js $synthetic
$syntheticExport = Join-Path $env:TEMP ('blackout-f4-synthetic-export-' + [guid]::NewGuid().ToString('N'))
powershell -NoProfile -File scripts/test-multiatlas.ps1 -World $synthetic -Destination $syntheticExport
.\.venv\Scripts\python.exe -X utf8 -B -u tests/rehearse_multiatlas.py $syntheticExport
$compositionShots = Join-Path $env:TEMP ('blackout-f3-canvas-' + [guid]::NewGuid().ToString('N'))
.\.venv\Scripts\python.exe -X utf8 -B -u tests/rehearse_artistic_composition.py $compositionShots
$playableShots = Join-Path $env:TEMP ('blackout-f4-canvas-' + [guid]::NewGuid().ToString('N'))
.\.venv\Scripts\python.exe -X utf8 -B -u tests/rehearse_artistic_playable.py $playableShots
powershell -NoProfile -File scripts/test-integration.ps1
git diff --check
```

Os diretórios de evidência devem ser novos e ficar fora do versionamento. Examine a saída, inclusive o número de quadros e as métricas; uma falha não deve ser tratada como aprovação. Para capturar a tela inicial e diálogos, abra `artistic.html` em perfil temporário, usando as ferramentas do navegador, e capture a página durante a campanha. Não é necessário acessar saves pessoais. A referência dos oito quadros e a regressão oficial são executadas por `rehearse_promotion.py`.

Permanecem DEF-001, DEF-002, DEF-003, VIS-001 e PERF-001. DEF-004 deve permanecer corrigido e sua regressão completa em Chrome ainda precisa ser executada. A aprovação final depende dos testes de navegador, da revisão das evidências e do primeiro teste jogável do desenvolvedor; 005-F5 e 006 não foram iniciadas.


## Encerramento da implementação 005 — protótipo e narrativa

O criador aprovou os novos terrenos para o protótipo após testar a entrada artística no navegador, além de aprovar movimentação, combate, utilidade de Íon, intuitividade dos poderes e interesse pela exploração. Essa aprovação não encerra a direção artística definitiva da Rua 9. O cânone vigente preserva Matteo, sua esposa Bruny, Íon, Rua 9, Lúmen e Registro 19-A.

Na auditoria externa mais recente, o desenvolvedor informou sete testes aprovados e zero reprovados em tests/rehearse_artistic_playable.py: páginas e física, falha sem fallback, isolamento e validação de saves, campanha artística com combate, PEM, laser, save e continuação, restauração ao reabrir, mapa ampliado e medição do renderizador. A campanha experimental durou 833 quadros de caminhada. Houve aviso WinError 10053 durante uma conexão de style.css, sem impedir a aprovação informada. Evidências: diretório temporário blackout-f4-play-84b2e4b75b554463a10b50c98bf4211d. Esses resultados foram informados pelo desenvolvedor, não executados pelo Codex neste encerramento.

O inventário consolidado informado reúne 292 testes: 119 JavaScript, 40 Python, 91 Chrome oficial, dez de gerenciamento de imagens, oito de atlas artísticos, cinco de round trip artístico, cinco multiatlas sintético, sete de composição artística e sete do protótipo jogável. Os sete últimos são a auditoria externa mais recente; os demais são resultados registrados anteriormente. Mantêm-se 12 verificações complementares de inicialização. As suítes não foram repetidas neste encerramento.

Na medição preliminar informada, o oficial teve 2,4916666667 ms e 578 chamadas de desenho; o experimental teve 3,3233333339 ms e 589 chamadas. Não são garantias de desempenho: PERF-001 permanece aberto para avaliação em dispositivos reais. Permanecem as demais pendências técnicas já registradas e as limitações visuais das construções e objetos provisórios, iluminação e ordenação por Y futuras. A 006 não foi iniciada.

A inspeção de integridade deste encerramento confirmou zero diferenças nas 2.816 células de Collision entre os mapas oficial e artístico, além de 91 hashes da biblioteca ART-002 coincidentes e o hash registrado do relatório. Os recursos de mundo, sprites e collision.js versionados permanecem iguais ao commit de referência.
