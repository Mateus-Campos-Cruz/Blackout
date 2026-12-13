# Prompt para continuar BLACKOUT no Codex / Antigravity

**COPIAR PARA O AGENTE APÓS EXTRAIR O ZIP E ABRIR ESTA PASTA COMO PROJETO.**

---

Atue como Lead Game Programmer + Pixel Artist + Level Designer para o projeto BLACKOUT. O diretório aberto já contém uma **vertical slice executável** de Lúmen; NÃO recrie um projeto vazio sem inspecionar os arquivos.

## Missão

1. Ler `README.md`, `docs/ASSET_PIPELINE.md`, `assets/world/lumen_map.json` e `assets/world/tileset.json`.
2. Executar a versão atual (`python -m http.server 8000`) e testar o loop do Ato I em Lúmen.
3. Preservar o fluxo validado: conversar com Maia → interromper a barreira com PEM → acionar o interruptor com laser de Íon → recuperar registro → chegar às Docas.
4. Refatorar código de `game.js` em módulos TypeScript ou migrar progressivamente para Phaser 4 **somente após confirmar compatibilidade da stack**; manter a versão jogável durante a migração e nunca apagar o protótipo funcional sem uma cópia de segurança.
5. Inspecionar `reference/lumen_concept_asset_sheet.png` e `reference/blackout_visual_identity.png`. Substituir o tileset procedural por arte pixel art de alta qualidade, **mantendo IDs de colisão e grid 32×32 ou migrando todos os dados consistentemente**. Não usar a prancha completa como fundo chapado com colisões inventadas.
6. Revisar quadros de animação dos arquivos PNG; alinhar os pés, remover artefatos e transformar os atlases em spritesheets tecnicamente coerentes. Não fingir que todas as poses já estão perfeitas: são quadros isolados de pranchas conceituais IA que requerem acabamento.
7. Implementar ou melhorar: NPCs, diálogos, IA, feedback PEM, laser de Íon, câmera, combate, movimentação mobile, áudio, checkpoints e salvamento.
8. Garantir que o mapa não possa ser atravessado antes de liberar o portão. Verificar no `build_map.py` a parede de segurança x=34 e abertura dinâmica (34,18).
9. Adicionar testes de comportamento, colisão, integração e interface. Rodar build e testes; documentar resultados reais.
10. Só depois de estabilizar Lúmen, reaproveitar sistemas para Docas, Mata de Vidro, Zona Cobalto e Complexo Orbital.

## Restrições

- O personagem principal se chama **Matteo**; Bruny é sua esposa. Consulte [o cânone vigente](CANONE_BLACKOUT.md).
- Íon é um falcão robótico funcional e controlável indiretamente.
- Não alterar a história canônica do jogo BLACKOUT.
- Não copiar personagens, mapas ou HUD de jogos comerciais usados como referência.
- Não confundir pranchas de conceito com tilesets prontos.
- Não declarar teste realizado se não houve execução.
- Não remover salvamento ou controles de toque.

## Critério da próxima entrega

Apresente uma fase Lúmen **mais bonita e estável** mantendo o fluxo completo, com:

- Matteo e Íon animados de forma consistente.
- Pixel art de cenário conforme a referência, com piso, paredes, fachadas, portas, objetos e sprites extraídos em peças independentes.
- Mapa em camadas com colisões precisas.
- Puzzles com PEM + laser.
- Inimigos e HUD funcionais.
- Save e continue testados.
- Documentação de estrutura, principais comandos e testes.

Não pare após entregar um plano. Faça as alterações diretamente no projeto, execute e valide.
