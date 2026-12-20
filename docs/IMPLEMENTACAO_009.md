# Implementação 009 — aprovada e encerrada para o protótipo experimental

## Aprovação e encerramento

O diretor aprovou manualmente a implementação 009 para o protótipo experimental e confirmou que todos os recursos testados estão funcionando. A aprovação inclui a revisão visual final, os interiores T13, as transições, a persistência e o apagão compartilhado. A etapa está encerrada nesse escopo, com as ressalvas técnicas e de desempenho deste relatório preservadas.

Os resultados abaixo pertencem às execuções técnicas já realizadas. Neste encerramento foram conferidos a documentação, o Git e os 88 arquivos da seleção técnica, sem repetir as suítes aprovadas. O diretor autorizou o commit `Conclui implementacao 009 de multiplos mapas e interiores` e o envio para `origin/main`. A 010 não foi iniciada.

## Revisão final solicitada pelo diretor

Foram removidas as sete luminárias circulares de teto G-04. Os outros 76 objetos mantiveram exatamente seus nomes, IDs Tiled, posições e propriedades; a Collision residencial permaneceu idêntica à cópia de recuperação.

Foi corrigida uma falha do adaptador: as camadas residenciais não repassavam `visible` ao renderizador e, por isso, pisos e paredes não apareciam. Agora os atlas são desenhados corretamente. As paredes receberam uma paleta clara calculada e armazenada em um canvas auxiliar no carregamento, sem alterar PNGs originais, transparência, escala ou física.

Cidade e residência compartilham `cityPowered`, começando em apagão. O controle **APAGÃO / ENERGIA LIGADA** permite avaliar os dois estados; a mudança é global e salva. O controle **LUZ** continua independente e apenas diagnóstico. O equipamento doméstico conserva seu estado local, condicionado à disponibilidade global de energia. Íon, vela, sinalização de emergência e dispositivos essenciais da campanha continuam independentes da rede urbana; PEM, laser e progressão não foram alterados. Não foi criada uma simulação de rede elétrica nem um evento narrativo automático de restabelecimento.

O campo opcional `global.cityPowered` mantém compatibilidade com saves v2 anteriores, que assumem apagão quando não possuem esse campo. A migração v1 continua preservando a origem.

Após essa revisão passaram novamente **175 testes JavaScript, 45 Python e 8 verificações Chrome da 009**. O ensaio inclui agora apagão/energia nos dois sentidos, persistência, ausência das luminárias e confirmação de que o atlas de paredes é realmente desenhado. O round trip residencial e das conexões também passou após a remoção dos objetos. Os resultados oficiais e da 008 na tabela abaixo foram executados durante a integração, antes desta revisão visual; não são apresentados como novas execuções posteriores.

Evidências atualizadas: [sala com paredes claras](009-revisao-visual/sala.png), [residência em apagão](009-revisao-visual/residencia-apagao.png), [residência energizada](009-revisao-visual/residencia-energizada.png), [cidade em apagão](009-revisao-visual/cidade-apagao.png), [cidade energizada](009-revisao-visual/cidade-energizada.png). As capturas da primeira entrega permanecem como histórico da revisão.

## Base e resultado

Base conferida: `8ea8c56`, implementação 008 aprovada, versionada e sincronizada com `origin/main` no início. A 007-C consta em `8ed5a79`. O versionamento da seleção técnica da 009 foi autorizado após sua aprovação manual. Alterações pessoais e pacotes originais foram preservados.

A entrada `artistic.html` permite visitar uma residência experimental, explorar sala, quarto, cozinha, banheiro, corredor e serviço, salvar no interior e continuar nesse mesmo mapa. A residência não representa a casa canônica de Matteo e Bruny. A Rua 9, o mapa oficial, o JSON legado e a fixture física não receberam alterações.

O contrato, exemplos Tiled e esquema de persistência estão em [MAPAS_E_PORTAIS.md](MAPAS_E_PORTAIS.md).

## Integração artística real

O manifesto original LUM-T13 foi conferido (207 arquivos), assim como os sete atlas, 132 recursos catalogados e 15 máscaras. O verificador entregue pelo pacote passou. Foram copiados para runtime sete PNGs de atlas e sete TSJs, 15 máscaras e dois JSONs de integração: 31 arquivos, 166.574 bytes. Nenhum original foi modificado.

O mapa residencial tem 21 × 15 células de 32 pixels (672 × 480), seis camadas e 76 objetos: seis portas, 65 props, um equipamento alternável, uma caixa examinável, duas chegadas e um portal. A Collision residencial tem 143 células bloqueadas e 172 livres, com acesso verificado aos quatro ambientes e à saída. O preparador usa recomendações de ocupação para a nova residência e mantém explicitamente as passagens revisadas; não altera nem regenera a física da Rua 9.

| Família | Recursos distintos na composição inicial |
| --- | ---: |
| A — pisos | 9 |
| B — paredes / batentes | 16 |
| C — portas abertas nas quatro orientações | 4 |
| D — mobiliário | 12 |
| E — cozinha / banheiro / serviço | 14 |
| F — objetos pessoais | 18 |
| G — tecnologia / luminárias | 6 |

São 79 recursos distintos na composição; os demais estados das portas e o equipamento desligado são selecionados em execução. O catálogo completo de 132 recursos não significa que todos aparecem simultaneamente. Recortes, tamanho nativo, âncoras, estados e emissividade vêm dos metadados reais. Sprites não foram ampliados ou distorcidos.

## Arquitetura entregue

- `world-maps.js`: catálogo controlado, caminhos relativos, validação de objetos/atlas/chegadas e adaptação residencial, sem relaxar o adaptador oficial.
- `world-manager.js`: preparação atômica, deduplicação de carregamentos, cancelamento por geração, cache limitado de contextos e imagens compartilhadas.
- `world-state.js`: v2 experimental, validação e migração v1 preservando a origem.
- `world-session.js`: estados locais, conexão com a campanha, fade no ciclo existente e interações domésticas.
- `game.js`: ativação do contexto, renderização e profundidade T13, câmera e mapas com dimensões variáveis, bloqueio de ações na transição e saves da sessão.
- `lighting.js`: reinicialização/descarte por contexto, oclusores visuais residenciais e exclusão do brilho do checkpoint urbano no interior.

A Rua 9 mantém seu carregador autenticado anterior. O arquivo auxiliar de conexões é editável pelo Tiled e evita alterações no TMJ artístico consolidado. O interior reutiliza o mesmo motor, Canvas, personagens, controles e iluminação da 008.

Portas alternam estados reais, incluindo um breve estado parcial; equipamentos alternam arte ligada/desligada e emissão; a caixa preserva sua interação. O interior tem ambiente próprio (`#89828a`, opacidade 0,48), máscaras emissivas independentes e oclusores derivados das paredes gráficas. Luz de Íon acompanha as transições. Não foi criada rede elétrica ou iluminação nova paralela à 008.

## Validação executada nesta integração

| Verificação | Resultado |
| --- | --- |
| Node, suíte completa | 175 aprovados, 0 falhas |
| Python, suíte completa | 45 aprovados, 0 falhas |
| Mapa artístico operacional | aprovado |
| Comparação física Rua 9 / oficial / histórico | 2.816 células, 1.709 livres, 1.107 bloqueadas; zero divergências |
| Round trip oficial | aprovado, hashes preservados |
| Round trip artístico, 24 descritores | aprovado, zero divergências e hashes preservados |
| Residência e conexões, JSON → TMX → JSON pelo Tiled | ambos sem divergência semântica |
| Regressão Chrome oficial | 91 verificações, campanha de 833 quadros; 12 cenários de boot e 10 verificações de imagens |
| Regressão anterior artística / 008 | 9 verificações, campanha de 833 quadros, dispositivos, sombras, emissividade e HUD |
| Chrome 009, revisão final | 8 verificações aprovadas: percurso, quatro ambientes, portas/energia/save, repetições, migração, campanha com visita residencial, apagão compartilhado e entrada real |

Os testes novos exercitam mapas de dimensões distintas, chegada bloqueada, destinos inválidos, referências inseguras, sprites incompatíveis, falha de carga preservando o mapa anterior, cancelamento obsoleto, concorrência/cache e estados independentes. O percurso Chrome conclui a campanha com combate, PEM, laser, Registro 19-A e continuação, incluindo a visita residencial após Maia. A entrada real também foi carregada com seus próprios scripts e ciclo normal de Canvas.

O harness de regressão anterior desabilita somente seu novo atributo de sessão para continuar cobrindo o contrato v1 congelado. A suíte Chrome 009 cobre o novo caminho completo e também abre `artistic.html` real; não depende desse modo de compatibilidade para funcionar.

## Medições e limites

No ensaio final da revisão visual em Chrome headless, a preparação inicial da residência levou 184,1 ms. Seis retornos em cache levaram 0,3–0,6 ms de preparação/ativação (não incluem os dois fades de 240 ms). Permaneceram dois contextos e 22 imagens T13 compartilhadas, com uma única carga residencial e um RAF de boot. As amostras de heap variaram de 10.451.400 a 11.118.888 bytes. Isso é evidência local de estabilidade de recursos, não prova geral de ausência de vazamentos. Detalhes em [metrics.json](009-revisao-visual/metrics.json); a medição anterior permanece no diretório da primeira entrega.

Permanecem as ressalvas da 008: qualidade baixa não demonstrou ganho em todos os ensaios; desempenho mobile não homologado. A cache de imagens permanece pela sessão e pode exigir orçamento explícito na expansão para muitos mapas. Só os dois cenários desta entrega foram exercitados integralmente. HP parcial e efeitos transitórios não são persistidos. O pacote T13 fornece estados estáticos de portas, não uma animação completa. A incompatibilidade da arte do portão urbano aceita na 007-C permanece documentada para variante futura.

Não há pendência essencial conhecida no percurso entregue. O diretor aprovou manualmente a composição residencial e a iluminação para o protótipo experimental; essa aprovação não amplia a homologação para outros equipamentos ou cenários. A 010 não foi iniciada.

## Evidências reais do Canvas

| Área / estado | Captura |
| --- | --- |
| Entrada na Rua 9 | [Entrada](009-evidencias/rua9-entrada.png) |
| Interior e luz independente | [Iluminado](009-evidencias/interior-iluminado.png) / [sem composição de luz](009-evidencias/interior-sem-luz.png) |
| Sala | [Sala](009-evidencias/sala.png) |
| Quarto | [Quarto](009-evidencias/quarto.png) |
| Cozinha | [Cozinha](009-evidencias/cozinha.png) |
| Banheiro / serviço | [Banheiro](009-evidencias/banheiro.png) |
| Porta | [Parcial](009-evidencias/porta-parcial.png) / [fechada](009-evidencias/porta-fechada.png) |
| Save e reentrada | [Continuação](009-evidencias/continuacao-interior.png) / [reentrada](009-evidencias/reentrada.png) |
| Mapa do interior | [Mapa](009-evidencias/mapa-interior.png) |
| Campanha com transição | [Portão](009-evidencias/campanha-portao.png) / [conclusão](009-evidencias/campanha-conclusao.png) |

O par com/sem luz demonstra a composição da 008 no novo interior; não é apresentado como uma captura de uma residência anterior inexistente nesta base. A primeira entrega está em `009-evidencias/` e a revisão solicitada em `009-revisao-visual/`; ambas entram na seleção para comparação. Os ensaios intermediários em `009-ensaio/` e a regressão visual anterior em `009-regressao-008/` não integram a seleção técnica final.

## Acesso ao protótipo e seleção para versionamento

Execute `./scripts/serve-game.ps1` no PowerShell e abra `http://localhost:8000/artistic.html`. Na rua horizontal ao norte do início, vá à entrada em 784,304 (célula 24,9); o aviso de E aparece próximo à porta. Dentro, use E nas portas e no equipamento do corredor, P para salvar e CONTINUAR para restaurar o interior. Na porta inferior, E retorna à Rua 9.

A lista explícita de 88 arquivos está em [009_VERSION_FILES.txt](009_VERSION_FILES.txt). Inclui código, mapa/auxiliar/catálogo, atlas e máscaras de runtime, preparador, testes, documentação e capturas finais. O versionamento autorizado se limita a essa seleção. Exclui pacotes de origem, ZIP artístico, arquivos pessoais e ensaios intermediários, mantidos intactos no workspace.
