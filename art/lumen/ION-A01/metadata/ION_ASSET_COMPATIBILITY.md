# ION-A01 · Compatibilidade e integração futura

## Origem e decisões de produção

Foram consultadas diretamente a captura de jogo `image(20261221-221625).webp` (197 × 200 px), a prancha `ion_concept_sprite_sheet.webp` (1448 × 1086 px), a Bíblia Narrativa Oficial e os arquivos nativos do repositório BLACKOUT. As imagens anexadas e os 24 PNGs de Íon foram preservados byte a byte sob originals/. Os PNGs legados de hover, scan e laser têm 72 × 58 px, alfa binário e quatro imagens distintas entre 24 arquivos. A pose nativa é frontal; não se tratou a prancha conceitual como grade regular.

A prancha possui dez faixas visuais com poses de voo frontal, voo lateral estacionário, avanço lateral, manobra, análise, carga, ataque com feixe, interação, retorno e interferência/recuperação. Ela contém elementos não pertencentes ao corpo, brilhos parcialmente transparentes, feixes e terminais. Os recortes selecionados foram individualmente anotados e isolados pela componente dominante de alfa, limiar 145, com limpeza de halos. O fator nearest-neighbor foi escolhido por pose (0,47–0,55), usando a referência real como calibragem. Não se redimensionou a prancha inteira como atlas. A nova vista dorsal foi desenhada em pixels nativos e reutiliza as asas originais; não é uma inversão vertical e não mostra olhos frontais. Algumas vistas diagonais, manobras e estados articulam apenas penas distais ou mudam discretamente a energia. Oeste e sudoeste se apoiam em simetria horizontal das poses correspondentes para preservar a anatomia; noroeste usa pose própria da prancha. Não foi identificado símbolo assimétrico explícito que exija alteração nesta etapa. A equivalência visual definitiva deve ser revisada pelo diretor.

Os detalhes de origem de cada quadro estão no campo `source` do registro de sprites. Os retângulos manuais da prancha estão em originals/source_audit.json. As referências de Matteo e de cenário usadas nas prévias têm hashes em originals/preview_sources.json. As poses-mestre em originals/masters/ são derivadas, não novos originais canônicos.

## Escala, âncora e profundidade

No código lido do repositório, a imagem legada de hover/scan é desenhada em 65 × 58 px e a do laser em 72 × 58 px. O PNG tem largura nativa 72 px. A regra de imagem de hover é equivalente ao canto superior esquerdo (ion.x − 32,5; ion.y − 47), com apoio inferior em ion.y + 11. A célula proposta é de **96 × 80** com pivô **(48,40)**. A pose frontal HOV_S tem os pixels do arquivo original deslocados de (12,11) na célula, sem escala ou alteração de cor. Assim, o centro corporal projetado sugerido é (ion.x, ion.y − 18) no sistema legado consultado; arredondar a posição final conforme a configuração de pixel snapping existente.

```text
topLeft = worldBodyAnchor - [48, 40]
laserOriginWorld = worldBodyAnchor + (laserOriginLocal - [48, 40])
interactionOriginWorld = worldBodyAnchor + (interactionOriginLocal - [48, 40])
```

Manter o ponto de profundidade no solo projetado separado do corpo em voo. Se o motor já aplica altitude, não somá-la novamente. A posição de sombra e a ordenação definitiva são responsabilidades do motor. A caixa visual é o bbox de alfa, não colisão. A escala 1:1 evita a compressão horizontal anterior de 65/72; a frente terá aproximadamente 10,8% mais largura aparente que no hover/scan antigo, mas o mesmo tamanho nativo usado anteriormente no laser. Caso a identidade de escala exija exatamente o antigo hover comprimido, essa decisão deve ser feita em integração experimental, não pela deformação dos novos atlas. As novas poses têm dimensões visíveis variáveis segundo a abertura das asas. A célula não é a altura do personagem.

## Seleção de direção

Tela com x para a direita e y para baixo. Quantizar atan2(dy,dx) em setores de 45°: E = 0°, SE = 45°, S = 90°, SW = 135°, W = ±180°, NW = −135°, N = −90°, NE = −45°. Usar o vetor de velocidade do próprio Íon, não necessariamente o de Matteo. Em repouso conservar o último rumo válido. Para laser usar vetor entre bico e alvo. Histerese e limiares de velocidade são decisões futuras do motor. A tabela ION_DIRECTION_REGISTRY identifica clipes por direção, curvas adjacentes e aceleração/desaceleração/hover. Manobras não precisam bloquear o movimento do companheiro.

## Atlas e animações

Índices locais base zero, ordem por linha, margens/espaçamento zero. Os três atlas principais têm 8 × 8 células. Os demais têm uma linha por sequência, com células não utilizadas transparentes ao fim de uma linha mais curta. Cada duração sugerida corresponde ao quadro listado, não à taxa global do jogo. A transição e os eventos são exemplos artísticos. Não é necessário executar bem-sucedidamente todas as etapas visuais para preservar a habilidade já existente.

- HOV e FLY: loop, com 800 ms e 640 ms respectivamente.
- TURN: curvas de 45°, com endpoints de voo; C_: transições e manobras nomeadas. Todas com 4–8 quadros.
- LASER: oito orientações explícitas, corpo e feixe separados. A dica timeline contém identificação, preparação, carregamento, disparo, sustentação, recuperação e retorno. Os quadros 4–5 duram juntos 200 ms; a sequência completa não altera o tempo de jogo.
- INT: sete etapas disponíveis para aproximações aos terminais à direita e à esquerda. A última inclui mudança de rumo para retorno. O terminal não integra o recurso corporal. Análise e processamento repetem enquanto o motor determinar. O projeto ainda deve decidir posicionamento e condições de uso; não foram inventadas habilidades.
- EN: oito estados, seis quadros para cada rumo. EN_6 termina em desativado e EN_7 começa exatamente nesse mesmo quadro; a primeira pose do estado off não emite luz. O último quadro desligado deve poder permanecer com os canais emissivos apagados até a mudança de estado. No prólogo consultado, a supressão e reativação usam visibilidade e um desenho frontal estático com alfa 0,42 antes da reativação, sem sprites exclusivos de reativação a reaproveitar. As sequências EN são opções artísticas, não substituição automática desse evento.

## Laser do jogo e efeitos

A inspeção de game.js do repositório (blob Git f6afb2a90f0cc9138285a0fac34fef8a6692084e) confirmou traço Canvas de cor #47e8ff, vida de 0,2 s e largura 2 + 4·k px, com k sendo fração do tempo restante. O arquivo vfx/laser/legacy_beam.json registra essa referência. Usar a linha procedural atual e seu ponto final controlado pelo motor, apenas substituindo a origem visual pelo bico se for apropriado. Três segmentos de 32 × 8 px são uma referência raster opcional de 2, 4 e 6 px; não um feixe fixo nem uma nova lógica. Caso o ataque existente comece imediatamente, selecionar na hora os quadros de disparo pela janela de 200 ms sem atrasar o acerto. As estrelas locais do bico, círculos de carga, análise, link, dados, confirmação e interferência são efeitos separados de escala nativa 32 × 32, âncora (16,16). Usar a intensidade/visibilidade conforme o estado atual. Os efeitos adicionais são propostas visuais, não poderes novos.

## Emissividade

Os sete canais são eyes, beak, wings, tail, components, laser_charge e interaction. Cada atlas-base tem uma máscara por canal e uma união com as mesmas dimensões, grade e recortes. Máscaras brancas, alfa correspondente aos pixels de material ciano; regiões classificadas por anatomia relativa ao pivô e à ponta do bico. As regiões apagadas, ocultas ou sem canal têm transparência integral. VFX usam o próprio alfa. A união está disponível por quadro individual. Usar a união ou canais, nunca ambos ao mesmo tempo. Os canais estão geometricamente alinhados às texturas; é recomendada uma revisão semântica artística em poses sobrepostas, sobretudo diagonais, antes de aprovação. ION_LIGHT_EMITTERS apresenta sugestões de cor, intensidade e raio, sem prescrever comportamento de gameplay. Use composição aditiva conforme a iluminação dinâmica atual do BLACKOUT.

## Limites

Pré-visualizações constituídas de recursos entregues e artes anteriores disponíveis, não mapas reais editados nem screenshots de integração. A captura de referência e os sprites originais demonstram a escala. A vista dorsal e os oito rumos são propostas candidatas; ângulos diagonais derivam de poses corporais em inclinação. A validação offline não comprova legibilidade perfeita sob todas as situações, timing de combate, ordenação real, animações em jogo ou iluminação do Canvas. Sem alteração no repositório ou nos pacotes anteriores. Não foram feitos testes Tiled/Canvas.
