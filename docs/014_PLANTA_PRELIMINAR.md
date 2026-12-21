# Implementação 014 — planta integrada das Docas de Ferrugem

**Estado:** mapa Tiled integrado e percurso validado em Chrome. A aprovação estética final continua com o diretor.

## Composição de referência

A planta acompanha a composição nativa DOC-T01: armazéns no extremo norte, pátios de contêineres e trilhos no plano médio, corredor de transferência e cais ao sul. A água ocupa as linhas 37–43. A chegada de Lúmen fica no sudoeste, em `(6,30)`, junto ao checkpoint. A distribuição preserva duas rotas em torno dos grupos de carga.

![Captura real de chegada nas Docas](014-capturas/014-docks-entry.png)

![Captura real dos armazéns e contêineres](014-capturas/014-docks-warehouses.png)

As capturas foram feitas do Canvas em Chrome real. A prancha vetorial [014-planta-composicao-preliminar.svg](014-planta-composicao-preliminar.svg) marca as faixas de navegação e as zonas do mapa; não substitui a captura jogável.

## Planta Tiled

Mapa finito de 64 × 44, grade ortogonal 32 × 32. A máscara física fica na camada `Collision` e usa o tileset comum `collision.tsj`.

| Zona | Células | Uso |
| --- | --- | --- |
| Chegada e checkpoint | `(6,30)` e `(10,30)` | Entrada de Lúmen, retorno e ponto de salvamento |
| Armazéns | `(4,4)` a `(10,8)`, `(23,4)` a `(28,7)`, `(42,4)` a `(46,7)` | Três composições nativas com âncora de base e ordenação dinâmica |
| Pátio oeste | `(5,13)` a `(14,20)` | Contêineres e rota lateral |
| Pátio central | `(25,16)` a `(44,23)` | Cobertura, trilho transversal e passagem entre grupos |
| Terminal logístico | `(45,27)` | Registros incompletos; fonte de pista, sem recuperação do manifesto |
| Cais | `(5,32)` a `(14,36)`, `(25,32)` a `(34,36)`, `(48,32)` a `(59,36)` | Três plataformas separadas por água |
| Água | `(0,37)` a `(63,43)` | Borda portuária, quatro frames de animação |
| Acesso operacional reservado | retângulo `(51,8)` a `(61,16)` | Perímetro sólido para a etapa futura; sem chefe ou gatilho de combate |

Os trilhos são uma camada visual de infraestrutura; não substituem caminhos livres nem a colisão dos personagens. Contêineres bloqueiam as células de sua ocupação. A área reservada tem perímetro desenhado e bloqueado; o ponto de observação fica fora da cerca.

## DOC-T01 e metadados

O pacote `art/lumen/DOC-T01` v1.1 foi conferido contra os 439 itens do manifesto: sem arquivos ausentes, não listados ou com hash divergente. Nove atlas de runtime foram copiados sem edição para `assets/world/docks/`. A integração usa terreno, água, contêineres, portas, módulos de armazém, equipamentos, trilhos/cercas, props narrativos e fixações portuárias.

Os três sprites nativos de edifícios usam as âncoras `armazem_portuario [112,159]`, `deposito_logistico [96,127]` e `escritorio_operacoes [80,127]`. Eles são desenhados por entidades com profundidade dinâmica. O atlas D tem 52 IDs narrativos, mas sua grade 8 × 7 oferece 56 GIDs ao Tiled; as quatro células finais permanecem transparentes e sem uso. GIDs posteriores foram ajustados para evitar a colisão de faixas identificada no round trip.

A água usa `DOC-WATER-01`, quatro frames de 32 × 32 a cada 210 ms (ciclo de 840 ms), respeitando movimento reduzido. Um contêiner refrigerado usa sua máscara emissiva e regra de luz local DOC-T01; intensidade e cor seguem os metadados do pacote. Os valores de emissores são integrados como configuração de jogo e podem receber ajuste do diretor.

## Ligação com Lúmen e campanha

A 013 aprovada está versionada no histórico em `9124897e612ce40f20f12f46eddaa0f942d8ef3f`. Quando Lúmen conclui a investigação, um portal é acrescentado ao contexto em runtime no ponto de saída existente. Isso mantém `assets/world/lumen.tmj`, Collision e os arquivos de conexão anteriores sem edição. A porta de retorno nas Docas usa a chegada existente `retorno_oficina`.

A campanha continua usando `blackout_campaign_012_v1`. O save preserva posição, estado local, Robot, Registro 19-A, pistas da campanha e exploração das Docas. A retomada inter-regional não repete o prólogo. Foi corrigida a restauração de `gateOpen`: ao abrir diretamente um save cujo mapa ativo é outro, o estado salvo de Lúmen é restaurado antes de ativar o destino.

## Limite narrativo desta etapa

O jogador encontra marcas de movimentação e registros de carga incompletos. O terminal público não entrega o manifesto. A Bíblia coloca a recuperação do manifesto depois do confronto com Guindaste-9; como a 014 proíbe implementar esse chefe, a área de registro fica protegida e o documento não é antecipado. A região abre para exploração e retorno a Lúmen, sem criar Guindaste-9, combate provisório ou mapa das Docas posterior.

## Validação

- `node tests/docks_014.test.js`: carregamento dos atlas, composições, emissivo, animação, Collision, rotas, perímetro fechado, retorno e ausência de chefe aprovados.
- `python -X utf8 tests/roundtrip_docks_014.py`: dois ciclos reais pelo Tiled CLI, sem alteração de dimensões, camadas, GIDs, tilesets, posições ou entidades.
- `python -X utf8 tests/rehearse_prologue.py docs/014-capturas`: **6 passaram, 0 falharam** em Chrome real; inclui prólogo e regressão 013, transição, exploração, pistas, save/continue e retorno.
- As capturas `014-docks-entry.png`, `014-docks-warehouses.png` e `014-docks-clues.png` são imagens reais do Canvas geradas na execução Chrome. `metrics.json` e `results.txt` guardam resultados e diagnóstico.
- `node --check` passou em `world-maps.js`, `world-session.js`, `campaign-session.js`, `game.js` e nos novos testes JavaScript.

Não foi feita validação em aparelho físico. A avaliação manual de arte permanece pendente.
