# Implementação 011 — NPCs, diálogos e interações narrativas

Estado: **implementação 011 e refinamento dos diálogos aprovados manualmente e encerrados para o protótipo experimental**, conforme confirmação do diretor em 21/12/2026. A aprovação abrange os NPCs, aparência, animações, movimentação, funcionalidades e as identidades/conversas individuais entregues em `definitive.html`. Não estabelece novas biografias canônicas definitivas. A implementação 012 não foi iniciada.

## Encerramento e versionamento autorizado

O diretor autorizou o commit com a mensagem `Conclui implementacao 011 de NPCs e dialogos individuais` e o push para `origin/main`. A [seleção técnica consolidada](011_VERSION_FILES.txt) contém 104 arquivos: integração e sistemas da 011, seis overlays NPC, catálogo e dados narrativos, sete spritesheets e sete retratos nativos LUM-T16, metadados de animação/auditoria, documentação, testes e evidências finais. Os recursos artísticos originais, os arquivos pessoais, a exclusão pessoal preexistente em `reference/`, logs e ensaios intermediários permanecem fora da seleção. Os salvamentos e suas chaves são preservados.

Os resultados da entrega inicial e do refinamento abaixo são execuções já aprovadas. Neste encerramento foram atualizados os registros e revisada a seleção/diff para versionamento, sem repetir suítes ou iniciar a 012. As ressalvas técnicas de desempenho, mobile, iluminação e arte do portão continuam as documentadas; a aprovação manual encerra a avaliação da 011 no escopo do protótipo.

## Refinamento — identidade e conversas individuais

A avaliação manual identificou respostas compartilhadas entre os sete novos personagens. Além disso, as entradas de retorno anteriores tinham prioridade sobre o progresso da investigação. O catálogo foi reescrito com vozes, perguntas e respostas próprias: **Davi**, desconfiado da infraestrutura; **Lia**, atenta às famílias; **Seu Artur**, reflexivo sobre dependência tecnológica; **Celina**, prática no mercado; **Ivo**, analítico na eletrônica; **Bento**, direto sobre trabalho e segurança; **Nara**, voltada à organização comunitária. Esses nomes, perfis e diálogos foram aprovados manualmente para o protótipo experimental.

O dicionário `identities` em `assets/world/narrative/dialogues.json` associa cada ID persistente a nome, ocupação, personalidade, comunicação, preocupações, conhecimento, mapa, aparência existente e conversa exclusiva. A sessão aplica somente o nome e o perfil ao ator existente. Os seis overlays Tiled, posições, sprites, retratos e navegação não foram editados.

Cada personagem possui primeiro contato, retorno, apagão, energia restabelecida e investigação, com variantes de barreira e Registro 19-A. As respostas dos três assuntos próprios são diferentes entre si e entre os personagens. O menu permite consultar outro assunto e revisitar informações. O motor continua o mesmo, sem API externa, expressões executáveis, novas missões ou enigmas.

O primeiro encontro precede as entradas contextuais; nos encontros seguintes, registro e barreira ainda não comentados e mudanças de energia têm prioridade sobre o retorno. A variante da barreira exige ausência do registro, evitando voltar automaticamente a uma etapa anterior da investigação. As opções consultam o estado real a cada interação. Moradores falam de observações locais; comerciantes e trabalhadores não alegam acesso ao controle central nem leitura automática do registro. Quando a informação não é observável daquele local, a fala pergunta a Matteo ou explicita seu limite.

O campo opcional `seen` registra os nós efetivamente consultados por mapa/NPC. `completed` continua registrando encerramentos bem-sucedidos; Esc mantém contato e assuntos vistos sem inventar uma conclusão. `choices` conserva a última opção por nó para compatibilidade e acrescenta uma chave por opção consultada, permitindo guardar vários assuntos. Saves anteriores sem `seen` são aceitos; uma conversa já concluída dispensa a apresentação inicial. A estrutura v2, a chave de armazenamento e o progresso da campanha permanecem os mesmos.

Maia conserva integralmente os grafos `maia_initial` e `maia_repeat`, congelados em fixture para comparação. Sua conversa inicial e o callback que avança a missão seguem pela ponte original. Depois dessa etapa, `maia_context` usa a interface de escolhas existente, com extensão preliminar própria. A orientação canônica do droide/computador pode ser revisitada enquanto a barreira está fechada; não há nova solução para Robot. O runtime do droide, do terminal e do jogo principal não foi editado neste refinamento.

A [referência completa](IDENTIDADES_E_DIALOGOS_011.md) reúne os oito perfis, localização, aparência, todas as falas, escolhas, destinos e condições. O contrato técnico atualizado está em [NPCS_E_DIALOGOS.md](NPCS_E_DIALOGOS.md). Os resultados históricos abaixo pertencem à entrega anterior da 011; a validação direcionada deste refinamento é registrada separadamente no encerramento desta seção.

### Validação do refinamento — 21/12/2026

- **13 testes JavaScript direcionados aprovados**, incluindo correspondência dos oito perfis, textos exclusivos nos contextos principais, respostas por assunto, revisita, cancelamento, migração do primeiro contato e rejeição de memória/referências inválidas. As falas canônicas de Maia coincidem integralmente com a fixture congelada antes desta alteração.
- **Chrome real: 6/6**, sem erros de runtime. Testados a missão inicial de Maia, a consulta do droide e abertura real por Robot, escolhas por NPC, contextos depois do primeiro contato, salvar/continuar, conversas nos três interiores, saves anteriores sem `seen` e bloqueio em combate. A entrada normal `definitive.html`, com RAF e teclado reais, também abriu a conversa de Artur, respondeu ao assunto selecionado e persistiu a escolha.
- **413 arquivos protegidos conferidos: zero alterações**, incluindo todos os assets preexistentes exceto o JSON de diálogos, os overlays, os mapas, as aparências e os runtimes `game.js`, `workshop-droid.js` e `programming-terminal.js`. [Comparação de integridade](011-identidades/preservation.json).

O ensaio usa aproximações posicionadas pelo diagnóstico para consultar as vozes; durante a enumeração de moradores, afasta temporariamente os inimigos e depois restaura suas posições. As variantes de progresso/Registro são fixtures controladas: não representam uma nova campanha completa até a conclusão. A consulta Robot e a abertura da barreira usam as interações reais. A compatibilidade final também carrega a página normal sem instrumentar seu motor. Não foram repetidas suítes gerais, desempenho ou round trips Tiled, pois não houve alteração de mapas, física, arte ou navegação.

Comandos: `node --test tests/narrative.test.js tests/narrative-identity.test.js` e `python -X utf8 tests/rehearse_identity.py docs/011-identidades`. [Resultado do Chrome](011-identidades/results.txt), [métricas](011-identidades/metrics.json), [Artur com escolhas](011-identidades/011-vozes-artur.png) e [Celina com escolhas](011-identidades/011-vozes-celina.png). A avaliação narrativa manual foi aprovada pelo diretor no encerramento registrado acima.

## Base aprovada e preservação

A base efetiva é `d8a4148939c8c80947b701a08f4b045799e39e2a`, posterior a `b5838a4`: inclui as faixas inferiores e o primeiro enigma Robot. O diretor confirmou expressamente essa versão como base esteticamente aprovada da 011. Não houve restauração de um commit anterior. A exclusão pessoal preexistente em `reference/` e os pacotes originais permanecem fora da seleção técnica.

Foram consultados AGENTS.md, progresso, README, cânone, relatório 010, contratos de mapas, entidades, iluminação, salvamento e programação. A Bíblia Narrativa Oficial não foi localizada no workspace. O cânone e as instruções fornecidas orientam os diálogos preliminares; não foram inventadas informações sobre Matteo, Bruny, Íon, a vela ou acontecimentos futuros.

Os oito TMJs de cenário verificados — oficial, artístico, Rua 9 revisada e cinco interiores — mantêm o conteúdo da base. As 2.816 células físicas da Rua 9, seus 23 edifícios, sinalização, objetos, iluminação e seis inimigos permanecem intactos. Os 99 hashes dos interiores/recursos aprovados foram preservados. O catálogo ganhou apenas referências a overlays de NPCs. A oficina e a residência experimental não receberam moradores novos; humanoides, droide, portais e energia continuam funcionando.

## Recursos e população

LUM-T16 disponível e auditado: **313 hashes sem divergências**. Foram copiados somente sete sheets nativos, sete retratos e os registros necessários. São 84 sequências de animação e 224 recortes referenciados, sem duplicar os frames individuais. Recortes, âncoras, escala e durações vêm dos metadados reais. A proposta visual NPC-01/Maia não foi copiada nem aplicada.

| Mapa | Identidade | Comportamento | Posição inicial em células |
| --- | --- | --- | --- |
| Rua 9 | `npc` — Maia, aparência existente | stationary / ponte legada | 18,13 |
| Rua 9 | `resident_rua9_01` — Morador | patrol | 12,10 |
| Rua 9 | `neighbor_rua9_01` — Moradora | wander | 27,12 |
| Rua 9 | `elder_rua9_01` — Morador idoso | stationary | 15,10 |
| Rua 9 | `community_rua9_01` — Integrante da comunidade | community_resident | 8,31 |
| Mercado | `merchant_rua9_01` — Comerciante | merchant | 6,5 |
| Eletrônicos | `technician_rua9_01` — Técnico | stationary | 10,5 |
| Depósito | `worker_rua9_01` — Trabalhador | patrol | 9,6 |

Total: **oito identidades, sete personagens novos**. Os nomes genéricos não definem biografias canônicas. As áreas/rotas estão em seis arquivos `*_npcs_011.tmj`, editáveis no Tiled, sem alterar mapas aprovados.

## Arquitetura e experiência

`npc-system.js` valida registros, áreas, rotas e aparências; atualiza atores humanos e navegação; seleciona frames reais e desenha com âncora de profundidade. `dialogue-system.js` valida grafos, condições e escolhas, controla progressão das falas e a interface. `narrative-session.js` liga esses componentes aos mapas, ao contexto de jogo e à persistência. `game.js` contém apenas pontos de integração de entrada, atualização e renderização. Não há segundo RAF ou timers de NPC.

E inicia conversas próximas. ↑/↓ selecionam respostas; E/Enter/Espaço avançam; Esc encerra. Nome, retrato, escolhas e indicador de continuidade ficam em uma caixa escura, fora da iluminação do mundo. Novas falas são identificadas como preliminares. Maia conserva a aparência, as falas da base e o callback original de missão; a ponte registra suas interações sem substituir seu conteúdo.

Diálogos consultam energia, portão, Registro 19-A, fase, mapa e conversas anteriores. Os novos dados não executam código nem abrem portões, mudam energia ou avançam a campanha. Conversas não iniciam perto de inimigos/projéteis ou durante ataque recente, impedindo o uso da pausa como invulnerabilidade de combate. Prioridades de interação e interfaces exclusivas evitam disparos duplos de E.

O enigma Robot permanece integral: consulta no menu do droide, ligar/desligar e som, computador ao lado da barreira, alfabeto, confirmação por E, apagamento por L, erro/acerto, pausa e abertura persistente. Na entrada 010/011, o computador continua substituindo PEM + laser para essa barreira. Oficial e artística preservam o comportamento anterior.

O save v2 ganhou apenas um campo narrativo opcional, com posições, direções, habilitação, conclusões e escolhas por mapa/ID. Saves anteriores sem esse campo foram continuados no Chrome. Somente o mapa ativo executa rotinas; contextos inativos guardam estados sem timers. Eventos controlados preparam a futura integração com objetivos, sem criar novas missões ou enigmas.

Contrato e exemplo Tiled: [NPCS_E_DIALOGOS.md](NPCS_E_DIALOGOS.md).

## Validação executada

| Verificação | Resultado |
| --- | --- |
| JavaScript completo | 200 aprovados; zero falhas |
| Python completo | 53 aprovados; zero falhas |
| Chrome integrado 011 | 9/9: campanha Robot, moradores, escolhas, energia, comerciante, mobilidade, combate, saves e droide |
| Regressão Chrome 009 | 8/8, incluindo PEM + laser e campanha original |
| Regressão oficial | 91 verificações, campanha, boot e casos de imagens; 437 arquivos monitorados preservados |
| Validação operacional | Seis cenários e oito identidades NPC válidos |
| Tiled | 13 round trips: seis cenários, conexões e seis overlays; reimportação validada |
| Integridade | 313 hashes do T16; 99 hashes aprovados; mapas e Collision preservados |

O percurso real cobre conversa com Maia, consulta Robot, resposta incorreta, L sem disparar laser, abertura, Registro 19-A e conclusão. Inclui visitas aos interiores, ligar/desligar o droide, guardar escolhas, retornar a cenários, continuar saves novos e anteriores e bloquear conversa em combate sem alterar invulnerabilidade. Testes rejeitam modelos/conversas não autorizados, IDs duplicados ou reservados, posições/rotas bloqueadas, condições inválidas e ciclos sem saída.

Comandos principais: `node --test tests/*.test.js`; `python -X utf8 -m unittest discover -s tests`; `node tools/validate-definitive.js`; `python -X utf8 tests/roundtrip_world.py --definitive`; `python -X utf8 tests/rehearse_narrative.py docs/011-final`; regressões `rehearse_world.py` e `rehearse_promotion.py`. Os testes direcionados foram utilizados antes das suítes finais.

## Desempenho e limites

No ensaio desktop/Chrome, mesma câmera (16,80), iluminação alta e movimento luminoso reduzido, cinco amostras de 20 renders por condição: mediana **4,995 ms sem os novos NPCs** e **4,805 ms com eles**. As faixas se sobrepõem; a diferença está no ruído e não demonstra ganho de desempenho. A atualização dos cinco atores registrados na Rua 9 teve média de **0,0762 ms**, com buscas limitadas por quadro. [Amostras completas](011-final/metrics.json).

Essas medições são preliminares de desktop, não uma homologação mobile ou garantia de FPS. Permanecem as ressalvas anteriores de iluminação/oclusão e da arte do portão. A simulação humana é local e simples; não há simulação social, NPCs entre mapas ou missões secundárias. Posições salvas incompatíveis após futuras edições de áreas são rejeitadas com feedback, sem apagar dados.

Os textos novos e sua distribuição foram aprovados manualmente no protótipo. Maia mantém a apresentação legada; a arte T16 proposta para ela não foi aplicada e exige avaliação separada. Algumas notas textuais do pacote original contêm caracteres substituídos; os campos técnicos utilizados são íntegros e os originais foram preservados.

## Evidências e entrega

[Morador e escolhas](011-final/011-morador-dialogo.png), [comerciante no apagão](011-final/011-comerciante-dialogo.png), [comerciante energizado](011-final/011-comerciante-energizado.png), [técnico](011-final/011-tecnico-dialogo.png), [trabalhador](011-final/011-trabalhador-dialogo.png), [consulta Robot](011-final/droide-consulta.png), [input Robot](011-final/computador-input.png) e [moradores no Canvas](011-final/011-moradores-rua9.png). São capturas reais do Chrome, com Canvas e interface DOM quando aplicável.

A comparação arquitetônica desabilita temporariamente os novos NPCs pelo diagnóstico e confirma zero diferenças fora das células de faixas já documentadas; os novos atores aparecem nas capturas dedicadas. Não se confundem as imagens de comparação sem NPCs com a apresentação final habitada.

Abrir [definitive.html](http://localhost:8000/definitive.html), iniciar/continuar e usar E perto dos moradores. Mercado, eletrônicos e depósito mantêm seus acessos existentes. A oficina continua fornecendo a pista Robot. A 009 permanece em `artistic.html`.

Lista explícita de versionamento autorizado: [011_VERSION_FILES.txt](011_VERSION_FILES.txt). Não inclui originais artísticos, arquivos pessoais, logs ou ensaios intermediários. A aprovação manual visual, funcional e narrativa foi confirmada pelo diretor; a 011 e seu refinamento estão encerrados no escopo do protótipo experimental.
