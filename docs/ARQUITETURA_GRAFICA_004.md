# Arquitetura gráfica — implementação 004-A

## 1. Resumo executivo

Este documento descreve o comportamento atual em `b5e28a4` e propõe um contrato para a 004. Nada das seções propostas está implementado nesta etapa. O jogo usa Canvas 2D, um tileset visual e uma máscara física separada. A estratégia proposta preserva `map.tiles` e o mapa oficial existente, acrescentando camadas opcionais de forma incremental.

A referência foi executada nesta etapa na raiz do repositório. Passaram 60 testes Node, 27 Python e 73 Chrome, total de 160, sem falhas ou bloqueios. A inicialização válida e sete recusas passaram. O Tiled 1.12.2 exportou e reimportou o mapa e os dois tilesets, com zero divergências. A campanha percorreu 833 quadros de caminhada e restaurou save v1 nas fases 3 e 4. O PNG inicial de 960 × 576 coincidiu entre as fontes verificadas. Não houve inspeção manual do editor.

## 2. Arquitetura gráfica atual

O HTML cria `canvas#game` de 960 × 576. O código inicializa seu contexto 2D opaco, desliga `imageSmoothingEnabled` e usa constantes `W=960`, `H=576`, `T=32`. O CSS dimensiona o canvas para o contêiner de proporção 960/576 com `image-rendering: pixelated`. O tamanho interno é fixo. Não há função de redimensionamento de resolução em JavaScript. O botão de tela cheia usa `requestFullscreen` no contêiner.

```mermaid
flowchart LR
 A[TMJ e TSJ] --> B[map-adapter]
 C[JSON legado e metadados] --> B
 B --> D[map.tiles]
 B --> E[map.collision]
 E --> F[collision.js]
 D --> G[drawWorld]
 H[PNG de tiles e sprites] --> G
 G --> I[render]
 I --> J[HUD e mapa ampliado]
 F --> K[Movimento e laser]
```

O adaptador resolve o mapa antes do desenho. `boot` carrega em paralelo a imagem de terreno e os sprites. O mundo tem 2048 × 1408 px. Elementos DOM de menu, diálogo, aviso e controles são compostos pelo navegador acima do canvas.

## 3. Mapeamento das funções de renderização

Os números abaixo correspondem a `game.js` em `b5e28a4`.

| Nome e localização | Responsabilidade, dependências e ordem | Limitação e impacto esperado |
| --- | --- | --- |
| Inicialização direta, linhas 6–7 | Obtém canvas e contexto, define 960 × 576 e tile 32. Executada ao avaliar o script. | Não existe função nomeada nem resize do buffer. Preservar nitidez e dimensões. |
| `loadImg`, linha 17 e `boot`, 123–146 | Carrega uma imagem de terreno e sprites em paralelo após `BlackoutMaps.load`. Valida imagem de terreno 448 × 32, cria modelo físico e agenda `frame`. | `boot` espera uma única `imageUrl` e imagem. Camadas compartilharão a imagem nesta fase. Ausência de sprite individual resolve `null`, já o tileset ausente bloqueia boot. |
| `drawImage`, linha 73 e `px`, 74 | Desenham sprite centralizado por base e retângulo arredondado. Chamados dentro do mundo e HUD. | Não são funções de camada. Preservar arredondamento. |
| `propLamp`, `propTree`, `propBox`, `propConsole`, 75–78 | Desenham objetos por primitivas, a partir de `map.props`, após o terreno. | Suas posições e transparências não são tiles. Não remover ou duplicar na migração. |
| `drawWorld`, 79–105 | Calcula câmera e recorte, desenha tiles, letreiros, objetos, Maia, portão e interativos, inimigos, projéteis, Mateus, Íon, laser, efeitos e marcadores. Usa `map.tiles`, `map.props`, `game`, `tilesImage` e `assets`. | Tudo está concentrado em uma função. Estruturas atuais vêm dos tiles e letreiros desenhados por texto. Inserir camadas mantendo a sequência e o tratamento especial do portão. |
| `uiBar`, 106 e `drawHUD`, 107–113 | Barras, objetivo, instruções e minimapa após `drawWorld`. O minimapa amostra `map.tiles` a cada duas células e desenha jogador. | Cores fixas por ID, não compõe outras camadas e não possui marcador específico de portão. Conservar comportamento na 004. |
| `render`, 114 | Limpa fundo, chama mundo e HUD, desenha o mapa ampliado se aberto. | O ampliado usa `map.tiles` e jogador, cores fixas e não redesenha o portão por estado. Evitar alegar marcadores ou progresso que ele não desenha. |
| `frame`, 115 e `step`, 59–71 | `requestAnimationFrame` limita `dt` a 0,033 s, atualiza simulação, renderiza e agenda o próximo quadro. | Não associar a reconstrução das matrizes ao quadro. Oclusão Y não existe hoje. |

Não há funções separadas para câmera, inimigos, projéteis, Íon, portão, efeitos, estruturas ou mapa ampliado. Esses desenhos estão em `drawWorld` ou `render`. `index.html` e `style.css` cuidam das sobreposições e da escala visual.

## 4. Ordem atual de desenho

1. `render` limpa o canvas e exibe carregamento se necessário.
2. `drawWorld` calcula câmera centrada e limitada, aplica tremor e translação inteira.
3. Desenha `terrain` no recorte, trocando visualmente o tile em (34,18) por ID local 0 quando o portão abre.
4. Desenha letreiros, árvores, caixas, postes e painéis por primitivas.
5. Desenha Maia, barreira, interruptor, registro, saída e célula de upgrade por primitivas, condicionados pelo estado da missão.
6. Desenha inimigos e barras, depois projéteis, Mateus e Íon.
7. Desenha laser, partículas, anéis e marcadores de interação.
8. Restaura a transformação. `drawHUD` desenha barras, texto e minimapa. `render` pode desenhar o mapa ampliado sobre o HUD. O DOM compõe os overlays.

A ordem existente dos elementos procedurais, portão, entidades e efeitos é parte da aparência de referência. Uma camada nova pode cobri-los conforme sua posição na composição. Testar esses casos antes de migrar qualquer objeto para tiles.

## 5. Limitações existentes

`inspectStructure` em `map-adapter.js:62–97` aceita uma ou duas camadas em ordem fixa e exige um tileset por camada. `validateLayer` em 47–60 exige terreno visível, opacidade 1 e rejeita offsets, parallax, tintas, compressão e chunks. `convertLayers` em 132–155 assume `[terrain, physical]` e `[visual, logical]`. `boot` valida um único atlas de 14 peças em linha. `map.tiles` não possui representação de célula vazia. O motor não possui ordenação dinâmica por Y.

## 6. Contrato proposto das camadas

Adotar nomes exatos `terrain`, `details`, `structures`, `foreground` e `Collision`. O oficial deve manter `terrain` e `Collision` obrigatórias. As outras três são opcionais e únicas, com ordem relativa fixa. Sua ausência equivale a uma camada vazia. Rejeitar duplicadas, desconhecidas, fora de ordem e qualquer camada não `tilelayer`. A ordem sugerida no TMJ é `terrain`, `details`, `structures`, `foreground`, `Collision`. A camada física nunca integra a lista de desenho.

| Camada | Responsabilidade |
| --- | --- |
| `terrain` | Piso base, asfalto, calçadas, água e pisos industriais |
| `details` | Marcas, rachaduras, sinalização e bueiros sobre o piso |
| `structures` | Partes inferiores de construções, paredes e estruturas ambientais |
| `foreground` | Telhados, coberturas e copas que podem ocultar entidades |
| `Collision` | Máscara física independente e obrigatória no oficial |

Na primeira entrega manter os objetos procedurais atuais. Não copiar sua arte para uma camada sem retirar deliberadamente o desenho correspondente, pois haveria duplicação. Sem ordenação por Y, `foreground` cobre todas as entidades e efeitos que vierem antes. É uma escolha limitada, não uma solução para profundidade por posição.

## 7. Representação interna

Alternativas avaliadas. Matrizes soltas são simples, mas exigem regras externas de ordem e metadados. Uma coleção ordenada só de matrizes preserva ordem, mas perde identidade e propriedades. Uma coleção de descritores com matrizes permite validar identidade e carregar cada matriz uma vez. Normalizar cada célula em objeto com referências completas facilita múltiplos atlas, porém acrescenta alocações e complexidade antes da 005.

Proposta para a 004, com estrutura ilustrativa e sem implementação.

```js
map.graphicLayers = [
  { name: 'terrain', order: 0, tiles: map.tiles, visible: true,
    opacity: 1, width: 64, height: 44, tileset: 'lumen' },
  { name: 'details', order: 1, tiles: details, visible: true,
    opacity: 1, width: 64, height: 44, tileset: 'lumen' }
];
map.collision[y][x]; // booleano, sem entrada na coleção gráfica
```

Cada matriz tem 44 linhas de 64 células. `map.tiles` deve referenciar a mesma matriz de `terrain`, preservando os leitores atuais. `order` é derivado do contrato e deve coincidir com a ordem aceita do mapa. `tileset` é uma chave validada para o único atlas gráfico e não um caminho arbitrário por célula. A 005 poderá acrescentar resolução de atlas por GID. Fazer validação e normalização uma vez na carga, sem recalcular por quadro.

## 8. Tratamento de GIDs e células vazias

No Tiled, GID 0 significa ausência de tile. Para camadas adicionais, normalizar esse valor para `null`. O tile local de índice 0 é inteiro `0`, obtido de `gid - firstgid`, e precisa ser desenhado. Por exemplo, com `firstgid=1`, GID 1 torna-se ID local 0, enquanto GID 0 torna-se `null`. Manter `terrain` preenchida, conforme o contrato e o renderizador atuais.

Rejeitar GIDs não inteiros, negativos, com flags de transformação, fora da faixa gráfica ou pertencentes ao tileset lógico. Em `Collision`, continuar aceitando apenas zero e o primeiro GID lógico. Validar que as faixas não se sobreponham. Não classificar física pelos IDs gráficos no oficial.

## 9. Visibilidade e opacidade

Proposta inicial para camadas gráficas. Aceitar `visible` booleano e `opacity` finito entre 0 e 1. Ignorar o desenho de camada oculta e multiplicar a opacidade no contexto entre `save()` e `restore()`, inclusive em casos de saída antecipada. Valores fora do intervalo ou tipos inválidos devem causar erro de carga. A visibilidade de `Collision` no editor continua independente da física e do desenho.

Continuar rejeitando deslocamentos, transformações de GID, grupos, parallax, tintas, modos de composição não normais, mapas infinitos, chunks, base64 e compressão. Validar também dimensões, nomes e IDs de camada. A aceitação de opacidade e visibilidade gráfica exige testes novos na 004-B e 004-C.

## 10. Ordem futura de composição

Desenhar `terrain → details → structures → elementos existentes na ordem atual → foreground → HUD → mapa ampliado`. Elementos DOM permanecem sobre o canvas. `Collision` não é desenhada. Conservar a substituição visual dinâmica do tile do portão no terreno enquanto o desenho procedural do portão permanecer. Testar sobreposições de portão, interativos, personagens e efeitos. A decisão de cobrir também marcadores e efeitos pelo primeiro plano precisa ser validada visualmente. A ordenação por Y fica para a 006.

## 11. Estratégia de câmera e desempenho

Atualmente o recorte adiciona uma célula de margem por lado e limita ao mapa. Para uma câmera alinhada, a região comum é até 32 × 20 = 640 tiles por camada. Em posição fracionária pode alcançar 33 × 21 = 693, com redução nas bordas. O custo cresce aproximadamente com o número de camadas visíveis e células não vazias. Reutilizar os mesmos limites para todas as camadas, ignorar `null` e camadas ocultas, carregar o atlas uma vez e manter arredondamento e smoothing desligado. Medir antes de introduzir cache. Sem WebGL, workers, OffscreenCanvas ou novas dependências na 004.

## 12. Compatibilidade com múltiplos tilesets

Nesta fase, permitir um único tileset gráfico e o lógico separado, compartilhados por várias camadas. Deixar `tileset` explícito no descritor e separar resolução de GID do desenho. Não prometer suporte a atlas múltiplos, atlas em grade ou GIDs mistos. A 005 deverá resolver faixas e recursos, manter validação segura e rever o cálculo atual `id*T` em uma única linha.

## 13. Minimapa e mapa ampliado

Ambos usam `map.tiles` com cores fixas por ID e posição do jogador. O minimapa amostra a cada duas células. O mapa ampliado percorre as 2.816 células e fica acima do HUD. Não desenham uma atualização específica do portão nesses mapas nem marcadores de missão. Preservar exatamente esse comportamento e não compor automaticamente `details`, `structures` ou `foreground`. Revisar uma representação mais rica em etapa futura, com especificação própria.

## 14. Independência física

`map.collision` continua derivado exclusivamente de `Collision` no oficial. Alterar, ocultar ou mudar opacidade gráfica não altera a máscara nem o estado dinâmico do portão. `collision.js` não depende do renderizador. Para os formatos antigos, a derivação por IDs continua confinada à carga explícita de compatibilidade. Nenhum GID lógico é aceito em camadas gráficas.

## 15. Estratégia de testes

Preservar as 160 verificações existentes e as oito inicializações, os testes Tiled e o save em memória. Adicionar mapas em memória ou temporários com GID 0, primeiro tile local 0, faixas inválidas, duplicatas, ordem incorreta, opacidade e visibilidade. Testar bordas da câmera, contagem de células, restaurar `globalAlpha` e validar que `Collision` nunca seja desenhada.

Comparar pixel a pixel o quadro inicial oficial antes e depois quando camadas opcionais estão ausentes ou vazias. Testar composições com peças existentes em camadas temporárias, incluindo oclusão do personagem e portão. Alterar apenas a arte e verificar física e visada inalteradas. Alterar apenas a física e verificar movimento sem mudar pixels. Repetir missão completa, checkpoint, combate, PEM, laser, interface e saves v1. A igualdade inicial é um teste de regressão, não uma exigência para futuras edições artísticas.

## 16. Alterações necessárias nas ferramentas

- `map-adapter.js` precisa validar nomes e ordem permitidos, desacoplar número de tilesets do número de camadas e produzir descritores normalizados.
- `tools/read-map.js` deve transportar as camadas normalizadas mantendo suas restrições de caminhos e recursos. `tools/validate_map.py` deve validar o oficial editado individualmente e manter comparação histórica separada. A comparação de round trip deve incluir todas as matrizes visuais e metadados aceitos.
- `scripts/validate-lumen.ps1`, `export-lumen.ps1` e `test-integration.ps1` devem continuar chamando os contratos reais, exportar cópias e verificar metadados e conteúdo das camadas. O projeto Tiled deve ser inspecionado com as novas camadas.
- `scripts/generate-collision.js` é um gerador histórico de origem com uma camada. Manter seu modo seguro e criação exclusiva. Não derivar nova física de camadas gráficas editadas. Se futuras regiões exigirem outra entrada, especificar isso separadamente.
- Atualizar testes Node, Python e Chrome e o executor temporário, sem gravar saves reais. Rever `AGENTS.md`, guias e progresso quando cada etapa for entregue.

## 17. Planejamento das etapas 004-B até 004-E

| Etapa | Objetivo e arquivos prováveis | Dependências, riscos e aceitação |
| --- | --- | --- |
| 004-B | Adaptador, `map-adapter.js`, leitor local, testes de estrutura e conversão. Produzir coleção gráfica e alias `map.tiles`. | Depende deste contrato. O renderizador atual deve continuar funcionando com o oficial e formatos antigos. Aceitar temporários com camadas extras, rejeitar erros estruturais e garantir máscara independente. Não promover mapas de teste. |
| 004-C | Alterar `game.js` para desenhar descritores no Canvas, com recorte, opacidade e ordem. Testes Chrome com cópias em memória. | Depende de 004-B. Riscos de alpha vazando, duplicação procedural e portão. Exigir equivalência de pixels no oficial, testes de sobreposição e campanha intacta. |
| 004-D | Adaptar leitores, comparador de round trip, scripts de integração, documentação Tiled e testes de minimapa e mapa ampliado. | Depende de B e C. Manter validação individual sem igualdade permanente e testar exportação em cópias. Não ampliar minimapa implicitamente. |
| 004-E | Repetir suites, inicializações, missão, save v1, comparação visual e exportação. Auditar Git e documentar os resultados para versionamento. | Depende de B, C e D. Exigir ausência de regressão bloqueante, testes aprovados, integridade e revisão dos arquivos. O versionamento seguirá autorização e instruções da etapa. |

Durante 004-B, o oficial atual continua sendo a entrada do jogo e seu contrato gráfico compatível deve permanecer disponível. Antes de promover qualquer mapa com camadas adicionais, entregar e validar o renderizador correspondente.

## 18. Riscos e decisões arquiteturais

A alteração de `tilesets.length === layers.length` deve preservar a verificação de faixas e referências seguras. A ordem Tiled precisa corresponder à ordem normalizada para evitar interpretações silenciosas. O Canvas exige restauração de estado mesmo quando uma camada está oculta. Células `null` exigem cuidado em `drawImage`. A ordem fixa não resolve entidades atrás ou à frente de cada construção. A troca especial do portão continua vinculada ao terreno e requer teste explícito. CSS pode dimensionar em escala fracionária, portanto a nitidez deve ser conferida em tamanhos reais.

## 19. Critérios de aceitação

Para concluir a 004, exigir oficial e compatibilidade carregando, Collision obrigatória, sem regressão física, ordem e transparência comprovadas, tiles vazios distintos de ID 0, estado Canvas preservado, recorte correto, testes Tiled e de gameplay aprovados, save v1 preservado e pixels iniciais idênticos na ausência de conteúdo novo. Confirmar também os mapas temporários com sobreposições. Nenhum desses critérios afirma que a 004 já foi implementada.

## 20. Limitações e funcionalidades fora do escopo

Sem múltiplos tilesets gráficos até a 005, sem ordenação Y até a 006 e sem camadas de objetos, grupos, transformações, compressão ou mapas infinitos na proposta inicial. DEF-001, DEF-002 e DEF-003 permanecem no backlog físico, com reprodução em [TILED_INTEGRATION.md](TILED_INTEGRATION.md#limitações-preexistentes-reproduzidas). Nenhuma correção física faz parte desta etapa.

## Implementação 004-B — contrato gráfico no adaptador

O contrato abaixo está implementado em `map-adapter.js`. As seções anteriores registram a análise e as decisões da 004-A.

- A estrutura aceita `terrain` obrigatória, `details`, `structures` e `foreground` opcionais e ordenadas, e `Collision` ao final, obrigatória na carga oficial. Nomes desconhecidos, repetição, ordem inválida e IDs repetidos são rejeitados. O número de tilesets é independente do número de camadas, limitado a um gráfico e um lógico.
- `map.graphicLayers` é uma coleção congelada de descritores congelados `{name, order, width, height, visible, opacity, tileset, tiles}`, somente gráficos. Os valores de `order` são 0 a 3 na ordem canônica, incluindo lacunas quando uma camada é omitida. `tileset` é a chave `lumen`. `map.tiles` e o `tiles` do descritor de terreno são a mesma matriz. As matrizes permanecem mutáveis, como o terreno anterior. As matrizes convertidas e os metadados legados são cópias dos dados de entrada. A máscara continua congelada pelo módulo físico.
- Nas camadas opcionais, GID 0 vira `null`. Um GID gráfico válido é convertido subtraindo o `firstgid`, inclusive quando resulta em índice 0. Terreno não aceita vazio. GIDs lógicos, fora da faixa, transformados e inválidos são rejeitados nas camadas gráficas. A camada física mantém sua validação independente.
- Em camadas opcionais, `visible` aceita booleano e `opacity` aceita número finito de 0 a 1, ambos com padrões `true` e 1. Terreno continua visível e opaco. Collision continua com opacidade 1 e visibilidade de edição sem efeito físico. Nada disso altera o Canvas nesta etapa.
- O legado e a referência de uma camada também recebem um descritor de terreno. O mapa oficial exige Collision. As três entradas públicas continuam disponíveis. A validação e a conversão ocorrem na carga.

Exemplo efetivamente verificado em `tests/graphic-layers.test.js` com as quatro camadas gráficas, `firstgid` visual 17 e físico 72. As matrizes têm 44 linhas e 64 colunas. As reticências representam células restantes, não são valores literais.

```js
map.graphicLayers = [
  {name: 'terrain', order: 0, width: 64, height: 44, visible: true, opacity: 1, tileset: 'lumen', tiles: map.tiles},
  {name: 'details', order: 1, width: 64, height: 44, visible: true, opacity: 1, tileset: 'lumen', tiles: [[null, 0, 1, /* ... */], /* ... */]},
  {name: 'structures', order: 2, width: 64, height: 44, visible: false, opacity: 1, tileset: 'lumen', tiles: /* matriz */},
  {name: 'foreground', order: 3, width: 64, height: 44, visible: true, opacity: 0.35, tileset: 'lumen', tiles: /* matriz */}
];
// map.collision permanece uma matriz booleana independente.
```

Os seis testes novos cobrem as combinações individuais e completas, vazios, índice local zero, faixas deslocadas, metadados, mutações independentes, cópia, referências antigas e rejeições. Os 18 testes estruturais anteriores foram preservados. Dois testes de compatibilidade foram adaptados para desestruturar `graphicLayers` antes de comparar os campos antigos com o JSON legado. Continuam verificando os metadados originais, imagem e máscara. As matrizes continuam mutáveis para preservar o teste e o contrato anteriores.

A referência passou nesta etapa com 160 casos. A execução final passou em 66 Node, 27 Python e 73 Chrome, total de **166 aprovados, zero reprovados e zero bloqueados**, além das oito inicializações. Tiled 1.12.2 exportou e reimportou o mapa e os dois tilesets com zero divergências de terreno e física. A campanha terminou em 833 quadros, com saves v1 restaurados nas fases 3 e 4. O quadro inicial foi idêntico pixel a pixel nas fontes testadas. O SHA-256 agregado dos 151 arquivos protegidos permaneceu `12c5e49704c1d159b5e8135e36824af51725166c1ebed1291b6a4c3b3e57c54e`.

Limitações até a 004-C e 004-D. O jogo ainda desenha apenas `map.tiles`, portanto aceitar as novas matrizes não significa renderizá-las. `tools/read-map.js` e `tools/validate_map.py` ainda retornam e comparam terreno e física, sem verificar as matrizes gráficas adicionais na reimportação. Os scripts existentes foram validados no mapa oficial atual e não foram ampliados. A 004-C deverá compor camadas no Canvas, preservar alpha, câmera, ordem, portão e pixels. A 004-D deverá atualizar as verificações operacionais de todas as camadas e metadados. Múltiplos tilesets, ordenação Y e os defeitos físicos anteriores permanecem fora do escopo.

## Implementação 004-C — composição no Canvas 2D

A função `drawGraphicLayer(layer,x0,x1,y0,y1)` usa matriz, dimensões, visibilidade e opacidade do descritor. O único atlas gráfico corresponde à chave `lumen` validada pelo adaptador. O ID local seleciona a coluna de origem de 32 × 32 px. `null` é ignorado explicitamente e o ID 0 é desenhado. Não há reconversão de GIDs ou cópia de `map.tiles` por quadro.

```mermaid
flowchart TD
 A[terrain] --> B[details]
 B --> C[structures]
 C --> D[procedurais, portão, entidades, projéteis, Íon, efeitos e marcadores]
 D --> E[foreground]
 E --> F[HUD e minimapa]
 F --> G[mapa ampliado]
 H[Collision] --> I[modelo físico]
```

`drawWorld` mantém a câmera e a translação inteira. O recorte é calculado a partir das coordenadas arredondadas da translação e limitado ao mapa, evitando tiles inteiramente fora do canvas. Todas as camadas usam os mesmos limites e transformação. O tile em (34,18) troca para ID 0 somente em `terrain` quando o portão abre. O bloco procedural e dinâmico preserva sua ordem. `foreground` é composto após efeitos e marcadores e pode ocultá-los. O HUD é desenhado depois e seu fundo é parcialmente translúcido. O mapa ampliado mantém a ordem anterior. Não há ordenação por Y.

Camadas ocultas ou de opacidade zero são ignoradas. Para outras, `save` e `restore` cercam a alteração de `globalAlpha` em `try/finally`. Um teste simula falha de `drawImage` e confirma a restauração de alpha, transformação e modo de composição. O Canvas continua em 960 × 576, com `imageSmoothingEnabled=false` e escala CSS anterior.

### Validação executada

A referência em `dae6a5d` passou com 66 testes Node, 27 Python e 73 Chrome, além de oito inicializações e integração Tiled. A execução final passou com **66 Node, 27 Python e 81 Chrome**, total de **174 aprovações, zero falhas e zero bloqueios**, além das oito inicializações. As suítes Node incluem `tests/graphic-layers.test.js`. O Tiled 1.12.2 exportou o oficial e os dois tilesets e reimportou terreno e física com zero divergências.

`tests/fixtures/game-004c-baseline.js` conserva o renderizador anterior. Seu objeto Git é `1d829760165eec1e15e28b3b12c6442fd4e9cd2f`, igual ao de `dae6a5d:game.js`. O teste executa ambos em iframes isolados com armazenamento em memória e quadros controlados. SHA-256 dos pixels RGBA coincidiu em inicialização, movimento, combate, portão fechado, PEM ativo, portão aberto, HUD e mapa ampliado. O quadro inicial nesta execução resultou em `294e094bd94731b3a5d69d274dd086a55a64b73375ba325099f5fda1ba4bb04f`. A comparação calcula ambos no mesmo navegador, sem depender desse hash em outros ambientes.

Os testes de Canvas usam um atlas sintético somente em memória. Confirmam ordem de `details` e `structures`, personagem sobre as camadas inferiores, `foreground` sobre personagem, HUD acima do mundo, distinção entre `null` e tile 0, opacidade parcial e ausência de desenho nas camadas ocultas e transparentes. As oito posições de câmera incluem deslocamento horizontal, vertical, diagonal, posição fracionária e quatro cantos. A instrumentação verifica os quatro tiles na mesma célula e rejeita chamadas totalmente fora do recorte. Os testes também verificam que as camadas não alteram máscara ou movimento. Os testes anteriores cobrem Collision visível sem desenho, alterações físicas isoladas, portão fechado, PEM ativo, expirado e aberto e exceção do interruptor.

A campanha foi percorrida novamente, sem teletransporte no roteiro. Foram 833 quadros de caminhada, fases 0 a 4, inimigos 0, 2, 3 e 4 derrotados e vida final 3. O save v1 foi restaurado nas fases 3 e 4 em armazenamento temporário.

### Medição controlada

No Chrome headless local, 30 renderizações por cenário usaram a mesma câmera fracionária, canvas 960 × 576 e atlas sintético. A instrumentação conta leituras de células com proxies e chamadas de tiles. As médias aproximadas abaixo medem `render` completo, incluindo objetos, HUD e custo dos proxies. Não são garantias de FPS.

| Cenário | Células por quadro | Chamadas de tiles por quadro | Média observada |
| --- | ---: | ---: | ---: |
| Uma camada visível | 570 | 570 | 2,21 ms |
| Quatro camadas preenchidas | 2.280 | 2.280 | 6,81 ms |
| Três adicionais ocultas | 570 | 570 | 1,61 ms |
| Três adicionais vazias e visíveis | 2.280 | 570 | 2,55 ms |

O relógio virtual da suíte reporta tempo zero. Os tempos da tabela foram medidos em outra execução local com relógio real. O número de quadros e a instrumentação limitam a precisão.

### Integridade e pendências

`game.js` teve alterações restritas à composição e ao recorte. Adaptador, física, mapas, tilesets, sprites e interface foram preservados. Os hashes dos demais grupos protegidos coincidiram com a referência anterior. O mapa oficial e a referência histórica conservaram os hashes `0e64932b4db78f118eacd6bd7c8b716f46f44914e80e185c551b55f87a5c1a86` e `3200fda971479d5583b8953a445775caaca75727de20fcb82123a31bf3e18425`.

A 004-D ainda deve ampliar as ferramentas para comparar matrizes e metadados de todas as camadas na exportação e reimportação Tiled. A integração atual comprova somente terreno e física. Minimapa e mapa ampliado continuam usando `map.tiles`. A profundidade fixa de `foreground` pode ocultar marcadores e efeitos, e a solução por posição Y continua planejada para a 006. DEF-001, DEF-002 e DEF-003 permanecem abertos. Não houve inspeção visual manual no Tiled.

## Implementação 004-D — integração operacional multicamadas

O leitor `tools/read-map.js` continua usando `BlackoutMaps.load` e `loadTerrain` com transporte local restrito. Além de `tiles`, `collision`, formato e `logicalGid`, retorna `graphicLayers` com nome, ordem canônica, dimensões, visibilidade, opacidade, chave do tileset e matriz normalizados pelo adaptador. O leitor acrescenta IDs e propriedades Tiled do mapa e das camadas para verificar sua preservação. Retorna também `collisionLayer` com nome, ID, propriedades, dimensões, visibilidade, opacidade e identidade do tileset. `Collision` permanece independente e não integra a coleção gráfica. A visibilidade da camada física é metadado de editor e não muda a máscara.

`compare_full` em `tools/validate_map.py` compara ordem e presença, metadados por camada, todas as células gráficas e a matriz física. Informa categoria, coordenadas e valores esperados e encontrados. Exibe até dez exemplos por categoria, preservando a contagem total e os totais por camada. `null` e índice local 0 são distintos. Erros estruturais são rejeitados pelo adaptador antes da comparação. Comparações internas normalizadas não exigem igualdade textual de JSON nem `firstgid` numérico idêntico. Referências externas continuam restritas. A opacidade é comparada numericamente sem tolerância arbitrária. No ensaio, o Tiled 1.12.2 preservou exatamente 0 e 0,5.

Exemplo real de divergência entre dois mapas válidos.

```text
Camada details: gráfica, divergencias=1
  (10,12): esperado=null; encontrado=0
Camada details: total=1
Total geral de divergências=1
```

### Operações

```powershell
# Verificação individual, sem exigir igualdade com o legado
.\scripts\validate-lumen.ps1

# Comparação histórica da migração inicial
.\scripts\validate-lumen.ps1 -Compare

# Exporta em pasta temporária, reimporta e compara todas as camadas
.\scripts\test-integration.ps1

# Validar e exercitar um mundo experimental com os mesmos recursos locais
.\scripts\validate-lumen.ps1 -World $demo
.\scripts\test-integration.ps1 -World $demo

# Comparar uma reimportação já organizada com lumen.tmj e recursos vizinhos
.\.venv\Scripts\python.exe -X utf8 tools/validate_map.py --roundtrip $reimportado --source $original
```

O primeiro comando valida estrutura e física independentemente da equivalência histórica. A comparação histórica mantém seus valores apenas como referência da migração. O round trip compara o original indicado, ou o oficial por padrão, com `lumen.tmj` no diretório reimportado. `--source` exige `--roundtrip`. O script de integração aceita `-World`, preserva o comportamento padrão, exporta cópias e reimporta ambos os TSJs e imagens. Os processos PowerShell usam saída UTF-8 localmente. `export-lumen.ps1 -World $demo` também exporta ao lado da cópia, recusa destino existente e nunca substitui o mapa.

### Procedimento de edição

1. Abra com `.\scripts\open-lumen.ps1` e identifique `terrain` e `Collision`.
2. Se necessário, adicione camadas `details`, `structures` e `foreground` como tile layers nessa ordem, antes de `Collision`. O uso delas é opcional.
3. Use `lumen.tsj` para a arte. Edite cada camada gráfica com as demais protegidas. Células vazias das adicionais são permitidas.
4. Proteja `Collision` durante edição artística. Para editar a física separadamente, selecione `collision.tsj`, pinte bloqueios ou apague para liberar e mantenha a camada ao final.
5. Configure visibilidade e opacidade de 0 a 1 para camadas opcionais. Oculte Collision ao salvar. Salve e execute a validação individual e a integração temporária acima.
6. Execute o jogo pelo servidor local descrito no [guia Tiled](TILED_INTEGRATION.md). Em caso de erro, leia a camada e coordenada informadas, verifique ordem, dimensões, GIDs e caminhos e valide novamente.

### Inspeção manual de exemplo temporário

O utilitário cria somente o arquivo solicitado e usa criação exclusiva. O diretório deve conter as dependências necessárias, ao lado do destino.

```powershell
$demo = Join-Path ([IO.Path]::GetTempPath()) ('blackout-demo-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $demo -ErrorAction Stop | Out-Null
foreach ($nome in @('lumen_map.json','lumen.tsj','collision.tsj','tileset.png','collision.png')) {
    Copy-Item -LiteralPath (Join-Path 'assets/world' $nome) -Destination $demo
}
node scripts/create-multilayer-example.js (Join-Path $demo 'lumen.tmj')
.\scripts\validate-lumen.ps1 -World $demo
.\scripts\test-integration.ps1 -World $demo
& (Join-Path $env:ProgramFiles 'Tiled\tiled.exe') (Join-Path $demo 'lumen.tmj')
```

No editor, verifique a ordem, alternância de visibilidade, opacidade, células vazias, sobreposição e separação de Collision. O exemplo tem `details` com opacidade 0, `structures` oculta com opacidade 0,5 e `foreground` visível com opacidade 0,5. Contém células preenchidas e vazias, primeiro tile local 0, `firstgid` visual 17 e físico 72. O diretório é escolhido explicitamente e não é fonte oficial.

### Resultados efetivos

A referência passou com 66 Node, 27 Python e 81 Chrome, total de 174, mais oito inicializações. A execução final passou com **66 Node, 33 Python e 82 Chrome**, total de **181 aprovações, zero falhas e zero bloqueios**, mais as oito inicializações. Os seis novos testes Python verificam matrizes, metadados, presença, resumo, equivalência com `firstgid` alterado, rejeições, CLI e proteção contra sobrescrita. O teste anterior de visibilidade física foi adaptado para verificar que a máscara não muda e que o metadado muda. Os testes de Chrome mantiveram os oito quadros equivalentes entre renderizadores e executaram a campanha de 833 quadros e os saves v1 nas fases 3 e 4.

O Tiled 1.12.2 exportou o exemplo com todas as camadas em 48.698 bytes, além dos dois TSJs. Na reimportação, todas as matrizes e metadados comparados apresentaram zero divergências. O teste usou uma pasta temporária, preservou os seis hashes de entrada e a removeu. Os campos presentes no contrato normalizado são comparados; propriedades Tiled arbitrárias que o adaptador não expõe não fazem parte dessa comparação.

O teste do Chrome confirmou 704 leituras do terreno no minimapa, 2.816 leituras adicionais no mapa ampliado e o marcador preservado ao variar as camadas opcionais e o estado do portão. Foi identificada uma limitação preexistente em `game.js:render`: a chamada a `px` para cada célula do mapa ampliado fornece três argumentos, mas `px` exige cinco. Assim a grade não é desenhada e o fundo translúcido deixa o mundo aparecer. A mudança das camadas pode alterar a aparência desse fundo. Na 004-D, o comportamento anterior foi preservado e ainda não havia inspeção manual confirmada. A 004-E corrigiu a grade e registra o relato da inspeção abaixo. O minimapa mantém suas células e marcador.

A cópia de referência `tests/fixtures/game-004c-baseline.js` corresponde ao objeto `dae6a5d:game.js`. O renderizador, o adaptador, a física e os mapas foram preservados. DEF-001, DEF-002 e DEF-003 permanecem abertos. `foreground` pode cobrir efeitos e marcadores, e a ordenação por Y permanece fora do escopo. A 004-E deverá auditar a integração e tratar a ressalva do mapa ampliado antes da aprovação do encerramento.

## Implementação 004-E — encerramento e correção do mapa ampliado

O DEF-004 descrito na seção histórica da 004-D foi corrigido em `render`. A chamada a `px` agora fornece largura e altura `z=7`. O teste reproduziu zero células antes da correção e 2.816 depois, verificando coordenadas, cores, marcador, objetivo e controles. Os sete quadros de referência sem mapa ampliado permaneceram idênticos. Na imagem ampliada, 137.834 pixels mudaram dentro da grade e nenhum fora.

A execução final passou com 66 Node, 33 Python e 83 Chrome, total de 182 aprovações e zero falhas ou bloqueios, além de oito inicializações. O round trip multicamadas pelo Tiled e a campanha com save v1 passaram. A grade usa somente terrain e permaneceu igual com alterações nas camadas opcionais e na condição do portão.

Conforme relato do usuário, a inspeção manual no Tiled 1.12.2 examinou quatro capturas e confirmou abertura, ordem e composição das cinco camadas, tilesets, grade, visibilidade de Collision e opacidade de details em 50% e 100%. A opacidade de 0% foi coberta por testes automatizados, sem demonstração nas capturas. O usuário informou que foi orientado a fechar o exemplo sem salvar. O [encerramento](ENCERRAMENTO_IMPLEMENTACAO_004.md) diferencia essa inspeção das verificações automatizadas e registra o backlog e a preparação da 005.
