# Implementação 015 — Guindaste-9

## Relatório final para publicação

A entrega reúne a revisão R01 das Docas e seus quatro interiores, o confronto de Guindaste-9 em duas fases e o encerramento do Ato I. O porto contém 12 patrulhas, quatro de cada tipo, distribuídas entre os acessos norte, pátios centrais e faixa sul.

O jogador continua os saves existentes, enfrenta a máquina usando cobertura, esquiva, PEM e laser, recupera o manifesto após a vitória e recebe dois pontos de vida máxima uma única vez. A conclusão registra a rota para Mata de Vidro. A construção da próxima região corresponde à implementação 016.

A aprovação do diretor inclui o envio do conjunto ao Git. O pacote DOC-T02 acompanha a entrega com preservação dos bytes originais no Git. A validação da 015-B/C registrou 223 testes JavaScript, 53 Python e nove grupos no Chrome. Após ampliar as patrulhas, passaram também o teste direcionado de contagem, variedade e acessibilidade, o validador operacional e a reimportação Tiled.

## Ampliação das patrulhas

### Conferência final de publicação — 24/12/2026

Após a ampliação, a regressão completa passou novamente: 223 testes JavaScript, 53 Python e nove grupos integrados no Chrome. O validador dos 11 mapas e os dois ciclos Tiled dos cinco mapas R01 passaram. As integrações oficial e artística tiveram zero divergências e preservaram os arquivos de origem. Os 439 hashes DOC-T01 e 462 DOC-T02 conferiram.

O primeiro ensaio integrado falhou porque o cenário do chefe herdava a vida reduzida da inspeção visual anterior e Matteo morria antes da verificação de cobertura. A fixture de save antigo passou a iniciar esse cenário com vida cheia. A repetição integral manteve as patrulhas, combate e salvamento reais e aprovou os nove grupos. A alteração nesta retomada se limita à preparação do teste e documentação; nenhuma regra de gameplay foi alterada. Node e Chrome precisaram de execução fora do sandbox devido a bloqueios de subprocessos e DevTools.

[Resultados finais](015-final-evidencias/results.txt) · [Métricas finais](015-final-evidencias/metrics.json) · [Segunda fase](015-final-evidencias/015b-laser-2.png) · [Ato I concluído](015-final-evidencias/015c-ato-i.png)

### Distribuição

O exterior revisado recebeu nove patrulhas adicionais, totalizando quatro drones, quatro dogs e quatro humanoides. A distribuição ocupa os acessos norte, pátios centrais e faixa sul do porto. Os novos pontos Tiled são (14,10), (34,25), (50,5), (30,5), (14,30), (46,30), (26,10), (14,18) e (50,25), em coordenadas de células.

Os IDs anteriores 11 a 13 continuam associados aos mesmos inimigos. Os novos usam 14 a 22 e são carregados vivos quando ausentes do save anterior. A derrota é persistida pelo mecanismo existente de entidades por mapa. O teste direcionado confere 12 IDs únicos, quatro unidades de cada tipo e acesso às posições. O validador operacional e dois ciclos Tiled passaram.

## 015-B e 015-C — entrega jogável

Implementadas com autorização expressa do diretor para combate, missões, progressão e salvamento. Na campanha, aproxime-se de Guindaste-9, evite as marcas de perigo com movimento ou Shift, aguarde o braço baixo e use K para expor a vulnerabilidade. L dispara o laser direcional de Íon. Contêineres, cercas e paredes interrompem a linha dos ataques e do laser.

A primeira fase alterna impacto localizado e varredura. Com metade da vida, a máquina entra na segunda fase, reduz a antecipação em 30% e acrescenta impacto de raio maior. O encontro usa 12 pontos de vida e recebe 2 por laser na janela exposta. A janela do PEM dura 3,8 segundos e a vulnerabilidade dura 3,5 segundos. Os indicadores mostram a área ameaçada e o comando disponível.

A derrota devolve Matteo ao checkpoint operacional em (1616, 464), recupera vida e poderes e reinicia a máquina. Afastar-se mais de 400 pixels encerra a tentativa. Continuar durante uma tentativa reinicia o combate a partir da posição e vida salvas. A vitória é definitiva e salva imediatamente. Os atlas oficiais DOC-T02 apresentam a máquina destruída após a continuação.

O arquivo protegido usa a âncora existente em (1840, 752), a sudeste do guindaste. E só permite consultar o manifesto depois da vitória. A liberação é o desbloqueio da interação com o arquivo. O documento confirma a retirada de geradores e reservas antes da declaração de inviabilidade dos bairros e identifica a Mata de Vidro como destino da última remessa.

Ao concluir a leitura, o jogador recebe dois pontos de vida máxima, com recuperação completa. Essa escolha de balanceamento concretiza a recompensa de progressão prevista na Bíblia. O mesmo registro salva a recompensa única, o encerramento do Ato I e a rota desbloqueada para Mata de Vidro. A região jogável pertence à implementação 016. O jogador pode continuar explorando os cenários existentes.

Saves da 015-A recebem os quatro campos opcionais de progressão com valor falso e continuam na mesma chave. A validação rejeita combinações incoerentes de vitória e desfecho. Consultar novamente o arquivo ou continuar após a conclusão preserva a recompensa única. O manifesto também fica disponível no caderno de pistas.

### Validação final

Passaram 223 testes JavaScript, 53 Python e nove grupos integrados no Chrome. O novo percurso parte de um save sem os campos da 015-B/C, verifica o bloqueio antecipado do arquivo, cobertura, laser contra proteção, derrota e checkpoint, esquiva, seis ciclos de PEM e laser, ambas as fases, vitória persistente, recuperação do manifesto e recompensa única após continuação e retorno a Lúmen.

[Resultados](015bc-evidencias/results.txt) · [Métricas](015bc-evidencias/metrics.json) · [Laser na segunda fase](015bc-evidencias/015b-laser-2.png) · [Ato I concluído](015bc-evidencias/015c-ato-i.png)

As seções seguintes registram a entrega histórica 015-A/R01, anterior à aprovação para publicação registrada no início deste relatório.

## 015-A/R01 — fechamento técnico

Na revisão R01, a campanha usa `docks/docas_r01.tmj` e quatro interiores com portais de ida e volta. O percurso verificado passa pela administração, pelo armazém, pela oficina e pelo posto de segurança. Em cada interior, Matteo consulta a pista, salva, continua e volta pela mesma porta. O exterior tem 1.726 células livres conectadas e 1.090 bloqueadas. O acesso pelo oeste e a colisão da cerca estão no próprio mapa Tiled. [Mapa do porto](015ar01-evidencias/r01-mapa.png) · [Caderno de pistas](015ar01-evidencias/r01-pistas.png)

Na primeira inspeção visual, o minimapa encobria parte da lança e a câmera cortava seu topo na aproximação pelo sul. A câmera agora reserva espaço sob o cabeçalho ao redor do pedestal, e o minimapa desce quando suas bordas coincidem com a máquina. O ensaio confere a ordem de desenho no Canvas ao passar ao norte e ao sul da base. [Matteo atrás do pedestal](015ar01-evidencias/r01-guindaste-atras.png) · [Matteo à frente](015ar01-evidencias/r01-guindaste-frente.png)

| Verificação | Resultado |
| --- | --- |
| Campanha em Chrome com perfil temporário | 8 grupos aprovados, incluindo exploração, pistas, checkpoint, continuação e animação na página normal |
| Regressão | 222 testes JavaScript e 53 Python aprovados |
| Catálogo e mapas | 11 mapas conectados. Exportação e reimportação no Tiled dos cinco mapas R01 |
| Mapas de referência | Zero divergências nos testes de integração oficial e multiatlas artístico |
| Pacotes de arte | 439 hashes DOC-T01 e 462 hashes DOC-T02 conferidos |

[Resultados do Chrome](015ar01-evidencias/results.txt) · [Métricas da execução](015ar01-evidencias/metrics.json)

## Como visitar o setor

Abra a [campanha local](http://localhost:8000/campaign.html), continue até as Docas e siga para o setor operacional a nordeste. Entre pela abertura na cerca oeste. A aproximação de Matteo a menos de 146 pixels inicia a sequência mecânica. É possível caminhar e observar a máquina de diferentes lados com Íon.

O gerenciador de mundos prepara a arte quando a campanha carrega as Docas. O componente existente de Guindaste-9 nasce no estado local do mapa, na âncora Tiled `area_guindaste_reservada` (1776, 432). O loop de atualização fornece a posição de Matteo e o tempo de simulação. Sair das Docas descarta o estado ativo. Voltar ou continuar um save inicializa a apresentação conforme a distância de Matteo.

O renderizador ordena a máquina pelo contato com o chão. Cada quadro DOC-T02 ocupa 256 × 256 pixels, com pivô em (82, 220). A inicialização, a preparação, o movimento do braço e a retração seguem o estado da máquina. A camada emissiva usa o mesmo recorte do atlas e a cor do sprite. A passagem na cerca oeste ocupa a coluna 51, nas linhas 12 e 13.

## Verificação em Chrome

O percurso automatizado atravessou o prólogo, a investigação de Lúmen e as Docas. Matteo entrou no setor a pé, ativou a máquina e continuou se movendo com Íon. O teste identificou quadros distintos no Canvas e verificou a remoção da entidade ativa ao retornar a Lúmen.

Em um perfil temporário, a página normal de campanha abriu um save produzido nesse percurso pelo botão Continuar. O próprio loop do jogo exibiu os quadros de inicialização. Após o comando de movimento e um novo salvamento, as posições de Matteo e Íon haviam mudado. O ensaio integrado passou em oito grupos. [Resultados](015-evidencias/results.txt) · [Captura da campanha](015-evidencias/015a-campanha.png) · [Aproximação](015-evidencias/015a-guindaste-9.png)

## Limite histórico da 015-A

A avaliação da 015-A abrange presença, escala, profundidade, iluminação, acesso e ativação. As poses ofensivas já são visíveis. Dano, interação de PEM e laser com o chefe, vitória, recompensa e conclusão do Ato I permanecem para a etapa de combate. A chave de salvamento da campanha continua sendo `blackout_campaign_012_v1`.

## Fundação anterior

O componente determinístico, os 14 atlas com máscaras e o adaptador já possuíam testes isolados. A correção anterior dos comandos de ataque, PEM e esquiva nas Docas foi mantida. A seleção técnica está em [015_VERSION_FILES.txt](015_VERSION_FILES.txt).
