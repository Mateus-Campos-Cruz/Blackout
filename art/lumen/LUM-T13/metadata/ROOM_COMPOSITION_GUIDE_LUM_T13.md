# Guia de composição modular — LUM-T13
Residential Interiors · v1.0 · BLACKOUT

Este é um contrato artístico proposto, **não uma configuração de jogo já integrada**. A grade básica é de 32 × 32 pixels. Use IDs locais estáveis; atribua GIDs somente no processo de integração de mapas.

## 1. Ordem de composição

1. Escolher a área de piso. A família A é opaca, repetível na própria família de textura e não contém sombras de mobiliário.
2. Definir a rede de paredes por conectividade cardinal. Use o tile B que tem exatamente as ligações dos vizinhos. As arestas de conexão visíveis têm largura de 16 px (coordenadas locais 8..23).
3. Reservar uma célula lógica inteira de 32 px para cada porta. Interromper ambas as conexões de parede do lado do vão e usar os batentes orientados correspondentes. A família C tem 32 × 64, com a célula lógica no retângulo local [0,32,32,32]; a âncora gráfica é [16,48]. Se o vão está em (gx,gy), a origem do sprite é (32gx,32gy−32). O batente encerra a parede na própria célula adjacente, sem invadir o vão.
4. Montar móveis e utilidades por suas dimensões visuais e retângulos físicos sugeridos em `TILE_REGISTRY_LUM_T13.json` e `COLLISION_HINTS_LUM_T13.json`. A célula de atlas de 64×64 é embalagem, não ocupação física fixa.
5. Posicionar objetos pessoais F e equipamentos G sobre suas superfícies, piso ou paredes conforme `mount`. Para itens sobre móveis, herdar a âncora e ordem do móvel-pai. Não bloquear circulação só porque há pixels visíveis.
6. Aplicar o buffer dinâmico de iluminação do sistema 008 aos emissores habilitados. As máscaras de emissão correspondem somente aos pixels luminosos reais, preservando cor e alfa. T12 fornece as máscaras neutras sugeridas de halo. As cores/raios/intensidades dos metadados são ajustes artísticos, não regras de gameplay.

## 2. Tabela definitiva de modularidade B

N = norte, E = leste, S = sul, W = oeste. As conexões são cardinalmente explícitas, sem rotação ou flip de GID. "Interno" e "externo" têm a mesma topologia de canto e acabamento central distinto.

| Índice | Tile | Conexões de parede | Interface especial |
|---:|---|---|---|
| 00 | Horizontal superior | E, W | — |
| 01 | Horizontal inferior | E, W | — |
| 02 | Vertical esquerda | N, S | — |
| 03 | Vertical direita | N, S | — |
| 04 | Canto interno NE | N, E | — |
| 05 | Canto interno ES | E, S | — |
| 06 | Canto interno SW | S, W | — |
| 07 | Canto interno WN | W, N | — |
| 08 | Canto externo NE | N, E | — |
| 09 | Canto externo ES | E, S | — |
| 10 | Canto externo SW | S, W | — |
| 11 | Canto externo WN | W, N | — |
| 12 | Extremidade N | N | — |
| 13 | Extremidade E | E | — |
| 14 | Extremidade S | S | — |
| 15 | Extremidade W | W | — |
| 16 | Encontro T NES | N, E, S | — |
| 17 | Encontro T ESW | E, S, W | — |
| 18 | Encontro T SWN | S, W, N | — |
| 19 | Encontro T WNE | W, N, E | — |
| 20 | Cruzamento | N, E, S, W | — |
| 21 | Divisória horizontal | E, W | — |
| 22 | Divisória vertical | N, S | — |
| 23 | Desgastada horizontal | E, W | — |
| 24 | Desgastada vertical | N, S | — |
| 25 | Rodapé horizontal | E, W | — |
| 26 | Tubulação doméstica horizontal | E, W | — |
| 27 | Batente N | N | Vão ao sul |
| 28 | Batente E | E | Vão a oeste |
| 29 | Batente S | S | Vão ao norte |
| 30 | Batente W | W | Vão a leste |
| 31 | Rodapé vertical | N, S | — |

Exemplo de perímetro de 5×4 células (índices B):

```
09   00   00   00   10
02   ..   ..   ..   03
02   ..   ..   ..   03
08   30   C    28   11
```

O vão C substitui uma célula inteira de parede. Para uma porta no eixo vertical, o batente superior é B-27, o inferior B-29. Os quatro batentes têm uma interface adicional de porta até a borda do próprio tile; essa interface **não** é uma conexão com outra parede. Os 481 pares de arestas normais compatíveis foram comparados em RGBA. Para os cantos e cruzamentos, consulte a montagem `previews/assembly_tests/wall_network_preview.png`.

## 3. Portas C

Colunas N, E, S, W. Linhas fechada, parcialmente aberta, aberta.

| Orientação (coluna) | Fechada | Parcial | Aberta | Vão | Batentes adjacentes |
|---|---:|---:|---:|---|---|
| N | 00 | 04 | 08 | parede E–W, passagem N–S | B-30 / B-28 |
| E | 01 | 05 | 09 | parede N–S, passagem E–W | B-27 / B-29 |
| S | 02 | 06 | 10 | parede E–W, passagem N–S | B-30 / B-28 |
| W | 03 | 07 | 11 | parede N–S, passagem E–W | B-27 / B-29 |

O sentido N/S ou E/W escolhe a representação explícita da folha. Não há pilar dentro do vão nem coluna adicional. A folha aberta permanece como traço gráfico junto à extremidade do vão; os 32 px de passagem lógica são uma reserva de mapa, não colisão automaticamente gerada. O motor controla ocupação física, animação, estado e interação. Os 12 sprites compartilham o mesmo ponto de ancoragem e foram testados com batentes.

## 4. Profundidade e sobreposição

- `ground`: piso primeiro.
- `wall_grid`: rede de paredes; preservar subdivisão e recorte quando houver interior oculto.
- `world_y_sorted`: objetos com apoio físico; ordenar pelo Y mundial da âncora, não pelo topo do sprite nem pelo tamanho da célula. Assim o personagem pode passar atrás do topo de estantes/armários/geladeira e na frente de sua base.
- `door_y_sorted`: âncora da porta no centro do vão. O estado aberto deve ser controlado pelo motor; evitar ponte artificial de colisão fixa sobre a folha.
- `surface_overlay`: objeto de mesa/bancada (caneca, livros, equipamentos etc.) herda suporte, posição e profundidade do sprite-pai.
- `wall_mounted`: armários superiores, chuveiro, espelho, painel, interruptor, luminária. Não ocupar piso como se fossem mobiliário. Se houver suporte físico abaixo, tratar separadamente.
- `ceiling_overlay`: luminárias/detectores no teto. Em cutaway sem teto, suprimir sua geometria visual e manter o emissor; a prévia demonstra essa escolha.
- **E-11 (box):** a moldura possui interior transparente. Para sobreposição com o personagem dentro do box, recomenda-se separar a frente (a partir de y=49) da parte superior/laterais que podem ser desenhadas atrás; os recortes/layers definitivos são responsabilidade da integração. A textura fica intacta. Testar linhas de ordenação, colisão e visibilidade dentro/fora.
- **D-06/D-07/D-11/D-12/D-13/D-14/D-15, E-00/E-07/E-15:** são exemplos de sprites cuja altura/parte superior pode ocluir personagem. As âncoras sugeridas e bounds estão em `DEPTH_ANCHORS_LUM_T13.json`. O motor ainda deve validar o comportamento.

Não se declarou colisão definitiva, nem navegação ou compactação de hitboxes. As áreas físicas são guias em pixels de origem do sprite.

## 5. Energia e iluminação

A família G tem 13 máscaras emissivas individuais; F-14 e F-15 adicionam duas máscaras. Os atlases acompanhantes de emissão F/G respeitam o layout original, com células não emissivas transparentes. Usar o mesmo retângulo de recorte, âncora e ordem gráfica do sprite-pai. A superfície emissiva deve usar o RGB da máscara; a luz local pode ser modulada dinamicamente de forma independente.

G-11/G-12 representam o mesmo equipamento desligado/ligado; F-13/F-14 representam a mesma vela apagada/acesa. Nos demais dispositivos, nenhuma textura de estado desligado distinta foi solicitada; habilitar/desabilitar a máscara ou suprimir os pixels emissivos pela lógica de estado. F-14 independe da rede elétrica. G-13 pode usar circuito de emergência separado. Não gravar halo ou sombras em tiles de piso. O raio é nominal em pixels do mundo, intensidade 0–1.

## 6. Montagens demonstrativas

- Sala, quarto, cozinha e banheiro/corredor: 12×9 células lógicas, canvas 384×288.
- Residência completa: 21×15 células, canvas 672×480; contém sala, quarto, cozinha, banheiro, serviço, corredor e entrada, 108 tiles de parede e seis vãos de porta. Mesma geometria nos dois estados de energia.
- Teste de rede (14×11): contém retângulos, corredores, T, cruzamentos, divisórias, cantos e portas em estados diferentes.
- Teste visual de 16 pisos: repetição individual 3×3 por material. O piso danificado repete o mesmo defeito; mesclar materiais diferentes é decisão de design (não uma autotile de transição).
- Teste de 12 portas: montagem por estado/orientação, com batentes reais.

As demonstrações são composições offline dos recursos entregues, com cálculo da luz apenas para prévias. Não correspondem à planta canônica de Matteo e Bruny nem a um mapa jogável. O inventário de recursos e posições é rastreável em `validation/DEMO_COMPOSITION_SOURCES.json`.
