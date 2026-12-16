# ART-001 — Validação técnica independente do LUM-T01

**Classificação: TECNICAMENTE APROVADO COM RESSALVAS.** O atlas e os 16 recortes atendem às verificações de arquivo, pixels e transparência. O material é adequado estruturalmente para futura integração, condicionada às etapas operacionais e à aprovação artística humana. O arquivo conceitual de origem citado no LEIA-ME não está presente em `originals`, e este pacote ainda não foi importado no Tiled nem renderizado no jogo nesta auditoria.

Repositório auditado: `C:\Mateus\Blackout`, branch `main`, commit `123cea4`. Escopo somente leitura das imagens e criação deste relatório. A palavra “approved” na estrutura não substitui aprovação artística.

## Método e inventário

Executadas leituras reais com Python 3.11 e Pillow 12.2.0 instalado no Python do sistema; a `.venv` não possui Pillow. Para cada PNG foram executados `Image.verify()`, reabertura e `load()` integral. Pixels RGBA, recortes, canais alfa, bordas e ampliações foram comparados em memória. Os SHA-256 foram calculados sobre os bytes originais. As prévias do atlas, cantos, repetição e cena foram inspecionadas visualmente. Nenhum recurso foi regenerado.

Existem **23 arquivos**: um atlas, 16 tiles individuais, cinco prévias/demonstrações e um LEIA-ME. `originals/` está vazia; `approved/` contém somente `LEIA-ME.txt`. O LEIA-ME menciona um atlas conceitual original de 1254 × 1254, mas esse arquivo não foi encontrado no pacote; por isso sua origem, dimensões e relação visual com a entrega não puderam ser verificadas. A falta não invalida os PNGs entregues, mas limita a rastreabilidade. Não há imagens aprovadas separadamente em `approved/`, nem TSJ no pacote. Os nomes individuais 00–15 estão completos, únicos e coerentes com a lista. Todos os 22 PNGs foram identificados como PNG, abertos e decodificados integralmente sem erro. Nenhum par de imagens no pacote tem dimensões, modo e pixels integralmente idênticos.

## Atlas e tiles

`atlas/lumen_terrain_01.png`: PNG **RGBA 128 × 128**, 15.579 bytes, SHA-256 `7967396b2e6ba1aced5d44e1c1286f8c1a63049273a322af6a241a96dc166cf2`. Divisão exata em quatro colunas e quatro linhas de 32 × 32, 16 células, sem área restante. Na divisão inspecionada não foram observados títulos, molduras ou separadores artificiais; juntas visíveis integram as texturas. Margem e espaçamento zero são uma interpretação geométrica verificada no PNG e não metadados de um TSJ, que ainda não existe.

Os 16 arquivos individuais são PNG RGBA de **32 × 32** e correspondem byte a byte aos pixels RGBA da respectiva célula do atlas, em ordem de linhas 00–15. Nenhuma célula está vazia e não foram encontrados tiles individuais duplicados pixel a pixel. Os quatro tiles de sobreposição não são vazios, embora parte de cada um seja transparente.

| Índices | Resultado do alfa |
| --- | --- |
| 00–11 | 1.024 pixels opacos em cada tile; nenhum transparente |
| 12 | 576 transparentes; 448 opacos |
| 13 | 524 transparentes; 500 opacos |
| 14 | 512 transparentes; 512 opacos |
| 15 | 608 transparentes; 416 opacos |

O alfa possui exclusivamente valores 0 e 255 em todos os tiles. Nos quatro overlays, os pixels transparentes possuem RGB zero; não há fundo branco opaco nem pixels opacos com os três canais RGB simultaneamente ≥ 220. Isso não transforma regiões claras intencionais em defeitos: uma miniatura branca pode ser apenas o fundo do visualizador sob pixels transparentes.

## Continuidade e limitações visuais

As bordas opostas dos tiles 00–05 e 10–11 foram comparadas pixel a pixel nos dois eixos: **zero divergências por tile**. Todas as 16 combinações ordenadas das variantes de asfalto 00–03 e as quatro combinações ordenadas de calçada 04–05 tiveram zero divergências nas duas direções. A repetição isolada de metal e grade também teve zero divergências.

A prévia de cantos foi verificada como ampliação 3× nearest neighbor. Suas 50 células correspondem exatamente aos tiles do atlas; foram comparadas **45 fronteiras horizontais e 40 verticais**, sem pixels divergentes. Exemplos das conexões propostas que passaram incluem calçada 04 acima do meio-fio horizontal 06, 06 acima do asfalto 00, 04 à esquerda do meio-fio vertical 07, 07 à esquerda de 00, 08 à esquerda de 06 e 08 acima de 07.

Compatibilidade é direcional: colocar 06 à esquerda de 08 produz **18 pixels de borda divergentes**, e 09 acima de 07 produz **20**. Essas posições não são as usadas na montagem demonstrada; não são prova de falha dos cantos suportados, mas mostram que combinações arbitrárias não são intercambiáveis. Na prévia de repetição há fronteiras entre grupos de materiais diferentes: foram contadas 96 divergências de pixels horizontais e 384 verticais no conjunto completo. Essa contagem inclui intencionalmente transições entre asfalto, calçada, metal e grade; ela não contradiz os testes de repetição de cada textura.

A inspeção visual mostra que trincas, poças, manchas e painéis repetidos formam padrões regulares perceptíveis em grandes áreas, apesar de bordas exatas. A transição metal/asfalto é direta, sem peça de acabamento. O teste matemático não avalia composição, legibilidade em escala de jogo, coerência estética, excesso de repetição ou encaixes não representados. A aprovação artística definitiva cabe ao diretor do projeto.

## Prévias e demonstração

| Arquivo em `previews/` | Dimensões reais | Verificação |
| --- | --- | --- |
| `lumen_terrain_01_preview.png` | 1024 × 1024 | Igual pixel a pixel ao atlas ampliado 8× por nearest neighbor |
| `lumen_terrain_01_demo.png` | 384 × 288 | 12 × 9 células; todas reproduzidas com tiles do pacote |
| `lumen_terrain_01_demo_preview.png` | 1152 × 864 | Igual pixel a pixel à demo ampliada 3× por nearest neighbor |
| `lumen_terrain_01_corner_test.png` | 960 × 480 | Ampliação 3× exata; 10 × 5 células identificadas |
| `lumen_terrain_01_repetition_test.png` | 1152 × 576 | Ampliação 3× exata; 12 × 6 células identificadas |

Para a demo, cada uma das **108 células** de 32 × 32 corresponde exatamente a um tile base 00–11 ou à composição alfa de um desses tiles com um overlay 12–15 na mesma posição. Não houve célula sem correspondência. Isso demonstra que a imagem *pode ser reconstruída* exclusivamente pelos tiles entregues, sem provar a ferramenta ou o histórico de autoria usados para criá-la. Prévias não são texturas de runtime.

## Classificação proposta para uso futuro

As categorias abaixo são propostas para mapas de interface; não estão cadastradas no código. Tiles `details` não mudam automaticamente a categoria de `terrain`.

| Índice | Conteúdo | Camada | Categoria semântica proposta |
| --- | --- | --- | --- |
| 00 | Asfalto normal | terrain | via |
| 01 | Asfalto rachado | terrain | via |
| 02 | Asfalto molhado | terrain | via |
| 03 | Asfalto desgastado | terrain | via |
| 04 | Calçada | terrain | calçada |
| 05 | Calçada danificada | terrain | calçada |
| 06 | Meio-fio horizontal | terrain | transição via/calçada |
| 07 | Meio-fio vertical | terrain | transição via/calçada |
| 08 | Canto interno | terrain | transição via/calçada |
| 09 | Canto externo | terrain | transição via/calçada |
| 10 | Piso metálico | terrain | metal |
| 11 | Piso gradeado | terrain | grade industrial |
| 12 | Bueiro | details | sobreposição; sem classificação de terreno |
| 13 | Faixa de pedestres | details | sobreposição; sem classificação de terreno |
| 14 | Sinalização industrial | details | sobreposição; sem classificação de terreno |
| 15 | Grade de drenagem | details | sobreposição; sem classificação de terreno |

O atlas satisfaz geometricamente o contrato 32 px, 4 colunas, 16 tiles, margem e espaçamento zero descrito na arquitetura 005. As células devem ser identificadas por futura identidade estável de tileset e índice local, nunca pela coincidência de índices de outros atlas. A imagem e seus overlays não definem colisão; a camada física permanece independente. GIDs transformados continuam rejeitados, de modo que espelhamentos e rotações necessários devem ser fornecidos como tiles explícitos.

**A compatibilidade é estrutural, não integração pronta.** O catálogo atual autoriza apenas identidades e caminhos específicos; este pacote não está cadastrado. A carga normal bloqueia mapas mistos, as ferramentas 005-E ainda requerem ampliação, e o atlas não foi submetido aqui à importação Tiled nem ao Canvas do BLACKOUT. Nenhum TSJ oficial foi criado, nenhum mapa foi editado e o runtime não foi alterado.

## Preparação da ART-002 / LUM-T02

Para contornar quarteirões sem flags de transformação, produzir meios-fios explícitos com calçada voltada para cima, baixo, esquerda e direita, além de cantos internos e externos em todas as orientações necessárias; verificar as combinações de adjacência e a convenção de direção de cada peça. Complementar com transições calçada/asfalto, metal/asfalto e grade/superfícies vizinhas, extremidades e junções coerentes onde o desenho de Lúmen exigir. Considerar variantes para reduzir a repetição marcante de trincas, poças, manchas e módulos metálicos. A quantidade e o desenho final devem ser definidos a partir de exemplos de quarteirões e aprovados artisticamente; não foram criados novos assets nesta auditoria.

Antes da 005-F: obter aprovação artística humana; esclarecer e, se necessária, recuperar a referência conceitual ausente; concluir e validar a integração operacional da 005-E; definir identidade, caminho, TSJ, faixas de GIDs sem transformações e classificação semântica; exercitar importação e round trip no Tiled, decodificação e desenho real no Canvas, composição terrain/details, máscara física independente e regressão visual/gameplay. Não presumir que esta auditoria substitui esses testes.

## SHA-256 por arquivo

| Arquivo relativo ao pacote | SHA-256 |
| --- | --- |
| `approved/LEIA-ME.txt` | `52ecc4593c751cb45f5c25901ba964f075c1cfa566808228baec2c646b0543af` |
| `atlas/lumen_terrain_01.png` | `7967396b2e6ba1aced5d44e1c1286f8c1a63049273a322af6a241a96dc166cf2` |
| `previews/lumen_terrain_01_corner_test.png` | `345fc5846d643d895f7c9a50fd8391094d81abe75275b4335656e84ddd25ff0c` |
| `previews/lumen_terrain_01_demo.png` | `6b79028dc87312b47fbb9fefda727300f97b79fe3edf6e61be31218da416ce9d` |
| `previews/lumen_terrain_01_demo_preview.png` | `98c00ae250a23dee93cc9208f32513edf3904999c0fb6096b2e16d24da717a68` |
| `previews/lumen_terrain_01_preview.png` | `91ec3819f4de7c957e0347cd87bde354fb0dc0f70ebb53364620b000a74168a3` |
| `previews/lumen_terrain_01_repetition_test.png` | `13581250a936e19b995e65e6bd76388c204d8a238f364db0605ad3556bca1ffa` |
| `tiles/lumen_t01_00_asphalt.png` | `398880555ddabd22f02adaa585944ce0da51038b9c847e90efbbce1302a37abb` |
| `tiles/lumen_t01_01_asphalt_cracked.png` | `d183518ce0c03af4930fda23011f3fd823e8fee1f6e55c6d22a74e0903dca59d` |
| `tiles/lumen_t01_02_asphalt_wet.png` | `966311458cfe0fda09233c365ac47bce2a833ea86957034f6dd74cdc8468a324` |
| `tiles/lumen_t01_03_asphalt_worn.png` | `8a2c57c08fff2cf77f4c9e641068ab643d56ee98ad06bb95e3d12f29d1d2ccfa` |
| `tiles/lumen_t01_04_sidewalk.png` | `55a6ee808b7dfa8a6df1cd2c9d8367a6b1b48a9c508d0b3fd34e9da95275163b` |
| `tiles/lumen_t01_05_sidewalk_damaged.png` | `a6d3537d9ecaf73fe7012693104923fea30e77ddc7cf8c3202fca5802d79e85d` |
| `tiles/lumen_t01_06_curb_horizontal.png` | `f6a13ba6f3ed3f30f235662ca834794796d065ca4ff021efcfeee7d8f25ec3cf` |
| `tiles/lumen_t01_07_curb_vertical.png` | `761ce82a21b7c89dc2d1a097a3aaa7b68f62ad1bf3c8855d1075d74c25b59f30` |
| `tiles/lumen_t01_08_corner_inner.png` | `8a70d69f5b0fdf66417286f41ef0a4f387787a55853e650add0a4d81260ec426` |
| `tiles/lumen_t01_09_corner_outer.png` | `60327a2c1a2ed856e2272adf915adb188b692505fec3d392fb7021e1abbd1d50` |
| `tiles/lumen_t01_10_metal_floor.png` | `4da5d3a1012ca33dff0e70adf56baa44d3f287793aa769bc677769fa2b7beaae` |
| `tiles/lumen_t01_11_grated_floor.png` | `c0dcb3bd19471e9fa3c748b4d929d6973e63a0ecdff1cd0a09bdeb75af348077` |
| `tiles/lumen_t01_12_manhole.png` | `5b6760d16d65edad1e2f21c535607a4a0c993443c283307784e33d4f7cc7dde9` |
| `tiles/lumen_t01_13_crosswalk.png` | `36db466027c4ac48cabfc2e27e4624ba0a74bebc6e21741528217f04bb0290ef` |
| `tiles/lumen_t01_14_industrial_marking.png` | `76194d56cfd99d0546b76d18ec6a0e9fa674f2e5e803e826c9bc0ddc64bd0c16` |
| `tiles/lumen_t01_15_drainage_grate.png` | `ee5140f07ff6a058f1d5a75ba86334396f72f2f7da3efefb0859e40255f6d3dd` |

Os hashes acima foram medidos antes da criação deste relatório; uma nova medição confirmou que os 23 arquivos originais do pacote permaneceram intactos.
