# Progressão e compatibilidade de salvamentos — 013

## Modelo

A progressão global fica em `campaign.investigation`, separada dos estados de `rua9`, oficina e interiores mantidos pelo WorldSession. A definição de missões, marcos, áreas e pistas reside em `assets/world/campaign/investigation.json`; `campaign-investigation.js` aplica a máquina de estados e rejeita IDs inválidos ou listas duplicadas. `campaign-session.js` sincroniza os marcos globais com os fatos já persistidos pelo jogo e registra conversas concluídas.

## Mapa de estados

| Estado | Objetivo | Evento para avançar |
| --- | --- | --- |
| `maia` | Converse com Maia | `maia_contact` |
| `barrier` | Descubra como liberar a passagem | `robot_solved` |
| `beyond_barrier` | Investigue a área após a passagem | `record_recovered` |
| `docks_access` | Encontre o acesso às Docas de Ferrugem | `lumen_investigated` |
| `complete` | Investigação concluída; exploração livre | Terminal |

As pistas do prólogo são reconstituídas quando `street` é carregado. Os outros marcos exigem os campos reais de fase, portão, arquivo e conclusão; um save válido não depende de repetir eventos visuais. Eventos repetidos não avançam duas vezes.

## Migração do save 012

1. O código lê apenas `blackout_campaign_012_v1` para a campanha.
2. Valida o payload narrativo e o checkpoint antes da retomada.
3. Um save 012 sem o campo `investigation` deriva seu estágio dos campos antigos e do estado global da campanha. O checkpoint `street` evita reexecutar o prólogo.
4. Um portão já aberto (`gateOpen` ou fase equivalente) avança para além da barreira. Arquivo e fim de Lúmen são reconstruídos de `archive` e `complete`/fase.
5. O snapshot ampliado acrescenta `investigation` sem remover mapa, posição, equipamento, HP, inimigos, portão, diálogos ou demais dados existentes.

## Evidência

O percurso Chrome em `docs/013-final/results.txt` cobre dois saves de partida 012 em Rua 9: barreira fechada e barreira aberta. Também cobre Robot, arquivo e retomada. O teste automatizado `tests/investigation.test.js` valida derivação de marcos, persistência, idempotência e rejeição de estado inconsistente.

## Eventos narrativos entregues

`maia_contact`, `robot_solved`, `record_recovered` e `lumen_investigated` são os eventos de progressão da investigação. `conversation_completed` registra diálogos por mapa, NPC e conversa, sem tornar as conversas opcionais pré-requisito. A visita a área só é guardada quando aquela área já está desbloqueada. O registro de pistas apresenta descobertas novamente sem repetir coleta.
