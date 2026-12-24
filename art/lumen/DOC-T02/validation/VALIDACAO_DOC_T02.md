# Relatório técnico · DOC-T02 v1.0

**Guindaste-9 · BLACKOUT · implementação 015**

A verificação local cobriu os arquivos de arte e sua montagem. Aprovação artística e integração em jogo permanecem pendentes.

| Teste executado | Resultado |
|---|---|
| Decodificação | 440 PNGs externos abertos, verificados e decodificados em RGBA, incluindo pranchas e máscaras |
| Inventário | 246 entradas gráficas, com quadros e variantes incluídos, 33 atlas de arte e 19 folhas de emissão |
| Recortes | 236 sprites e 115 máscaras comparados byte a byte com as regiões declaradas. Os demais arquivos independentes têm dimensões e recorte integral conferidos |
| Transparência | Todos os sprites registrados têm área transparente. O chassi e as peças mecânicas têm alfa binário. FX, fumaça e avisos admitem cobertura parcial |
| Escala | D00 mede 212 × 196 px visíveis. Os pixels opacos da prancha de escala coincidem com os originais de Matteo e Íon e com D00 ampliados 2× por vizinho mais próximo |
| Pivôs | 98 poses reconstruídas por 1891 operações, sem perda ou diferença de pixel. Ombro, cotovelo e polia conferidos. Maior diferença em relação ao comprimento teórico de 66 ou 58 px foi 0,6003 px após arredondar |
| Estabilidade | Apoio (82, 220) constante nos 94 quadros. O braço varia em torno do apoio. Nenhum componente composto foi truncado pela célula de 256 × 256 |
| Continuidade | 14 sequências de chefe, 12 de efeitos e 1 de fumaça residual. Sem vizinhos idênticos nos clipes. Verificado também o retorno dos ciclos. Maior passo da ponta de 34 px durante a descida C05. A trajetória horizontal mantém Y = 182 nos oito quadros |
| Energia | 9 discos distintos, incluindo proteção sem alimentação. 119 máscaras individuais recalculadas a partir da paleta emissiva e comparadas pixel a pixel. 105 emissores associados às máscaras ativas |
| DOC-T01 v1.1 | 29 sprites externos conferidos com as dimensões do registro. Contêineres danificados mantêm a célula e as quatro bordas externas de encaixe (8 px laterais, 4 px no topo e no pé). H00 e H02 repetem lateralmente sem diferença na borda. Trilhos de H01 encaixam nos dois lados |
| Sinais | Seis pares com silhueta idêntica entre opacidades e picos de alfa distintos. Acessibilidade em gameplay pendente |
| Arquivos editáveis | Três OpenRaster com CRC conferido. Recomposição das camadas idêntica à imagem achatada e ao PNG final |
| Demonstrações | Oito imagens numeradas, ampliações de cena comparadas com as versões nativas. WebP de 72 quadros e 12,385 s decodificado com verificação das durações |
| Dados | Dez JSONs técnicos lidos com controle de chaves repetidas. Conferidos vínculos de quadros, dimensões, recortes, eventos, âncoras, máscaras e sugestões geométricas |
| Integridade | SHA-256 dos 68 arquivos de referência conferidos. Cada entrada do manifesto foi verificada no diretório e diretamente no ZIP após o empacotamento, junto com a verificação CRC. O manifesto exclui o próprio arquivo |

### Inspeção e ajustes

Foram examinados o estado operacional, a garra no piso, os danos de segunda fase, a queda e a comparação entre os contatos. As pranchas de sequência permitem repetir a inspeção. O cabo de alta tensão teve as extremidades corrigidas após a primeira prova. A varredura foi nivelada e o disco em repouso ganhou uma alternativa escura. A ponta de contato em C05_05 está em (210, 232). O instante é um marcador para apresentação.

A análise das transições considera a diferença entre quadros consecutivos e os deslocamentos dos pontos. A fluidez percebida, a antecipação de cada ação e as transições entre clipes escolhidas pelo jogo ainda exigem testes humanos. O WebP é uma montagem, com pausas próprias e corte de retorno. O ensaio de escala usa os protagonistas disponibilizados. Não mede inimigos comuns em execução.

### Limites da verificação

Não foram executados testes de Canvas, Tiled, combate, colisão ou jogabilidade. A arena, as caixas de contato, os tempos e a intensidade de luz são sugestões. Nenhum mapa, código de jogo, pacote anterior ou cânone foi modificado. A pasta approved está vazia.

A ferramenta validation/verificar.py repete as verificações portáteis com Python, Pillow e NumPy. O arquivo metricas.json conserva as diferenças entre quadros. A verificação externa de fontes, da escala contra sprites originais e do ZIP ocorreu durante a produção e requer os arquivos correspondentes.
