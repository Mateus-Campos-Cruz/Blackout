# BLACKOUT — Implementação 013

## Ato I: Vozes Fora da Rede — Investigação em Lúmen

**Estado:** pronta para avaliação manual. Não commitada nem enviada. A implementação 014 não foi iniciada.

## Retomada e escopo

A campanha retoma `campaign.html` e o save `blackout_campaign_012_v1`. O encerramento `street` do prólogo 012 já significa que Matteo e Íon saíram da oficina; ao continuar, a investigação começa sem reproduzir apagão, vela, impacto, drone, primeiro PEM ou reativação de Íon. O protótipo em `definitive.html` mantém sua entrada e salvamento independentes.

A Bíblia Narrativa Oficial v1.1 em `docs/BÍBLIA-NARRATIVA-OFICIAL.txt` orientou o conteúdo. A entrega termina após recuperar o Registro 19-A e alcançar o acesso existente às Docas. Não cria o mapa das Docas, Guindaste-9, novos enigmas obrigatórios ou acontecimentos futuros. Bruny permanece ausente de Lúmen.

## Roteiro implementado

1. **Retomada em Lúmen:** Matteo e Íon ficam na posição salva da Rua 9, com os estados válidos do prólogo. As duas pistas já apresentadas no prólogo — ausência administrativa e ordem de patrulha — estão consultáveis no registro.
2. **Maia:** a conversa canônica existente continua sendo o ponto de entrada. Sua conclusão avança o objetivo e registra seu testemunho sobre a presença dos moradores. As conversas opcionais dos habitantes reaproveitam as identidades, escolhas e respostas de 011; elas não bloqueiam o caminho principal.
3. **Barreira:** se Robot ainda não foi resolvido, a passagem permanece fechada e o objetivo é contextual. O jogador consulta o droide e usa o computador existente. A solução permanece exatamente `let Robot = true;` e `if (_____) { abrirBarreira(); }`, respondida por `Robot`. Um save já aberto avança sem pedir o enigma de novo.
4. **Área além da barreira:** a região e os seis inimigos aprovados continuam sendo os existentes. Combate, esquiva, PEM, Íon, laser, checkpoints e exploração não recebem alterações de regra nesta implementação. Nem todo encontro é condição narrativa obrigatória.
5. **Registro 19-A:** ao interagir com o ponto de arquivo existente, o jogador lê o conteúdo canônico sobre a autorização da interrupção depois da retirada preventiva de geradores e reservas. Matteo reage à sequência da retirada; Íon aponta a origem logística nas Docas de Ferrugem. A pista é persistida e o objetivo muda para o acesso às Docas.
6. **Encerramento de Lúmen:** a saída já existente conclui a investigação. A cena indica continuidade nas Docas sem apresentar um mapa industrial provisório. Matteo pode voltar e explorar Lúmen; saves concluídos não repetem o registro nem revelam o manifesto posterior.

## Progressão, áreas e pistas

`assets/world/campaign/investigation.json` descreve estados, áreas e pistas com IDs estáveis. `campaign-investigation.js` valida a definição e mantém a progressão global separada do estado local de cada mapa. Eventos idempotentes sincronizam o estágio com os marcos reais da campanha; listas de pistas, conversas e áreas visitadas não duplicam itens. `campaign-session.js` conecta o estado ao controlador narrativo e ao save.

| ID | Pista | Origem | Condição |
| --- | --- | --- | --- |
| `street_unrecognized` | Rua 9 ausente do mapa | Terminal administrativo do prólogo | Continuação em `street` |
| `patrol_docks` | Ordem de patrulha | Transmissão recuperada no prólogo | Continuação em `street` |
| `maia_testimony` | Moradores continuam aqui | Maia | Conversa concluída |
| `robot_barrier` | Passagem liberada | Computador da barreira | Robot resolvido/estado aberto confirmado |
| `record_19a` | Registro 19-A | Arquivo na área restrita | Coleta concluída |

As áreas desbloqueadas no registro são Rua 9, oficina, mercado, eletrônica, depósito, residência e, após Robot, área além da barreira. O botão **PISTAS · I** e a tecla **I** abrem o registro. A interface existente mantém o HUD e minimapa.

## Salvamentos e migração

O invólucro narrativo continua na chave `blackout_campaign_012_v1`; os saves antigos não são apagados nem substituídos por uma chave de protótipo. O campo aditivo `campaign.investigation` usa versão 1 e é validado antes de ser restaurado. Saves 012 sem esse campo recebem estado derivado dos campos já existentes (`phase`, `gateOpen`, `archive`, `complete`) quando o checkpoint é `street`. Saves antes/depois de Robot conservam a passagem, sem reinício do prólogo.

Foram exercitados no Chrome saves compatíveis de Rua 9 com barreira fechada e aberta, migração de campanha sem progresso novo, retomada, persistência do registro, save/continue e encerramento. A experiência não altera mapas locais para registrar missão global. Repetir interações não duplica pistas nem coleta; consultas posteriores ao Registro 19-A não expõem seu conteúdo futuro.

## Preservação

Não houve edição de mapas Tiled, camada Collision, âncoras, assets de cenário, NPCs, diálogos 011, droide, Íon, enigma Robot ou regras de combate. A região após a barreira e sua saída são as do jogo atual. A entrada `definitive.html` continua independente. Alterações pessoais, originais de arte, saves e recursos não selecionados permanecem no workspace sem limpeza.

## Validação executada

- Testes puros `node --test tests/investigation.test.js`: **6 passaram, 0 falharam**, incluindo migração 012, eventos idempotentes, validação, entrada legada e controles móveis.
- Suíte JavaScript completa `node --test tests/*.test.js`: **217 passaram, 0 falharam**. A suíte inicialmente identificou que um teste da 001 ainda lia `index.html` após a entrada legada ter sido preservada como `index-legacy.html`; a referência foi atualizada para o arquivo legado e a suíte repetida com sucesso.
- Suíte Python `python -X utf8 -m unittest discover -s tests`: **53 passaram**.
- `node --check` em `campaign-investigation.js`, `campaign-session.js`, `game.js` e `tests/prologue-browser.js`: sem erros de sintaxe.
- Percurso integrado em **Chrome real** com `python -X utf8 tests/rehearse_prologue.py docs/013-final`: **6 passaram, 0 falharam**. Cobriu abertura, progresso do prólogo, migração da 012, Maia, Robot fechado/aberto, registro de pistas, Registro 19-A, persistência, encerramento, save legado e entrada do protótipo.
- Regressão Chrome 011 `python -X utf8 tests/rehearse_narrative.py docs/013-regressao-011`: **9 passaram, 0 falharam**. Regressão Chrome 009 `python -X utf8 tests/rehearse_world.py docs/013-regressao-009`: **8 passaram, 0 falharam**.
- Revisão móvel posterior: tarja inferior de instruções omitida do Canvas em dispositivos móveis detectados por user agent ou touch; os controles aparecem também quando o navegador reporta hover em vez de pointer coarse. Controle de movimento em 48 px e ações em 38 px, mantendo transparência. A faixa desktop continua com fundo mais translúcido.
- As capturas `docs/013-final/013-maia.png`, `013-barrier-open.png`, `013-clue-journal.png`, `013-record-19a.png` e `013-lumen-complete.png` são capturas do Canvas feitas em Chrome. O diretório também preserva evidências da 012 usadas pelo percurso de retomada.
- Não foram executados round trips Tiled nem uma sessão manual em aparelho físico; esta implementação não alterou mapas. A validação de tela móvel automatizada confirma os controles e estilos no código, e a revisão final em aparelho fica para a avaliação do diretor.

## Uso e revisão

Sirva o repositório por HTTP (`python -m http.server 8000`) e abra `campaign.html`. Para testar a migração, use um save de campanha 012 no checkpoint `street`; **Continuar** retoma a investigação. Para um percurso limpo, use **Nova campanha**. A aprovação final estética e narrativa continua com o diretor.

## Arquivos técnicos desta implementação

- `campaign-investigation.js` — progressão, validação e catálogo de pistas em runtime.
- `assets/world/campaign/investigation.json` — estados, áreas e pistas orientados por dados.
- `campaign-session.js` — integração, migração, persistência e registro de conversas.
- `campaign.html` — entrada da campanha, registro de pistas e controles de toque.
- `campaign-mobile.css` — layout paisagem e ajuste dos controles móveis.
- `game.js` — encaminhamento do registro e salvamento de toque; Robot e mecânicas existentes preservados.
- `tests/investigation.test.js` e `tests/prologue-browser.js` — testes puros e percurso real no Chrome.
- `docs/013-final/` — resultados, métricas e capturas reais.
- `README.md`, `PROJECT_PROGRESS.md` — instruções e histórico atualizados.
