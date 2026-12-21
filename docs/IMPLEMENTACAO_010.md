# Implementação 010 — revisão da identidade da Rua 9

Estado: revisão técnica concluída, pronta para avaliação manual da integração. O diretor aprovou artisticamente os interiores da 010 e rejeitou o redesenho integral do exterior. Esta revisão combina o exterior aprovado da 009 com esses interiores. O diretor confirmou a aprovação estética da base atual em d8a4148 para iniciar a 011, incluindo o enigma Robot e as faixas inferiores. 010 versionada em b5838a4 e atualizada em d8a4148; a 011 evolui esta base aprovada. A 012 não foi iniciada.

## Base e preservação

A 009 está versionada em `6aa3ff5855ad211901f2d8aeaf473a8b8c5bd69a`, base de `main` e `origin/main` consultada nesta revisão. Foram consultados AGENTS.md, progresso, README, cânone, relatório 009 e contratos gráficos. A Bíblia Narrativa Oficial v1.1 não foi localizada no workspace.

`definitive.html` agora carrega `assets/world/rua9_review_010.tmj`, cópia preservada de `lumen_artistic.tmj` com a correção das faixas solicitada pelo diretor, pelo catálogo separado `maps_010.json`. Permanecem os mesmos terrenos, camadas, construções, fachadas, telhados, sinalização, vegetação, objetos urbanos, infraestrutura, dispositivos, inimigos e iluminação da entrada aprovada. Não foi feita uma reconstrução aproximada da Rua 9.

O mapa oficial, o artístico, o JSON legado, a residência demonstrativa, o catálogo e as conexões da 009 e a referência física histórica permanecem sem alterações. `index.html` e `artistic.html` continuam acessíveis. Arquivos pessoais, pacotes artísticos originais e salvamentos não foram removidos. A alteração pessoal preexistente em `reference/` permanece fora da seleção técnica.

Antes da revisão, foi feita uma cópia de recuperação de `assets/world`, dos módulos envolvidos e da entrada 010 em diretório temporário. O exterior rejeitado de 72 × 50 deixou de integrar o catálogo e o preparador. Seu arquivo de trabalho foi retirado desta implementação, com cópia de recuperação preservada; não substitui nem sobrescreve a 009.

## Exterior restaurado e geometria

O exterior aprovado contém **64 × 44 = 2.816 células**, sendo **1.709 livres e 1.107 bloqueadas**. A revisão altera **zero células físicas**. A única diferença gráfica em relação à 009 é a pintura das faixas na camada `details`. A arte continua independente de Collision.

Foram preservadas as **101 entidades autoradas**, incluindo os **23 edifícios** e os **seis inimigos** com suas identidades anteriores. A inspeção individual das construções confirma dimensões nativas dos modelos e escala 1:1, sem alongamentos introduzidos pela revisão. O inventário de cada edifício, posição, preset e dimensões consta de [arquitetura-restaurada.json](010-revisao-faixas/arquitetura-restaurada.json).

As ruas, cruzamentos, passagens, becos e regiões residencial, comercial, central e industrial seguem a planta aprovada. A rota do portão continua condicionada ao puzzle original. A conectividade com o portão fechado alcança 876 células; aberto, alcança as 1.709 livres. Não houve abertura física de paredes para criar entradas.

## Correção localizada das faixas de pedestre

Após a restauração, o diretor solicitou corrigir as faixas herdadas. Foram removidos 14 tiles de pintura junto às bocas dos cruzamentos e aplicados 14 tiles nas aproximações de oito travessias, sempre sobre asfalto livre. Nas ruas verticais, a travessia leste-oeste usa T01-13 nas colunas 19–20 e 42, linhas 13 e 20. Na rua horizontal, a travessia norte-sul usa C01-06/07 nas colunas 16, 23, 39 e 45, linhas 16–17. As barras ficam paralelas ao tráfego e a passagem de pedestres une calçadas opostas.

Somente a camada `details` da cópia separada foi alterada. Terrain, Structures, Foreground, Entities, Collision, propriedades e tilesets permanecem iguais à 009; não foram modificados meio-fios ou acessos. O plano exato está em [crosswalks.json](../assets/world/definitive/crosswalks.json). `artistic.html` continua usando o TMJ original. O carregador da 010 tem um nome de arquivo fixo, sem aceitar caminhos fornecidos por URL.

## Interiores aprovados, preservados

| Ambiente | Arquivo em assets/world | Grade | Livres / bloqueadas |
| --- | --- | --- | --- |
| Rua 9 aprovada | `lumen_artistic.tmj` | 64 × 44 | 1709 / 1107 |
| Oficina de Matteo | `oficina_matteo_010.tmj` | 30 × 22 | 521 / 139 |
| Mercado | `mercado_010.tmj` | 18 × 14 | 179 / 73 |
| Eletrônicos | `eletronica_010.tmj` | 18 × 14 | 179 / 73 |
| Depósito industrial | `deposito_010.tmj` | 22 × 16 | 269 / 83 |
| Residência experimental da 009 | `residence_demo.tmj` | 21 × 15 | 172 / 143 |

Todos usam células de 32 × 32 pixels. Os cinco TMJs internos permanecem idênticos ao início da revisão. O manifesto [approved-interiors.json](../assets/world/definitive/approved-interiors.json) fixa os hashes dos cinco mapas e de 94 recursos de runtime associados: **99 arquivos preservados**. O preparador verifica os hashes antes de atualizar as conexões; não regenera os interiores aprovados.

A oficina mantém programação, eletrônica, montagem robótica, ferramentas, componentes, estoque, plataforma de Íon e iluminação localizada. Os oito recursos LUM-T14-H continuam ambientais: humanoide completo desligado, montagem parcial, esqueleto, estrutura suspensa, bancada de montagem, programação/diagnóstico, peças armazenadas e pequeno droide de manutenção desativado. Os humanoides não receberam IA, combate ou participação narrativa. O pequeno droide ganhou posteriormente a ativação ambiental opcional autorizada pelo diretor, descrita abaixo. O droide é a criação original do pacote, sem incorporar outra franquia ao cânone.

Mercado, loja de eletrônicos e depósito preservam balcões, vitrines, prateleiras, equipamentos e iluminação. A residência mantém sala, quarto, cozinha, banheiro, corredor, serviço, objetos domésticos e paredes claras. Ela não é definida como a casa canônica de Matteo e Bruny. Recursos T13/T14, âncoras de profundidade, variantes desligadas e máscaras emissivas permanecem em resolução nativa.

Os quatro interiores novos possuem todas as células livres conectadas. A residência da 009 conserva uma célula livre isolada preexistente entre ocupações de mobiliário, sem portal ou objetivo; não foi alterada silenciosamente nesta revisão.

## Conexões localizadas

O arquivo novo `rua9_connections_010.tmj` preserva os três objetos da conexão residencial da 009 e acrescenta quatro entradas, quatro retornos e três âncoras preparatórias: 14 objetos no total. O exterior e suas identidades não são editados. Portais manuais, fade, bloqueio temporário dos comandos e carregamento atômico reutilizam a 009.

Coordenadas abaixo são células, a partir de zero; os pontos ficam no centro da célula.

| Interior | Entrada na Rua 9 | Retorno na Rua 9 | Chegada interna | Fachada existente |
| --- | --- | --- | --- | --- |
| Oficina | 4,9 | 4,10 | 14,20 | `building_01` |
| Mercado | 28,9 | 28,10 | 8,12 | `building_03` |
| Eletrônicos | 33,9 | 33,10 | 8,12 | `building_04` |
| Residência | 24,9 | 24,10 | 10,13 | Entrada residencial preservada |
| Depósito | 52,9 | 52,10 | 10,14 | `building_06` |

A oficina usa a primeira célula livre diante da fachada: a linha 8 já era bloqueada, portanto a entrada fica na calçada da linha 9. Os demais portais também usam células já livres. O depósito não recebeu uma nova exigência de energia; o portão e a progressão originais continuam regulando o acesso ao leste. Dimensões internas não precisam reproduzir o volume exterior, conforme autorizado.

## Campanha, energia e salvamentos

Foram recuperados Maia, patrulhas, combate, checkpoints, portão, interruptor, Registro 19-A, melhoria coletável, Íon, PEM, laser e objetivos. Identificadores originais de entidades e estados locais continuam no contexto `rua9`. Os objetivos da campanha permanecem legíveis durante visitas aos interiores. Sair e voltar não ressuscita inimigos nem fecha indevidamente o portão.

`cityPowered` continua compartilhado entre exterior e interiores. O controle ENERGIA permite avaliar energizado/apagão; LUZ continua um diagnóstico visual independente. A oficina usa variantes T14 desligadas e emissividade separada; humanoides e droide não despertam com a rede. Iluminação, oclusão aproximada, buffers e cache reutilizam 008/009.

Save desta revisão: **`blackout_rua9_010_revision_v1`**, usando o esquema mundial v2. As chaves oficiais, artísticas, `blackout_world_v2` e `blackout_rua9_definitive_v1` não são apagadas nem importadas automaticamente. A última pertence ao exterior rejeitado, com coordenadas incompatíveis. O teste usa sentinelas nas quatro chaves anteriores e confirma sua preservação. É possível salvar dentro dos cinco interiores, continuar e retornar à campanha.

## Preparação narrativa e limites

A oficina mantém as âncoras `janela_observacao`, `impacto_telhado`, `entrada_drone`, `tutorial_inicial` e `manutencao_ion`. A relação espacial adapta-se às construções existentes: janela exterior em 176,240, voltada ao sul; referência de vela no edifício residencial `district_03`, em 144,752. `floor: 3` e `active: false` reservam o ponto narrativo do terceiro andar.

**O exterior aprovado não foi redesenhado para exibir três pavimentos explícitos.** A indicação de terceiro andar é uma preparação em metadados; a leitura visual desse andar e o enquadramento pela janela ainda precisam de tratamento artístico/cinematográfico autorizado. O impacto exterior fica ancorado em 192,144 sobre `building_01`. Complementos de telhado T14-X permanecem disponíveis, sem substituir o telhado aprovado nem executar impacto. Não há associação da vela a Bruny ou execução do prólogo.

Persistem as limitações anteriores: incompatibilidade artística da animação completa do portão urbano, oclusão aproximada da luz e medições de desempenho de desktop sem homologação mobile. Esta revisão não redefine esses resultados como aprovação universal de desempenho. A composição integrada precisa da avaliação manual do diretor.

## Validação desta revisão

| Verificação | Resultado |
| --- | --- |
| Suíte JavaScript | 187 aprovados; zero falhas |
| Suíte Python | 50 aprovados; zero falhas |
| Validação operacional | Seis mapas, chegadas e conexões válidos |
| Tiled | Sete round trips: seis mapas e overlay de conexões; reimportação válida |
| Collision e fontes históricas | 2.816 células preservadas; mapas anteriores sem diff |
| Chrome, revisão 010 | 7/7; 5.685 passos de simulação, campanha concluída |
| Regressão Chrome 009 | 8/8 |
| Regressão artística/008 | 9/9 |
| Regressão oficial | 91 verificações, campanha, boot e casos de imagens aprovados |
| Integridade dos interiores | 99 hashes preservados |

O ensaio da revisão cobre combate real, PEM, laser, portão, Registro 19-A, melhoria, checkpoints, conclusão nas Docas, visitas aos cinco interiores, salvamento interno, continuação, persistência local, estados de energia, câmera, minimapa e uma única cadeia de animação. Não altera HP para atravessar a campanha. Round trips comparam a identidade tileset/índice local, aceitando a renumeração equivalente de GIDs feita pelo Tiled.

Comandos utilizados: `node --test tests/*.test.js`, `python -X utf8 -m unittest discover -s tests`, `python -X utf8 tools/validate_definitive.py`, `python -X utf8 tests/roundtrip_world.py --definitive`, `python -X utf8 tests/rehearse_010_review.py docs/010-revisao-faixas`, `python -X utf8 tests/rehearse_world.py docs/010-revisao-regressao-009`, `python -X utf8 tests/rehearse_artistic_playable.py docs/010-revisao-regressao-008-final` e `python -X utf8 tests/rehearse_promotion.py`.

### Comparação real do Canvas

Foram capturados 16 PNGs de 960 × 576: duas versões, quatro regiões e dois estados de energia. A referência 009 carrega os dez módulos JavaScript diretamente do commit aprovado `6aa3ff5`, sem usar o renderizador modificado da revisão. Mapas e assets de referência permanecem os aprovados.

Posições equivalentes: residencial 10,12 (câmera 0,112); comercial 30,10 (496,48); central 32,19 (560,336); industrial 53,10 (1088,48). Mesmos tempo, posições, energia e qualidade alta, com movimento luminoso reduzido. Na área do mundo entre y=72 e y=499, em toda a largura, os oito pares apresentam **zero canais RGB diferentes fora das células documentadas da pintura**. Antes da correção localizada autorizada, a comparação integral dessa área também havia produzido zero diferenças. As métricas finais distinguem diferenças esperadas nas faixas de alterações inesperadas. HUD e dicas inferiores ficam fora desse comparador, pois mostram as novas conexões. A igualdade numérica não substitui aprovação estética.

| Região | 009 apagão | 010 apagão | 009 energizada | 010 energizada |
| --- | --- | --- | --- | --- |
| Residencial | [009](010-revisao-faixas/009-residencial-apagao.png) | [010](010-revisao-faixas/010-residencial-apagao.png) | [009](010-revisao-faixas/009-residencial-energizada.png) | [010](010-revisao-faixas/010-residencial-energizada.png) |
| Comercial | [009](010-revisao-faixas/009-comercial-apagao.png) | [010](010-revisao-faixas/010-comercial-apagao.png) | [009](010-revisao-faixas/009-comercial-energizada.png) | [010](010-revisao-faixas/010-comercial-energizada.png) |
| Central | [009](010-revisao-faixas/009-central-apagao.png) | [010](010-revisao-faixas/010-central-apagao.png) | [009](010-revisao-faixas/009-central-energizada.png) | [010](010-revisao-faixas/010-central-energizada.png) |
| Industrial | [009](010-revisao-faixas/009-industrial-apagao.png) | [010](010-revisao-faixas/010-industrial-apagao.png) | [009](010-revisao-faixas/009-industrial-energizada.png) | [010](010-revisao-faixas/010-industrial-energizada.png) |

Interiores e campanha: [programação](010-revisao-faixas/oficina-programacao-preservada.png), [robótica](010-revisao-faixas/oficina-robotica-preservada.png), [Íon](010-revisao-faixas/oficina-ion-preservado.png), [residência](010-revisao-faixas/residencia-preservada.png), [mercado](010-revisao-faixas/mercado-preservado.png), [eletrônicos](010-revisao-faixas/eletronicos-preservado.png), [depósito](010-revisao-faixas/deposito-preservado.png), [portão](010-revisao-faixas/campanha-portao-recuperado.png), [Registro 19-A](010-revisao-faixas/campanha-registro-recuperado.png) e [conclusão](010-revisao-faixas/campanha-conclusao-recuperada.png). [Métricas e estados completos](010-revisao-faixas/metrics.json).

## Correção de continuação após relato de imagem fixa

Foi reproduzido no Chrome real o bloqueio ao continuar uma campanha concluída. Além da interrupção prevista no fim da demonstração, havia uma condição de tempo: `startBase` atualiza o relógio com `performance.now()` e o próximo callback de animação pode trazer um timestamp anterior. O intervalo negativo fazia o laser inativo de Íon parecer ativo no tempo negativo, acessando coordenadas inexistentes e interrompendo o ciclo do Canvas.

O intervalo de quadro agora é limitado entre zero e 33 ms. Na entrada 010, a conclusão permite caminhar, acompanhar Íon e visitar interiores sem limpar o indicador de campanha concluída; IA, dano e combate permanecem encerrados nesse estado. Nas entradas anteriores, o comportamento de encerramento é preservado. Nenhum save foi apagado ou reiniciado.

Após a correção: 181 testes JavaScript aprovados, incluindo regressão determinística de timestamps; Chrome da revisão 6/6. O teste usa o botão CONTINUAR e eventos de teclado no ciclo real, com um save em andamento e duas continuações de save concluído. Os três casos preservam progresso/conclusão, movem Matteo e não geram erros de runtime. Os 50 testes Python e sete round trips já aprovados não precisaram ser repetidos para essa correção JavaScript. [Métricas da continuação](010-revisao-movimento/metrics.json).

## Droide da oficina — ativação ambiental autorizada

Por solicitação posterior do diretor, o pequeno droide `droide_desativado` pode ser ligado e desligado com **E**, aproximando-se dele. Começa desligado no canto inferior esquerdo da oficina. Quando ligado, percorre destinos variados no piso livre, evita Matteo, paredes, móveis, portas fechadas e o entorno das saídas. O sprite LUM-T14-H-07 permanece em escala nativa, com os recortes e âncora originais; não foram inventados frames ou alterados atlas. Os demais humanoides continuam desligados.

A navegação usa a ocupação física recomendada do sprite e a máscara existente. A pequena base fixa de manutenção fica visível quando o droide sai dela, mantendo legíveis suas duas células historicamente bloqueadas. Apenas o droide pode atravessar sua própria base para sair; Collision não é modificada para Matteo. Sua posição gráfica e âncora de profundidade acompanham a circulação.

Uma sequência eletrônica original, sintetizada com Web Audio, soa a cada **30 segundos de jogo ativo na oficina**. O áudio é habilitado pela interação E ou pelo botão Iniciar/Continuar do jogador, tem volume moderado e é cancelado ao desligar ou sair. Não há gravações de outra franquia, timers independentes ou novos ciclos de animação. O droide usa energia própria e não depende do controle de apagão.

Ligado/desligado, posição e intervalo sonoro restante são persistidos sob o ID existente, no estado local da oficina. Sair e voltar mantém o droide ligado e retoma a circulação; salvar e continuar também preserva o estado. Fora da oficina a simulação e o som ficam suspensos, conforme a arquitetura de apenas um mapa ativo. Não recebe combate, diálogos ou eventos do prólogo. Saves v2 anteriores, sem os campos opcionais do droide, continuam válidos e iniciam o equipamento desligado.

Implementação em `workshop-droid.js`, reutilizando interações, sessão, salvamento e renderização por profundidade existentes. Validação final: **187 testes JavaScript, 50 Python e 7/7 verificações Chrome**. Os testes específicos verificam circulação prolongada sem atravessar obstáculos, parada imediata, cadência de 30 segundos, retomada do intervalo, estado persistido, validação de posições e programação/cancelamento das vozes Web Audio. O Chrome percorre a oficina, liga com E, simula mais de 30 segundos, salva/continua, sai/retorna, alcança o droide móvel e desliga com E. A audição subjetiva do timbre fica para avaliação manual; os testes verificam a síntese e sua programação.

Evidências: [droide ligado](010-revisao-droide/droide-ligado-oficina.png), [droide desligado](010-revisao-droide/droide-desligado-oficina.png) e [métricas e estados](010-revisao-droide/metrics.json). Os 99 hashes dos interiores/recursos aprovados permanecem iguais. Não houve alteração de TMJ ou novo round trip necessário para esse comportamento de runtime.

## Ajuste do áudio após avaliação manual

O diretor relatou não ouvir o droide. O ganho anterior era 0,025, com decaimento imediato, e o primeiro sinal só ocorria após 30 segundos. O ganho agora é 0,12, com sustentação curta antes do decaimento; ao ligar, há uma confirmação sonora imediata, seguida pela cadência existente de 30 segundos. A confirmação aguarda a conclusão de `AudioContext.resume()`. Desligar antes dessa conclusão cancela o som pendente, sem criar vozes atrasadas.

Validação direcionada: sete testes do droide aprovados e síntese Web Audio real no Chrome com OfflineAudioContext: 44.100 Hz, dois segundos, pico 0,120 e RMS 0,0441, sem clipping. Esse teste mede o sinal produzido pelo navegador; não comprova a configuração ou a saída física dos alto-falantes do usuário. Não foram repetidas as suítes completas para esse ajuste restrito ao áudio. A última suíte completa permanece a registrada acima.

[Teste de áudio](../tests/droid-audio-browser.html) e [medições](010-revisao-droide/audio-metrics.json). Para conferir no jogo, recarregar com Ctrl+F5 e desligar/ligar o droide com E: o sinal de ativação deve tocar sem esperar 30 segundos.

## Revisão posterior — faixas do cruzamento inferior

Após o versionamento `b5838a4`, o diretor solicitou aplicar o padrão das faixas superiores ao cruzamento sudoeste. Foram retirados os oito tiles antigos das colunas 18 e 22, linhas 31–34, que se prolongavam sobre as bordas. As quatro travessias agora ficam nas aproximações: colunas 16 e 23 nas linhas 32–33 para pedestres norte-sul; colunas 19–20 nas linhas 29 e 35 para pedestres leste-oeste. A linha 35 foi usada ao sul porque a linha 36 conduziria à parede residencial existente.

São oito tiles novos de pintura nessa revisão; o plano consolidado passa a registrar 22 removidos e 22 aplicados, incluindo a correção superior anterior. Nenhuma outra camada, entidade, porta, salvamento ou célula Collision foi alterada. O mapa original da 009 e os interiores aprovados permanecem intactos. Sem novo commit ou push nesta correção.

Validação direcionada: seis testes JavaScript, seis mapas operacionais, sete verificações Chrome e sete round trips Tiled aprovados. As comparações agora cobrem também o cruzamento inferior, em apagão e energizado, e confirmam zero diferenças fora das células de pintura documentadas. Não foi necessário repetir as suítes completas para essa edição gráfica localizada.

Evidências reais: [antes energizado](010-faixas-sul/009-cruzamento-sul-energizada.png), [depois energizado](010-faixas-sul/010-cruzamento-sul-energizada.png), [antes apagão](010-faixas-sul/009-cruzamento-sul-apagao.png), [depois apagão](010-faixas-sul/010-cruzamento-sul-apagao.png) e [métricas](010-faixas-sul/metrics.json).

## Enigma de programação acrescentado pelo diretor

O primeiro exercício está integrado à entrada 010: o droide informa a variável `Robot`, e o computador existente ao lado da barreira recebe seu nome pelo input. As duas interações abrem uma telinha abaixo do minimapa. ↑/↓ escolhem letras; E confirma; L apaga; Esc fecha. A consulta fica separada do controle de ligar/desligar o droide. O mundo pausa durante a interface, impedindo ataques ou dano acidental.

Na 010, o código correto substitui PEM + laser como requisito de abertura desta barreira, reutilizando seu estado persistente. As entradas anteriores mantêm a regra original. A variável não é executada como código arbitrário. Não houve edição de mapa, física, atlas ou identidades. Passaram 191 JS, 50 Python, Chrome da revisão 7/7, regressão 009 8/8 e oficial com 91 verificações e campanha. [Relatório detalhado para continuidade](PROGRAMACAO_BARREIRA.md), [consulta](010-programacao/droide-consulta.png) e [input](010-programacao/computador-input.png). Versionamento das atualizações autorizado pelo diretor.

## Acesso e arquivos técnicos

Com o servidor local ativo, abrir [definitive.html](http://localhost:8000/definitive.html). Iniciar a campanha na Rua 9; para a oficina, aproximar-se da entrada 4,9 pela calçada 4,10 e usar **E**. **P** salva; **M** abre o mapa ativo. Os demais acessos constam da tabela acima. A 009 permanece em [artistic.html](http://localhost:8000/artistic.html).

O preparador `tools/prepare-definitive.py` delega ao revisor seguro: verifica a integridade dos interiores e atualiza somente catálogo, overlay, metadados de planejamento e identificação da entrada. Não recria o bairro rejeitado. Os mapas aprovados são fontes editáveis no Tiled; não devem ser regenerados por um script de composição antiga.

A lista explícita para futuro versionamento está em [010_VERSION_FILES.txt](010_VERSION_FILES.txt). Inclui módulos técnicos, mapas internos, catálogo/overlay, runtime T14 necessário, testes, documentação e evidências finais desta revisão. Exclui originais artísticos, arquivos pessoais, logs locais e capturas intermediárias do exterior rejeitado. A lista não executa staging, commit ou push.
