# ART-002 — Auditoria técnica independente da biblioteca de terrenos

Repositório: `C:\Mateus\Blackout`, branch `main`, commit `123cea4`. Esta auditoria não integra recursos nem altera o motor ou mapas.

| Pacote | Classificação | Motivo principal das ressalvas |
| --- | --- | --- |
| LUM-T01 | **TECNICAMENTE APROVADO COM RESSALVAS** | Original conceitual mencionado não está disponível; aprovação artística e integração ainda pendentes. |
| LUM-T02 | **TECNICAMENTE APROVADO COM RESSALVAS** | Trechos retos e encaixes documentados funcionam; o fechamento industrial isolado tem oito emendas, corrigidas ao usar C01. |
| LUM-T02-C01 | **TECNICAMENTE APROVADO COM RESSALVAS** | Os exemplos testados funcionam; cantos industriais internos e outras geometrias não estão cobertos, e faltam aprovação artística e testes no jogo. |

As classificações referem-se aos encaixes e dados testados. Aprovação técnica não é aprovação artística humana nem autorização para importar no mapa oficial.

## Método e inventário

Foram inspecionados os três diretórios e lidos os três LEIA-MEs, os dois `validacao.json`, ambos os manifestos e o relatório ART-001, além de `docs/ARQUITETURA_TILESETS_005.md`. Os testes usaram Python 3.11 e Pillow 12.2.0 do ambiente já existente: `Image.verify()`, nova abertura e `load()` integral dos PNGs, análise RGBA, hashes SHA-256, comparação de recortes e bordas e reconstruções em memória. O número de conexões é calculado por par horizontal ou vertical de células de terreno, comparando os 32 pixels RGBA da fronteira; bordas externas sem vizinhos e overlays ficam fora do denominador. As prévias, cena combinada, cantos, diagonais e cruzamento foram inspecionados visualmente.

Inventário: **91 arquivos** antes deste relatório, dos quais **83 PNGs**: três atlas em suas pastas `atlas`, uma cópia adicional do atlas T01 em `approved`, 40 tiles individuais e 39 imagens em `previews`. Há oito arquivos de texto: três LEIA-MEs, dois relatórios JSON, dois manifestos SHA256 e o relatório ART-001. Todos os 83 PNGs foram abertos e decodificados integralmente como RGBA. As três pastas `originals` estão vazias; a referência conceitual citada em T01 permanece ausente. `approved` do T01 agora contém uma cópia do atlas e o LEIA-ME; as pastas `approved` dos outros dois pacotes estão vazias. A presença da cópia em T01 é uma mudança no inventário desde a ART-001, não uma alteração comprovada do atlas.

A cópia T01 em `approved` é idêntica à do diretório `atlas`. As imagens-base de bloco, cantos internos e cruzamento foram duplicadas intencionalmente entre T02 e C01 e são idênticas: as composições A/B/C não mudaram. Nenhum dos 40 tiles individuais é duplicata pixel a pixel de outro. Os nomes dos arquivos de tiles contêm índices consecutivos 00–15, 00–15 e 00–07, respectivamente. Os manifestos foram conferidos sobre os bytes atuais: **34/34 entradas T02 e 30/30 C01**, sem divergência. Para itens listados somente pelo nome, o arquivo correspondente foi localizado por nome dentro do pacote e confirmado pelo hash. A listagem completa de hashes e dimensões está no final.

## Atlas, índices e transparência

| Pacote | PNG RGBA | Grade | Tiles | SHA-256 real |
| --- | --- | --- | ---: | --- |
| LUM-T01 | 128 × 128 | 4 × 4 de 32 px | 16 | `7967396b2e6ba1aced5d44e1c1286f8c1a63049273a322af6a241a96dc166cf2` |
| LUM-T02 | 128 × 128 | 4 × 4 de 32 px | 16 | `e7d2f243177333355d661bd4c14420f56efa044f279c0a9b845e25a53c846dad` |
| LUM-T02-C01 | 128 × 64 | 4 × 2 de 32 px | 8 | `7f1e126e87a5e0dda4d0ef6d8c95fbe77afe61d6d93b31cf0261db318b212d1a` |

Os três hashes coincidem com os informados na solicitação. A grade ocupa integralmente cada imagem, com margem e espaçamento geométricos zero. Não existe TSJ oficial para comprovar metadados de importação. Todos os **40 tiles** são PNG RGBA 32 × 32 e idênticos em pixels à célula correspondente do próprio atlas; nenhum está vazio. Os hashes T01 conferem com a ART-001, o manifesto T02 confere com os arquivos atuais e as nove fontes T01/T02 registradas antes e depois no JSON do C01 conferem com os arquivos atuais, preservando os índices e recursos anteriores nas referências disponíveis.

T01 00–11 e T02 00–15 têm 1.024 pixels com alfa 255 cada. T01 12–15 têm somente alfa 0/255, com contagens transparente/opaco respectivamente 576/448, 524/500, 512/512 e 608/416. C01 00–05 têm alfa 255 integral; C01 06 e 07 têm 524/500 e 554/470 pixels transparente/opaco. Não foram encontrados pixels opacos com os três canais RGB ≥ 220 nos 40 tiles; não foi identificado fundo branco opaco indevido. Essa verificação não substitui a inspeção visual sobre diferentes fundos.

## Cinco composições principais

Foram usadas as matrizes `terrain_grid` e `overlay_grid` do JSON C01 e as células efetivas dos atlas; os PNGs reconstruídos, incluindo overlays, coincidiram pixel a pixel com os cinco PNGs C01 e com os cinco PNGs T02 anteriores após reverter as substituições documentadas. As contagens são de fronteiras internas de terreno; sobreposições não entram na comparação.

| Teste | T02 anterior | Com C01 | Divergências com C01 |
| --- | ---: | ---: | ---: |
| A — quarteirão | 127/127 | 127/127 | 0 |
| B — cantos internos | 127/127 | 127/127 | 0 |
| C — cruzamento | 478/478 | 478/478 | 0 |
| D — área industrial | 134/142 | 142/142 | 0 |
| E — cena combinada | 658/666 | 666/666 | 0 |
| **Total** | **1524/1540** | **1540/1540** | **0** |

Em D e E foram substituídas quatro células por composição; em cada uma houve 1.296 pixels modificados frente à imagem anterior. Em cada versão T02 isolada as oito fronteiras divergentes tinham 18 pixels diferentes por fronteira; elas são o mesmo tipo de limitação em duas composições, não 16 defeitos distintos de arquivo. Isso confirma o limite do T02 isolado e o resultado corrigido com os quatro cantos C01.

## Verificações complementares

As grades de terreno dos testes abaixo foram recuperadas diretamente das imagens C01, identificando cada célula por correspondência exata com os tiles opacos; não houve célula desconhecida nem ambiguidade. Contaram-se somente bordas internas:

| Composição | Fronteiras exatas |
| --- | ---: |
| Quatro cantos industriais na composição completa | 40/40 |
| Perímetro industrial retangular | 149/149 |
| Conexões diagonais | 67/67 |
| Cruzamento com faixas nas duas orientações | 478/478 |

No cruzamento, a grade de terreno é a mesma do teste C e todos os 255 quadrados da imagem foram reconstruídos pixel a pixel sobre essa grade: 243 sem overlay, seis com T01-13, quatro com C01-06 e dois com C01-07. Os overlays não foram usados para calcular as 478 fronteiras de terreno. C01-06 é a rotação horária exata de T01-13, já gravada no PNG, sem flags de GID; ambos têm 500 pixels opacos. C01-07 tem 470 pixels opacos, exatamente 30 removidos em relação ao C01-06, sem outras mudanças e com bordas idênticas.

As matrizes completas `compatible_neighbors` documentadas foram recalculadas sobre os pixels reais para todas as direções: **640 referências listadas no T02 e 896 no C01**, sem extras ou omissões nas respectivas listas para os tiles de terreno incluídos. Os quatro cantos industriais C01 têm os quatro vizinhos previstos confirmados, 16/16 encaixes isolados; as matrizes também abrangem as quatro orientações de meio-fio, rampas e transições metálicas, cantos de calçada e diagonais. As orientações e pares válidos são os listados nas matrizes, não toda combinação entre peças. As rampas são apenas visuais e não atribuem passabilidade.

## Prévias e apreciação visual

As três prévias dos atlas são ampliações nearest neighbor **8× exatas**. Os 15 pares de imagem e respectiva prévia existentes também conferem pixel a pixel com suas ampliações nearest neighbor declaradas ou medidas: T01 3×, T02 2× e C01 conforme arquivo, entre 2× e 6×. Dimensões e hashes de cada imagem estão no inventário ao final.

Visualmente, as cores e a escala das peças de calçada, asfalto e metal são consistentes entre os três pacotes nas demonstrações inspecionadas. Os perímetros industriais e cruzamentos examinados não mostram emendas inesperadas nos encaixes testados. Trincas, concreto e placas metálicas repetem padrões reconhecíveis em superfícies grandes. As diagonais são uma convenção de duas áreas de calçada cujos meios-fios se encontram no centro: a imagem não define se há passagem física. A avaliação estética e de composição em situações reais permanece com o diretor do projeto.

## Compatibilidade com o BLACKOUT e recomendações

Propostas de identidade estável, ainda não cadastradas: `lum_t01_terrain`, `lum_t02_transitions` e `lum_t02_c01_completion`. Cada TSJ futuro deverá usar imagem relativa autorizada, tiles 32 × 32, quatro colunas, margem e espaçamento zero; tilecount 16, 16 e 8, respectivamente, e dimensões de imagem iguais às da tabela anterior. Índice local é interpretado junto à identidade e não deve ser confundido com GID global. O runtime continua rejeitando GIDs com flags de transformação; as orientações entregues devem ser usadas como peças explícitas.

| Pacote | Terrain | Details |
| --- | --- | --- |
| T01 | 00–11 | 12–15 |
| T02 | 00–15 | — |
| C01 | 00–05 | 06–07 |

Sugestão de categorias para minimapa e mapa ampliado: T01 00–03 via, 04–05 calçada, 06–09 transição de via/calçada, 10–11 piso industrial; T02 00–07 transição de via/calçada, 08–11 transição industrial, 12–15 rampa visual; C01 00–03 canto de transição industrial e 04–05 encontro diagonal de calçada. Overlays mantêm a categoria do terreno subjacente. A decisão de cores por categoria ainda depende de implementação e aprovação. Nenhuma aparência determina Collision: a máscara e as regras do portão permanecem independentes.

Os atlas ainda não fazem parte do catálogo autorizado, não foram importados no mapa, nem foram executados em Tiled ou no Canvas do jogo nesta auditoria. Antes da integração experimental 005-F: concluir 005-E e validar leitura de múltiplos TSJ, caminhos, intervalos GID e round trip no Tiled; definir identidades e semântica aprovadas; executar testes reais de renderização, transparência, câmera, física independente, portão, interface e campanha; obter aprovação artística. As restrições dos cantos industriais internos, repetição, diagonais e rampas devem ser aceitas conscientemente para o protótipo ou tratadas em pacote posterior. Nenhuma peça adicional foi produzida.

## Verificações bloqueadas e limites

Nenhuma das cinco composições ou das quatro verificações complementares solicitadas ficou bloqueada. A comparação com o arquivo conceitual T01 está bloqueada porque ele não foi encontrado. Importação operacional e renderização do pacote artístico no jogo não foram executadas: pertencem às etapas posteriores e não são demonstradas apenas pelos testes em Pillow. Bordas exatas não demonstram adequação artística, autoria ou ausência de problemas em todos os arranjos possíveis.

## Inventário de arquivos e hashes SHA-256

Todos os arquivos listados foram lidos antes da criação deste documento. Dimensões são expressas em pixels; texto inclui relatórios e manifestos.

| Arquivo relativo a `art/lumen` | Dimensões | SHA-256 |
| --- | --- | --- |
| `LUM-T01/VALIDACAO_TECNICA.md` | texto | `366d7e0fbf736bf5b7c4bc2dfdae6c54d4edfc60bbe11516607439b960afea16` |
| `LUM-T01/approved/LEIA-ME.txt` | texto | `52ecc4593c751cb45f5c25901ba964f075c1cfa566808228baec2c646b0543af` |
| `LUM-T01/approved/lumen_terrain_01.png` | 128 × 128 | `7967396b2e6ba1aced5d44e1c1286f8c1a63049273a322af6a241a96dc166cf2` |
| `LUM-T01/atlas/lumen_terrain_01.png` | 128 × 128 | `7967396b2e6ba1aced5d44e1c1286f8c1a63049273a322af6a241a96dc166cf2` |
| `LUM-T01/previews/lumen_terrain_01_corner_test.png` | 960 × 480 | `345fc5846d643d895f7c9a50fd8391094d81abe75275b4335656e84ddd25ff0c` |
| `LUM-T01/previews/lumen_terrain_01_demo.png` | 384 × 288 | `6b79028dc87312b47fbb9fefda727300f97b79fe3edf6e61be31218da416ce9d` |
| `LUM-T01/previews/lumen_terrain_01_demo_preview.png` | 1152 × 864 | `98c00ae250a23dee93cc9208f32513edf3904999c0fb6096b2e16d24da717a68` |
| `LUM-T01/previews/lumen_terrain_01_preview.png` | 1024 × 1024 | `91ec3819f4de7c957e0347cd87bde354fb0dc0f70ebb53364620b000a74168a3` |
| `LUM-T01/previews/lumen_terrain_01_repetition_test.png` | 1152 × 576 | `13581250a936e19b995e65e6bd76388c204d8a238f364db0605ad3556bca1ffa` |
| `LUM-T01/tiles/lumen_t01_00_asphalt.png` | 32 × 32 | `398880555ddabd22f02adaa585944ce0da51038b9c847e90efbbce1302a37abb` |
| `LUM-T01/tiles/lumen_t01_01_asphalt_cracked.png` | 32 × 32 | `d183518ce0c03af4930fda23011f3fd823e8fee1f6e55c6d22a74e0903dca59d` |
| `LUM-T01/tiles/lumen_t01_02_asphalt_wet.png` | 32 × 32 | `966311458cfe0fda09233c365ac47bce2a833ea86957034f6dd74cdc8468a324` |
| `LUM-T01/tiles/lumen_t01_03_asphalt_worn.png` | 32 × 32 | `8a2c57c08fff2cf77f4c9e641068ab643d56ee98ad06bb95e3d12f29d1d2ccfa` |
| `LUM-T01/tiles/lumen_t01_04_sidewalk.png` | 32 × 32 | `55a6ee808b7dfa8a6df1cd2c9d8367a6b1b48a9c508d0b3fd34e9da95275163b` |
| `LUM-T01/tiles/lumen_t01_05_sidewalk_damaged.png` | 32 × 32 | `a6d3537d9ecaf73fe7012693104923fea30e77ddc7cf8c3202fca5802d79e85d` |
| `LUM-T01/tiles/lumen_t01_06_curb_horizontal.png` | 32 × 32 | `f6a13ba6f3ed3f30f235662ca834794796d065ca4ff021efcfeee7d8f25ec3cf` |
| `LUM-T01/tiles/lumen_t01_07_curb_vertical.png` | 32 × 32 | `761ce82a21b7c89dc2d1a097a3aaa7b68f62ad1bf3c8855d1075d74c25b59f30` |
| `LUM-T01/tiles/lumen_t01_08_corner_inner.png` | 32 × 32 | `8a70d69f5b0fdf66417286f41ef0a4f387787a55853e650add0a4d81260ec426` |
| `LUM-T01/tiles/lumen_t01_09_corner_outer.png` | 32 × 32 | `60327a2c1a2ed856e2272adf915adb188b692505fec3d392fb7021e1abbd1d50` |
| `LUM-T01/tiles/lumen_t01_10_metal_floor.png` | 32 × 32 | `4da5d3a1012ca33dff0e70adf56baa44d3f287793aa769bc677769fa2b7beaae` |
| `LUM-T01/tiles/lumen_t01_11_grated_floor.png` | 32 × 32 | `c0dcb3bd19471e9fa3c748b4d929d6973e63a0ecdff1cd0a09bdeb75af348077` |
| `LUM-T01/tiles/lumen_t01_12_manhole.png` | 32 × 32 | `5b6760d16d65edad1e2f21c535607a4a0c993443c283307784e33d4f7cc7dde9` |
| `LUM-T01/tiles/lumen_t01_13_crosswalk.png` | 32 × 32 | `36db466027c4ac48cabfc2e27e4624ba0a74bebc6e21741528217f04bb0290ef` |
| `LUM-T01/tiles/lumen_t01_14_industrial_marking.png` | 32 × 32 | `76194d56cfd99d0546b76d18ec6a0e9fa674f2e5e803e826c9bc0ddc64bd0c16` |
| `LUM-T01/tiles/lumen_t01_15_drainage_grate.png` | 32 × 32 | `ee5140f07ff6a058f1d5a75ba86334396f72f2f7da3efefb0859e40255f6d3dd` |
| `LUM-T02-C01/LEIA-ME.txt` | texto | `be6c6fe54a55721ee28c62420c021e669f1c80eed07e0f49674d536545ced053` |
| `LUM-T02-C01/SHA256SUMS.txt` | texto | `d47187f28572013a727830f4f284d33d5ebeb0450da065055bbb5d5972b7ddc1` |
| `LUM-T02-C01/atlas/lumen_terrain_02_completion.png` | 128 × 64 | `7f1e126e87a5e0dda4d0ef6d8c95fbe77afe61d6d93b31cf0261db318b212d1a` |
| `LUM-T02-C01/previews/lumen_terrain_02_completion_block_test.png` | 288 × 256 | `7e171df6ced4417e65f91cd345cf8d84426b049de88ae4b02c99c02b99b5bc98` |
| `LUM-T02-C01/previews/lumen_terrain_02_completion_block_test_preview.png` | 864 × 768 | `9136617d039bb3a5cd1270314e892836ae0ab87231f36d740c95f68b9411c85b` |
| `LUM-T02-C01/previews/lumen_terrain_02_completion_corner_test.png` | 160 × 160 | `5711f5855f31f58f5c31897016cae2d65e6891988483b217b75d7a5f7f70dc18` |
| `LUM-T02-C01/previews/lumen_terrain_02_completion_corner_test_preview.png` | 960 × 960 | `750d310d65c52e77faaa1fb29aecb553d0843db6a0377fa7bc01c53c33e5d378` |
| `LUM-T02-C01/previews/lumen_terrain_02_completion_crosswalk_test.png` | 544 × 480 | `47fbc7bdefd3bb9514af07f09d9fd9ce4a351fcdbf593edf7295a52fe1951f94` |
| `LUM-T02-C01/previews/lumen_terrain_02_completion_crosswalk_test_preview.png` | 1632 × 1440 | `8c081d9b97eca2208f398830b7a0c923e7e938942bf76887fb9e6a34a793d4cf` |
| `LUM-T02-C01/previews/lumen_terrain_02_completion_demo.png` | 704 × 512 | `14b59f4682ac886979480ed4a283dcfec7feb13fd522f11206ee8647c7b0b0e3` |
| `LUM-T02-C01/previews/lumen_terrain_02_completion_demo_preview.png` | 1408 × 1024 | `11a95d6abd2a2accee2b8fdedd537501bd24cc64bacd02f109313f5ae58629c4` |
| `LUM-T02-C01/previews/lumen_terrain_02_completion_diagonal_test.png` | 256 × 160 | `1f6a174ac7e0bc6aadc2b50bd85fa229ca0a7ebd82a496caa29fbf6a3525ec01` |
| `LUM-T02-C01/previews/lumen_terrain_02_completion_diagonal_test_preview.png` | 1024 × 640 | `c3bdeb2ee069a23b38053afe784f904828d8ecf6e8edbefd513bdcdb96cec495` |
| `LUM-T02-C01/previews/lumen_terrain_02_completion_industrial_test.png` | 320 × 256 | `4e5d735a070b239895579a67b7f70df466086216c2a655b2f915c0376a49e726` |
| `LUM-T02-C01/previews/lumen_terrain_02_completion_industrial_test_preview.png` | 960 × 768 | `fba9c98f7821234e6bc296c1147337389e1549b12e0d8e71d251a1c3e09b7e9f` |
| `LUM-T02-C01/previews/lumen_terrain_02_completion_inner_corner_test.png` | 288 × 256 | `00d475362289c0f60ce61bc392813bdbaefc1b516ce9c8bbadb174ce13856d04` |
| `LUM-T02-C01/previews/lumen_terrain_02_completion_inner_corner_test_preview.png` | 864 × 768 | `d4fd6c876754c8fd04b8b33e85dc5c9d93d4972aeb6191319c24c78cb0564d70` |
| `LUM-T02-C01/previews/lumen_terrain_02_completion_intersection_test.png` | 544 × 480 | `b521280c76d3b11967eaeca1779e59d9249c2b7ac0a2667ed6a83a2169bda0e9` |
| `LUM-T02-C01/previews/lumen_terrain_02_completion_intersection_test_preview.png` | 1632 × 1440 | `65ba497b54ba094474a2c78a1adc1f43ba22b4ef67e3315646f31ab9e293a3a2` |
| `LUM-T02-C01/previews/lumen_terrain_02_completion_perimeter_test.png` | 384 × 224 | `a94fb0e67e7180135d13fdd7be0e87cc4779db14db1fa15445a62399204c72ad` |
| `LUM-T02-C01/previews/lumen_terrain_02_completion_perimeter_test_preview.png` | 1152 × 672 | `bbd80dac2d39f9c13d00fc60a7bd22130672dc0fe668ddab156becfff3363dae` |
| `LUM-T02-C01/previews/lumen_terrain_02_completion_preview.png` | 1024 × 512 | `85219e4d8aaed36b07d94e7a151e6a6685e9ecc7aa206e19786f914a05fea570` |
| `LUM-T02-C01/tiles/lumen_t02_c01_00_industrial_corner_top_left.png` | 32 × 32 | `e5336d995f0955ddce4fa08eb1d9eaf2b40d85aaf3a651fec253726a13d9a9f3` |
| `LUM-T02-C01/tiles/lumen_t02_c01_01_industrial_corner_top_right.png` | 32 × 32 | `ca5b773c628772691b52595aa11412142167a2312f3a59636a7c3098c1e0bb94` |
| `LUM-T02-C01/tiles/lumen_t02_c01_02_industrial_corner_bottom_left.png` | 32 × 32 | `d815830f687efb7064d6433857272af26dc594c51154f01386d131d094a5345a` |
| `LUM-T02-C01/tiles/lumen_t02_c01_03_industrial_corner_bottom_right.png` | 32 × 32 | `eb00cd844ce99e6c01b1a20977183ab329816e4c225e789663ac9bee404223c5` |
| `LUM-T02-C01/tiles/lumen_t02_c01_04_sidewalk_diagonal_a.png` | 32 × 32 | `5bf717bb33829f3e9264310d65598486c2e4286943a5cbfae16835ac34a13666` |
| `LUM-T02-C01/tiles/lumen_t02_c01_05_sidewalk_diagonal_b.png` | 32 × 32 | `ba45745a66275a6b6536e3a963e74f46984179b79a96f045da5c21713e69201f` |
| `LUM-T02-C01/tiles/lumen_t02_c01_06_crosswalk_perpendicular.png` | 32 × 32 | `1aef35e4139671115bafd95c87e09672a9bb673ef4269b78fd7006ec9ac2102f` |
| `LUM-T02-C01/tiles/lumen_t02_c01_07_crosswalk_perpendicular_worn.png` | 32 × 32 | `4e3c65213ab0984c144be278a3984dd252a4205097a5e5147b314218cf45394a` |
| `LUM-T02-C01/validacao.json` | texto | `b32a7f339f743e960cf757b80f817490ff3a3c757b6016a8a7c435baa88231de` |
| `LUM-T02/LEIA-ME.txt` | texto | `74d3bbed2f69b27cbe7156ea9bf0f23845feb8a6115f26ada018ac063a8d5584` |
| `LUM-T02/SHA256SUMS.txt` | texto | `085600cb1a490d5f97878efde50e001a55cfc34ea43f45fa2e5cad35d98cf124` |
| `LUM-T02/atlas/lumen_terrain_02.png` | 128 × 128 | `e7d2f243177333355d661bd4c14420f56efa044f279c0a9b845e25a53c846dad` |
| `LUM-T02/previews/lumen_terrain_02_block_test.png` | 288 × 256 | `7e171df6ced4417e65f91cd345cf8d84426b049de88ae4b02c99c02b99b5bc98` |
| `LUM-T02/previews/lumen_terrain_02_block_test_preview.png` | 576 × 512 | `96e6a49028fc78c88a2430ce66ab025d934a8a66f1ca83269a4fd258815e90a5` |
| `LUM-T02/previews/lumen_terrain_02_demo.png` | 704 × 512 | `ea9c57ae85ca9f1e76a11aceaea1263c061982631f27462b5cd10975d66839fd` |
| `LUM-T02/previews/lumen_terrain_02_demo_preview.png` | 1408 × 1024 | `bd6cbe3355d3c5a8593bd24cf7cf2031ff8f5506b231cb887ce854146bb10fe3` |
| `LUM-T02/previews/lumen_terrain_02_industrial_test.png` | 320 × 256 | `d5b7a61d6700d04b142d8be335b6ae930b2c1a69dd6feec544cacd49b61b7b34` |
| `LUM-T02/previews/lumen_terrain_02_industrial_test_preview.png` | 640 × 512 | `dc2cebb6123e7d3e90cfa5713c609013d9f9864721524a7068876a8c26e5905b` |
| `LUM-T02/previews/lumen_terrain_02_inner_corner_test.png` | 288 × 256 | `00d475362289c0f60ce61bc392813bdbaefc1b516ce9c8bbadb174ce13856d04` |
| `LUM-T02/previews/lumen_terrain_02_inner_corner_test_preview.png` | 576 × 512 | `9f8f8c0c03b1b5608225e6d78d08e82be01de29b3adb9fc5d5c55af5fee34bfe` |
| `LUM-T02/previews/lumen_terrain_02_intersection_test.png` | 544 × 480 | `b521280c76d3b11967eaeca1779e59d9249c2b7ac0a2667ed6a83a2169bda0e9` |
| `LUM-T02/previews/lumen_terrain_02_intersection_test_preview.png` | 1088 × 960 | `aa0aefd367d5835f5a42040b217c768764655edc10a951efe0fcc4b74bad485e` |
| `LUM-T02/previews/lumen_terrain_02_metal_east_straight_test.png` | 96 × 96 | `97fc314e06122a4bb2b4be5c029378bb131186855e6a2cc61f8e56d27dde944c` |
| `LUM-T02/previews/lumen_terrain_02_metal_north_straight_test.png` | 96 × 96 | `d840405ca119a53063d171799c12e243958b96c80e7fc35562cb7b6cf5f10910` |
| `LUM-T02/previews/lumen_terrain_02_metal_south_straight_test.png` | 96 × 96 | `b9cd5d1ffafcf3c9170e77a9856c8bcfc780a65852fd1a8ba35a27204cc3a1b5` |
| `LUM-T02/previews/lumen_terrain_02_metal_west_straight_test.png` | 96 × 96 | `0c429f138d786a05fc2ba568c9ebc7eb327845b343a1822a2c9ca854e1c1c5db` |
| `LUM-T02/previews/lumen_terrain_02_preview.png` | 1024 × 1024 | `df99a44959ceba13ae9aeffc787b8d3d56e9fec75abef308c069d4bc6f8245b7` |
| `LUM-T02/tiles/lumen_t02_00_curb_horizontal_complement.png` | 32 × 32 | `00a128c2fd05ef27e229713dbc1ac1f954dfe57efdfcbb7e137ce73c6bd9ef32` |
| `LUM-T02/tiles/lumen_t02_01_curb_vertical_complement.png` | 32 × 32 | `3243f5824979464101b2448a2a0ee34d055a619b56c6816f5b62d8b789962191` |
| `LUM-T02/tiles/lumen_t02_02_corner_inner_90.png` | 32 × 32 | `c9d01d1e00c378918ee3681c81ff811eb14b5ec4e6ec7e8e3558aba59ae46bc6` |
| `LUM-T02/tiles/lumen_t02_03_corner_inner_180.png` | 32 × 32 | `3d70b54c694dca2f42d1242f330d4b19ad6ce9812b1fa7daa0ce8de3ca5f91b4` |
| `LUM-T02/tiles/lumen_t02_04_corner_inner_270.png` | 32 × 32 | `44ce409a288ac618fd35b6c90993c11b12a272bb9fcd0603d26f7d15a1982b7d` |
| `LUM-T02/tiles/lumen_t02_05_corner_outer_90.png` | 32 × 32 | `5eda8b8cf822d484a68c5bc97d0fb8452e460c331fb7c26cdb42828004f23187` |
| `LUM-T02/tiles/lumen_t02_06_corner_outer_180.png` | 32 × 32 | `8f18dd1aeed06023c026df35c4cda2f8b4b65e854aaa33073ea92283b6b03e5d` |
| `LUM-T02/tiles/lumen_t02_07_corner_outer_270.png` | 32 × 32 | `1a4a74329acdaecb4a026256e4193356f6ead7fe3a0a797441278ac8449198b4` |
| `LUM-T02/tiles/lumen_t02_08_metal_transition_north.png` | 32 × 32 | `ecdf2a9be96f2dbabaa67908f2ffb7171e2d5992a3bfa4553a4a855a96c5be59` |
| `LUM-T02/tiles/lumen_t02_09_metal_transition_south.png` | 32 × 32 | `851b0888e8a6c02d730b08b1988c49aed6f733973247b678dbc06c222941895e` |
| `LUM-T02/tiles/lumen_t02_10_metal_transition_east.png` | 32 × 32 | `1523aaa6cae876658f57aa1ee538a1c7210ea5dfa1421af769bafd5d273eebf6` |
| `LUM-T02/tiles/lumen_t02_11_metal_transition_west.png` | 32 × 32 | `922b40e20260a994f23eb50409efcee9cdf0ac1ea78aa08d60f4b286c6505875` |
| `LUM-T02/tiles/lumen_t02_12_ramp_north.png` | 32 × 32 | `1c64359329db440541389bf62fcfcf2170701610a13fbeec30191d399bd04b6a` |
| `LUM-T02/tiles/lumen_t02_13_ramp_south.png` | 32 × 32 | `4c4c0c1a52366813ff87f1604245d1f410e7860734817b22d64175adc564198d` |
| `LUM-T02/tiles/lumen_t02_14_ramp_east.png` | 32 × 32 | `8e994b823ab956bb15f4ec076435e06755c3719e4d9c4661e78cb0e1af74f7c6` |
| `LUM-T02/tiles/lumen_t02_15_ramp_west.png` | 32 × 32 | `f90c9987eaf0b3e5da13d8d55bbafa3ff9f81b454209bc7429e04c72da4fe047` |
| `LUM-T02/validacao.json` | texto | `9f8a8006208133ea76575e0401ec32c60357b75c6b367f34a00cc410a67d2a3c` |
