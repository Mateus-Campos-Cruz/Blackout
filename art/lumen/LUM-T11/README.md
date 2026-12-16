# BLACKOUT — LUM-T11 v1.0

Candidato artístico para aprovação. Não integrado ao motor ou ao Tiled.

62 recursos principais, quatro atlas, seis dispositivos especiais, 205 entradas de estados e cinco animações (24 quadros). Origem local no canto superior esquerdo, pixels nativos. PNG RGBA e alfa binário. Todos os sprites independentes; sem terreno, sombras externas ou halos permanentes.

## Importação futura

| Grupo | Célula | Atlas | Colunas | Quantidade |
|---|---|---|---:|---:|
| A | 32×32 | 128×128 | 4 | 16 |
| B | 32×64 | 128×256 | 4 | 16 |
| C | 32×32 | 128×128 | 4 | 16 |
| D | 64×64 | 256×128 | 4 | 8 |
| E | variável | arquivos independentes | — | 6 |

Margens/espaçamento zero. Nearest neighbor. B não deve ser subdividido em células de 32×32. Os atlas principais contêm o defaultVisualState; atlas complementares powered, unpowered e emissive têm índices idênticos. Use o sprite ou atlas indicado pelos metadados. A pasta approved/ permanece vazia.

## Estados e física

O portão INT-01 mede 96×64; fechado, aberto, desenergizado e afetado pelo PEM. O PEM altera indicadores, não abre a passagem. Folhas móveis separadas; a animação de abertura não comanda colisão. A barreira INT-02 possui emissor, receptor e campo independentes, além de segmento de campo de 32×32 repetível horizontalmente; os pontos de montagem e comprimento exigem integração. A máscara do estado active contém o campo visual; powered contém somente indicadores. Os estados do checkpoint, interruptor, Registro 19-A, saída e melhoria são candidatos para os objetos existentes; não conferidos contra o protótipo em execução. Não foram atribuídas mecânicas de cura, hacking, inventário, raridade ou habilidades.

## Metadados

METADATA_LUM_T11.json: 62 recursos; INTERACTION_STATES: arquivos por estado; ANIMATIONS: 5 sequências, ordem, duração sugerida e loop; DEPTH_ANCHORS: origem, âncora, área visual (bbox semiaberto), ocupação física proposta e ponto de interação; LIGHT_SOURCES: 75 registros por recurso/estado, coordenada dentro da máscara; intensidade e raio são sugestões. Footprint usa [x,y,w,h] ou lista de retângulos; null significa sem bloqueio sugerido. Portão e barreira têm apoios independentes. Máscaras RGBA: alfa 255 para pixel luminoso e 0 para ausência; RGB é cor local de apresentação, não intensidade fotométrica. As máscaras de powered recompõem pixel a pixel o estado sobre unpowered; as máscaras de estados especiais podem conter somente regiões luminosas e não representam todas as mudanças mecânicas.

## Reutilização e arte

A-00 reutiliza o terminal real da LUM-T07; D-01 e D-03 reutilizam equipamento da LUM-T09. INT-02 reutiliza B-08 e B-09; INT-06 reutiliza C-14. As demonstrações utilizam terreno LUM-T01, edifícios LUM-T06, objetos LUM-T07, equipamentos/cercas/tubulações LUM-T09 e os novos recursos. Nenhuma alteração em pacotes anteriores ou motor. Originais são os próprios desenhos nativos, sem geração conceitual ou redimensionamento. As cenas não são mapas oficiais nem capturas de gameplay.

## Validação

Consulte VALIDACAO_LUM_T11.md e validacao.json. A validação objetiva não comprova qualidade estética, funcionamento, colisões ou integração no motor. A escala real dos seis objetos existentes deve ser conferida em gameplay.
