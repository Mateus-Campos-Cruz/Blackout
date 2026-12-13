# Pipeline de arte e mapa — BLACKOUT

## Atualização dos protagonistas

`rebuild_characters.py` recria os sprites jogáveis de Matteo e Íon a partir das pranchas em `reference/matteo_ion/` (requer Pillow). Os nomes técnicos `mateus_*` dos recursos existentes permanecem por compatibilidade. Depois execute `pack_atlases.py` para atualizar os atlases. Os recortes usam escala e alinhamento fixos; as sequências de ataque são reproduzidas uma vez, sem reiniciar antes de terminar. As pranchas de esquiva e PEM contêm resíduos de fundo, então essas ações usam poses limpas de caminhada ou repouso com os efeitos do próprio jogo. O voo, laser e varredura de Íon compartilham o ciclo limpo de asas; o laser é desenhado pelo jogo. Os estados antigos de dano e queda ainda não foram substituídos e não são usados na renderização atual.

## Status real das imagens

Pranchas visuais criadas por IA são **conceitos**, não atlases com pixels rigorosamente alinhados. Os quadros em `assets/sprites/` foram recortados, receberam máscara para descartar transparência residual e foram centralizados em células de tamanho padronizado. Isso fornece elementos utilizáveis no protótipo, mas ainda pede correção manual para produção.

## Assets efetivamente exportados

Os inimigos são gerados a partir das pranchas em `reference/Enemys/` por `rebuild_enemies.py` (requer Pillow). Cada um tem cinco poses; o jogo seleciona repouso, movimento e dano conforme o estado, e o cão também usa a pose de ataque. Execute `pack_atlases.py` após gerar os sprites para atualizar o atlas.

O drone é gerado separadamente por `rebuild_drone.py` usando as cinco imagens individuais em `reference/Enemys/Drone/`. O sensor vermelho serve de ponto de registro. O jogo usa as imagens 0 a 4 para parado, esquerda, direita, cima e baixo, respectivamente. As referências são poses frontais, portanto cima e baixo não são vistas de costas ou de perfil. Após regenerar o drone, execute `pack_atlases.py`.

- `mateus_{down,right,up,left}_idle.png`: quatro direções básicas.
- `mateus_{direction}_{walk,attack,dodge,pem}_{0..3}.png`: quatro quadros por ação e direção.
- `ion_{hover,laser,scan}_{0..7}.png`: 24 quadros separados.
- `{drone,dog,humanoid}_{0..4}.png`: quinze quadros de adversários.
- `mateus_hurt.png` e `mateus_downed.png`: estados adicionais.

## Tilemap e colisão

- Grid de 32 × 32 px.
- Mapa JSON de 64 × 44 tiles.
- Os IDs sólidos 2, 3, 4, 10 e 11 valem apenas para a conversão de formatos antigos.
- O portão energético fica na célula `(34,18)` e se torna atravessável somente após PEM + laser.
- O jogo consulta a máscara de `Collision` por `solidTile`. O desenho usa apenas `terrain`. O tileset lógico `collision.tsj` aponta para `collision.png`, uma peça de editor.

## Refinamento recomendado em Aseprite

1. Abrir cada quadro PNG de personagem.
2. Corrigir cabelos, contornos, dedos e sapatos frame a frame.
3. Recentrar a planta dos pés e padronizar o ponto de origem.
4. Garantir o mesmo tamanho e paleta em todos os quadros.
5. Exportar sprite atlases com uma sequência por ação/direção e metadados.
6. Revisar o movimento em 8–12 FPS.

## Edição em Tiled

Abra `assets/world/lumen.tmj` para editar o terreno oficial. Preserve o legado e suas propriedades. Para alterar a arte, bloqueie `Collision` e pinte `terrain` com `lumen.tsj`. Para alterar a geometria, bloqueie `terrain`, exiba `Collision` e pinte com a peça de `collision.tsj` para bloquear ou apague para liberar. Oculte a camada lógica ao salvar. O candidato foi retirado e `tests/fixtures/lumen_terrain.tmj` é apenas uma referência. Consulte o [contrato e a validação](TILED_INTEGRATION.md) antes de exportar. Camadas gráficas adicionais e objetos de gameplay ainda não são aceitos.

## Migração futura para Phaser

- `game.js/step` → `Scene.update`.
- `collides`, `solidTile` → camada de colisão do Tilemap / corpos Arcade.
- `assets/sprites` → spritesheets de animação.
- `GameState` e `save` → sistemas de estado e persistência TypeScript.
- UI HTML → UI Scene ou HUD híbrido.

A versão atual é um **vertical slice em Canvas 2D**, não Phaser. A migração deve ser feita sem perder comportamento e dados de colisão.

## Edição operacional multicamadas 004-D

As camadas gráficas opcionais são `details`, `structures` e `foreground`, nessa ordem entre `terrain` e `Collision`. Use o atlas visual existente, edite física separadamente e mantenha `Collision` ao final. Para gerar e abrir um exemplo temporário, validar a edição e comparar uma exportação, siga o [procedimento operacional](ARQUITETURA_GRAFICA_004.md#implementação-004-d--integração-operacional-multicamadas). As imagens oficiais não foram modificadas.

A inspeção manual do exemplo multicamadas no Tiled 1.12.2 foi informada pelo usuário na 004-E. Os detalhes, os limites das capturas e os testes automatizados estão no [encerramento da 004](ENCERRAMENTO_IMPLEMENTACAO_004.md).

## Planejamento 005-F — três atlas de terrenos

A auditoria independente [ART-002](../art/lumen/VALIDACAO_BIBLIOTECA_TERRENOS.md) cobriu LUM-T01 (16 tiles; 128 × 128), LUM-T02 (16; 128 × 128) e LUM-T02-C01 (8; 128 × 64), todos em grade 32 × 32, com margem e espaçamento zero. A biblioteca contém 40 tiles e permanece em `art/`, fora do Git nesta etapa. Os três pacotes foram aprovados tecnicamente com ressalvas e posteriormente aprovados pelo desenvolvedor para integração experimental; a aprovação definitiva depende do cenário composto e do gameplay.

A 005-F deverá integrar os três atlas **incrementalmente**, e não apenas o T01. Para cada pacote: conferir hash, PNG e transparência; revisar visualmente; definir identidade estável e TSJ aprovado; manter índice local por atlas; importar em mapa de teste; verificar terreno e detalhes, round trip, imagens, Canvas e minimapa; e testar máscara física independente e gameplay antes de integrar o seguinte. Preservar o atlas histórico `lumen` e não inferir colisão a partir do desenho.

Planejamento de camadas: T01 00–11, T02 00–15 e C01 00–05 em `terrain`; T01 12–15 e C01 06–07 em `details`. Categorias semânticas para minimapa e mapa ampliado devem distinguir via, calçada, transição, metal e rampa visual por identidade e índice; detalhes não devem substituir a categoria do terreno. O C01 completa cantos industriais externos; cantos internos industriais, repetição visual, diagonais e rampas são limitações que exigem decisão artística. Nenhum PNG, TSJ artístico ou catálogo de produção foi alterado na 005-E.

## Preparação efetiva 005-F1

As cópias dos três atlas auditados estão em `assets/world/tilesets/lumen/`, com os mesmos SHA-256 dos originais em `art/`; apenas os três PNGs consolidados foram copiados. O catálogo experimental reconhece as três identidades e a semântica gráfica por índice local. Nenhum TSJ definitivo ou mapa jogável foi criado e a produção continua bloqueando mapas mistos. Na época, T01 foi aprovado para integração experimental; posteriormente o desenvolvedor aprovou também T02 e C01. A lista operacional de caminhos artísticos, a criação de TSJ e a importação Tiled ficam para a 005-F2. Consulte [Integração artística 005-F1](INTEGRACAO_ARTISTICA_005F.md) para hashes, camadas, resultados e capturas.


## Preparação efetiva 005-F2

Os três TSJ externos foram criados em `assets/world/tilesets/lumen/`, ao lado dos PNGs inalterados. O mapa separado `assets/world/lumen_artistic.tmj` registra lumen, collision e os três atlas artísticos, mas preserva terreno e física históricos; as camadas extras permanecem vazias. O Tiled e o Canvas foram testados com arquivos reais exportados usando uma demonstração temporária, sem executar a composição da cidade. O desenvolvedor confirmou posteriormente a inspeção manual e aprovou T02/C01 para integração experimental. O plano da 005-F3 está em [Integração artística 005-F](INTEGRACAO_ARTISTICA_005F.md).
