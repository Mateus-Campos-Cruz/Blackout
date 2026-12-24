# BLACKOUT — progresso

## Embarcação após Guindaste-9

Barcaça existente com aproximação e atracação animadas; manifesto atualiza o objetivo para “Embarque para a Mata de Vidro”, com interação E no cais. Chegada e desbloqueio persistem, incluindo migração dos saves anteriores. Transição conectada ao sistema existente; como a Mata ainda não existe, o embarque permanece preparado, sem mapa provisório. Seis testes direcionados passaram. [Decisões e limites](docs/EMBARQUE_DOCAS.md). Sem commit/push.

## Fechamento da 015 — validação para publicação

Retomado o envio ao Git autorizado no relatório da 015. Nesta execução passaram 223 testes JavaScript, 53 Python, nove grupos integrados em Chrome, o validador dos 11 mapas, os dois ciclos Tiled dos cinco mapas R01 e as integrações oficial e artística sem divergências. Conferidos 439 hashes DOC-T01 e 462 DOC-T02. Mapas de referência e física histórica permanecem sem alterações.

O primeiro ensaio Chrome revelou dependência da vida restante na inspeção visual anterior: o personagem morria antes da verificação de cobertura do chefe. A fixture do cenário 015-B/C agora começa com vida cheia; o percurso completo passou novamente com patrulhas e combate reais. Nenhuma regra de gameplay foi alterada nesta retomada. Resultados e limites estão no [relatório da 015](docs/IMPLEMENTACAO_015.md). A 016 não foi iniciada.

## Patrulhas das Docas ampliadas

O exterior R01 agora contém 12 inimigos, com quatro drones, quatro dogs e quatro humanoides. As nove novas patrulhas ocupam os acessos norte, pátios centrais e faixa sul do porto. Os três IDs anteriores foram mantidos e os novos usam saveId de 14 a 22. A contagem, variedade, unicidade dos IDs e acessibilidade passaram no teste direcionado. O validador operacional e a exportação/reimportação Tiled dos mapas R01 passaram.

## 015-B/C — combate e encerramento do Ato I implementados

Guindaste-9 tem duas fases, indicadores de perigo, cobertura, esquiva, exposição por PEM e dano pelo laser direcional de Íon. A derrota recupera Matteo no checkpoint operacional. A vitória libera o manifesto na âncora protegida, revela a retirada antecipada dos recursos, concede dois pontos de vida máxima uma única vez e registra o encerramento do Ato I e a rota para Mata de Vidro.

A continuação dos saves parados na 015-A foi exercitada no Chrome. Passaram 223 testes JavaScript, 53 Python e nove grupos integrados, incluindo vitória persistente, recompensa única e retorno a Lúmen. Mata de Vidro fica desbloqueada na progressão para a futura região da 016. A revisão foi posteriormente aprovada para versionamento e envio, conforme o relatório. [Relatório e evidências](docs/IMPLEMENTACAO_015.md)

## 015-A/R01 — revisão técnica das Docas concluída

Matteo investiga quatro interiores, retorna pelas respectivas portas e alcança Guindaste-9 pelo acesso oeste. A revisão visual corrigiu a sobreposição da lança pelo minimapa e o corte pelo cabeçalho. O ensaio em Chrome confirmou a profundidade dos sprites nos dois lados da máquina e aprovou os oito grupos da campanha. Passaram 222 testes JavaScript, 53 Python e a reimportação dos cinco mapas das Docas no Tiled. A apresentação da máquina está pronta para a aprovação artística do diretor. O combate e o desfecho do Ato I são a etapa seguinte. [Relatório e capturas](docs/IMPLEMENTACAO_015.md)

## Refinamento ION-A01 — para avaliação manual

Atlas direcionais de voo e laser integrados, com direção pelo movimento de Íon, quadros de aceleração, frenagem e curvas, feixe ancorado e máscaras no sistema de iluminação. A preparação é apresentada ao identificar um alvo, mantendo o disparo imediato. Ensaio integrado e oito direções em Chrome passaram em sete grupos. GIFs e limitações estão em [IMPLEMENTACAO_ION_A01.md](docs/IMPLEMENTACAO_ION_A01.md). A aprovação estética permanece com o diretor.

## Implementação 014 ? Ato I: Docas de Ferrugem

A região portuária DOC-T01 está integrada em `campaign.html` e pronta para avaliação manual. O pacote original de arte está preservado e seus 439 hashes passaram. O mapa independente 64 ? 44 usa nove atlas, três armazéns com âncoras nativas, água animada, máscara emissiva, pátios de contêineres, trilhos, cais e Collision. O exterior oficial de Lúmen não foi editado; portais de ida e volta usam o gerenciador existente.

Chrome real: 6 grupos passaram, cobrindo 012/013, acesso, pistas, save/continue, retorno e protótipo legado. A regressão completa passou com 219 testes JavaScript e 53 testes Python. Íon acompanha suavemente Matteo em quatro posições ligadas à direção; teste específico e suíte completa passaram. Dois ciclos Tiled passaram sem diferença de GIDs ou entidades; o pacote DOC-T01 passou nos 439 hashes. Resultados, capturas, planta e limites estão em [IMPLEMENTACAO_014.md](docs/IMPLEMENTACAO_014.md). O manifesto não foi exposto porque a Bíblia o situa depois de Guindaste-9, que está fora do escopo 014. A avaliação estética final cabe ao diretor. Sem commit/push; 015 não iniciada.

## Implementação 013 — Ato I: investigação em Lúmen

Pronta para avaliação manual, sem commit/push e sem iniciar a 014. A campanha retoma `campaign.html` no checkpoint `street` e amplia de forma aditiva `blackout_campaign_012_v1`. Progressão global, áreas, conversas e pistas ficam em módulo e dados próprios; a tela **PISTAS · I** permite rever descobertas. A campanha migra saves 012 antes e depois de Robot, reconhece barreira/arquivo/conclusão e não reproduz cenas do prólogo.

Maia inicia a investigação com conteúdo canônico; conversas 011 continuam opcionais. Robot e o terminal aprovados permanecem intactos. O Registro 19-A apresenta somente a informação já existente e conduz ao acesso atual às Docas; o jogo não cria mapa das Docas nem antecipa seu conteúdo. Combatentes e mecânicas existentes, mapas, Collision, NPCs e diálogos não foram alterados.

Chrome real: percurso integrado **6/6**, regressão 011 **9/9** e regressão 009 **8/8**. Passaram ainda **217 testes JavaScript** e **53 testes Python**. O teste legado da 001 foi apontado para `index-legacy.html`, que guarda a entrada original depois da configuração de Pages. Ver evidências e limites em [IMPLEMENTACAO_013.md](docs/IMPLEMENTACAO_013.md), com o modelo de migração em [013_PROGRESSAO_E_SALVAMENTOS.md](docs/013_PROGRESSAO_E_SALVAMENTOS.md).

## Implementação 012 — prólogo jogável para avaliação manual

Base: 011 aprovada e versionada em `29ecea6`. Bíblia Narrativa Oficial v1.1 localizada e consultada em `docs/BÍBLIA-NARRATIVA-OFICIAL.txt`. A campanha separada está em `campaign.html`, com save `blackout_campaign_012_v1`; os protótipos e seus salvamentos permanecem independentes.

Entregue a sequência interativa da oficina energizada até a saída para a Rua 9: apagão das 18h43, desaparecimento administrativo às 18h44, vela, impacto, drone, primeiro PEM, pista das Docas, coleta, reativação de Íon e comandos graduais. Controlador determinístico, checkpoints, câmera e áudio estão em módulos próprios. A 012 termina no início da investigação; a 013 não foi implementada.

LUM-PRO-C01 integrado: 69 hashes conferidos, 12 PNGs nativos e 17 recursos. Dispositivo, animação de 1320 ms, emissão no frame 03/aos 430 ms, máscaras e fachada cinematográfica de três pavimentos substituem os recursos provisórios. A construção `district_03` e sua âncora física foram preservadas; apenas a correspondência de enquadramento recebeu metadados próprios. Janela visível abaixo do HUD; setas e rótulos de destino retirados conforme orientação posterior do diretor.

Validação: **211 testes JavaScript, 53 Python, Chrome 012 6/6 com 13 checkpoints e entrada normal com RAF real, regressão 011 9/9, 009 8/8, oficial com 91 verificações e casos de boot/imagens, 13 round trips Tiled**. Conferidos 2477 arquivos protegidos sem alterações. Resultados separados, capturas e limites em [IMPLEMENTACAO_012.md](docs/IMPLEMENTACAO_012.md). [Roteiro](docs/ROTEIRO_012.md), [controlador](docs/CONTROLADOR_NARRATIVO.md), [cena da vela](docs/012-CENA_DA_VELA.md) e [seleção técnica](docs/012_VERSION_FILES.txt).

Pronta para avaliação manual; não se presume aprovação artística pelo diretor. Sem commit/push. Alterações pessoais, recursos originais, NPCs, diálogos, droide, Robot, mapas, Collision e saves anteriores preservados.

## Implementação 011 e refinamento — aprovados e encerrados

O diretor confirmou em 21/12/2026 a aprovação manual da implementação 011 e do refinamento dos diálogos individuais, incluindo a apresentação dos NPCs, animações, movimentação, funcionalidades, identidades e conversas entregues para o protótipo experimental. Autorizou o commit `Conclui implementacao 011 de NPCs e dialogos individuais` e o envio para `origin/main`. A seleção explícita reúne 104 arquivos técnicos, recursos de runtime LUM-T16, documentação, testes e evidências finais; originais artísticos, alterações pessoais e salvamentos ficam preservados. A aprovação não acrescenta biografias ou acontecimentos futuros ao cânone. A implementação 012 não foi iniciada.

Após a aprovação manual da aparência, animações, movimentação e funcionalidades da 011, foram corrigidas as conversas repetidas. Cada ID existente possui perfil próprio e diálogo exclusivo: Davi, Lia, Seu Artur, Celina, Ivo, Bento e Nara são as identidades aprovadas para o protótipo; Maia preserva as duas conversas canônicas e a missão inicial. O conteúdo continua delimitado ao protótipo experimental, sem criar biografias canônicas definitivas.

Há primeiro contato, retorno, apagão, energia restabelecida e progresso da investigação para os oito personagens, com perguntas e respostas individuais e revisita de assuntos. Contextos ainda não consultados têm prioridade sobre retornos genéricos. A memória opcional `seen` guarda contato e falas consultadas; escolhas por assunto e conclusões usam a persistência existente, aceitando saves anteriores. Maia recebe escolhas posteriores à conversa inicial pelo mesmo sistema da 011. Nenhuma nova missão, biografia definitiva ou solução para Robot foi introduzida.

Validação direcionada final: **13 testes JavaScript e Chrome real 6/6**, incluindo salvar/continuar, interiores, Robot, combate e uma conversa na página normal com RAF/teclado reais. **413 arquivos protegidos sem alterações**, incluindo mapas, colisões, arte, overlays e os runtimes do jogo/droide/terminal. Os contextos de Registro/progresso foram exercitados com fixtures, sem alegar nova campanha completa. Suítes gerais e round trips não repetidos para o refinamento narrativo.

[Relatório](docs/IMPLEMENTACAO_011.md), [perfis e todas as falas](docs/IDENTIDADES_E_DIALOGOS_011.md), [evidências](docs/011-identidades/results.txt), [integridade](docs/011-identidades/preservation.json) e [seleção técnica](docs/011_VERSION_FILES.txt). Aprovação manual registrada; os resultados anteriores foram consolidados sem repetir testes no encerramento. Commit e push autorizados nesta tarefa; 012 não iniciada.

## Implementação 011 — entrega inicial, histórico anterior ao refinamento

Base aprovada expressamente pelo diretor: `d8a4148`, posterior à 010 inicial e contendo o enigma Robot e as faixas inferiores. Nenhuma restauração para `b5838a4`. Rua 9, interiores, 2.816 células físicas, 23 edifícios, seis inimigos, portais, energia e droide preservados; originais artísticos e alterações pessoais mantidos.

Oito identidades NPC, incluindo Maia com aparência e conteúdo existentes, mais sete personagens LUM-T16: moradores, pessoa idosa, integrante da comunidade, comerciante, técnico e trabalhador. Configuração em seis overlays Tiled separados, com identidades independentes de aparência. Sete sheets e sete retratos nativos; 313 hashes do pacote conferidos. Animações idle/walk/talk usam recortes, âncoras e tempos reais. Nenhum humano novo na oficina ou na residência experimental.

Sistemas reutilizáveis de navegação humana, diálogos condicionais, escolhas e eventos controlados; novo conteúdo marcado preliminar. Pausa narrativa fora do combate; início bloqueado perto de ameaças, sem conceder invulnerabilidade. Save v2 mantém a chave e aceita um campo narrativo opcional por mapa/ID; continuados saves anteriores sem esse campo. Interfaces exclusivas preservam o menu do droide, o computador Robot e L para apagar sem laser.

Passaram 200 testes JavaScript, 53 Python, nove verificações integradas Chrome, oito verificações da 009 e a regressão oficial com 91 verificações e campanha. Treze round trips Tiled aprovados, com validação dos seis cenários e overlays. Preservados 99 hashes aprovados e todos os TMJs de cenário. Desempenho desktop preliminar: atualização média de NPCs 0,0762 ms; medianas de render 4,995 ms sem/4,805 ms com novos NPCs, diferença dentro do ruído, sem evidência de ganho nem homologação mobile.

[Relatório consolidado](docs/IMPLEMENTACAO_011.md), [contrato e exemplos](docs/NPCS_E_DIALOGOS.md), [capturas](docs/011-final/011-morador-dialogo.png) e [seleção técnica](docs/011_VERSION_FILES.txt). Pronta para avaliação humana; aprovação estética da 011 não presumida. Sem commit/push e sem iniciar a 012.

## Implementação 010 — aprovada como base da 011

O diretor aprovou os interiores e rejeitou o exterior redesenhado. A revisão em `definitive.html` recupera a planta e a composição aprovadas da 009 (commit `6aa3ff5`): 23 edifícios em escala nativa, sinalização, vegetação, infraestrutura, 101 entidades e seis inimigos. As 2.816 células físicas permanecem intactas (1.709 livres / 1.107 bloqueadas). Após pedido específico, as faixas de pedestre foram corrigidas nas aproximações dos cruzamentos: 14 tiles removidos e 14 reposicionados/orientados, exclusivamente em Details de uma cópia separada `rua9_review_010.tmj`. `artistic.html` e a entrada oficial permanecem preservadas.

Os cinco interiores aprovados e seus recursos permanecem intactos: 99 hashes conferidos. Oficina, mercado, eletrônicos, residência e depósito usam as fachadas existentes, com entradas/retornos em overlay Tiled separado. A oficina mantém T14-H, humanoides/droide desligados, robótica e plataforma de Íon. Foram restaurados Maia, patrulhas, combate, portão, PEM, laser, Registro 19-A, melhoria, checkpoints e conclusão experimental. Save `blackout_rua9_010_revision_v1`, sem apagar ou importar coordenadas dos saves anteriores; energia continua compartilhada.

Validação final: 187 testes JavaScript e 50 Python; seis mapas operacionais; sete round trips Tiled com reimportação; Chrome da revisão 7/7, campanha completa e visitas/saves nos cinco interiores. Regressões anteriores nesta revisão: 009 8/8, artística/008 9/9 e oficial 91 verificações, boot, imagens e campanha. Comparações reais do Canvas usam o runtime congelado da 009 em quatro regiões e dois estados de energia: zero diferenças fora das células de pintura autorizadas. Antes dessa correção, a área comparada era integralmente idêntica.

A vela do terceiro andar permanece uma âncora futura inativa no edifício residencial existente; a leitura explícita dos pavimentos e o enquadramento dependem de tratamento artístico autorizado. Mantidas as ressalvas do portão, oclusão e desempenho/mobile. Prólogo e novos NPCs não implementados. O diretor confirmou a base atual d8a4148 como aprovada para a 011.

Correção após relato de imagem fixa no CONTINUAR: intervalo de quadro nunca negativo, eliminando erro no laser de Íon que encerrava a animação. A 010 permite exploração após concluir a demonstração, preservando o estado concluído e os saves. Testados no Chrome o botão CONTINUAR e movimento real em saves em andamento e concluídos; 6/6 e 181 testes JS aprovados.

Droide da oficina: ativação opcional com E autorizada pelo diretor. Circulação por piso livre, desvio de Matteo/móveis/portas, som eletrônico original a cada 30 segundos ativos e persistência de ligado/desligado, posição e intervalo ao trocar de mapa ou continuar. Simulação suspensa fora da oficina, sem editar Collision, atlas ou interiores. Humanoides permanecem inativos. Validação do acréscimo: 187 JS, 50 Python e Chrome 7/7; capturas e ressalvas no relatório.

Ajuste posterior do áudio: ganho aumentado e envelope sustentado, confirmação sonora ao ligar após o navegador liberar AudioContext, mantendo a cadência de 30 segundos. Sete testes direcionados e síntese real no Chrome aprovados (pico 0,120; RMS 0,0441; sem clipping); suítes completas não repetidas nesse ajuste.

Revisão posterior ao commit `b5838a4`: corrigidas também as faixas do cruzamento inferior, seguindo o padrão das superiores e com desembarques em calçadas livres. Oito tiles antigos retirados e oito reposicionados/orientados; somente Details da cópia 010 mudou. Passaram seis testes direcionados, sete verificações Chrome e sete round trips Tiled. Capturas reais energizado/apagão no relatório; sem novo commit ou push.

Primeiro enigma de programação acrescentado à 010 por solicitação do diretor: o droide informa `let Robot = true;`; o computador `panel_1` recebe o nome pelo input e abre a barreira. Telinhas abaixo do minimapa, ↑/↓ escolhem letras, E confirma, L apaga, Esc fecha. Consultar e ligar/desligar o droide são opções separadas. Mundo pausado na interface; L não dispara laser durante a entrada. Saves existentes preservados; 009/oficial mantêm PEM + laser. Validação: 191 JS, 50 Python, Chrome 010 7/7, regressão 009 8/8 e regressão oficial com 91 verificações e campanha. [Relatório para continuidade](docs/PROGRAMACAO_BARREIRA.md). Sem novo commit ou push.

Versionamento das atualizações de faixas inferiores e do enigma de programação autorizado pelo diretor. Seleção técnica conferida, mantendo pessoais, originais artísticos e evidências intermediárias fora do commit. Testes já aprovados não repetidos para o envio.

[Relatório e capturas](docs/IMPLEMENTACAO_010.md), [planta revisada](docs/PLANTA_RUA9_010.md), [arquivos técnicos](docs/010_VERSION_FILES.txt). Versionamento autorizado pelo diretor em 20/12/2026; 011 e 012 não iniciadas.

## Implementação 009 — aprovada e encerrada para o protótipo experimental

O diretor aprovou manualmente a 009 e confirmou o funcionamento de todos os recursos testados. A etapa está encerrada para o protótipo experimental, incluindo a revisão visual e o apagão compartilhado. A documentação e a seleção de 88 arquivos técnicos foram conferidas para o commit e push autorizados, com a mensagem `Conclui implementacao 009 de multiplos mapas e interiores`. Neste encerramento não foram repetidas as suítes já aprovadas; permanecem as ressalvas técnicas e de desempenho registradas no relatório.

Revisão manual solicitada: removidas sete luminárias circulares, corrigida a visibilidade das camadas residenciais e aplicada paleta clara às paredes, sem editar atlas originais. Energia compartilhada entre cidade e residência, iniciada em apagão e persistida no save v2 compatível. LUZ continua diagnóstico; Íon, emergência e dispositivos da campanha mantêm funcionamento independente. Após a revisão: 175 testes JS, 45 Python e 8 verificações Chrome aprovados; round trip residencial/conexões aprovado. Collision e identidades restantes preservadas. [Capturas atualizadas](docs/009-revisao-visual/residencia-apagao.png).

Base `8ea8c56` (008 aprovada/versionada). Gerenciamento de mapas, catálogo controlado, portais Tiled manuais, preparação atômica, cache, persistência local por identidade e save experimental v2 com migração v1 preservando a origem. A entrada artística conecta Rua 9 a uma residência de 21 × 15 com sala, quarto, cozinha, banheiro, corredor e serviço, usando os sete atlas T13, âncoras nativas, estados de portas e emissividade da 008. Não é a residência canônica de Matteo e Bruny.

Validação nesta execução: 175 testes JavaScript e 45 Python aprovados; 8 verificações Chrome 009 após a revisão, incluindo visita residencial durante a campanha completa, save no interior, continuação, reentrada e energia compartilhada. Regressões oficial (91 verificações e campanha) e artística/008 (9 verificações) aprovadas durante a integração anterior à revisão visual. Round trips Tiled oficial, artístico, residencial e de conexões sem divergências. As 2.816 células da Rua 9 e os arquivos dos mapas anteriores permaneceram intactos.

Preparação residencial medida na revisão final em 184,1 ms; ativações em cache de 0,3–0,6 ms, além do fade de 240 ms por metade. Dois contextos, 22 imagens compartilhadas e um ciclo de animação no ensaio. Preservadas as ressalvas de desempenho da 008 e a incompatibilidade artística do portão urbano. Aprovação manual registrada e versionamento autorizado somente para a seleção técnica. A 010 não foi iniciada.

Relatório, capturas, limites e seleção técnica: [IMPLEMENTACAO_009](docs/IMPLEMENTACAO_009.md), [contrato Tiled](docs/MAPAS_E_PORTAIS.md) e [arquivos para versionamento](docs/009_VERSION_FILES.txt).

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

## Implementação 003-D1 — integração inicial da física

Partindo do commit de segurança `eaa5c61`, o jogo passou a usar a máscara física entregue pelo adaptador. O mapa oficial continua sendo `assets/world/lumen.tmj`, com apenas `terrain`. Para esse mapa e o legado, o adaptador gera a máscara a partir dos IDs durante a carga. O candidato com `Collision` foi usado apenas nos testes isolados.

- `boot` exige `map.collision` e prepara um único modelo com `BlackoutCollision.create(world.map)` antes de liberar o menu e o primeiro quadro. Uma máscara ausente ou inválida interrompe a carga com erro explícito.
- `solidTile` delega a `isSolid` com o estado atual do jogo. `isLineBlocked` indica a consulta de laser. O PEM permite que o raio atravesse a célula do portão sem liberar personagens ou projéteis. A exceção do interruptor continua em `laser`.
- As três leituras restantes de `map.tiles` desenham o terreno, o minimapa e o mapa ampliado. O formato de save v1, os volumes, as velocidades e a geometria foram preservados.

A execução passou nos 60 testes do Node, 27 do Python e 61 do Chrome com perfil temporário (48 históricos e 13 novos). **148 aprovações, zero falhas e zero bloqueios.** Os novos casos observam chamadas reais ao modelo nos três formatos, os quatro limites, erros de inicialização, esquiva, perseguição, projéteis, visada, interruptor e restauração do portão. Em cópias do candidato, alterar só o terreno em (11,12) mudou pixels sem bloquear o passo. Alterar só a camada física bloqueou o passo e a visada mantendo a imagem inicial idêntica.

O teste adicional do `index.html` sem instrumentação atingiu `SISTEMA PRONTO` sem solicitar o candidato. A integração Tiled 1.12.2 passou com quatro exportações e sete hashes preservados. As comparações das 2.816 células tiveram zero divergências visuais e físicas, com 1.709 livres e 1.107 bloqueadas. A sintaxe JavaScript e `git diff --check` passaram.

A 003-D2 permanece pendente. Antes de uma eventual promoção, revisar os papéis e caminhos dos mapas, exigir `Collision` no futuro oficial e manter uma amostra do formato de uma camada para regressão. Ver [procedimentos e limitações](docs/TILED_INTEGRATION.md).

## Implementação 003-D2 — validação das mecânicas físicas

**Aprovada com ressalvas.** A partida no candidato foi concluída pela movimentação normal em 833 quadros de caminhada a 60 Hz. Mateus falou com Maia, combateu, usou o PEM e o laser, atravessou o portão, recuperou o registro e alcançou a saída. O teste retomou o save v1 nas fases 3 e 4. A imagem inicial do candidato coincidiu pixel a pixel com o legado e o oficial mesmo com a camada lógica visível nos dados do editor.

Os 148 testes de referência passaram antes das alterações. A suíte final preservou esses casos e acrescentou 11 cenários no Chrome. Passaram 60 testes Node, 27 Python e 72 Chrome, totalizando **159 aprovações, zero falhas e zero bloqueios**. Integração Tiled, sintaxe e verificação do diff passaram. As quatro exportações mantiveram zero divergências visuais e físicas nas 2.816 células e os sete hashes de origem foram preservados.

Sondagens separadas reproduziram três limitações de quina tanto em `eaa5c61` quanto na 003-D1. O projétil e o laser podem perder interseções curtas. A separação de drones testa o destino e pode cortar o canto entre duas posições livres. Não foi constatada regressão introduzida pela integração. Nenhum código de produção foi alterado nesta etapa.

O oficial de uma camada continua ativo. A promoção e a 003-D3 seguem pendentes. Ver [cobertura, evidências e reprodução das limitações](docs/TILED_INTEGRATION.md#validação-física-003-d2).

## Implementação 003-D3 — ensaio controlado de promoção

**Aprovada.** A partir de `c3bae3c`, o candidato ocupou o caminho `assets/world/lumen.tmj` apenas em uma cópia temporária. O oficial da árvore principal permanece com uma camada. O [plano de promoção de Lúmen](docs/PLANO_PROMOCAO_LUMEN.md) registra as dependências, os hashes, a ordem proposta e a recuperação. O [executor isolado](tests/rehearse_promotion.py) reproduz as alterações de contrato e os erros de carga sem editar a produção.

- A referência passou com 60 testes Node, 27 Python e 72 Chrome. O ensaio passou com 60 Node, 27 Python e 73 Chrome. Foram **159 e 160 aprovações**, respectivamente, zero falhas e zero bloqueios. O caso adicional cobre a carga explícita do Tiled antigo.
- Em oito verificações separadas de `index.html`, o oficial promovido liberou o menu e as sete entradas inválidas bloquearam a partida. A ausência de `Collision` gerou erro explícito, sem recorrer à arte.
- A integração Tiled 1.12.2 passou antes e depois da troca simulada. As quatro fontes coincidiram nas 2.816 células, com 1.709 livres e 1.107 bloqueadas. Os PNGs do quadro inicial foram idênticos. Na célula (11, 12), editar a arte mudou somente os pixels e editar a física bloqueou movimento e visada sem mudar a imagem.
- A campanha terminou após 833 quadros de caminhada. O save v1 anterior foi aceito e a restauração nas fases 3 e 4 passou em memória. Os hashes dos 169 arquivos preexistentes conferidos permaneceram iguais. Os ambientes temporários foram removidos.

A 003-D4 permanece pendente. A proposta é exigir a camada física no carregamento oficial, preservar uma amostra de uma camada nos testes e manter apenas um mapa editável. DEF-001, DEF-002 e DEF-003 permanecem abertas conforme a 003-D2.

## Implementação 003-D4 — promoção definitiva de Lúmen

**Aprovada localmente.** O oficial `assets/world/lumen.tmj` recebeu exatamente os bytes do candidato. Após validar a campanha, a cópia técnica foi retirada e as suítes foram repetidas sem ela. O adaptador exige `Collision` na produção e mantém entradas explícitas para o legado e para `tests/fixtures/lumen_terrain.tmj`. A referência conserva o antigo oficial byte a byte. O commit de recuperação é `c3bae3c`. Ver [operação e validação](docs/TILED_INTEGRATION.md) e [recuperação](docs/PLANO_PROMOCAO_LUMEN.md#10-procedimento-de-recuperação).

A referência nesta etapa passou com 159 casos e integração Tiled. Na execução final passaram **60 Node, 27 Python e 73 Chrome**, total de **160 aprovações, zero reprovações e zero bloqueios**. O teste do antigo candidato agora verifica uma cópia em memória com GID lógico 72. Em oito inicializações separadas, o mapa válido liberou o menu e sete respostas inválidas impediram iniciar a partida. A ausência da camada produziu `Collision ausente no mapa físico.`

As 2.816 células coincidiram com a referência, incluindo 1.709 livres e 1.107 bloqueadas. Os testes distinguiram as alterações de arte e física em (11, 12) e confirmaram o mesmo PNG inicial de 960 × 576 com a camada lógica visível. A campanha terminou em 833 quadros de caminhada, com 3 pontos de vida. O save v1 anterior e as restaurações nas fases 3 e 4 passaram com armazenamento em memória.

O Tiled 1.12.2 exportou o único TMJ e os dois TSJs. A reimportação teve zero divergências visuais e físicas, com seis hashes de entrada preservados. A validação foi automatizada pela CLI. O conjunto independente de 151 arquivos protegidos manteve o resumo SHA-256 `12c5e49704c1d159b5e8135e36824af51725166c1ebed1291b6a4c3b3e57c54e`. O hash do oficial corresponde ao candidato e o da referência ao antigo oficial na tabela da 003-D3.

Permanecem DEF-001 (projéteis em quinas), DEF-002 (amostragem do laser) e DEF-003 (trajetória intermediária dos drones). A 003-E e a 004 não foram iniciadas.

## Implementação 003-E — auditoria e encerramento

**Aprovada no escopo automatizado.** Foram repetidos 60 testes Node, 27 Python e 73 Chrome, com 160 aprovações, zero falhas e zero bloqueios. O jogo válido inicializou e sete respostas inválidas foram recusadas. A integração Tiled exportou e reimportou o mapa e os dois tilesets sem divergências. A campanha terminou em 833 quadros de caminhada e o save v1 foi restaurado nas fases 3 e 4. A comparação histórica confirmou 2.816 células, com 1.709 livres e 1.107 bloqueadas. Os 151 arquivos protegidos conservaram os hashes.

O [encerramento da implementação 003](docs/ENCERRAMENTO_IMPLEMENTACAO_003.md) registra contratos, resultados, recuperação, backlog e ponto de partida para a 004. As três limitações preexistentes permanecem abertas. Não houve inspeção visual manual confirmada. A implementação 004 não foi iniciada.

## Implementação 004-A — diagnóstico gráfico

**Aprovada.** O [diagnóstico e contrato proposto](docs/ARQUITETURA_GRAFICA_004.md) descreve o renderizador real, a separação de células vazias e ID local zero, compatibilidade física e etapas 004-B a 004-E. A estrutura proposta ainda não foi implementada.

A execução atual passou em 60 testes Node, 27 Python e 73 Chrome, total de 160 aprovações, zero falhas e zero bloqueios. As oito verificações de inicialização e a integração Tiled também passaram. A campanha foi concluída e o save v1 restaurado. A inspeção visual manual do editor não foi realizada. Código de produção, mapas e recursos permaneceram intactos.

## Implementação 004-B — camadas gráficas no adaptador

**Aprovada.** O adaptador aceita `details`, `structures` e `foreground` opcionais em ordem, além de `terrain` e `Collision`. A coleção `map.graphicLayers` compartilha a matriz de terreno com `map.tiles`. GID 0 das camadas opcionais vira `null`, preservando o índice visual 0. A máscara física segue independente. O [contrato efetivo e os testes](docs/ARQUITETURA_GRAFICA_004.md#implementação-004-b--contrato-gráfico-no-adaptador) incluem o exemplo das quatro camadas.

A referência passou com 160 testes. A execução final passou com 66 Node, 27 Python e 73 Chrome, total de **166 aprovações, zero falhas e zero bloqueios**, além de oito inicializações e integração Tiled. O quadro inicial permaneceu idêntico, a campanha terminou em 833 quadros e o save v1 foi restaurado. Código gráfico, mapas e recursos permaneceram intactos. As camadas extras ainda não são desenhadas e a comparação operacional completa delas permanece para a 004-D. A 004-C não foi iniciada.

## Implementação 004-C — renderização das camadas

**Aprovada.** O Canvas desenha `terrain`, `details` e `structures`, o bloco procedural e dinâmico existente, `foreground` e o HUD nessa ordem. Collision permanece física. O [registro técnico](docs/ARQUITETURA_GRAFICA_004.md#implementação-004-c--composição-no-canvas-2d) descreve recorte, visibilidade, opacidade, testes e desempenho. O minimapa e o mapa ampliado preservam o uso do terreno.

A referência passou com 166 testes. A execução final passou com 66 Node, 27 Python e 81 Chrome, total de **174 aprovações, zero falhas e zero bloqueios**, além de oito inicializações e integração Tiled. O navegador comparou oito quadros controlados do renderizador anterior e do novo, sem diferença de pixels. Os testes cobriram composição, câmera, estado Canvas e física independente. A campanha terminou em 833 quadros, com save v1 restaurado nas fases 3 e 4. Mapas, adaptador físico, tilesets e recursos gráficos permaneceram intactos. A comparação operacional das novas camadas segue pendente para a 004-D.

## Implementação 004-D — integração operacional multicamadas

**Aprovada com ressalvas.** O leitor retorna camadas normalizadas pelo adaptador e o comparador verifica presença, ordem, metadados, células de todas as camadas gráficas e física, distinguindo `null` de índice 0. O Tiled 1.12.2 exportou e reimportou um mapa temporário com as cinco camadas, `firstgid` visual 17 e físico 72, sem divergências. O [registro operacional](docs/ARQUITETURA_GRAFICA_004.md#implementação-004-d--integração-operacional-multicamadas) contém os comandos e um exemplo de divergência.

Passaram 66 testes Node, 33 Python e 82 Chrome, total de **181 aprovações, zero falhas e zero bloqueios**, além de oito inicializações. Os oito quadros comparados permaneceram idênticos. A campanha foi concluída em 833 quadros e o save v1 restaurado nas fases 3 e 4. O minimapa manteve as leituras do terreno e o marcador. Foi identificada uma limitação preexistente no mapa ampliado, cuja chamada a `px` não desenha as células e deixa o fundo translúcido mostrar o mundo. Ela foi preservada e registrada para decisão na 004-E. O renderizador, os mapas e os recursos gráficos permaneceram intactos.

## Implementação 004-E — correção e encerramento

**Aprovada.** O DEF-004 foi reproduzido antes da correção, com zero células desenhadas, e corrigido com os dois argumentos de dimensão na chamada existente. O teste final verificou 2.816 células de 7 × 7, cores, marcador e abertura e fechamento pela tecla M. Os sete quadros de referência sem mapa ampliado permaneceram idênticos. Na imagem ampliada, 137.834 pixels mudaram na grade e nenhum fora dela.

A referência passou com 181 testes. A execução final passou com 66 Node, 33 Python e 83 Chrome, total de **182 aprovações, zero falhas e zero bloqueios**, além de oito inicializações. A exportação e reimportação multicamadas pelo Tiled 1.12.2 preservou as matrizes e metadados comparados. A campanha terminou em 833 quadros e o save v1 foi restaurado nas fases 3 e 4. Conforme relato do usuário, a inspeção manual no Tiled confirmou a composição e as configurações descritas no [encerramento da implementação 004](docs/ENCERRAMENTO_IMPLEMENTACAO_004.md). Opacidade 0% foi verificada automaticamente.

O DEF-004 está corrigido. DEF-001, DEF-002, DEF-003, VIS-001 e PERF-001 permanecem registrados. A implementação 005 não foi iniciada.

## Implementação 005-A — diagnóstico de múltiplos tilesets

**Aprovada.** O [diagnóstico e contrato proposto](docs/ARQUITETURA_TILESETS_005.md) registra o atlas atual, os consumidores de `map.tiles`, a resolução segura de GIDs e a proposta de catálogo por identidade e índice local. O contrato contempla atlas diferentes na mesma camada, mantém a física independente e exige migrar os consumidores antes de habilitar mapas mistos na produção. As etapas 005-B a 005-G foram planejadas sem implementação nesta fase.

A execução atual passou em **66 testes Node, 33 Python e 83 Chrome**, total de 182 aprovações, zero falhas e zero bloqueios. As oito inicializações, a integração Tiled e o round trip multicamadas temporário também passaram. A campanha e o save v1 foram verificados com armazenamento isolado. Código, mapas, ferramentas e recursos permaneceram intactos.

## Implementação 005-B — conversão experimental de múltiplos tilesets

**Aprovada.** `BlackoutMaps.convertExperimental` valida um catálogo controlado, intervalos gráficos e físico, e produz uma tabela central com identidade de atlas e índice local. As matrizes gráficas usam índices normalizados ou `null`, sem projeção ambígua para `map.tiles`. A carga padrão do jogo rejeita mapas mistos antes de iniciar. Os mapas anteriores e o renderizador permanecem compatíveis. O [contrato e exemplo](docs/ARQUITETURA_TILESETS_005.md#implementação-005-b--contrato-experimental-efetivo) registram limites e preparação da 005-C.

A referência teve 182 testes aprovados. A execução final passou com **77 Node, 33 Python e 83 Chrome**, total de **193 aprovações, zero falhas e zero bloqueios**. As oito verificações de inicialização anteriores e a rejeição adicional do mapa misto passaram no navegador. Integração Tiled, campanha e save v1 passaram. A exportação realizada cobre os formatos anteriores. Os dois atlas experimentais são dados sintéticos e não foram adicionados aos assets oficiais. A 005-C não foi iniciada.

## Implementação 005-C — imagens de múltiplos tilesets

**Aprovada.** O gerenciador `tileset-images.js` recebe descritores autenticados do adaptador, carrega e decodifica imagens em paralelo, valida dimensões naturais e entrega um registro completo por identidade. A deduplicação é limitada à vida de cada gerenciador e falhas permitem nova tentativa. O jogo oficial usa o atlas histórico pelo novo serviço; o renderizador e o bloqueio de mapas mistos continuam preservados. Interface, testes, medições e preparação da 005-D estão em [Arquitetura dos tilesets](docs/ARQUITETURA_TILESETS_005.md#implementação-005-c--gerenciamento-das-imagens).

A referência executada teve 193 testes aprovados. A execução final teve **83 Node, 33 Python e 93 Chrome: 209 aprovados, zero falhas e zero bloqueios**, além de 12 verificações de inicialização e integração Tiled oficial e multicamadas. Três atlas foram decodificados no Chrome real; falhas do terceiro após dois carregamentos não publicaram registro parcial. Os oito quadros foram idênticos ao commit corrigido `300f9b2`; campanha e save v1 passaram. Os mapas, assets, colisão e alterações pessoais permaneceram preservados. A 005-D não foi iniciada.

## Implementação 005-D — renderização de múltiplos atlas

**Aprovada.** O renderizador normaliza explicitamente os formatos históricos e resolve a tabela central experimental para imagens e regiões previamente validadas. O Canvas de teste desenhou três atlas na mesma camada, inclusive uma segunda linha e uma última linha parcial. Minimapa e mapa ampliado classificam tiles por identidade; o portão, a ordem gráfica e a física foram preservados. O carregamento misto continua bloqueado na produção. Contrato, evidências, desempenho e pendências da 005-E estão em [Arquitetura dos tilesets](docs/ARQUITETURA_TILESETS_005.md#implementação-005-d--composição-de-múltiplos-atlas).

A referência executada teve 209 testes aprovados. A execução final teve **83 Node, 33 Python e 101 Chrome: 217 aprovados, zero falhas e zero bloqueios**, além de 12 verificações de inicialização e integração Tiled oficial e multicamadas. Os oito quadros foram idênticos ao commit `300f9b2`; a campanha terminou em 833 quadros e o save v1 passou. Mapas, recursos, física e alterações pessoais permaneceram preservados. A 005-E não foi iniciada.

## Implementação 005-E — integração operacional multiatlas

**Aprovada com ressalvas.** O leitor experimental explícito usa o adaptador real, valida TSJs e integridade estrutural dos PNGs, e compara células por identidade e índice local. O Tiled exportou e reabriu um mapa temporário de três atlas, com zero divergências semânticas; o Chrome carregou os arquivos exportados e confirmou Canvas, movimento, colisão e mapas de interface. A carga oficial continua bloqueando mapas mistos. O atlas sintético parcialmente preenchido exige preservar o TSJ original: o Tiled 1.12.2 exporta 16 em vez dos 15 tiles declarados. Essa normalização é detectada e relatada.

Referência: 217 testes. Execução final: **91 JavaScript, 37 Python e 106 Chrome, total de 234 aprovados, zero reprovados e zero bloqueados**, além de 12 verificações de inicialização. As ferramentas históricas e os ensaios Tiled oficiais passaram. Os oito quadros oficiais permaneceram idênticos, a campanha durou 833 quadros e o save v1 foi restaurado. A primeira referência Chrome concorrente apresentou falha de sprites; a repetição isolada e a regressão final passaram. Conforme informado pelo desenvolvedor, a inspeção manual no Tiled 1.12.2 confirmou a abertura do mapa experimental, orientação ortogonal, grade de 32 × 32 e dimensões de 64 × 44, ordem das cinco camadas, disponibilidade dos quatro tilesets e exibição individual dos atlas experimentais e do tileset lógico. Também foram confirmadas a alternância de visibilidade de Collision e sua sobreposição sobre a geometria física; as cinco capturas foram consideradas suficientes pelo desenvolvedor. Essa evidência manual é distinta dos testes automatizados. Mapas, motor, imagens e os 92 arquivos da biblioteca artística permaneceram intactos. Detalhes e limites estão em [arquitetura dos tilesets](docs/ARQUITETURA_TILESETS_005.md#implementação-005-e--integração-operacional-multiatlas). A 005-F não foi iniciada.

## Implementação 005-F1 — preparação dos atlas artísticos

**Aprovada com ressalvas.** Os atlas LUM-T01, LUM-T02 e LUM-T02-C01 foram verificados e copiados sem alterações para `assets/world/tilesets/lumen/`. Suas identidades foram cadastradas somente na conversão experimental e a classificação semântica usa identidade e índice local. Na época, somente T01 tinha aprovação experimental; os três atlas foram posteriormente aprovados pelo desenvolvedor. O mapa oficial, a física e o bloqueio de produção permanecem preservados. Não foram criados TSJ artísticos nem um mapa artístico jogável.

A referência passou com 234 testes; a execução final passou com **97 JavaScript, 37 Python e 114 Chrome = 248 aprovados, zero falhas e zero bloqueios**, mais 12 verificações de inicialização. O Chrome real decodificou os quatro atlas gráficos e comparou os 40 tiles em RGBA com o renderizador existente. Os oito quadros oficiais, campanha, save v1 e integrações Tiled passaram. As capturas e o plano da 005-F2 estão em [Integração artística 005-F1](docs/INTEGRACAO_ARTISTICA_005F.md). A 005-F2 não foi iniciada.


## Implementação 005-F2 — descritores e mapa artístico experimental

**Aprovada com ressalvas.** Os três TSJ externos e o mapa separado `assets/world/lumen_artistic.tmj` foram criados. O mapa mantém terreno histórico e Collision equivalentes ao oficial, com details, structures e foreground vazias; contém quatro atlas gráficos e o tileset lógico. A leitura operacional aceita exclusivamente os três novos caminhos autorizados. A carga normal do jogo continua rejeitando mapas mistos. O mapa está preparado para edição, não está artisticamente composto nem disponível como protótipo jogável.

A referência executada teve 248 testes aprovados. A execução final teve **103 JavaScript, 40 Python e 119 Chrome: 262 aprovados, zero reprovados e zero bloqueados**, mais 12 verificações complementares. O Tiled 1.12.2 exportou e reabriu o mapa preparado e uma demonstração temporária com amostras, sem divergências semânticas; o Chrome desenhou os arquivos exportados, preservou a máscara física e rejeitou a ativação normal. Os oito quadros oficiais, campanha de 833 quadros e save v1 passaram. A inspeção manual foi posteriormente confirmada pelo desenvolvedor, que aprovou os três atlas para integração experimental. a ressalva da normalização de tilecount do atlas sintético permanece. A 005-F3 não foi iniciada.


## Encerramento 005-F1 e 005-F2 — inspeção e aprovação experimental

Conforme relato do desenvolvedor, as capturas da inspeção manual no Tiled confirmaram a abertura do mapa artístico, orientação ortogonal, 64 × 44 células de 32 × 32 pixels, as cinco camadas em ordem, o atlas histórico, os atlas LUM-T01 e LUM-T02 com 16 tiles cada e LUM-T02-C01 com oito, além da alternância de Collision e sua sobreposição sobre a geometria física. A inspeção é evidência manual relatada, distinta dos testes automatizados; não substitui a comparação integral da máscara.

O desenvolvedor aprovou os três atlas para integração experimental após avaliar as capturas reais do Canvas da 005-F1. A aprovação artística definitiva depende do cenário composto e do gameplay. Os resultados automatizados de 005-F1 e 005-F2 continuam os registrados acima; não são apresentados como nova execução. Após a inspeção, o validador operacional do mapa artístico passou: 2.816 células, 1.709 livres e 1.107 bloqueadas. A comparação direta com o oficial constatou zero divergências nas 2.816 células de Collision e de terrain. Permanecem as ressalvas da normalização de tilecount pelo Tiled e da instabilidade inicial dos testes Chrome. A 005-F3 não foi iniciada.

Na conferência de integridade, os 91 hashes listados na ART-002 coincidiram. O 92º arquivo é o próprio relatório art/lumen/VALIDACAO_BIBLIOTECA_TERRENOS.md: seu SHA-256 atual é 08cea12c6344963bcffd3de3e0cceb0b2997b83e28a8cd0c3b294a36a9349b68; não há hash anterior disponível no próprio relatório para comparar sua integridade histórica.
## Implementação 005-F3 — composição experimental

O cenário artístico separado foi composto com os três atlas aprovados experimentalmente, preservando construções e máscara física. O validador, o round trip Tiled oficial e o round trip artístico passaram; 89 testes JavaScript independentes e 40 Python passaram. Subprocessos Node e inicialização do Chrome ficaram bloqueados no ambiente, de modo que os testes restantes e a inspeção visual continuam pendentes. Inventário, limitações e comandos externos estão em [Implementação 005-F3](docs/IMPLEMENTACAO_005F3.md). A 005-F4 não foi iniciada.

Na complementação, o desenvolvedor informou aprovação visual preliminar no Tiled para uso experimental; a avaliação no Canvas e em gameplay segue pendente. A referência 005-F2 foi isolada e a cobertura das camadas vazias foi restaurada; a demonstração técnica voltou a usar essa referência. Quatro verificações novas de dados passaram e 40 testes Python passaram novamente. Foi preparado um ensaio do Canvas real com capturas pareadas e armazenamento em memória, ainda não executado no Chrome. O inventário corrigido é 32 tipos artísticos distintos. Detalhes e comandos no relatório de 005-F3.


## Encerramento da 005-F3 — validação externa e aprovação experimental

**Aprovada técnica e visualmente para integração experimental**, conforme relato do desenvolvedor. A aprovação artística definitiva depende da avaliação jogável nas etapas 005-F4 e 005-F5. A inspeção visual no Tiled e a avaliação das 18 capturas comparativas do Canvas foram realizadas pelo desenvolvedor; não são apresentadas como inspeção do Codex. O desenvolvedor informou bom contraste de personagens, legibilidade dos inimigos, coerência de ruas e calçadas, diferenciação industrial, melhoria dos mapas de interface e distinção dos estados do portão. As capturas estão no diretório temporário indicado no encerramento; sua presença foi conferida, sem repetir a avaliação visual.

O desenvolvedor informou a execução externa de **274 testes aprovados e zero reprovados**: 108 JavaScript, 40 Python, 91 Chrome oficial, 10 de gerenciamento de imagens, oito de atlas artísticos, cinco do round trip artístico, cinco multiatlas sintético e sete da composição permanente. Foram relatadas mais 12 verificações de inicialização aprovadas. No ensaio da composição, os sete resultados informados cobrem a física integral, personagens e armazenamento isolado, desenho real dos índices artísticos, 33 overlays, estados do portão, mapas de interface e movimento e colisão reais. Também foram relatados round trips Tiled sem divergências, oito quadros oficiais preservados, campanha oficial em 833 quadros e save v1 preservado. Esses resultados externos não foram executados novamente pelo Codex neste encerramento.

Na conferência deste encerramento, o Codex comparou as 2.816 células físicas com o mapa oficial e encontrou zero divergências, com 1.709 livres e 1.107 bloqueadas. Foram conferidas 1.598 células de terrain alteradas, 1.218 históricas preservadas, 33 detalhes e 32 tipos artísticos. Os 91 hashes listados na ART-002 e o hash registrado do próprio relatório coincidiram. Mapas oficiais e legados, recursos históricos e artísticos versionados e código de física e jogo não diferem do commit 5670d86. As alterações pessoais permaneceram fora do escopo.

Os bloqueios anteriores de subprocessos e Chrome pertencem às execuções anteriores no ambiente do Codex; os resultados da auditoria externa foram relatados pelo desenvolvedor sem desativação de proteções. Permanecem as ressalvas técnicas sobre normalização de tilecount no caso sintético e instabilidade inicial de Chrome, bem como DEF-001, DEF-002, DEF-003, VIS-001 e PERF-001; DEF-004 permanece corrigido. A repetição de calçadas, construções e objetos provisórios, futura ordenação por Y, iluminação provisória e recursos históricos do canal e ponte continuam limitações conhecidas. Capturas estáticas não substituem campanha experimental completa. A 005-F4 não foi iniciada.

## Implementação 005-F4 — entrada artística experimental

A entrada `artistic.html` foi implementada usando o motor existente, carregador de cenário e descritores autorizados e chave própria de salvamento. A entrada oficial mantém seu carregador e chave. A campanha artística passou em ensaio determinístico do motor com APIs e imagens simuladas, em 833 quadros; isolamento de saves e estados do portão também passaram nesse ambiente. Validação com Chrome real, comparação dos quadros oficiais e avaliação jogável continuam pendentes por bloqueio de inicialização do navegador. Resultados, limitações e comandos estão em [Implementação 005-F4](docs/IMPLEMENTACAO_005F4.md). A 005-F5 não foi iniciada.

## Atualização narrativa 001 — complemento canônico

O criador definiu Matteo como protagonista, Rua 9 como local inicial e Bruny como esposa de Matteo, substituindo o vínculo anterior de irmã. O prólogo é **A Rua que Desapareceu**. Os textos ativos do protótipo e a documentação canônica foram atualizados sem alterar recursos ou identificadores técnicos. Não foi localizado roteiro de Lia ou de sua participação na Mata de Vidro no material disponível; eventos e desfechos não foram inventados. Os registros e fixtures históricos permanecem preservados. Detalhes em [Cânone BLACKOUT](docs/CANONE_BLACKOUT.md).

O criador posteriormente recuperou os trechos narrativos: a vela vista da oficina no prólogo, o reencontro com Bruny e a rede comunitária na Mata de Vidro, sua coordenação em terra no Complexo Orbital, os arquivos que podem desbloquear conversas e os elementos comuns aos dois epílogos. O cânone foi complementado e G16 passou a ser “Bruny participa da narrativa”. A representação desses eventos no jogo permanece futura; as condições dos finais não foram alteradas.

## Retomada 005-F4 — Rua 9 e arredores

O desenvolvedor informou 260 testes aprovados na auditoria externa posterior à atualização narrativa, mais 12 inicializações, campanha oficial em 833 quadros e oito quadros visuais aprovados com adaptação textual. Esses resultados foram informados, não reexecutados nesta retomada. A nova tentativa de `tests/rehearse_artistic_playable.py` ficou bloqueada porque o Chrome não abriu DevTools; não houve novas capturas. A validação da missão artística em navegador e o teste manual seguem pendentes. O cenário experimental cobre a Rua 9 e arredores, não toda Lúmen. Procedimento e limites estão em [005-F4](docs/IMPLEMENTACAO_005F4.md).


## Encerramento da implementação 005 — protótipo e narrativa

O criador aprovou os novos terrenos para o protótipo após testar a entrada artística no navegador, além de aprovar movimentação, combate, utilidade de Íon, intuitividade dos poderes e interesse pela exploração. Essa aprovação não encerra a direção artística definitiva da Rua 9. O cânone vigente preserva Matteo, sua esposa Bruny, Íon, Rua 9, Lúmen e Registro 19-A.

Na auditoria externa mais recente, o desenvolvedor informou sete testes aprovados e zero reprovados em tests/rehearse_artistic_playable.py: páginas e física, falha sem fallback, isolamento e validação de saves, campanha artística com combate, PEM, laser, save e continuação, restauração ao reabrir, mapa ampliado e medição do renderizador. A campanha experimental durou 833 quadros de caminhada. Houve aviso WinError 10053 durante uma conexão de style.css, sem impedir a aprovação informada. Evidências: diretório temporário blackout-f4-play-84b2e4b75b554463a10b50c98bf4211d. Esses resultados foram informados pelo desenvolvedor, não executados pelo Codex neste encerramento.

O inventário consolidado informado reúne 292 testes: 119 JavaScript, 40 Python, 91 Chrome oficial, dez de gerenciamento de imagens, oito de atlas artísticos, cinco de round trip artístico, cinco multiatlas sintético, sete de composição artística e sete do protótipo jogável. Os sete últimos são a auditoria externa mais recente; os demais são resultados registrados anteriormente. Mantêm-se 12 verificações complementares de inicialização. As suítes não foram repetidas neste encerramento.

Na medição preliminar informada, o oficial teve 2,4916666667 ms e 578 chamadas de desenho; o experimental teve 3,3233333339 ms e 589 chamadas. Não são garantias de desempenho: PERF-001 permanece aberto para avaliação em dispositivos reais. Permanecem as demais pendências técnicas já registradas e as limitações visuais das construções e objetos provisórios, iluminação e ordenação por Y futuras. A 006 não foi iniciada.

A inspeção de integridade deste encerramento confirmou zero diferenças nas 2.816 células de Collision entre os mapas oficial e artístico, além de 91 hashes da biblioteca ART-002 coincidentes e o hash registrado do relatório. Os recursos de mundo, sprites e collision.js versionados permanecem iguais ao commit de referência.


## Implementação 006 — ordenação dinâmica

Fila por apoio em coordenadas do mundo integrada ao renderizador compartilhado; objetos e personagens são ordenados antes de Íon e efeitos, preservando as camadas fixas. A suíte JavaScript teve 128 aprovações, incluindo nove testes novos com Canvas simulado. Na execução interna anterior, Chrome, Python, capturas e desempenho ficaram pendentes; a validação externa posterior está registrada abaixo. A avaliação manual de profundidade ainda é necessária. Detalhes e comandos externos em [Implementação 006](docs/IMPLEMENTACAO_006.md). A 007 não foi iniciada.


## Encerramento automatizado — validação externa

Conforme resultados fornecidos pelo desenvolvedor, a validação externa da 006 aprovou 284 testes: 128 JavaScript, 40 Python, 91 Chrome oficial, 10 de imagens, oito de atlas e sete do protótipo jogável, com zero reprovações. O inventário consolidado do projeto é de 301 testes e 12 verificações complementares. Esses resultados externos não foram reexecutados nesta atualização documental. As campanhas oficial e experimental tiveram 833 quadros de caminhada; os oito quadros históricos foram idênticos à referência 300f9b2 com adaptação dos textos canônicos em memória. Foram relatados 159 arquivos com hashes preservados. As capturas informadas estão no diretório temporário blackout-006-038b29c0d1744a689f5d84d071089ff5.

Medições preliminares informadas: na 005, oficial 2,492 ms e 578 chamadas e artística 3,323 ms e 589 chamadas; na 006, oficial 2,110 ms e 574 chamadas e artística 2,563 ms e 585 chamadas. São medições pontuais, sem garantia de ganho permanente. PERF-001 permanece aberto. A aprovação automatizada foi informada; a avaliação manual específica de profundidade ainda depende da confirmação do desenvolvedor. Os snapshots históricos devem ser preservados. A 007 não foi iniciada.


## Implementação 007 — trabalho iniciado, não concluído

Foi criado um validador isolado de object layer e seis testes de unidade; o adaptador, os mapas e o jogo ainda não usam esse módulo. A integração, a migração do cenário e a validação completa permanecem pendentes. Detalhes em [Implementação 007](docs/IMPLEMENTACAO_007.md).


## Implementação 007 — integração de entidades

A entrada artística utiliza 39 entidades validadas da camada Tiled Entities, com IDs de save estáveis e portão dinâmico vinculado à máscara física. A entrada oficial permanece legada. Passaram 140 testes JavaScript, 91 testes oficiais no Chrome e sete do protótipo no Chrome; a demonstração de Maia reposicionada também passou em Chrome real. O Tiled exportou e reabriu o mapa temporário duas vezes sem divergências normalizadas. As suítes Python e os scripts dependentes ficaram pendentes na sessão interna; o desenvolvedor informou posteriormente a aprovação externa abaixo. Detalhes e comandos em [Implementação 007](docs/IMPLEMENTACAO_007.md). A 008 não foi iniciada.


## Encerramento da 007 — validação externa

O desenvolvedor informou aprovação externa de 40/40 testes Python após a correção de tools/read-map.js, validação operacional do mapa artístico e dois ciclos Tiled sem divergências, preservando 39 entidades, cinco tilesets, 2.816 células físicas, 1.709 livres e 1.107 bloqueadas e os hashes de origem. Diretório informado: C:\\Users\\lilmu\\AppData\\Local\\Temp\\blackout-007-roundtrip-bae3496b1df342348f3d02a011e9c08e. A existência do diretório foi conferida; os testes não foram repetidos neste encerramento.

Na 007, foram executados anteriormente 140 testes JavaScript, 91 testes Chrome oficiais e sete do protótipo em Chrome, todos aprovados; uma demonstração independente no Chrome real carregou Maia reposicionada em cópia temporária e abriu seu diálogo. O inventário consolidado é de 313 testes: aos 301 registrados na 006 acrescentam-se os 12 testes JavaScript da 007; as 12 verificações complementares históricas permanecem separadas. Esse inventário combina execuções de etapas diferentes, não uma única execução nova.

A revisão de collision.js constatou a seleção da célula do portão pela entidade e validação de célula bloqueada, com posição histórica para mapas legados. Limites sólidos, máscara, abertura e exceção temporária do laser permanecem. Os testes existentes foram preservados, com adaptações de fixture e dependências e novos casos; as ferramentas passaram a comparar Entities. Em tools/read-map.js, a verificação antecipada de múltiplos tilesets foi restringida aos mapas com Entities, preservando a ordem e a mensagem históricas do validador oficial. A suíte Python externa informou 40 aprovações após a correção.

Objetos gráficos com GID seguem rejeitados: ainda não há contrato de recurso, geometria ou âncora compartilhada para fachadas. PERF-001 e as demais pendências técnicas permanecem abertas. A 008 não foi iniciada e LUM-T03 não foi integrado.


## Implementação 007-A — fachadas LUM-T03

O atlas T03 foi integrado à entrada artística, com três fachadas agrupadas em 12 células já bloqueadas e âncoras por objeto Tiled. A máscara e as entidades anteriores foram preservadas. Passaram 148 testes JavaScript e a campanha artística no Chrome, em 833 quadros; o Tiled exportou e reabriu cópias sem divergências normalizadas. Capturas antes/depois e detalhes estão em [Implementação 007-A](docs/IMPLEMENTACAO_007A.md). A validação Python foi informada posteriormente como aprovada; a avaliação estética e manual no Tiled permanece pendente. A 008 não foi iniciada.


## Encerramento técnico — validação externa

O desenvolvedor informou 148 testes JavaScript aprovados, incluindo oito testes novos de fachada, e 40 testes Python aprovados em 14,989 segundos. Informou também validação operacional aprovada e duas exportações reais pelo Tiled sem divergências, com seis tilesets, mapa 64 × 44, 2.816 células físicas (1.709 livres e 1.107 bloqueadas) e SHA-256 de origem preservado. A campanha experimental foi preservada em 833 quadros. A existência do diretório de exportação informado foi conferida; as suítes não foram repetidas neste encerramento.

Os oito testes novos são casos distintos. O inventário numérico passa de 313 a 321 casos considerando-os, mas a equivalência integral da cobertura anterior não foi comprovada: a comparação direta de todos os metadados da camada structures foi removida do teste histórico ao adaptá-lo para as 12 células novas. Em verificação independente de leitura neste encerramento, os metadados atuais de structures coincidiram com o commit 485edd6. A restauração dessa verificação automatizada permanece pendente; o total de 321 não deve ser interpretado como prova de cobertura integral inalterada. Os resultados históricos e atuais pertencem a execuções distintas.

O atlas possui 16 tiles cadastrados, com oito tipos utilizados em três fachadas e 12 células previamente bloqueadas. A aprovação estética do desenvolvedor, a inspeção manual da interface do Tiled e a validação de passagem atrás das fachadas em gameplay real permanecem pendentes; a física atual limita essa passagem. PERF-001 e as demais pendências anteriores permanecem abertos. Não foram iniciadas as implementações 007-B ou 008.

## Implementação 007-B — integração urbana experimental

A entrada artística foi recuperada com reconhecimento estrito dos conjuntos autorizados de seis ou 12 tilesets. LUM-T04 a T07 integram seis atlas, seis construções compostas e 32 objetos urbanos, incluindo sprites de 32 × 64, âncoras de profundidade e estados visuais. A máscara física e as 42 entidades anteriores foram comparadas com e3f283a e preservadas. A comparação automatizada dos metadados de structures foi restaurada.

Após os últimos ajustes do renderizador, passaram 156 testes JavaScript. Em execuções anteriores nesta etapa, houve validações em Chrome real, campanha experimental de 833 quadros e dois ciclos Tiled sem divergências normalizadas. As capturas precedem os últimos ajustes pontuais de pixels. A suíte Python e os scripts dependentes dela não foram executados neste ambiente. Evidências, resultados separados e limitações estão em [Implementação 007-B](docs/IMPLEMENTACAO_007B.md). Permanecem pendentes inspeção e aprovação manuais, verificações Python externas e PERF-001; a 008 não foi iniciada.

## Revisão da 007-B — diretrizes e diagnóstico

A regra de cenário único no AGENTS.md, anterior à 005, foi atualizada para reconhecer o mapa artístico experimental e preservar o oficial estável. A inspeção da composição identificou blocos repetitivos e objetos em fileiras; nenhuma reformulação visual foi concluída nesta revisão. O validador artístico e duas exportações Tiled passaram, sem divergências; o ensaio da campanha artística no Chrome passou 7/7 verificações e 833 quadros. A suíte anteriormente executada teve 156 testes JavaScript e 40 Python aprovados. Prévia, capturas atuais, coordenadas e limitações estão em [Implementação 007-B](docs/IMPLEMENTACAO_007B.md). A revisão urbana, a avaliação em gameplay de todos os edifícios e a aprovação estética seguem pendentes; a 007-B não está encerrada.

## Implementação 007-B.1 — reformulação urbana

O mapa artístico recebeu 15 construções modulares adicionais, distribuídas também no centro e sul, e os 32 objetos urbanos foram reposicionados. As seis construções especiais permanecem. As novas estruturas cobrem 302 células anteriormente exibidas com blocos históricos; estes permanecem no terrain. Collision e as entidades históricas foram preservadas. Passaram 156 testes JavaScript, 40 Python, o validador artístico, duas exportações Tiled sem divergências e 7/7 verificações em Chrome com percurso a pé aos seis pontos de referência. Prévia, comparação, capturas, coordenadas e limitações estão registradas em [Implementação 007-B](docs/IMPLEMENTACAO_007B.md). Permanecem blocos provisórios, repetição de modelos e avaliação estética e de oclusão pelo desenvolvedor. A 007-C e a 008 não foram iniciadas.

## Implementação 007-C — encerrada e aprovada para o protótipo experimental

O diretor autorizou o versionamento local da 007-C e confirmou o padrão de desenvolvimento de encerrar, aprovar e versionar cada etapa antes de iniciar alterações da seguinte. O commit usa a seleção explícita de arquivos técnicos da etapa. Publicação por push depende de autorização específica.

O diretor confirmou a aprovação manual da 007-C para o protótipo experimental. Ficam consolidados os resultados da execução anterior de 164 testes JavaScript, 40 Python, 8 verificações Chrome, campanha de 833 quadros com save e continuação, validador experimental e dois ciclos Tiled sem divergências. As 2.816 células físicas permanecem preservadas. Das 799 células históricas, 478 ficam sob estruturas e 321 receberam superfícies artísticas, com zero blocos históricos 3/4 descobertos por esse critério. O portão funcional permanece com limitação artística aceita, cuja variante lateral compatível será produzida posteriormente. Essa pendência não impede o encerramento. Nesta sessão foram atualizados somente os registros e a lista de versionamento, sem repetir suítes, executar commit/push ou iniciar a 008. A seleção explícita está em [007C_VERSION_FILES.txt](docs/007C_VERSION_FILES.txt).

Estado consolidado após a validação dos dispositivos. A entrada experimental usa estação de retorno, terminais, saída, interruptor e coletáveis T11, postes e caixas T07 e divisória fixa T09. O portão mantém a representação funcional porque os pilares do sprite frontal ocupariam os acessos livres a oeste e leste. A variante lateral foi especificada no [relatório com capturas](docs/IMPLEMENTACAO_007C.md). Foram preparados 149 registros emissivos sem iniciar a 008. As 321 superfícies anteriores permanecem intactas. Os resultados técnicos acima pertencem à execução anterior e a aprovação manual está registrada neste encerramento.

### Histórico anterior da 007-C

Após a adição dos pacotes T09 e T10 pelo desenvolvedor, foram integrados 12 atlas de T08 a T11 ao mapa artístico. Há placas, letreiros, tubos, cercas, quatro equipamentos industriais, vegetação rasteira, plantas, trepadeiras e quatro novas árvores; interruptor, registro e melhoria usam sprites T11. A máscara e as entidades anteriores foram preservadas. Passaram 159 testes JavaScript, 40 Python, o validador artístico, duas exportações Tiled sem divergências e 7/7 verificações da campanha artística no Chrome. A integração oficial no Chrome passou 91 verificações. Permanecem pendentes a substituição das árvores procedurais, portão e outros dispositivos, animações, emissores e redução mais ampla dos blocos provisórios. Detalhes e limitações em [Implementação 007-C](docs/IMPLEMENTACAO_007C.md); a etapa não está encerrada e a 008 não foi iniciada.

Na retomada, as árvores históricas passaram a usar sprites T10-C na entrada artística, mantendo posição, profundidade e física; os troncos em células livres continuam atravessáveis e exigem tratamento. Capturas reais antes/depois e a campanha experimental passaram no Chrome, e o teste específico de profundidade passou. A substituição visual das árvores não encerra a integração ambiental: blocos provisórios, dispositivos, animações e composição geral continuam pendentes. A 007-C permanece aberta e a 008 não foi iniciada. Detalhes em [Implementação 007-C](docs/IMPLEMENTACAO_007C.md).

Na retomada seguinte, dois edifícios cobriram 32 células bloqueadas adicionais, passando a 478 cobertas por estruturas e 321 sem essa cobertura. Pontos históricos de árvores em solo livre passaram a usar vegetação rasteira; o indicador da melhoria ganhou animação T11. Nesta execução passaram 162 testes JavaScript, 40 Python, validador e dois ciclos Tiled, além de 7/7 verificações no Chrome; Collision teve zero diferenças em 2.816 células. A 007-C continua incompleta: composição urbana, portão, outros dispositivos e animações ainda exigem trabalho. Comparação visual e limitações em [Implementação 007-C](docs/IMPLEMENTACAO_007C.md).

Na retomada atual, as 321 células históricas sem estruturas foram substituídas por fachadas e telhados em terrain, mantendo as 478 células históricas cobertas por structures e toda a física. O interruptor recebeu três estados gráficos associados ao gameplay. Passaram 164 testes JavaScript, 40 Python, validação operacional, dois ciclos Tiled e 7/7 verificações Chrome; houve uma falha anterior de inicialização do Chrome antes da repetição aprovada. A barreira magenta de GID 5 permanece como elemento físico separado. A 007-C segue aberta: o spritesheet de portão tem três células de largura e a abertura física atual tem uma; a escolha visual e os demais dispositivos e animações ainda não estão concluídos. Evidências e limites em [Implementação 007-C](docs/IMPLEMENTACAO_007C.md).

## Implementação 008 — aprovada e encerrada para o protótipo experimental

O diretor confirmou a aprovação manual da 008 para o protótipo experimental. Os resultados técnicos abaixo foram consolidados a partir da execução anterior, sem repetir suítes neste encerramento. Permanecem aceitas as limitações de oclusão e integração descritas no relatório e as ressalvas de desempenho, incluindo ausência de ganho da qualidade baixa na cena medida e ausência de homologação mobile. O diretor autorizou posteriormente o commit e envio da seleção de 125 arquivos em [008_VERSION_FILES.txt](docs/008_VERSION_FILES.txt), antes das alterações da 009.

A 008 começou após o commit e envio da 007-C em 8ed5a79. Foram auditados os 155 hashes, cinco atlas e 104 regiões do LUM-T12, além das 149 entradas emissivas anteriores. A entrada artística integra ambiente configurável, luzes urbanas e de Íon, PEM e laser, superfícies emissivas alinhadas aos pais, oclusão arquitetônica aproximada, reflexos por material e atmosfera localizada. O controle LUZ permite comparar a composição e o seletor oferece duas qualidades. HUD e mapas da interface são compostos após a iluminação. O mapa e as 2.816 células físicas foram preservados.

Passaram 169 testes JavaScript, 40 Python, 91 verificações Chrome oficiais, 10 casos de imagens e 12 inicializações complementares. Os oito quadros oficiais e a campanha de 833 quadros passaram após corrigir a posição histórica do contorno PEM do interruptor oficial. A campanha experimental e a iluminação passaram 9/9 no Chrome, incluindo save, continuação, estados, emissividade independente, sombras e HUD. Validador e dois ciclos Tiled passaram sem divergências. Na mesma cena industrial, as medianas foram 3,415 ms sem iluminação, 4,555 ms em qualidade alta e 4,640 ms em baixa. Essas medições não homologam mobile e não demonstram ganho da qualidade baixa nessa cena.

Capturas equivalentes das regiões residencial, comercial, industrial e apagada, recursos, limitações e seleção técnica estão em [Implementação 008](docs/IMPLEMENTACAO_008.md). A oclusão usa retângulos e não reproduz penumbras ou silhuetas orgânicas. Algumas animações sem pais compatíveis permanecem disponíveis no catálogo. A aprovação manual para o protótipo experimental foi confirmada pelo diretor e está registrada neste encerramento.

Ajuste visual mobile: alavanca ampliada aproximadamente 20% e elevada de bottom 4% para 10%. Detalhes em [Ajuste do controle mobile](docs/AJUSTE_CONTROLE_MOBILE.md).
