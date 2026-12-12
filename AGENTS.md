# BLACKOUT — regras para o Codex

## Mapas e Tiled

- O Tiled é o editor oficial de cenários; o mapa de referência é `assets/world/lumen.tmj`.
- Preserve a narrativa, a escala dos personagens e os assets oficiais existentes.
- O único cenário editável é `assets/world/lumen.tmj`, ortogonal finito 64 × 44, grade 32 × 32. Mantenha `terrain` com `lumen.tsj` e `Collision` obrigatória com `collision.tsj`, oculta por padrão. A arte e a física são independentes. Preserve `tests/fixtures/lumen_terrain.tmj` como referência histórica congelada.
- As camadas gráficas opcionais `details`, `structures` e `foreground` usam `lumen.tsj` nessa ordem entre `terrain` e `Collision`. Valide o round trip com `scripts/test-integration.ps1`.
- Preserve os IDs persistentes de entidades e propriedades de gameplay no arquivo legado `assets/world/lumen_map.json`.
- Valide mapas com `scripts/validate-lumen.ps1` antes de integrá-los ao jogo.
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
