# Integração BLACKOUT × Tiled

## Física do jogo na 003-D1

O mapa oficial continua com uma camada. O adaptador gera a máscara do legado e do oficial na carga. O candidato usa a camada `Collision` e permanece separado. Em `game.js`, `boot` exige a máscara e cria o modelo uma vez por mapa. `solidTile` usa o estado atual do portão e `isLineBlocked` sinaliza a consulta do laser. A exceção do interruptor permanece em `laser`. O jogo só consulta `map.tiles` para desenho.

## Validação do candidato

Consulte o [relatório técnico](AUDITORIA_003_C4.md) para reproduzir as suítes e o Chrome com perfil temporário. O gerador de migração agora verifica o candidato em memória pelo leitor local antes de criar um arquivo novo. Ele aceita como origem o terreno oficial de uma camada com `lumen.tsj`.

A presença de `Collision` determina a fonte física na conversão. A obrigação de ter essa camada é adicional e depende do papel do arquivo. O carregador exige a camada em `lumen_collision_candidate.tmj` e o validador local também em `lumen_collision_candidate_export.json`. Uma cópia com outro nome sem camada nem referência lógica pode ter a estrutura válida do formato antigo. Preserve os nomes ao testar a migração. Antes de promover o candidato será preciso tornar a camada obrigatória no novo oficial.

## Ambiente confirmado

- Tiled instalado em `C:\Program Files\Tiled\tiled.exe`.
- Versão observada no metadado do executável: **1.12.2**.
- O binário Windows não emitiu stdout para `--version` e `--help` nesta máquina; a versão foi lida pelo `FileVersionInfo`. Os comandos foram confirmados por execução real dos fluxos abaixo.
- Sintaxe documentada pelo Tiled 1.12: `--export-map [format] <source> <target>`, `--export-tileset [format] <source> <target>` e `--evaluate <script>`.

## Arquivos

- `assets/world/lumen.tmj`: mapa editável, JSON Tiled.
- `assets/world/lumen.tsj`: tileset externo.
- `assets/world/tileset.png`: imagem oficial, 448×32, 14 tiles.
- `assets/world/lumen_map.json`: metadados legados e posições persistentes ainda usados pelo jogo.
- `tiled/BLACKOUT.tiled-project`: projeto Tiled portátil, com extensões relativas.
- `tiled/scripts/blackout-smoke.js`: demonstração mínima da API de scripting.
- `tools/validate_map.py` e `tools/read-map.js` validam os arquivos locais com Python da `.venv` e Node.js no `PATH`, sem pacotes adicionais.
- `scripts/`: atalhos PowerShell para abrir, exportar, validar e testar.

## Contrato do adaptador na 003-C2

Carregue `collision.js` antes de `map-adapter.js` no navegador. As páginas do jogo e de teste já usam essa ordem. O módulo expõe `window.BlackoutCollision`. O adaptador expõe `window.BlackoutMaps` e mantém a resposta `{ map, imageUrl }`. A imagem retornada continua sendo `tileset.png`.

| Chamada | Entrada | Origem da máscara |
| --- | --- | --- |
| `load('legacy')` | `lumen_map.json` | `fromLegacy` sobre os IDs locais legados |
| `load('tiled')` ou `load()` | `lumen.tmj` oficial | `fromLegacy` sobre os IDs locais convertidos de `terrain` |
| `load('tiled', { mapName: 'lumen_collision_candidate.tmj' })` | Candidato com `terrain` e `Collision` | Somente os GIDs de `Collision`, validados e copiados por `copyMask` |

Os caminhos são relativos a `assets/world/`. A propriedade `blackoutLegacy` aponta para `lumen_map.json`. O adaptador preserva os campos legados, inclusive `props`, `notes` e `collisionTiles`. A matriz visual `map.tiles[y][x]` guarda os IDs locais. A matriz booleana independente `map.collision[y][x]` tem 44 linhas congeladas de 64 células. O valor `true` indica bloqueio estático. A matriz também é congelada. A célula do portão (34, 18) permanece bloqueada no candidato. A consulta dinâmica é responsabilidade de `BlackoutCollision.create(map).isSolid`.

`inspectStructure` valida um mapa ortogonal finito, grade de 32 × 32, ordem `right-down`, IDs de camada positivos e distintos, dados JSON sem compressão, sem deslocamentos ou transformações. A única camada visual é `terrain`, visível. A camada opcional `Collision` vem depois dela e pode ser oculta ou visível no editor.

O tileset visual `lumen.tsj` (ou o equivalente incorporado) contém 14 peças. O ID local é o GID menos o primeiro GID visual. O tileset externo `collision.tsj` possui uma peça de 32 × 32 e referencia `collision.png`. Seu `firstgid` no mapa deve estar fora do intervalo visual. Em `Collision`, zero significa livre e somente esse `firstgid` significa bloqueado. A ausência da camada no candidato, dados inválidos ou falhas HTTP interrompem o carregamento. A conversão direta `convertTiled(map, tileset, legacy, tilesetUrl, root, logicalTileset)` exige o conteúdo do TSJ lógico no sexto argumento quando há camada física.

O jogo segue usando o mapa oficial e suas consultas físicas atuais. Para executar os testes unitários do adaptador e do módulo físico, use a raiz do projeto.

```powershell
node --test --test-isolation=none tests/collision.test.js tests/collision-map.test.js tests/map-structure.test.js tests/map-conversion.test.js
```

A suíte de navegador em `tests/tiled.html` compara o legado e o mapa oficial via servidor HTTP, com salvamento em memória.

### Planejado, ainda não suportado

- múltiplas camadas gráficas, object layers e templates;
- AutoMapping de ruas/quarteirões;
- posicionamento de inimigos e pontos de interesse a partir de objetos Tiled;
- exportadores específicos do BLACKOUT e toolkit completo.

## Operação na 003-C3

### Validar um mapa

Execute na raiz do projeto. O atalho sem parâmetros continua validando o mapa oficial.

```powershell
.\scripts\validate-lumen.ps1 -Map Legacy
.\scripts\validate-lumen.ps1
.\scripts\validate-lumen.ps1 -Map Candidate
.\.venv\Scripts\python.exe tools/validate_map.py assets/world/lumen_collision_candidate.tmj
```

Os formatos aceitos são o JSON legado, o Tiled com `terrain` e o Tiled com `terrain` seguido de `Collision`. Todos descrevem Lúmen com 64 × 44 células de 32 × 32 pixels, em um mundo de 2048 × 1408 pixels. Para os dois formatos Tiled, a projeção deve ser ortogonal e o mapa finito. Mantenha `Collision` oculta por padrão. Mostrar a camada no editor preserva a mesma máscara.

O PowerShell chama o validador Python. A leitura passa pelas funções `inspectStructure` e `load` do próprio adaptador, com um leitor local em Node.js que só fornece os recursos conhecidos da pasta do mapa. Não há acesso à rede. Os cinco IDs sólidos continuam definidos em `collision.js`. A verificação local também confere a assinatura, o cabeçalho e as dimensões dos PNGs dos tilesets Tiled. O candidato e sua exportação exigem a camada lógica. O GID de bloqueio vem do `firstgid` da referência a `collision.tsj`.

### Conferir a migração

```powershell
.\scripts\validate-lumen.ps1 -Compare
.\.venv\Scripts\python.exe tools/validate_map.py --compare assets/world
```

Ambos os comandos comparam cada mapa Tiled com o legado, célula por célula, em `collision` e `tiles`. A saída informa totais, contagens de divergências, coordenadas `(x, y)` a partir de zero e valores anterior e atual. A referência inicial tem 2.816 células, 1.709 livres e 1.107 bloqueadas. Uma divergência retorna código 1 nesse teste de migração. A validação individual aceita mudanças intencionais na matriz física sem exigir que reproduzam a arte. O gerador inicial `scripts/generate-collision.js` não é executado na validação.

### Exportar com o Tiled

```powershell
.\scripts\open-lumen.ps1
.\scripts\export-lumen.ps1
.\scripts\export-lumen.ps1 -ExportTileset
.\scripts\export-lumen.ps1 -Candidate
.\scripts\export-lumen.ps1 -Candidate -ExportTileset
```

O primeiro comando abre o mapa oficial. Os demais validam a entrada e geram, na ordem, `lumen_export.json`, `lumen_export.tsj`, `lumen_collision_candidate_export.json` e `collision_export.tsj`. A exportação manual grava ao lado das fontes e recusa um destino existente. Para trabalhar sobre uma cópia, passe `-World` com o caminho da pasta copiada aos scripts de exportação ou validação.

### Executar os testes operacionais

```powershell
.\.venv\Scripts\python.exe -B -m unittest discover -s tests -p test_validate_map.py -v
.\scripts\test-integration.ps1
```

A suíte Python usa cópias temporárias para testar entradas inválidas, outros GIDs, visibilidade e alterações independentes nas duas matrizes. A integração compara os três mapas, exporta cópias dos dois TMJs e dos dois TSJs pelo Tiled e revalida as saídas juntas em outra pasta temporária. Em seguida, executa `--evaluate` com `blackout-smoke.js`, remove os temporários e confere os hashes SHA-256 dos sete arquivos de origem. O teste de integração inclui a equivalência da migração atual.

Para repetir os testes históricos, execute `.\scripts\serve-game.ps1` e abra `http://127.0.0.1:8000/tests/tiled.html` no Chrome com perfil temporário. A suíte agora exercita também o candidato no jogo isolado. Compara a imagem inicial das três fontes e edita cópias das camadas em memória. Para automatizar, use o [bloco PowerShell da auditoria](AUDITORIA_003_C4.md#chrome-isolado) com a contagem final `72 passaram; 0 falharam` no lugar da contagem histórica de 48. O perfil é descartável e o salvamento dos testes fica em memória.

## Validação física 003-D2

A execução de referência passou nos 148 testes existentes. A execução final passou em 60 casos Node, 27 Python e 72 Chrome, sem falhas ou bloqueios. A integração Tiled 1.12.2 foi executada separadamente nas duas rodadas. O oficial, o legado e o candidato mantiveram 1.709 células livres e 1.107 bloqueadas. A comparação com o legado registrou zero divergências antes e depois das quatro exportações. Os sete arquivos de origem mantiveram seus hashes SHA-256.

### Cobertura reaproveitada e ampliada

Os 48 testes históricos e os 13 da 003-D1 permanecem na suíte. Estes últimos já verificavam o uso de um modelo nos três formatos, erros de máscara ausente ou inválida, edição independente das duas camadas, quatro estados do portão, reinício, save v1 e a exceção do interruptor. A 003-D2 acrescenta 11 cenários em [tiled-tests.js](../tests/tiled-tests.js). Cada cenário carrega o candidato via HTTP em um iframe isolado, usa armazenamento em memória e verifica uma única criação do modelo. Os casos de geometria controlada modificam somente a resposta JSON em memória.

| Cenários novos | Evidência |
| --- | --- |
| 3 de Mateus | Cada canto do volume com semieixos de 10 × 9 px detectou a peça isolada. O passo diagonal manteve a velocidade normalizada, deslizou pela parede e parou na quina. A esquiva respeitou o corredor de 32 px, a parede invisível e os quatro limites. |
| 3 de inimigos | Drone, cão e humanoide patrulharam, respeitaram a borda, perseguiram no corredor e atravessaram o portão apenas após a abertura. Pares de drones se separaram sem terminar dentro da parede ou sair do mapa, inclusive partindo de posições coincidentes. |
| 1 de projéteis | O disparo atravessou a peça apenas visual e foi removido na parede invisível ou nos limites. O impacto na parede prevaleceu quando a verificação de dano também alcançaria Mateus. |
| 1 de Íon | Com PEM ativo, o laser não acertou o inimigo atrás da parede física. Atingiu o alvo livre atrás da peça somente visual. A exceção do interruptor continua restrita ao alvo da missão. |
| 1 de transições | O laser comum atravessou a barreira em 4,983 s e voltou a ser bloqueado em 5,016 s. A reativação abriu o portão. Após dano fatal, o personagem retornou ao checkpoint (10,12) e o estado aberto persistiu na continuação. |
| 2 do candidato | Comparação visual com a camada lógica visível e campanha completa no arquivo original do candidato. |

O corredor, a esquiva nos limites e os projéteis foram exercitados com passos de 1/120 s, 1/60 s e 0,033 s. O último é o teto de `frame`. Nesse intervalo, a esquiva a 440 px/s percorre no máximo 14,52 px e o projétil a 195 px/s percorre 6,435 px. Nos cenários frontais testados, nenhum deles atravessou a parede de 32 px. Isso não garante a detecção de uma interseção curta numa diagonal.

### Partida e comparação visual

A campanha utiliza `start`, controles de direção em `pressed`, `step(1/60)`, ações reais e diálogos. O teste não atribui posição, fase, vida, mortes, flags de missão nem estado do portão. A rota sai de (10,12), conversa com Maia a partir de (18,12), alcança (33,18), cruza o portão e segue por (42,18) e (42,30) até o registro em (45,30). Após continuar o save, alcança (45,35) e a saída em (59,35). O roteiro aguarda a recarga do laser após o combate antes de acionar o interruptor.

O Chrome registrou 833 quadros de caminhada, fases 0 → 1 → 2 → 3 → 4, inimigos derrotados 0, 2, 3 e 4 e 3 pontos de vida ao final. O teste restaurou o save v1 em memória após o registro e após a conclusão. A igualdade integral dos PNGs obtidos por `canvas.toDataURL()` confirmou a mesma imagem inicial de 960 × 576 no legado, oficial e candidato com `Collision` oculta ou visível. A verificação de pixels abrange o quadro inicial. A partida automatizada verifica estados e consultas físicas ao longo da rota.

### Limitações preexistentes reproduzidas

Em sondagens adicionais, executei o código de `git show eaa5c61:game.js` e o da 003-D1 em contextos Node isolados, com o mesmo terreno, máscara equivalente, DOM mínimo e save em memória. O teste chamou as funções reais de simulação sem alterar arquivos. Os resultados abaixo foram iguais nas duas versões e ficam fora da contagem de testes aprovados. A quina examinada é a superior direita da célula sólida (13,20), em (448,640) px.

| Caso | Reprodução e impacto |
| --- | --- |
| Projétil, prioridade média | Posicione um drone a (449 − 6d, 635 − 6d), com d = 195 × 0,033 / √2, e Mateus 20d adiante nos dois eixos. Simule 0,66 s. A 33 ms por quadro, o disparo passa de (449,635) a aproximadamente (453,55; 639,55) sem testar o ponto intermediário em que o volume toca a parede. A vida cai de 6 para 5. A 16,5 ms, o disparo desaparece no quadro 13 e a vida permanece 6. |
| Laser, prioridade média | Com Mateus em (390,608), Íon em (428,623) e o único drone em (470,665), o segmento cruza a parede por cerca de 4,24 px entre amostras. O raio atinge o drone, que passa de 2 para 1 de vida. Deslocar Íon e o alvo 5 px para baixo faz a linha detectar a parede e o drone mantém 2 de vida. |
| Separação dos drones, prioridade baixa | Use dois drones atordoados em (451,628) e (431,608), com passo de 33 ms. O primeiro termina perto de (461,51; 638,51). As duas posições finais são livres. O volume ocuparia parte do obstáculo no ponto médio do deslocamento linear. A separação verifica apenas os destinos. |

Não houve correção de gameplay na 003-D2. Os três casos merecem decisão separada sobre colisão contínua e interseção de segmentos. A promoção futura ainda exige ajustar a obrigatoriedade de `Collision` no oficial e preservar o teste do formato antigo.
