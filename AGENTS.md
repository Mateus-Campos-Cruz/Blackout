# BLACKOUT — regras para o Codex

## Mapas e Tiled

- O Tiled é o editor oficial de cenários; o mapa de referência é `assets/world/lumen.tmj`.
- Preserve a narrativa, a escala dos personagens e os assets oficiais existentes.
- O contrato atual é deliberadamente mínimo: mapa ortogonal finito de 64×44 células, grade de 32×32, uma camada `terrain` e um tileset externo `lumen.tsj`.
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

Recursos de AutoMapping, colisões geradas, ruas, quarteirões, inimigos e pontos de interesse ainda são planejados; não os simule como suportados.
