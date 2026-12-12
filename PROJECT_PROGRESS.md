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
- Na 002, o Node.js não estava disponível e os testes JavaScript foram executados pelo navegador via `tests/tiled.html`.
- A validação do mapa e dos assets é executável via Python/PowerShell. A abertura visual e edição manual no Tiled requerem a UI local.
- Recursos de AutoMapping e extensões complexas permanecem planejados.

### Próximo passo

Adicionar camadas/objetos somente após ampliar explicitamente o contrato, o adaptador, o validador e os testes de regressão.

## Implementação 003-C2 — máscara física no adaptador

O adaptador carrega o legado, o Tiled oficial e o candidato de Lúmen. Os três retornam uma matriz booleana independente em `map.collision`. O candidato usa somente a camada lógica e rejeita falhas de leitura ou dados incompatíveis. A ordem dos scripts e as chamadas estão no [contrato do adaptador](docs/TILED_INTEGRATION.md).

A execução local passou em 36 testes anteriores e 24 novos no Node, 48 testes históricos no Chrome com perfil isolado e no script de integração do mapa oficial. O teste HTTP do candidato confirmou 1.709 células livres e 1.107 bloqueadas. Os testes de independência alteraram apenas cópias em memória.

O mapa oficial e as consultas do jogo continuam como antes. Ao final da 003-C2 ainda faltavam a validação externa do candidato e a integração ao gameplay.

## Implementação 003-C3 — validação externa e exportação

O validador Python e os atalhos PowerShell reconhecem o legado, o oficial e o candidato. A leitura local usa Node.js para executar o próprio adaptador, mantendo a classificação legada em `collision.js`. A [documentação de operação](docs/TILED_INTEGRATION.md) separa a validação individual da comparação de migração.

Os três mapas apresentaram 2.816 células, 1.709 livres e 1.107 bloqueadas. As duas comparações com o legado tiveram zero divergências físicas e visuais, inclusive após exportar mapas e tilesets pelo Tiled 1.12.2. Os hashes SHA-256 dos sete arquivos de origem permaneceram iguais. Em cópias temporárias, o GID 72 e a visibilidade da camada preservaram a geometria. Uma edição física em (7, 2) passou na validação individual e produziu uma divergência na comparação, sem alterar a matriz visual.

Passaram 60 testes em Node.js, 24 novos testes do validador e 48 testes históricos no Chrome com perfil temporário e servidor HTTP local. Total de 132 aprovações, nenhuma falha ou bloqueio. O script de integração também passou. O mapa oficial continua ativo e o gameplay ainda usa as consultas físicas anteriores.

## Implementação 003-C4 — auditoria da infraestrutura

**Aprovada com ressalvas.** A [auditoria técnica](docs/AUDITORIA_003_C4.md) registrou as consultas do jogo, a regra especial do laser no interruptor, as lacunas de teste, os comandos de reprodução e as dependências para uma futura promoção do candidato. A infraestrutura está preparada para integrar a física ao jogo. A 003-D não foi iniciada.

A execução inicial passou nos 132 casos existentes. Dois novos testes reproduziram a gravação de candidatos inválidos pelo gerador. Após a correção, o gerador valida a saída antes de gravar. Um terceiro teste cobre a saída válida e a proteção contra sobrescrita. Também foi corrigido o teste que simulava a entrega do tileset errado. A execução final passou nos 60 testes Node, 27 Python e 48 Chrome, totalizando 135 aprovações, zero falhas e zero bloqueios.

A integração pelo Tiled 1.12.2 passou com quatro exportações e sete hashes preservados. As matrizes mantiveram zero divergências nas 2.816 células. A comparação isolada do portão confirmou a regra atual em quatro estados. O mapa oficial continua ativo e `game.js` ainda classifica os obstáculos pelos IDs visuais.
