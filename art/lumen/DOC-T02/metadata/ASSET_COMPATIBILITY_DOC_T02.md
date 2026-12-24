# Compatibilidade · Guindaste-9

### Referências e escala

A Bíblia Narrativa Oficial v1.1, seção 9.2, identifica a antiga função portuária, a cobertura por contêineres, o braço baixo, o PEM, o laser de Íon e as fases do confronto. A cabine automática com vidros frios, a lança treliçada e a garra suspensa preservam a função de carga. A ruptura das placas revela cabos e uma coroa térmica. O estado desligado mantém a carcaça e perde o brilho.

A seleção de materiais segue a referência visual das Docas enviada pelo diretor, o DOC-T01 v1.1, o atlas de equipamentos do LUM-T14 e o HUD nas capturas de Lúmen. O guindaste de pedestal DOC-T01-G-00 continua sendo um equipamento ambiental separado. Os arquivos de referência estão identificados por caminho de produção e hash em originals/fontes_sha256.json. Os caminhos externos servem à rastreabilidade e não são dependências de execução do chefe.

| Referência | Célula | Visível | Ponto local |
|---|---|---|---|
| Base A00 | 128 × 96 | 126 × 81 | 64, 90 |
| Chassi A02 | 128 × 128 | 123 × 114 | 64, 112 |
| Fase 1 D00 | 256 × 256 | 212 × 196 | 82, 220 |
| Fase 2 D01 | 256 × 256 | 220 × 185 | 82, 220 |
| Matteo frontal | 64 × 80 | 40 × 62 | Referência original |
| Íon em suspensão | 72 × 58 | 61 × 38 | Referência original |

A célula completa equivale a 8 × 8 módulos de 32 px. A altura visível da fase 1 equivale a 3,16 vezes a de Matteo frontal. Na arena, Matteo olha para cima. Os personagens aparecem apenas nas demonstrações. O zoom inteiro 2× foi aplicado depois da composição.

### Recortes e profundidade

Origens no topo esquerdo, X cresce para a direita e Y para baixo. Coordenadas e dimensões em pixels nativos. **rect** contém x, y, largura e altura. **visible_xyxy** exclui as bordas direita e inferior no limite final. Índices locais começam em zero. Em folhas de peças heterogêneas cada recorte parte do topo esquerdo de sua célula com sobra transparente à direita ou abaixo. Leia o índice e o recorte declarados. As últimas células sem registro permanecem vazias.

Ordem sugerida de baixo para cima — piso, trilho e mesa, sinais, entidades por apoio, braço conforme oclusão, efeitos e HUD. O corpo usa o Y da base. A ponta móvel tem coordenadas próprias. O retângulo de composição inclui ar livre. No pórtico H10 as duas sapatas são independentes. Em H06 foi sugerido somente um apoio para revisão local. As sugestões de ocupação e contato são estudos em coordenadas locais. A decisão de colisão, dano e oclusão depende da composição de jogo.

### Montagem articulada

A10, D00 e C02_00 mostram a mesma pose. A07 e A08 são atalhos de A03 com E00 ou E01. Para substituir o disco use A03 e uma camada E centralizada. O chassi fornece a referência de montagem para A09 e X00–03. Os componentes X04–06 são efeitos locais. O pino da lança B01 recebe B03, B04 e B09 ou B11. A junta B05 conecta B02. B13 recebe o cabo B12 e o cabo sustenta uma das três ferramentas B06–08.

Cada entrada de **draw_back_to_front** descreve, pela ordem, o ID da peça, o destino da âncora, o ângulo absoluto e a altura opcional de recorte a partir da primeira linha. Somente o cabo é recortado em altura e pode ser repetido. Para cada pixel de destino, subtraia o destino do pivô, aplique a rotação inversa e some o pivô local. Arredonde ao inteiro mais próximo com empates para o par. Ignore amostras externas. Sobreponha na ordem dada. Cada pose tem valores explícitos de ombro, junta, polia, suspensão, ponta e centro de energia.

Os movimentos usam um perfil de montagem voltado à direita. C04 é uma varredura independente com seu próprio início. C03 chega diretamente ao início de C05. C05 termina junto da pose inicial de C06 e C08. C09 representa a resposta local ao PEM e termina em exposição. C10 mostra somente a reação ao contato do laser. C11 perde a carenagem e C13 termina em I00. O WebP seleciona trechos para apresentação e retorna ao início por corte. O arquivo originals/montagem_previa.json registra a edição. Não há interpolação automática entre quaisquer pares de clipes.

### Animações do chefe

| ID | Ação | Quadros | ms totais | Ciclo | Marcações por quadro |
|---|---|---:|---:|---|---|
| C00 | Inativo | 4 | 2080 | sim | — |
| C01 | Inicialização | 8 | 1275 | não | 1 · sinal de partida, 5 · trava liberada |
| C02 | Vigilância | 4 | 1165 | sim | — |
| C03 | Preparação de ataque | 6 | 915 | não | 1 · antecipação, 5 · suspensão |
| C04 | Ataque horizontal | 8 | 900 | não | 3 · varredura, 5 · alcance lateral |
| C05 | Impacto do braço | 8 | 873 | não | 5 · contato no piso, 6 · rebote, 7 · braço baixo |
| C06 | Retração do braço | 6 | 785 | não | 0 · fim da suspensão baixa |
| C07 | Recuperação | 4 | 910 | não | 0 · início da recuperação, 3 · repouso mecânico |
| C08 | Exposição de vulnerabilidade | 6 | 930 | não | 2 · abertura, 5 · núcleo visível |
| C09 | Reação ao PEM | 6 | 785 | não | 0 · contato elétrico, 2 · interrupção, 4 · exposição |
| C10 | Reação ao laser de Íon | 4 | 502 | não | 0 · contato no núcleo, 2 · dissipação |
| C11 | Transição de fase | 10 | 1415 | não | 3 · travamento, 4 · ruptura da carenagem, 9 · sistema instável |
| C12 | Sobrecarga | 8 | 1175 | sim | 3 · aquecimento máximo |
| C13 | Derrota | 12 | 1755 | não | 3 · falha, 6 · queda, 8 · braço no piso, 11 · desativação |

### Energia, efeitos e leitura

O disco E possui 48 × 48 px. E00 representa proteção ativa, E01 exposição, E02 carga, E03 desativação pelo PEM, E04 contato do laser, E05 superaquecimento, E06 dano e E07 destruição. E08 acrescenta uma proteção sem alimentação para o repouso. E03, E07 e E08 têm máscara vazia por intenção. Um efeito elétrico sobreposto à desativação pode emitir separadamente. A cor local do material permanece no sprite. O motor decide a luz emitida em cada instante.

As máscaras são brancas com canal alfa e preservam somente os pixels luminosos visíveis. As folhas de máscara têm o mesmo recorte das folhas de cor. Em um quadro composto a máscara é a união das emissões visíveis. Para cores independentes escolha a montagem modular ou separe os tons da paleta reservada. Evite somar a máscara de um quadro às máscaras das peças que o compõem. Os valores de raio, cor e ganho são referências artísticas.

F02, F03, F05 e F06 incluem camadas de poeira, faíscas, fumaça e vapor do LUM-T12, respectivamente. Os seis quadros de cada fonte foram reutilizados em tamanho nativo em composições de 96 × 96 px. Os demais efeitos são novos. A máscara circular do T12 foi usada apenas para simular iluminação na apresentação. A opacidade de FX e sinais é gradual. O restante da arte mecânica tem alfa binário. G usa silhuetas, contornos, setas e glifos. As variantes 0 e 1 são alternativas leve e acentuada.

### Compatibilidade de arena e interface

H00 mede 32 × 96 e H01 mede 160 × 96. Conecte lateralmente com o topo em comum e use os trilhos centrados nas linhas 12 e 76. Essa bitola dupla atende à base de carga. Ela pode ocupar o mesmo piso do DOC-T01. A conexão direta ao trilho simples F-00 exigiria adaptação. H02 repete em X. H03 e H04 preservam os 96 × 64 dos compostos vermelho e azul C-COMP-01-0 e C-COMP-00-0 do DOC-T01 v1.1 com danos novos. H05 é um decalque de chão. H07 pode ser exibido separadamente ou dentro de I00.

A arena de estudo tem 544 × 352 px. O canto superior da célula do chefe está em (142, 20) e o apoio em (224, 240). Personagens, ambiente e luz de demonstração não integram os PNGs do chefe. As camadas da interface usam origem local no topo esquerdo de uma área de 320 × 40. A ordem sugerida está no registro principal. Recorte horizontalmente U02 sem esticar. O marcador de transição é opcional. A proporção e a posição finais dependem do HUD real.

Nenhum arquivo define regras de combate, percentuais de vida, recompensas ou eventos narrativos. A compatibilidade é gráfica e documental. Falta verificar a implementação 015, oclusão nas rotas reais, contraste de interface, leitura em movimento, desempenho e aprovação artística.
