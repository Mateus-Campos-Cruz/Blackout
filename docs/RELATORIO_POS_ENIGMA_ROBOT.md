# Briefing para início da implementação 013

**Data:** 21/12/2026  
**Assunto:** retomada da campanha após o enigma Robot  
**Status:** relatório de transferência; a implementação 013 ainda não foi iniciada

## Situação atual

A implementação 012 foi concluída e versionada no commit `a4dd995ccce87fe97958e4f070318370e06f7c89`, sincronizado com `origin/main`. A campanha jogável abre em `campaign.html` e usa o save independente `blackout_campaign_012_v1`.

O prólogo termina no estado narrativo `street`: Matteo e Íon chegam à Rua 9 e começam a investigação. Na campanha, o jogador pode consultar o droide, resolver Robot e atravessar a barreira. A abertura é persistida; o enigma funciona.

Depois de atravessar, não há uma próxima missão implementada. O estado `street` é terminal para o controlador 012 e interações sem conteúdo associado avisam que a investigação completa continua na 013. Portanto, o comportamento relatado não é uma barreira física travada: é o limite intencional da 012.

## Evidência técnica

- Em `game.js`, a resposta correta de Robot define `game.gateOpen = true`, atualiza a fase e salva.
- A máscara de colisão consulta `gateOpen`, liberando a travessia. O save da Rua 9 conserva o estado da barreira.
- `assets/world/campaign/prologue.json` encerra o prólogo no estado `street`.
- `campaign-session.js` não tem transição narrativa depois de `street`; ao faltar conteúdo, mostra a mensagem de continuidade na 013.
- `docs/IMPLEMENTACAO_012.md` define o limite da entrega como o início da investigação na Rua 9.

## Ponto de retomada recomendado para a 013

Retomar da campanha 012 na Rua 9, inclusive com Robot já resolvido e a barreira aberta quando esse for o estado salvo. Planejar a investigação de Lúmen a partir daí e conectar a progressão seguinte ao motor narrativo persistente já criado. A passagem aberta não deve ser apagada nem exigir que o jogador repita o enigma.

`docs/PROGRAMACAO_BARREIRA.md` registra o fluxo anterior do protótipo, em que a passagem liberada conduz à investigação do Registro 19-A. Use-o como referência de integração existente, junto com a Bíblia v1.1 e o cânone atualizado. Não atribua significado novo ao identificador 19-A: `docs/CANONE_BLACKOUT.md` registra que sua numeração não está explicada no material canônico.

## Restrições e preservação

- Preservar integralmente consulta da variável, entrada `Robot`, validação, abertura da barreira e persistência.
- Preservar mapa, colisões, oficina, Íon, droide, NPCs e diálogos individualizados da 011.
- Manter isolados o save da campanha e os saves das entradas anteriores.
- Seguir `AGENTS.md`; não alterar o mapa oficial `assets/world/lumen.tmj` sem autorização específica.
- Respeitar Bíblia Narrativa Oficial v1.1 e `docs/CANONE_BLACKOUT.md`.
- Não colocar Bruny fisicamente na Rua 9 nem antecipar revelações futuras.
- Não transformar referências técnicas do protótipo em cânone sem base narrativa.

## Referências de entrada

1. `AGENTS.md`
2. `PROJECT_PROGRESS.md` e `README.md`
3. `docs/BÍBLIA-NARRATIVA-OFICIAL.txt` v1.1 e `docs/CANONE_BLACKOUT.md`
4. `docs/IMPLEMENTACAO_010.md`, `docs/IMPLEMENTACAO_011.md` e `docs/IMPLEMENTACAO_012.md`
5. `docs/PROGRAMACAO_BARREIRA.md`
6. `campaign-session.js`, `sequence-controller.js`, `assets/world/campaign/prologue.json` e `game.js`

## Validação necessária na 013

- Continuar de saves 012 em `street` com barreira fechada e aberta.
- Resolver Robot uma vez, salvar, recarregar e confirmar travessia sem repetição do enigma.
- Confirmar que estados antigos e o protótipo continuam abrindo seus próprios saves.
- Testar em Chrome real o percurso a partir da Rua 9 até o próximo checkpoint que a 013 definir.
- Rodar testes direcionados dos sistemas alterados e a regressão integrada pertinente.

Este documento serve como briefing inicial. Ele não implementa nem aprova o roteiro, os objetivos ou novos acontecimentos da 013.
