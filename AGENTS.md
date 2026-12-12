# BLACKOUT — regras para o Codex

## Mapas e Tiled

- O Tiled é o editor oficial de cenários; o mapa de referência é `assets/world/lumen.tmj`.
- Preserve a narrativa, a escala dos personagens e os assets oficiais existentes.
- O mapa oficial é ortogonal finito de 64×44 células, grade de 32×32, com `terrain` e `lumen.tsj`. O candidato separado `lumen_collision_candidate.tmj` exige também a camada `Collision` e o tileset `collision.tsj`. O gameplay consulta a máscara física preparada pelo adaptador. Os IDs de `terrain` ainda determinam a máscara do oficial na carga.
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

A geração inicial de `Collision` e a validação do candidato estão documentadas em `docs/TILED_INTEGRATION.md`. AutoMapping e a geração de ruas, quarteirões, inimigos e pontos de interesse continuam planejados.
