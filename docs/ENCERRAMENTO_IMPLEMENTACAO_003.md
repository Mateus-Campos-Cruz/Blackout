# Encerramento da implementação 003

## 1. Objetivo original

Separar a geometria física dos IDs gráficos de Lúmen, mantendo a missão, a compatibilidade e o fluxo Tiled.

## 2. Etapas realizadas

A 003-A preparou o módulo físico. A 003-B criou a máscara candidata. A 003-C e suas etapas validaram a estrutura, interpretaram os GIDs físicos e ajustaram ferramentas. A 003-D integrou o gameplay, validou a missão, ensaiou e promoveu o mapa. A 003-E conferiu a árvore promovida e repetiu as suítes.

## 3. Arquitetura anterior

O terreno era a fonte da geometria. Os IDs locais 2, 3, 4, 10 e 11 determinavam a solidez.

## 4. Arquitetura definitiva

O adaptador entrega `map.tiles` para desenho e `map.collision` para a geometria estática. `boot` cria uma vez o modelo `BlackoutCollision.create`. `solidTile` consulta `isSolid` com o estado dinâmico do portão. O laser usa consulta específica e preserva a exceção do interruptor sob PEM. As três referências a `map.tiles` em `game.js` são o terreno, o minimapa e o mapa ampliado.

## 5. Contratos técnicos

`load()` e `load('tiled')` exigem física explícita. `load('legacy')` e `loadTerrain()` são modos explícitos para formatos antigos. A falha de carga interrompe a inicialização e desabilita os controles. As dimensões, referências, tilesets e GIDs são validados. Não há fallback silencioso.

## 6. Estrutura oficial dos mapas

`assets/world/lumen.tmj` é a única fonte oficial editável e usa `lumen.tsj`, `collision.tsj`, `tileset.png` e `collision.png`. `lumen_map.json` preserva o legado e os metadados. `tests/fixtures/lumen_terrain.tmj` contém o antigo oficial de uma camada, byte a byte. O commit de recuperação é `c3bae3c`.

## 7. Regras da camada Collision

A camada `Collision` deve ser `tilelayer`, depois de `terrain`, com 64 × 44 células, oculta por padrão e referenciar `collision.tsj`. Zero significa livre. O `firstgid` lógico significa bloqueado. O portão (34,18) possui bloqueio estático e abertura dinâmica. A visibilidade no editor não muda a renderização.

## 8. Fluxo operacional no Tiled

Execute `.\scripts\open-lumen.ps1` para abrir. Bloqueie `Collision` ao editar a arte. Para editar a física, bloqueie `terrain`, mostre `Collision`, pinte a peça lógica ou apague para liberar e oculte a camada antes de salvar. Valide e execute a integração conforme [o guia](TILED_INTEGRATION.md). A execução desta auditoria usou a CLI do Tiled 1.12.2. Não houve inspeção manual confirmada.

## 9. Comandos de validação

```powershell
.\scripts\validate-lumen.ps1
.\scripts\validate-lumen.ps1 -Map Legacy
.\scripts\validate-lumen.ps1 -Map Terrain
.\scripts\validate-lumen.ps1 -Compare
node --test --test-isolation=none tests/collision.test.js tests/collision-map.test.js tests/map-structure.test.js tests/map-conversion.test.js
.\.venv\Scripts\python.exe -B -m unittest discover -s tests -p test_validate_map.py -v
powershell -NoProfile -File scripts/test-integration.ps1
.\.venv\Scripts\python.exe -X utf8 -B -u tests/rehearse_promotion.py
git diff --check
```

O último ensaio executa o Chrome em perfil temporário, a missão, as sete recusas e a reprodução histórica. A integração exporta o mapa e os dois TSJs em pasta temporária e compara com a reimportação. O validador individual não exige igualdade com o legado. `-Compare` verifica a migração histórica. O gerador verifica o resultado e usa criação exclusiva, impedindo sobrescrita.

## 10. Resultados finais dos testes

Nesta auditoria passaram 60 testes Node, 27 Python e 73 Chrome, total de 160 aprovados, zero reprovados e zero bloqueados. As oito inicializações complementares passaram. A ausência de física produziu `Mapa BLACKOUT: Collision ausente no mapa físico.` A suíte recusou duplicação, TSJ inválido, GID inválido, dimensões inválidas, referência insegura e HTTP 404.

A integração Tiled exportou e reimportou o oficial e ambos os tilesets, com zero divergências e seis hashes preservados. A comparação histórica confirmou 2.816 células, 1.709 livres e 1.107 bloqueadas, sem diferenças visuais ou físicas. O PNG inicial de 960 × 576 coincidiu entre as fontes testadas. Alterações isoladas de arte e física foram verificadas em gameplay.

A campanha percorreu 833 quadros de caminhada, fases 0 a 4, com inimigos 0, 2, 3 e 4 derrotados e vida final 3. O save v1 anterior, a continuação nas fases 3 e 4 e a restauração da missão concluída passaram com armazenamento em memória.

## 11. Compatibilidade histórica

A referência Tiled anterior foi mantida em `tests/fixtures` e o JSON legado continua disponível. Seu SHA-256 é verificado no plano de promoção. `lumen_collision_candidate.tmj` aparece em registros históricos do plano e da auditoria C4. Não há dependência operacional identificada desse arquivo.

## 12. Limitações e backlog

Os três defeitos são preexistentes e não bloquearam esta auditoria. Os cenários reproduzíveis estão em [limitações da 003-D2](TILED_INTEGRATION.md#limitações-preexistentes-reproduzidas).

| Defeito | Prioridade | Melhoria futura |
| --- | --- | --- |
| DEF-001, projéteis em quinas | Média | Detecção contínua da trajetória |
| DEF-002, laser em interseções curtas | Média | Travessia precisa da grade |
| DEF-003, separação de drones | Baixa | Validação contínua do deslocamento |

## 13. Procedimento de recuperação

Preserve o estado local e faça cópias dos arquivos afetados. Recupere `c3bae3c` em pasta separada, mantendo juntos mapa e adaptador compatível. Compare a referência de uma camada e os recursos com os backups antes de conciliar alterações. O [plano de recuperação](PLANO_PROMOCAO_LUMEN.md#10-procedimento-de-recuperação) fornece o procedimento. Não use limpeza indiscriminada.

## 14. Preparação para a implementação 004

`drawWorld` desenha as células visíveis de `map.tiles`, substitui visualmente a peça do portão aberto, desenha letreiros e objetos, NPC e elementos da missão, inimigos, projéteis, personagem, Íon e efeitos. `render` chama `drawWorld`, depois `drawHUD` e desenha o mapa ampliado quando solicitado. O minimapa e o mapa ampliado classificam cores pelos IDs visuais.

`inspectStructure` permite uma ou duas camadas e exige `terrain` seguida de `Collision`. Os tilesets acompanham essas camadas. `convertLayers` decodifica somente uma matriz visual e uma física. Para múltiplas camadas gráficas será necessário definir ordem e transparência, ampliar validação e conversão, adaptar `drawWorld` e decidir como minimapa e mapa ampliado representam as camadas. Preservar o contrato físico e a ordenação de personagens e efeitos. A 004 não foi iniciada.

## 15. Critérios de encerramento

Aprovada no escopo automatizado. A física é obrigatória no oficial, os formatos históricos carregam explicitamente, a campanha e as suítes passaram e os procedimentos foram documentados. Não foi identificada regressão bloqueante. A inspeção visual manual permanece uma verificação independente. Os arquivos de usuário devem ficar fora do futuro commit.
