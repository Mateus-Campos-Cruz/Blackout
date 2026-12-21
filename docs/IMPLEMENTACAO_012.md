# Implementação 012 — A Rua que Desapareceu

Estado: prólogo jogável entregue para avaliação manual, com LUM-PRO-C01 integrado. Sem commit/push; implementação 013 não iniciada.

## Base e preservação

A 011 e seu refinamento estão encerrados e versionados em `29ecea6331712da965073b627dd8f4a7bcd5331c`. Foram consultados AGENTS.md, progresso, README, cânone, relatórios 010/011, programação Robot e contratos de mapas, iluminação, diálogos e save. A fonte narrativa é `docs/BÍBLIA-NARRATIVA-OFICIAL.txt`, versão 1.1, especialmente os capítulos de Matteo, Íon, dispositivo e prólogo. O inventário registra seu hash.

`campaign.html` usa o mesmo motor, oficina e Rua 9 aprovados, com a chave independente `blackout_campaign_012_v1`. `definitive.html`, `artistic.html` e `index.html` conservam seus modos e saves. Os TMJs e Collision não foram editados. Humanoides, mobiliário, pequenos robôs, NPCs e diálogos 011 não foram redesenhados. A exclusão pessoal preexistente em `reference/` e os pacotes artísticos originais continuam preservados.

## Experiência entregue

A campanha apresenta o título do prólogo e coloca Matteo na oficina energizada. O jogador se movimenta e examina as bancadas. A interrupção das 18h43 desliga os recursos dependentes da rede, conservando emergência. A consulta seguinte mostra a Rua 9 ausente do mapa administrativo às 18h44; o minimapa de navegação permanece intacto.

Da janela, uma composição cinematográfica mostra uma vela na janela direita do terceiro andar do prédio referenciado por `district_03`. Em seguida, o impacto usa os quatro complementos T14, tremor breve, partículas, abertura e detritos localizados. O drone atravessa a abertura. A ativação C01 de 1.320 ms produz o primeiro PEM no frame 03, aos 430 ms, interrompendo a máquina. Ao reiniciar, a transmissão indica as Docas de Ferrugem, sem revelar seus acontecimentos.

Matteo recolhe o dispositivo, experimenta o PEM e reativa Íon na estação existente. O falcão inicia inativo, passa a acompanhar Matteo e apresenta seu laser. Os comandos de combate, esquiva, habilidades e save são introduzidos gradualmente. A saída sul leva à Rua 9 em apagão, com os personagens e conversas 011. A consulta da variável no droide, seu menu e o computador Robot continuam disponíveis. A recuperação do Registro e a campanha completa de Lúmen não são estendidas nesta etapa.

O encerramento é `street` no controlador narrativo: Matteo e Íon deixaram a oficina e iniciaram a investigação. Isso não marca a campanha inteira como concluída nem executa o conteúdo da 013. Bruny permanece ausente; a vela não identifica seu ocupante.

## Recursos C01 e âncora

O pacote **LUM-PRO-C01 v1.0** teve os **69 arquivos do manifesto conferidos, sem divergências**. Foram importados 12 PNGs nativos para apresentar 17 recursos: dois atlas do dispositivo, três fachadas e sete imagens de máscaras. Recortes, apoio `[16,27]`, tempos, marcador de emissão e máscaras vêm dos metadados reais. Núcleo e indicadores usam composição aditiva localizada; a máscara da janela-alvo não é somada à máscara geral de janelas. A chama independe da rede elétrica.

O marcador T11 do dispositivo e a fachada anotada provisória foram substituídos. A elevação C01 de 128 × 256 possui três pavimentos legíveis e mantém a referência artística do prédio original de 128 × 128. É exclusiva da cena, sem inserção no mapa. A revisão estética final continua com o diretor; os recursos não são automaticamente declarados aprovados por sua integração.

A âncora original `(144,752)` está dentro do retângulo Tiled `(64,640,128,128)`, na posição local `(80,112)`. O diagnóstico inicial havia misturado canto superior esquerdo e base central; a exportação nativa e o adaptador corrigiram essa interpretação. `staging.json` agora conecta essa janela à região cinematográfica `[72,117,18,28]`, com chama em `[81,134]`. Nenhum ponto aprovado foi movido. [Análise e imagens da construção](012-CENA_DA_VELA.md).

## Organização e persistência

O [controlador](CONTROLADOR_NARRATIVO.md) mantém a lógica de sequência fora de `game.js`. O [roteiro efetivamente implementado](ROTEIRO_012.md) e o [registro de eventos](EVENTOS_012.json) são derivados dos dados utilizados pelo jogo. A progressão valida eventos, ordem, tempo e checkpoints; reconstrução visual não reexecuta recompensas ou impactos. Há migração dos saves de desenvolvimento anteriores à etapa explícita de carga do C01.

Depois da avaliação de legibilidade, a câmera passou a manter a janela visível sob o HUD. Conforme orientação posterior, foram retiradas as setas, rótulos e marcações explícitas de destino; permanecem pistas ambientais, frases discretas e comandos básicos.

## Validação

| Verificação executada | Resultado |
| --- | --- |
| JavaScript completo | 211 aprovados, zero falhas |
| Python completo | 53 aprovados, zero falhas |
| Chrome 012 com C01 e sem guias explícitos | 6/6; sequência inteira, 13 checkpoints, Robot, NPCs e isolamento de saves |
| Página normal `campaign.html` | Boot, início, movimento por teclado, RAF real, salvar/continuar; zero erros de runtime |
| Chrome 011 | 9/9; interiores, campanha, Robot, droide, moradores, combate e saves anteriores |
| Chrome 009 | 8/8; energia, residência, combate, campanha original e migração |
| Chrome oficial | 91 verificações, campanha de 833 quadros, 12 casos de boot e casos de imagens aprovados |
| Tiled | 13 round trips sem divergência semântica; seis cenários e oito identidades NPC válidos |
| Preservação | 2477 arquivos protegidos sem alterações; 69 hashes C01 e 12 cópias de runtime idênticos |

As suítes pertencem a execuções separadas desta implementação. A regressão oficial foi estabilizada para aguardar o boot real: uma primeira tentativa com dump em tempo virtual terminava antes da carga do mapa. Os testes isolados de renderização receberam a dependência opcional de campanha, mantendo as verificações de profundidade anteriores. As falhas foram resolvidas antes da entrega; não são contabilizadas como resultados aprovados.

O percurso completo da 012 executa o motor no Chrome real, com instrumentação para avançar seus quadros e enviar comandos reais de teclado/interação. Os checkpoints cobrem etapas temporizadas e interativas, inclusive carga/PEM e reativação. Um segundo iframe carrega a página normal, sem instrumentação do motor, e verifica o RAF, movimento e continuação reais. Isso não equivale a homologação mobile ou avaliação subjetiva de áudio.

[Resultado final do Chrome](012-final/results.txt), [histórico executado e checkpoints](012-final/metrics.json), [janela visível sem marcações](012-final/012-window-visible.png), [vela no terceiro andar](012-final/012-candle.png), [primeiro PEM C01](012-final/012-first-pulse.png), [reativação de Íon](012-final/012-ion-reactivation.png) e [saída para a Rua 9](012-final/012-street.png). São capturas reais do Canvas. A exportação isolada da construção usa seus tiles reais, sem iluminação, e está identificada separadamente no relatório da vela.

O [inventário](012-inventario.json), a [auditoria C01](012-LUM-PRO-C01-audit.json) e o baseline de preservação registram recursos e integridade. A única representação estática de Íon antes da reativação usa seu frame nativo existente, em repouso e sem emissão; não foi inventada uma animação de desligamento. Não há trilha musical definitiva ou homologação mobile.

## Acesso e avaliação manual

Com o servidor local ativo, abrir **http://127.0.0.1:8000/campaign.html** e recarregar com **Ctrl+F5**. Usar **Nova campanha** para começar ou **Continuar** para retomar somente o save 012. WASD/setas movem; E interage; Esc pausa. O som da sequência e a qualidade de luz estão no cabeçalho. A janela está na parede norte da oficina, visível no enquadramento; a exploração segue sem marcadores de destino.

Comparação com a versão aprovada: **http://127.0.0.1:8000/definitive.html**. A lista técnica para revisão está em `012_VERSION_FILES.txt`; não executa staging ou versionamento.
