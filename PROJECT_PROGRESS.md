# BLACKOUT — progresso

## Implementação 002 — integração operacional com Tiled

### Concluído

- Projeto Tiled portátil configurado em `tiled/`.
- Mapa `lumen.tmj` e tileset `lumen.tsj` preservados como fonte editável.
- Validador inicial sem dependências externas em `tools/validate_map.py`.
- Scripts PowerShell para abrir, exportar, validar e testar.
- Script mínimo de demonstração para `tiled --evaluate`.
- Tarefas do VS Code para o fluxo BLACKOUT.
- Regras permanentes do Codex documentadas em `AGENTS.md`.
- Contrato e limitações documentados em `docs/TILED_INTEGRATION.md`.

### Limitações verificadas

- Tiled 1.12.2 está instalado, mas o executável Windows não imprime ajuda/versão no stdout neste ambiente.
- Node.js não está disponível; os testes JavaScript foram executados pelo navegador via `tests/tiled.html`.
- A validação do mapa e dos assets é executável via Python/PowerShell. A abertura visual e edição manual no Tiled requerem a UI local.
- Recursos de AutoMapping e extensões complexas permanecem planejados.

### Próximo passo

Adicionar camadas/objetos somente após ampliar explicitamente o contrato, o adaptador, o validador e os testes de regressão.
