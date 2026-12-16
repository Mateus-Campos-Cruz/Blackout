# BLACKOUT — regras para o Codex

## Mapas e Tiled

- O Tiled é o editor oficial de cenários; o mapa de referência é `assets/world/lumen.tmj`.
- Preserve a narrativa, a escala dos personagens e os assets oficiais existentes.
- `assets/world/lumen.tmj` é o cenário oficial estável; alterações nele exigem autorização específica. `assets/world/lumen_artistic.tmj` é o cenário experimental de evolução artística. Ambos são ortogonais finitos 64 × 44, com grade 32 × 32 e `Collision` obrigatória, oculta por padrão. A arte e a física são independentes; preserve a máscara física e `tests/fixtures/lumen_terrain.tmj` como referência histórica congelada.
- No mapa oficial, `terrain` e as camadas gráficas opcionais `details`, `structures` e `foreground` usam `lumen.tsj`, nessa ordem antes de `Collision`; a camada física usa `collision.tsj`. O mapa experimental admite os atlas autorizados pelo adaptador e suas entidades Tiled. Valide o round trip do oficial com `scripts/test-integration.ps1` e o experimental com `scripts/test-multiatlas.ps1 -Artistic`.
- Preserve os IDs persistentes de entidades e propriedades de gameplay no arquivo legado `assets/world/lumen_map.json`.
- Valide o mapa oficial com `scripts/validate-lumen.ps1` e o experimental com o validador operacional em modo experimental antes de integrá-los ao jogo.
- Não altere combate, movimentação, missões ou salvamento sem autorização explícita.
- Não sobrescreva alterações abertas ou não salvas no Tiled; evite editar simultaneamente o mesmo arquivo em duas ferramentas.
- Prefira caminhos relativos e portáveis. Não introduza caminhos absolutos nos arquivos do projeto.
- Execute os testes disponíveis e documente decisões relevantes em `docs/` e `PROJECT_PROGRESS.md`.

## Fluxo seguro

1. Inspecione `git status` e o conteúdo atual do mapa.
2. Faça uma cópia/commit de recuperação antes de alterações estruturais.
3. Edite no Tiled ou em scripts controlados, preservando o contrato acima.
4. Execute o validador e os testes de integração.
5. Revise o diff antes de commit/push.

A validação individual, a reimportação e a comparação histórica estão documentadas em `docs/TILED_INTEGRATION.md`. AutoMapping e a geração de ruas, quarteirões, inimigos e pontos de interesse continuam planejados.
