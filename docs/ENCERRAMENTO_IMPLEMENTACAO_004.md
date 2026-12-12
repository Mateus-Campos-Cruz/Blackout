# Encerramento da implementação 004

## 1. Objetivo original

Preparar e integrar quatro camadas gráficas no Canvas 2D, preservando a física independente, os mapas históricos, a campanha e o fluxo Tiled.

## 2. Etapas 004-A a 004-E

A 004-A diagnosticou o renderizador e definiu o contrato. A 004-B implementou a interpretação no adaptador. A 004-C adicionou a composição no Canvas. A 004-D integrou validação e comparação operacional. A 004-E corrigiu o DEF-004, auditou o conjunto e consolidou este registro.

## 3. Arquitetura anterior

O Canvas desenhava uma matriz visual `map.tiles` em `drawWorld`. A física vinha de `map.collision`. O mapa ampliado percorria o terreno, mas uma chamada incompleta a `px` impedia o desenho da grade.

## 4. Arquitetura definitiva

O adaptador normaliza `map.graphicLayers`. O renderizador usa esses descritores e uma imagem de atlas. O modelo físico permanece em `collision.js`. HUD, minimapa e mapa ampliado permanecem sobre a composição do mundo.

## 5. Contrato das camadas

`terrain` é obrigatória. `details`, `structures` e `foreground` são opcionais e seguem essa ordem. `Collision` fica ao final e é obrigatória no oficial. Nomes, ordem, IDs, dimensões e referências são validados. O mapa oficial permanece com as camadas que já possuía.

## 6. Representação interna

Os descritores gráficos têm `name`, `order`, `width`, `height`, `visible`, `opacity`, `tileset` e `tiles`. `map.tiles` é a mesma matriz do descritor `terrain`. A coleção e os descritores são congelados, as matrizes gráficas são cópias mutáveis dos dados de entrada. `map.collision` é máscara booleana independente.

## 7. Ordem gráfica

`terrain → details → structures → bloco procedural e dinâmico → foreground → HUD e minimapa → mapa ampliado`. Collision não é desenhada. O bloco anterior mantém sua ordem interna. `foreground` pode cobrir efeitos e marcadores, conforme VIS-001.

## 8. Células vazias

Nas camadas opcionais, GID Tiled 0 vira `null`, que não é desenhado. Um GID igual ao primeiro GID visual vira índice local 0 e é desenhado. `terrain` continua exigindo preenchimento. GIDs inválidos, transformados ou do tileset físico são rejeitados.

## 9. Visibilidade e opacidade

Camadas gráficas opcionais aceitam visibilidade booleana e opacidade finita entre 0 e 1. Ocultas e com opacidade zero não geram chamadas de tile. `drawGraphicLayer` preserva estado do Canvas com `save` e `restore` em `try/finally`. A visibilidade de Collision é apenas metadado de edição.

## 10. Câmera e recorte

O canvas interno permanece 960 × 576 com tiles de 32 px e smoothing desabilitado. `drawWorld` aplica a mesma transformação de câmera às camadas e usa limites do retângulo visível, derivados da translação arredondada. Testes cobrem deslocamentos, cantos, bordas e câmera fracionária.

## 11. Independência física

A máscara oficial deriva exclusivamente de Collision. Arte, visibilidade e opacidade não a alteram. O portão conserva estado dinâmico e o laser mantém a exceção do interruptor sob PEM. Os modos históricos são explícitos e o oficial recusa ausência de Collision.

## 12. Validação operacional

O leitor local usa o adaptador real e expõe as camadas normalizadas, IDs e propriedades. A validação individual não exige igualdade com o legado. O gerador usa criação exclusiva e não sobrescreve arquivos. Caminhos e recursos permanecem sujeitos às restrições do adaptador.

## 13. Exportação e reimportação

O Tiled 1.12.2 exportou um mapa temporário com as cinco camadas, células vazias e preenchidas, camadas ocultas, opacidade parcial, propriedades e firstgids visual 17 e físico 72. O mapa exportado teve 48.698 bytes. Na reimportação, todas as matrizes e metadados comparados tiveram zero divergências. Os seis arquivos de entrada preservaram seus hashes.

## 14. Comparação semântica

`compare_full` verifica ordem e presença, IDs, propriedades, dimensões, visibilidade, opacidade, tileset, células gráficas e físicas. Diferenças textuais de JSON e firstgids equivalentes não produzem divergência. `null` e 0 são distintos. São apresentados totais completos e até dez exemplos por categoria.

## 15. Fluxo Tiled

Use `.\scripts\open-lumen.ps1`, edite as camadas gráficas com Collision protegida, mantenha Collision ao final e edite a física separadamente. Execute `.\scripts\validate-lumen.ps1` e `.\scripts\test-integration.ps1`. O [procedimento completo e o gerador de exemplo](ARQUITETURA_GRAFICA_004.md#implementação-004-d--integração-operacional-multicamadas) usam destino explícito e sem sobrescrita.

Conforme relato do usuário, quatro capturas da inspeção manual no Tiled 1.12.2 confirmaram abertura, ordem das cinco camadas, tilesets, orientação ortogonal, mapa 64 × 44, grade 32 × 32, alternância e sobreposição de Collision, opacidade de details em 50% e 100%, ativação de structures e composição visual. O usuário informou que a inspeção foi suficiente e foi orientado a fechar sem salvar. A opacidade 0% foi coberta por testes automatizados e não demonstrada nas capturas. Este relato da inspeção é distinto da exportação automatizada e dos testes Canvas.

## 16. Resultados dos testes

Nesta etapa, a referência antes da correção teve 66 testes Node, 33 Python e 82 Chrome, total de 181 aprovados, e oito verificações complementares. A execução final teve 66 Node, 33 Python e 83 Chrome, total de **182 aprovados, zero reprovados e zero bloqueados**, além das oito inicializações. Integração Tiled, migração histórica e comparação multicamadas passaram. A missão completa percorreu 833 quadros de caminhada, fases 0 a 4, inimigos 0, 2, 3 e 4 derrotados e vida final 3. O save v1 anterior e as fases 3 e 4 foram restaurados em memória.

## 17. Correção do DEF-004

**Corrigido e testado.** `px(x,y,w,h,c)` exigia cinco argumentos. Em `render`, a célula do mapa ampliado passava apenas posição e cor. A mesma chamada já existia em `dae6a5d`. O teste anterior à correção falhou com zero células desenhadas. A correção acrescenta `z,z` à chamada. O teste posterior registrou 2.816 retângulos de 7 × 7, coordenadas e cinco cores corretas, marcador, objetivo, abertura e fechamento pela tecla M, mantendo a fase. A grade usa somente terrain e não muda quando as camadas opcionais ou o estado do portão são alterados.

## 18. Comparações visuais

O arquivo `tests/fixtures/game-004c-baseline.js` corresponde ao objeto Git `1d829760165eec1e15e28b3b12c6442fd4e9cd2f` de `dae6a5d:game.js`. Antes da correção, os oito quadros controlados coincidiram. Depois, inicialização, movimento, combate, portão fechado, PEM, portão aberto e HUD continuaram idênticos. No mapa ampliado, 137.834 pixels diferiram dentro da área da grade e zero fora. Essa diferença é a correção intencional. O teste executa ambos os renderizadores no mesmo navegador. Não foram salvas capturas nesta etapa.

## 19. Desempenho

As medições locais da 004-C usaram 30 quadros, atlas sintético e instrumentação. Foram 2,21 ms com uma camada, 6,81 ms com quatro preenchidas, 1,61 ms com adicionais ocultas e 2,55 ms com adicionais vazias. São médias de `render` completo com proxies e não garantem FPS em outros equipamentos. Nenhuma otimização nova foi introduzida.

## 20. Backlog técnico

| Item | Estado |
| --- | --- |
| DEF-001 | Aberto. Colisão discreta de projéteis em quinas, prioridade média |
| DEF-002 | Aberto. Amostragem do laser em interseções curtas, prioridade média |
| DEF-003 | Aberto. Trajetória intermediária da separação de drones, prioridade baixa |
| DEF-004 | Corrigido. Grade do mapa ampliado, prioridade média |
| VIS-001 | Aberto. Foreground pode ocultar efeitos e marcadores |
| PERF-001 | Aberto. Medir com assets definitivos e dispositivos móveis |

Os casos físicos anteriores estão registrados em [limitações da 003-D2](TILED_INTEGRATION.md#limitações-preexistentes-reproduzidas).

## 21. Limitações restantes

Há somente um atlas gráfico. Não há ordenação por Y, grupos, transformações de tiles, mapas infinitos ou múltiplos tilesets gráficos. O minimapa e o ampliado usam apenas `terrain` e não atualizam graficamente o tile do portão nesses mapas. As propriedades Tiled que o leitor normaliza são comparadas, mas não há suporte a recursos que o adaptador rejeita.

## 22. Procedimento de recuperação

Preserve as edições locais e seus arquivos pessoais. Use `dae6a5d` como referência anterior às etapas locais e compare em cópia separada. O [plano de recuperação de Lúmen](PLANO_PROMOCAO_LUMEN.md#10-procedimento-de-recuperação) documenta cópia isolada com `git archive`. Não substitua o trabalho do usuário. O fechamento da 003 está em `b5e28a4`.

## 23. Preparação para a implementação 005

`loadWorld` valida um tileset visual e um lógico. `validateTileset` exige 14 peças de 32 px em uma linha e uma imagem específica. `convertLayers` subtrai o `firstgid` visual e usa a mesma chave `lumen` nos descritores. `boot` carrega uma `imageUrl` em `assets` e associa a `tilesImage`. `drawGraphicLayer` usa `id*T` como coordenada de origem em um único atlas.

Para futuros tilesets de terreno, detalhes, construções, coberturas e objetos, será necessário definir faixas GID sem sobreposição, resolver o atlas e índice por célula, carregar e validar múltiplas imagens e preservar células vazias e Collision. Avaliar `inspectStructure`, `validateTileset`, `convertLayers`, `loadWorld`, `boot`, `drawGraphicLayer`, leitor, comparador, exportação e testes. Testar firstgids alternativos, intervalos inválidos, recursos ausentes, mapas antigos, imagens, desenho e física. A 005 não foi iniciada.

## 24. Critérios de encerramento

**Aprovada.** O DEF-004 foi reproduzido antes e verificado depois. As diferenças visuais ficaram na grade pretendida. A arquitetura multicamadas, física, campanha, save e operações automatizadas passaram. A inspeção manual foi relatada pelo usuário conforme a seção 15. Os arquivos técnicos estão identificados para revisão e versionamento futuro.
