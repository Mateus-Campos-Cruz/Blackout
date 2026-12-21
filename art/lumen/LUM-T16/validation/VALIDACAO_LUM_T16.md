# VALIDAÇÃO LUM-T16 — BLACKOUT v1.0
**Data:** 20/12/2026 (America/Sao_Paulo)  
**Resultado:** verificações de recursos aprovadas localmente. Integração e aprovação artística pendentes.

## 1. Inventário técnico
8 NPCs; 8 spritesheets 512 × 320; células 64 × 80; 4 direções, 2 idle + 4 walk + 2 talk por direção. Total: 256 quadros individuais extraídos dos atlas e 8 retratos de 96 × 96. Total de 272 PNGs de runtime. Prévias separadas.

## 2. Referências e escala
A árvore main consultada em leitura no repositório `Mateus-Campos-Cruz/Blackout` é `b5838a4424c292802258d497f575f8f842d2de67`.
Os 12 PNGs de Matteo (idle e 2 walk por direção) foram recuperados e inspecionados. Todos 64 × 80 RGBA. Caixas visíveis de Matteo idle:
- mateus_down_idle: XYXY exclusivo [13, 10, 53, 72], 40×62 px.
- mateus_up_idle: XYXY exclusivo [14, 13, 53, 70], 39×57 px.
- mateus_left_idle: XYXY exclusivo [13, 16, 51, 73], 38×57 px.
- mateus_right_idle: XYXY exclusivo [16, 13, 53, 71], 37×58 px.

O código renderiza idle/walk com 64 × 80 px; por outro lado usa offset de base pl.y+22 no drawImage. Esse offset de código não deve ser confundido com o pivô de apoio da nova arte. O comparativo foi produzido a partir do sprite original, alinhado pela última linha visível, sem redimensionamento de runtime.

Maia: `game.js` usa quatro tons (#673d6c, #df9c79, #2b1c3d, #8e64b8) no placeholder e a evidência 007C confirma a representação simples. Não foi localizado um spritesheet dedicado a Maia na árvore consultada. Os quatro tons foram preservados e a nova fisionomia, corte de cabelo e detalhes são uma proposta não canônica. Não foi definido nenhum nome próprio dos outros arquétipos. Não há sprites de Matteo, Íon ou Bruny adicionados a runtime.

### Medidas verificadas nos 32 frames de cada NPC
| NPC | Largura visível (px) | Altura visível (px) | Caixa total XYXY exclusiva | Âncora |
|---|---:|---:|---|---|
| NPC-01 | 36–42 | 62–65 | [10, 8, 55, 73] | (32,73) |
| NPC-02 | 39–44 | 65–67 | [9, 6, 56, 73] | (32,73) |
| NPC-03 | 37–43 | 61–68 | [10, 5, 55, 73] | (32,73) |
| NPC-04 | 34–42 | 58–61 | [10, 12, 55, 73] | (32,73) |
| NPC-05 | 34–49 | 56–59 | [7, 14, 58, 73] | (32,73) |
| NPC-06 | 33–42 | 63–66 | [10, 7, 55, 73] | (32,73) |
| NPC-07 | 43–47 | 63–65 | [8, 8, 57, 73] | (32,73) |
| NPC-08 | 37–41 | 63–65 | [10, 8, 55, 73] | (32,73) |

## 3. Verificações executadas
| Requisito | Evidência real |
|---|---|
| Dimensões e inventário | 8/8 atlas, 256/256 quadros e 8/8 retratos nas dimensões solicitadas e sem margem/espaçamento. |
| PNG e transparência | 296 PNGs (incl. APNG e prévias), 301 quadros decodificados; todos RGBA. Nos 272 PNGs de runtime, alfa dos quadros/retratos é binário e há transparência real. |
| Recortes | 256/256 iguais pixel a pixel ao atlas e coordenadas de registro conferidas. |
| Continuidade | 96 sequências, quadros distintos dentro de cada ciclo e 256 transições avaliadas, incluindo fechamento do loop. |
| Orientações | 32 conjuntos conforme ordem sul-oeste-leste-norte; 64/64 pares oeste/leste demonstraram que não são raster espelhado. Geometrias próprias, acessórios físicos tratados por direção. |
| Âncoras | 256/256 com contato opaco na linha y=72, nenhuma opacidade abaixo e pivô local (32,73). Ocupações sugeridas dentro da célula e coerentes com JSONs. |
| Animações demonstrativas | 3 APNGs com tempos exatos e 256/256 sobreposições ampliadas por duplicação de pixels conferidas; GIFs extras com duração walk arredondada para 130 ms pelo formato. |
| Sprite/retrato | 8 pares inspecionados visualmente; igualdade de rampas de pele, vestuário e cabelo/capacete em ao menos 2 cores exatas por grupo. |
| Proporções e arte | Inspeção dos sheets em tamanho nativo e 2× nearest, pranchas e escala comparativa; variação real de largura/altura, vestuário e silhueta. 158 cores RGB visíveis no novo conjunto (incl. retratos), selecionadas como expansão compatível artisticamente, não igualdade exata com toda a paleta de Matteo. |
| Fonte das cenas | 35 checagens de blob Git incluindo sprites, código, evidência Maia, mapa e tilesets utilizados; 6 pontos de teste em células livres no mapa de origem. Interiores T14 checados por SHA. |
| Pacotes prévios | 20 atlas T12/T13/T14 comparados byte a byte com os ZIPs anteriores. |
| JSONs | 9 JSONs, incluindo métricas, válidos, IDs únicos, recortes, duração e vínculos conferidos. |
| ZIP e SHA | 313 entradas SHA-256 conferidas contra os bytes do ZIP; CRC de todos os membros aprovado. |

### Continuidade — métrica objetiva complementar
IoU da máscara alfa de cada par de quadros consecutivos (incl. volta do último ao primeiro): interseção / união. Critério local de sanidade: IoU ≥ 0,80. Esta métrica não substitui avaliação humana do movimento.
| Animação | Transições | IoU mínimo | IoU médio |
|---|---:|---:|---:|
| idle | 64 | 0.9346 | 0.9428 |
| walk | 128 | 0.8719 | 0.9000 |
| talk | 64 | 0.9566 | 0.9730 |

A caminhada utiliza alternância de apoio, passagem e discreta oscilação da parte superior; idle alterna respiração/piscar; talk movimenta a mão e mantém apoio dos pés. Os quatro perfis foram desenhados por regras de geometria em pixels nativos, não por transformação de um sprite único. As diferenças de corpo, roupa e cabelo são deliberadas, sem atribuir características canônicas aos NPCs não narrativos.

## 4. Cenas
- Rua 9: reprodução estática de camadas terrain, structures, details e foreground do mapa original `lumen_artistic.tmj` e objetos com GID estático, usando os PNGs do próprio repositório. Recorte e hashes constam em `ORIGEM_CENAS_LUM_T16.json`. A posição da Maia segue a entidade NPC da referência; outras posições são sugestões visuais. Apenas a célula do ponto de apoio de cada colocação foi conferida como livre; não é teste de colisão ou caminhada.
- Mercado e loja de eletrônicos: sobreposições de NPCs nas composições reais T14, com sombreado de contato exclusivamente na prévia. São propostas artísticas, não plantas canônicas ou capturas do Canvas.
- Render estático não reproduz luz dinâmica, HUD, scripts de correção do cenário, objetos procedurais não-GID ou execução do mapa definitivo. Não confundir com um screenshot de gameplay.

## 5. Diferenças e decisões artísticas
As proporções seguem a grade existente, mas alguns moradores são visivelmente mais altos, mais baixos ou mais largos conforme roupa, penteado e ergonomia proposta. O diretor deve avaliar a compatibilidade estética com o protagonista mais saturado, principalmente Maia. O earpiece do técnico e bolsa dos residentes foram desenhados por orientação; não há símbolo político, uniforme militar, novas biografias ou conteúdo de franquias externas. Retratos reinterpretam os mesmos traços e paletas em 96 px, não são o sprite ampliado.

## 6. Pendências explícitas
Não se executou o motor Canvas, Tiled, importação do NPC, teste de caminho, controle de animação real, diálogos, rotinas, colisão dinâmica, iluminação real ou desempenho em hardware. Não se declarou aprovação de identidade de Maia nem de qualquer NPC. Pasta approved vazia. Nenhum código, mapa, cânone ou pacote anterior alterado. Nenhum pacote posterior desenvolvido.

## 7. Integridade
SHA256SUMS.txt cobre cada arquivo real do pacote exceto o próprio manifesto. Verificadas 313 entradas SHA-256 diretamente do ZIP e CRC de todos os membros. A pasta approved/ foi incluída explicitamente e permanece vazia. Os valores numéricos em VALIDATION_METRICS_LUM_T16.json são resultados de testes reais locais.
