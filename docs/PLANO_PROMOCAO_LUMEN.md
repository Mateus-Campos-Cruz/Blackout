# Lúmen | Plano de promoção do mapa

**003-D4 · Promoção definitiva aplicada localmente**

O único mapa editável agora é `assets/world/lumen.tmj`. O candidato foi retirado após a validação. A referência de uma camada está em `tests/fixtures/lumen_terrain.tmj`, com os bytes originais. O adaptador resolve seus recursos em `assets/world/`. A carga padrão exige `Collision`. O teste de quarto formato no navegador agora exercita a mesma geometria com o GID lógico alternativo 72.

As seções abaixo registram o ensaio anterior e a estratégia adotada. Para a execução atual, siga [o guia operacional](TILED_INTEGRATION.md). O executor passou a regenerar a migração em uma pasta temporária e exercitar os arquivos reais da produção. Já não aplica mudanças textuais em cópias do adaptador. O procedimento de recuperação da seção 10 continua válido. Para recuperar exatamente os bytes da antiga camada, use a referência histórica junto com o código de `c3bae3c` em pasta separada.

**003-D3 · Ensaio controlado aprovado**
Referência de segurança em `main` e `origin/main` — `c3bae3c241d6f2bf965b788acc10a3675a6044ba`. O commit reúne a integração física da 003-D1 e a validação da campanha da 003-D2. `eaa5c61` é o antecessor da infraestrutura.

O candidato funcionou no endereço oficial em uma cópia descartável. A promoção exige mudar o contrato de carga junto com o mapa. A árvore de trabalho continua usando o oficial de uma camada. As seções de execução definitiva e de recuperação orientam a futura 003-D4.

## 1. Estrutura atual

Todos os caminhos de mapas nesta seção são relativos a `assets/world/`. A grade de Lúmen é ortogonal finita, com 64 × 44 células de 32 × 32 px.

| Arquivo | Papel em `c3bae3c` | Origem da máscara estática |
| --- | --- | --- |
| `lumen_map.json` | Legado, propriedades da missão e IDs persistentes | `fromLegacy` sobre os IDs locais 2, 3, 4, 10 e 11 |
| `lumen.tmj` | Oficial aberto no Tiled, apenas `terrain` | `fromLegacy` depois de decodificar os GIDs visuais |
| `lumen_collision_candidate.tmj` | Migração inicial com `terrain` e `Collision` | GIDs da camada lógica, sem consultar a arte |

Os dois TMJs apontam para `lumen_map.json` por `blackoutLegacy` e usam `lumen.tsj` com `tileset.png`. A arte ocupa os GIDs 1 a 14. O candidato acrescenta `collision.tsj` com uma peça de 32 × 32 px em `collision.png` para o editor. Seu `firstgid` é 15.

## 2. Estrutura definitiva proposta

- **Fonte única de edição de Lúmen** — `assets/world/lumen.tmj` com as duas camadas, os dois TSJs e os caminhos relativos atuais.
- **Compatibilidade e metadados** — manter `assets/world/lumen_map.json` com os dados usados por `validateLegacy`, entidades, pontos da missão e IDs usados pelo save v1.
- **Amostra histórica** — versionar o antigo oficial em `tests/fixtures/lumen_terrain.tmj` como dado de teste congelado. Durante os testes, copiá-lo ao lado das dependências em um diretório descartável.
- **Candidato** — disponível para comparar durante a migração. Depois do aceite, retirar sua cópia editável e as rotas de produção correspondentes. O original continuará recuperável pelo commit de segurança. Exportações do Tiled são saídas temporárias.

## 3. Dependências identificadas

| Ponto | Dependência e consequência da troca |
| --- | --- |
| `index.html`, `game.js`, `collision.js` | A página carrega o módulo físico antes do adaptador e do jogo. `boot` lê `?map` com padrão `tiled`, chama `BlackoutMaps.load` e entrega a máscara a `BlackoutCollision.create`. O modelo trata os limites, o portão e a visada. Esses arquivos não precisam escolher o nome do mapa. |
| `map-adapter.js` | `load` usa uma lista de caminhos permitidos, mas hoje só obriga `tiled-collision` quando o nome identifica o candidato. `inspectStructure`, `resource`, `validateTileset` e `convertLayers` já separam estrutura, caminhos, GIDs e conversão. A obrigação deve vir do papel solicitado antes da conversão. |
| `tools/read-map.js` | O transporte local mapeia candidato, exportação e formato detectado para um nome de carga. Remover a dedução de obrigatoriedade a partir do arquivo recebido. Proteger também `lumen_export.json`. Preservar o confinamento de caminhos e a conferência dos PNGs. |
| `tools/validate_map.py` | `FORMATS` espera `tiled-terrain` em `lumen.tmj`. Ajustar `read_map` e `compare` para o novo oficial e a referência explícita. Manter a comparação de migração separada de `validate`. |
| `scripts/generate-collision.js`, `build_map.py` | O gerador JS parte de uma camada e usa o legado e `lumen.tsj`. Valida a saída antes da criação exclusiva. Usá-lo somente com a amostra histórica em testes. O gerador Python escreve o legado e deve ficar fora da promoção. |
| `scripts/open-lumen.ps1`, `scripts/serve-game.ps1`, `tiled/scripts/blackout-smoke.js` | A abertura já aponta para `lumen.tmj`. O servidor atende a árvore e o teste do Tiled verifica o mecanismo de scripts. Preservar esses caminhos e comportamentos. |
| `scripts/validate-lumen.ps1`, `scripts/export-lumen.ps1`, `scripts/test-integration.ps1` | Os seletores `Official`, `Legacy` e `Candidate`, os dois pares de exportação e as listas de cópias e hashes pressupõem a presença do candidato. Desvincular a exportação de `collision.tsj` do seletor `-Candidate`. |
| `tests/collision.test.js`, `tests/collision-map.test.js`, `tests/map-structure.test.js`, `tests/map-conversion.test.js` | Preservar a referência legada e os casos de uma camada. Separar a geração histórica da carga padrão. Conferir as requisições do oficial, inclusive o TSJ lógico. |
| `tests/test_validate_map.py` | Separar as entradas do gerador, os formatos aceitos, os nomes das exportações e as contagens da comparação. Testar também o contrato do oficial na ausência do candidato. |
| `tests/tiled.html`, `tests/tiled-tests.js` | A página usa os módulos do projeto. O roteiro escolhia o candidato em testes de independência e campanha. Executá-los pela rota padrão e identificar a compatibilidade de uma camada à parte. |
| `AGENTS.md`, `PROJECT_PROGRESS.md`, `docs/TILED_INTEGRATION.md`, `docs/ASSET_PIPELINE.md` | Atualizar regras, comandos, estado e fonte de edição quando houver promoção. Revisar referências em `docs/PROMPT_CODEX_ANTIGRAVITY.md`. Preservar o contexto histórico de `docs/AUDITORIA_003_C4.md` e `docs/TEST_REPORT.md`. |

Caminhos fixos são apropriados para localizar e restringir recursos. Tomar a ausência de uma camada ou o nome de um arquivo como autorização para derivar física da arte permitiria aceitar um oficial incompleto.

## 4. Contrato de carregamento futuro

| Entrada ensaiada | Formato esperado | Regra |
| --- | --- | --- |
| `load()` ou `load('tiled')` | `tiled-collision` | Exigir a camada física inclusive no endereço padrão. Uma cópia do candidato, enquanto existir, recebe a mesma exigência. |
| `loadTerrain()` | `tiled-terrain` | Somente para a amostra de uma camada. A ferramenta local usa `--terrain` com o caminho autorizado. O menu não escolhe essa via. |
| `load('legacy')` | `legacy` | Seleção expressa do legado, inclusive por `?map=legacy`. Uma falha Tiled interrompe a carga. |

Na simulação, `loadWorld` recebe a expectativa do ponto de entrada. A estrutura detectada tem de coincidir antes de construir o mundo. O formato físico exige exatamente `terrain` e `Collision` nessa ordem, ambas `tilelayer`, com IDs distintos, dimensões compatíveis e 2.816 GIDs cada. Validar as faixas sem sobreposição e o TSJ lógico externo. Na camada física, zero libera a célula e o `firstgid` lógico a bloqueia. Outros valores ou transformações geram erro.

Manter a validação de `blackoutLegacy`, os caminhos relativos restritos, a recusa de redirecionamentos e o tratamento de falhas HTTP. Carregar o JSON como metadados do oficial preserva o jogo salvo. Somente os dois contratos antigos geram máscara com `fromLegacy`. A visibilidade de `Collision` no editor não participa do desenho.

## 5. Preservação dos mapas antigos

Antes de substituir qualquer arquivo, copiar o oficial de uma camada byte a byte, conferir o SHA-256 e conservar também o conjunto de dependências de `c3bae3c`. O ensaio materializou a amostra como `assets/world/lumen_terrain.tmj` apenas na cópia temporária, permitindo resolver os caminhos originais. A localização em `tests/fixtures/` é uma proposta para a 003-D4.

Manter os dados e IDs do legado estáveis. Testar sua carga direta, a carga explícita da amostra e a carga estrita do oficial separadamente. Se houver novas edições dos tilesets no futuro, usar as versões históricas correspondentes ao reproduzir a migração.

## 6. Alterações necessárias para a 003-D4

Portar o contrato explícito para o adaptador e os leitores locais. Ajustar a mensagem para camadas duplicadas, pois a validação estrutural genérica ainda chama `Collision` de opcional. Conservar as verificações de segurança. Tornar a seleção do TSJ independente da seleção do mapa nos scripts. Após a transição, o fluxo regular deve validar e reimportar o oficial com ambos os tilesets sem precisar do caminho do candidato.

Separar permanentemente os testes de migração histórica dos testes do mapa editável. A igualdade das matrizes, hashes de geração e PNGs comprova a transição inicial. Futuras edições deliberadas de arte ou de física devem poder passar na validação individual. A integração cotidiana deve comparar o mapa editado com sua própria reimportação.

## 7. Ordem exata das alterações propostas

1. Conferir branch, HEAD, estado local, arquivos abertos no Tiled e hashes. Preservar o trabalho local e repetir os testes de referência.
2. Guardar o conjunto de recuperação, preparar a amostra de uma camada e validar seu conteúdo junto ao legado. Registrar o hash do candidato aprovado.
3. Em área isolada, preparar o contrato explícito do adaptador, o leitor local e o validador. Preparar os testes de compatibilidade e de recusa.
4. Copiar o candidato validado para o endereço oficial nessa área, sem regenerar a física. Aplicar o contrato estrito e a troca de mapa como uma unidade.
5. Ajustar seletores e exportação dos TSJs. Executar a comparação de migração e reimportar as exportações reais do Tiled. Conferir a abertura no editor antes de editar.
6. Executar as suítes, a inicialização sem instrumentação, os sete erros, as edições independentes, a campanha e as restaurações.
7. Após confirmar a equivalência inicial, tirar a cópia concorrente e seus seletores do fluxo ativo. Repetir a validação cotidiana sem o candidato. Manter referências históricas somente para testes.
8. Atualizar instruções e progresso, revisar o diff e os hashes, entregar juntos mapa, contrato, scripts e testes. Interromper a promoção e seguir a seção 10 se houver divergência inesperada.

## 8. Resultados do ensaio

A referência foi executada antes de preparar a promoção. A execução final usou `%TEMP%\blackout-d3-v1_lgios` com a estrutura do jogo, scripts, ferramentas e testes. O oficial de uma camada foi preservado na cópia e o candidato ocupou o caminho `assets/world/lumen.tmj` com o mesmo SHA-256. A adaptação do contrato e das suítes ocorreu apenas nesse ambiente.

| Execução | Node | Python | Chrome | Aprovados | Reprovados | Bloqueados |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Referência em `c3bae3c` | 60 | 27 | 72 | **159** | 0 | 0 |
| Oficial simulado | 60 | 27 | 73 | **160** | 0 | 0 |

O caso adicional no navegador exercita a amostra explícita de uma camada com criação do modelo, consultas físicas e imagem inicial. As contagens são por execução. As repetições de diagnóstico, a integração Tiled e as oito verificações diretas de `index.html` ficam fora dos totais das suítes.

### Tiled e equivalência inicial

O Tiled 1.12.2 concluiu a integração nas duas execuções, com quatro exportações por execução. Foram preservados sete hashes de entrada na referência e oito no ensaio. Na simulação, a CLI exportou o oficial e o candidato com 20.642 bytes cada, `lumen.tsj` com 251 bytes e `collision.tsj` com 254 bytes. O script reabriu os dados exportados pelo adaptador com os dois TSJs exportados, mantendo o legado e a amostra como controles. A avaliação do script de teste do Tiled também passou. O ensaio automatizado usou a CLI, sem inspeção manual do editor.

| Fonte | Células | Livres | Bloqueadas estáticas | Diferenças em `tiles` / `collision` frente ao legado |
| --- | ---: | ---: | ---: | --- |
| Legado | 2.816 | 1.709 | 1.107 | Referência |
| Tiled original | 2.816 | 1.709 | 1.107 | 0 / 0 |
| Candidato | 2.816 | 1.709 | 1.107 | 0 / 0 |
| Oficial simulado | 2.816 | 1.709 | 1.107 | 0 / 0 |

As seis comparações de matrizes deram zero divergências tanto antes como depois da exportação. Os PNGs integrais do canvas de 960 × 576 coincidiram nas quatro fontes e com `Collision` visível. A comparação pixel a pixel cobre o quadro inicial. A campanha verifica estados, ações e movimento.

### Carga pelo endereço oficial

O Chrome abriu `index.html` sem instrumentação, sem parâmetro de mapa e com um perfil novo por caso. Obteve `SISTEMA PRONTO` e liberou a nova partida. Em `assets/world/` solicitou `lumen.tmj`, `lumen_map.json`, `lumen.tsj`, `collision.tsj` e `tileset.png`. Nenhuma carga direta tentou o candidato ou a amostra.

Nas sete respostas inválidas o jogo mostrou `ERRO NO CARREGAMENTO`, desabilitou os dois botões e parou antes de buscar `tileset.png`. O servidor alterou apenas as respostas HTTP de cada cenário.

| Alteração de teste | Diagnóstico observado no DOM |
| --- | --- |
| Entregar o oficial antigo na rota promovida | `Mapa BLACKOUT: Collision ausente no mapa físico.` |
| Duplicar a camada lógica | `use terrain e, opcionalmente, Collision.` |
| Informar duas peças em `collision.tsj` | `dimensões ou contagem inválidas no tileset Collision.` |
| Inserir GID visual 1 na matriz física | `GID fora do tileset Collision: 1` |
| Usar largura 63 em `Collision` | `camada Collision inválida.` |
| Referenciar `../collision.tsj` | `referência ao tileset Collision inválida.` |
| Retornar 404 para `collision.tsj` | `falha HTTP 404` no TSJ lógico |

### Independência, campanha e salvamento

Em duas respostas isoladas do oficial, o teste editou a célula (11, 12), com origem em zero. Ele comparou o canvas, as matrizes, `solidTile`, `isLineBlocked` e um passo real de 0,033 s para a direita, com posição inicial x = 341 px.

| Única edição | Imagem inicial | Máscara, movimento e visada |
| --- | --- | --- |
| `terrain` para ID local 2, GID 3 | Pixels diferentes | Máscara intacta, x ≈ 346,478 px e visada livre |
| `Collision` para GID 15 | PNG idêntico e arte intacta | Célula bloqueada, x = 341 px e visada bloqueada |

O navegador verificou 108 imagens, caminhada, diagonal, esquiva, limites, patrulha, perseguição, separação dos drones, projéteis, laser, PEM, interruptor, portão, morte e retorno ao checkpoint. A célula (34, 18) bloqueou a passagem até a abertura. O PEM permitiu a visada prevista sem liberar a passagem física. A suíte também recusou máscaras ausentes e inválidas no próprio jogo.

A missão no oficial simulado usou controles e passos de 1/60 s, sem reposicionar o personagem na campanha. Mateus falou com Maia, combateu, usou o PEM e o laser de Íon, abriu o portão, recuperou o Registro 19-A e chegou à saída. Foram **833 quadros de caminhada**, fases **0 → 1 → 2 → 3 → 4**, inimigos derrotados **0, 2, 3 e 4**, vida final **3**. Passaram a leitura de um save v1 anterior, a restauração do registro na fase 3 e a retomada da missão concluída na fase 4. O roteiro usou armazenamento em memória. O perfil do usuário ficou fora da execução.

Duas requisições a `style.css` foram canceladas durante o descarte de quadros de teste nas primeiras execuções (`WinError 10053`). O ensaio passou a aguardar a folha de estilo no roteiro temporário. A execução final terminou com código zero sem os avisos.

Nenhuma regressão foi observada no escopo exercitado. Continuam abertas as limitações [documentadas na 003-D2](TILED_INTEGRATION.md#limitações-preexistentes-reproduzidas). A 003-D3 não as corrigiu nem as contou como testes de correção.

- **DEF-001** — colisão discreta de projéteis em quinas.
- **DEF-002** — amostragem do laser em interseções curtas.
- **DEF-003** — trajetória intermediária da separação dos drones.

### Integridade da árvore principal

O executor comparou 151 arquivos antes e depois de cada ensaio, incluindo o código de produção, 128 arquivos em `assets/` e 18 em `reference/`. Uma conferência independente abrangeu esses mesmos arquivos e os scripts, ferramentas, testes preexistentes, duas prévias em `docs/` e `how --stat 187732a`. Os 169 arquivos conservaram o resumo SHA-256 `1ff35854ee8699b3e1f30a28de34ecce429baab6a20fb78b7467470eb58d1c01` sobre a lista JSON ordenada de pares de caminho relativo e SHA-256. As três entregas da 003-D3 ficam fora desse conjunto.

| Arquivo | SHA-256 local antes e depois |
| --- | --- |
| `collision.js` | `407c1e68a6eaae35b9a71b10beb006be20c655827a74dc0c316d29ba8cf39d76` |
| `game.js` | `cbd821687b89a4a7a6a3ad85d751032a7af4e9814acdf95319fadbad1372a946` |
| `index.html` | `6ba6af7e702fc7a11d12e6313bbb2e8eee0de02267cc8d3cbcdaa634f2f3dd59` |
| `map-adapter.js` | `56b665e6cea15a0917a02eaafd82fcde9e0e540ced9d5b6d0ebad2997a0a1538` |
| `style.css` | `04fdade983abd2fbf7ecd953ddd3966578194434e80f33dc34e4fe1357e5e0e6` |
| `assets/world/collision.png` | `5100369b28e47febe6d22410da1edc772add3d823339d78c3ec2f79f19d4b0fc` |
| `assets/world/collision.tsj` | `5eb6820e22c49d21d3e45377e172d69242c7e59d9b79338611dc0ad17de6b12b` |
| `assets/world/lumen.tmj` | `3200fda971479d5583b8953a445775caaca75727de20fcb82123a31bf3e18425` |
| `assets/world/lumen.tsj` | `1450ad009201e3c098fd339bac9acc2768ec6fd7048feae0257b4f644aba67a0` |
| `assets/world/lumen_collision_candidate.tmj` | `0e64932b4db78f118eacd6bd7c8b716f46f44914e80e185c551b55f87a5c1a86` |
| `assets/world/lumen_map.json` | `72e1e9960050d6533f90d1ed5e720b257bc0a67aaef416ba93e8844bb86e8984` |
| `assets/world/tileset.json` | `381fc8a47cc69f0f5f5b8353d39a1163ecdbcadf4cc61d7226ec51f45da6cc6c` |
| `assets/world/tileset.png` | `fc013f0f875fa942f54f6b4e38eb208ac8e16cf0c40da12dbe65de44b1c6df3c` |

O índice Git usa LF nos dois TMJs. Na árvore local, o original tem CRLF e o candidato tem LF. A geração determinística passou, incluindo o SHA-256 da saída serializada com LF. Não houve falha de normalização nem mudança de configuração. Em outro checkout, examinar `git ls-files --eol`, comparar os bytes, depois o texto normalizado e os objetos JSON antes de atribuir diferença ao gerador. Comparar duas saídas do próprio gerador separadamente.

## 9. Comandos para reprodução

Usar a raiz do projeto no PowerShell com o ambiente existente. Esta execução usou Node 24.14.0, Python 3.11, Tiled 1.12.2 e Chrome 158.0.8127.109.

```powershell
git status --short --branch
git rev-parse --show-toplevel HEAD origin/main
git log -2 --oneline
git ls-files --eol -- assets/world/*.tmj
git grep -n -I -E 'lumen_collision_candidate|lumen_map\.json|lumen\.tmj|lumen\.tsj|collision\.tsj'
node --test --test-isolation=none tests/collision.test.js tests/collision-map.test.js tests/map-structure.test.js tests/map-conversion.test.js
.\.venv\Scripts\python.exe -B -m unittest discover -s tests -p test_validate_map.py -v
powershell -NoProfile -File scripts/test-integration.ps1
```

Para o navegador de referência, executar o bloco [Chrome isolado](AUDITORIA_003_C4.md#chrome-isolado) com a expectativa atual `72 passaram; 0 falharam` no lugar da contagem histórica de 48. Concluir a referência antes de executar o ensaio.

```powershell
.\.venv\Scripts\python.exe -X utf8 -B -u tests/rehearse_promotion.py
git diff --check
git status --short --branch
```

O [executor isolado](../tests/rehearse_promotion.py) existe para reproduzir a troca de papéis, as falhas HTTP e o contrato futuro sem gravar os arquivos de produção. Usa a biblioteca padrão, o interpretador que o iniciou, servidor em loopback e perfis temporários. Em uma cópia de `c3bae3c`, exige que cada trecho adaptado ocorra uma única vez. Se a base mudar, revisar os trechos antes de reutilizá-lo. A ferramenta remove seu próprio diretório e confere os hashes de origem. Ela não integra a inicialização do jogo.

## 10. Procedimento de recuperação

1. Interromper a publicação e preservar a árvore atual. Guardar edições abertas no Tiled em outro destino, inventariar `git status` e copiar para uma pasta nova os arquivos locais afetados, inclusive os não rastreados. Registrar os arquivos já ausentes para não recriá-los por engano.
2. Recuperar uma cópia isolada do último conjunto funcional com o mapa antigo, adaptador, scripts e testes correspondentes. O comando abaixo cria apenas um diretório novo de conferência.

```powershell
$base = Join-Path ([IO.Path]::GetTempPath()) ('blackout-recovery-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $base -ErrorAction Stop | Out-Null
$zip = Join-Path $base 'seguranca.zip'
git archive --format=zip --output="$zip" c3bae3c
if ($LASTEXITCODE -ne 0) { throw 'Falha ao recuperar o commit de segurança' }
Expand-Archive -LiteralPath $zip -DestinationPath (Join-Path $base 'referencia') -ErrorAction Stop
```

3. Conferir o antigo `lumen.tmj` com a amostra preservada e os TSJs com a cópia de segurança. O arquivo extraído pode usar LF. Priorizar a cópia byte a byte local para reproduzir o CRLF original. Usar `eaa5c61` para consultar a infraestrutura anterior se necessário. O ponto funcional para recuperar a campanha integrada é `c3bae3c`.
4. Preparar a reversão em uma cópia separada, restaurando juntos o mapa de uma camada e o contrato compatível. Usar o ambiente Python existente para os testes. Repetir a referência, a integração e a restauração v1 em perfil temporário antes de liberar essa versão.
5. Comparar cada arquivo da promoção com o inventário anterior. Reverter somente alterações atribuíveis à promoção e já conferidas. Conciliar manualmente arquivos com edições simultâneas em uma cópia, mantendo ambas as versões. Preservar as alterações de `reference/` e `how --stat 187732a`. Manter os backups até confirmar a recuperação.

## 11. Critérios de aceitação da promoção definitiva

- [ ] O único cenário de edição é `assets/world/lumen.tmj` com as duas camadas. O editor resolve os dois TSJs e as duas imagens.
- [ ] O jogo e a validação padrão exigem `Collision`. As sete entradas inválidas falham explicitamente. A amostra de uma camada e o legado continuam acessíveis por seleção explícita.
- [ ] Na transição inicial, as quatro matrizes de cada tipo coincidem nas 2.816 células e o quadro inicial é idêntico. As edições independentes passam na validação individual.
- [ ] O fluxo cotidiano valida e reimporta o mapa oficial com os dois TSJs sem a cópia do candidato e sem exigir igualdade permanente com o legado.
- [ ] As suítes passam sem bloqueios, a campanha termina, o save v1 anterior abre e as fases 3 e 4 são restauradas.
- [ ] O diff contém apenas as alterações autorizadas. Dados do usuário, arte, combate, missão e formato do save foram preservados. A referência antiga e o procedimento de recuperação estão disponíveis.
