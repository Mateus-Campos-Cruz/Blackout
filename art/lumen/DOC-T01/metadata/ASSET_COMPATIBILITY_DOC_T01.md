# Compatibilidade de assets — DOC-T01 v1.1

## Referências consultadas

BÍBLIA NARRATIVA OFICIAL v1.1, seção 9.2 (Região 2) e seção de identidade ambiental: porto industrial parcialmente abandonado, contêineres, trilhos, guindastes, depósitos, plataformas de carga, máquinas e transporte automatizado. A direção visual do projeto indica ferrugem, aço desgastado, marrom/verde industrial e amarelo de alerta. Não foram introduzidos documentos narrativos, nomes de empresas, pistas, eventos ou personagens; H-14 representa papéis genéricos. G-00 é um guindaste portuário convencional fixo, sem lógica, animação de combate ou mecânica de chefe.

Referências visuais: captura real de Lúmen 011, atlas LUM-T14 de máquinas industriais, T03/T05 de fachadas/telhados, T12 de atmosfera e sprites originais de Matteo (64×80, área visível 40×62) e Íon (72×58, área visível 61×38). As referências e seus SHA-256 constam no registro. A prancha de escala é referência separada, não integra as seis cenas. Os personagens não foram redesenhados ou incluídos como novos sprites.

## Grade e composição

- Grade 32×32; E 64×64; C/D/G compostos múltiplos de 32. Recortes xywh, bbox visual xyxy exclusivo, âncora relativa à célula. Sem GIDs globais. Nenhum TSJ/TMJ produzido.
- A: piso abaixo de tudo; A-12 faixa amarela horizontal e A-13 perigo periódico. Juntas visíveis por intenção. Variar A-00/01/02/03/15 irregularmente.
- B: 00–03 água; 04–07 retas de cais (letra indica **lado de terra**, ordem N/E/S/W); 08–11 cantos externos (quadrante de terra, NW/NE/SE/SW); 12–15 internos (quadrante de água, mesma ordem); 16–19 plataformas metálicas; 20–21 bordas danificadas N/S; 22–23 rampas N/S. Assinaturas cardinais de 32 caracteres L/W: ler esquerda→direita (N/S), cima→baixo (E/W); conectar assinaturas iguais em lados opostos. Terra usa concreto A-00, água usa B-00. Diagonais alternadas não têm tile único; decompor em cantos adjacentes. Rampas estendem visualmente o deck no centro, sem mudar as assinaturas; revisar acesso/colisão manualmente.
- C: para cada estilo, ordem teto esquerda/centro/direita, frente esquerda/centro/direita. Composição horizontal n≥2 células. Teto linha 0, frente linha 1, porta C_DOOR sobre último módulo frontal. n=2: esquerda+direita; n>2: repetir centro. 8 estilos × 6 módulos, 16 overlays de porta; 16 compostos padrão, 4 empilhados e 4 comprimentos alternativos (2 e 5 células). Pilha usa 3 linhas, apoio inferior; não somar a colisão das duas caixas. Orientação horizontal nativa; orientação vertical independente não incluída no v1.1.
- D: 3 estilos, cada um com 9 módulos de teto (3 linhas × 3 colunas) e 3 bases de fachada. Começar com cantos altos, repetir meio e terminar no eave inferior; fachada depois. Claraboias, ventilação, portas e detalhes são overlays. Portões de carga: D-36/37 fechados, D-38/39 abertos (metades adjacentes). Compor edifício inteiro, ordenar por âncora do térreo, não por módulo. Seis construções inteiras incluem lista de partes/offsets no registro.
- E/G/H: posicionar pela âncora documentada. A ponte G-03 é deck no solo; se necessário, sobrepor corrimãos F nas bordas em camada separada. G-00 utiliza a nova base pedestal: âncora [45,150] e sugestão física [15,111,59,41]; a lança e o gancho não são ocupação física integral. Barcos ambientais; definir atracação e acesso no futuro mapa. Objetos pequenos podem ser decorativos.
- F: 11 topologias de trilho e 7 de cerca, conexões explícitas N/E/S/W. Conectar extremidades cardinais opostas idênticas. Trilhos ao chão; cercas/corrimãos podem ordenar por Y. Portões visuais aberto/fechado sem lógica. Os retângulos sugeridos não são colisões definitivas.

## Luz e animações

- Máscaras brancas neutras com alfa da cobertura dos pixels de emissão (âmbar, ciano e vermelho), alinhadas à base. Variantes off alteram apenas esses pixels. Atlas de união são alternativas — usar união OU máscaras individuais, sem somá-las.
- LIGHT_EMITTERS_DOC_T01.json fornece centro local, raio e intensidade sugeridos; motor determina iluminação e estados.
- Água DOC-WATER-01: 4 frames/210 ms, 840 ms por ciclo. Substituir somente B-00, não bordas e cantos estáticos. Vapor/ondulações/máscara circular são cópias literais do T12. As cenas de demonstração simulam luz ambiente escura e aditiva, sem alterar runtime.

## Limitações

Escala e composição verificadas com imagens nativas e referências, não por teste de execução do motor. Panorama é proposta; nenhum mapa, cânone, código ou pacote anterior foi alterado. Integração na implementação 014, colisões, interações, estados de energia, ordenação Canvas/Tiled e estética final são pendentes de validação humana.

## Revisão de direção visual v1.1

A imagem de referência enviada pelo diretor foi consultada e seu SHA-256 consta no registro. Proposta: água azul-marinho, ondulações ciano quebradas, concreto cinza-violeta granulado, cais com face de contenção estratificada, ferrugem e metal de maior contraste, guindaste portuário de pedestal com lança articulada amarela/âmbar, janelas e indicadores pontuais. A imagem não foi recortada nem convertida em atlas; os recursos foram desenhados nativamente.

Os 262 IDs, índices locais e dimensões de v1.0 continuam estáveis. A nova família suplementar X possui seis sprites 32×32 de cabeço, poste de sinalização, corrimãos H/V, barril e armário âmbar (atlas 192×32); não altera as contagens exigidas de A–H. **G-00 tem âncora e ocupação novas**, atualizar sugestões no futuro mapa. Nenhum teste de integração do motor foi executado. A cena compacta 07 apresenta somente recursos do pacote; a prévia adicional DIRECAO_VISUAL_REFERENCIA_DOC_T01_v1.1.png sobrepõe os sprites originais de Matteo/Íon, sem editar os personagens. As sombras e iluminação nas demonstrações são simulações separadas, não estão nos assets de runtime.
