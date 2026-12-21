# BLACKOUT — Relatório de validação ION-A01 v1.0

**Resultado:** verificações estruturais e de pixel aprovadas offline; avaliação artística e integração no motor pendentes.  
**Data:** 21/12/2026.

## 1. Auditoria das fontes

| Fonte consultada | Resultado |
|---|---|
| Captura real fornecida | 197 × 200 px; conferência visual do Íon e de Matteo no jogo. |
| Prancha conceitual fornecida | 1448 × 1086 px; dez faixas irregulares, não tratadas como atlas. |
| PNGs nativos do repositório | 24 arquivos de 72 × 58, quatro imagens distintas; sequências frontais de hover, scan e laser reaproveitam os mesmos quadros. |
| Código de renderização lido | Escala legada 65 × 58 no hover/scan e 72 × 58 no laser; traço ciano de 200 ms. |
| Prólogo | Reativação controlada por visibilidade e alfa no código consultado, não por sprites exclusivos. |
| Bíblia Narrativa Oficial | Referência de identidade e função de Íon, sem mudança de origem ou poderes. |

Foram inspecionadas as poses da prancha correspondentes a voo frontal e lateral, manobras, análise, carga, ataque, interação, retorno e redução/recuperação de energia. Os quadros aproveitáveis foram isolados em recortes não regulares; halos, sobreposições de feixe e dispositivos excluídos do corpo. Os retângulos exatos da fonte usados, âncoras e fatores de ajuste constam em originals/source_audit.json. As duas referências e os 24 PNGs copiados foram conferidos por SHA-256. A frente Sul HOV_S foi comparada aos oito PNGs legados: **8/8 com alfa e todos os pixels visíveis idênticos**, sem redimensionamento. As demais direções são derivações de poses originais, articulação de asas e nova armadura dorsal nativa. Norte não é uma inversão vertical.

## 2. Inventário efetivo

| Categoria | Clipes | Quadros/recursos |
|---|---:|---:|
| A — Hover | 8 | 64 |
| B — Flight | 8 | 64 |
| C — Manobras | 45 | 232 |
| D — Laser | 8 | 64 |
| E — Interação | 14 | 74 |
| F — Energia | 64 | 384 |
| **Corpo** | **147** | **882** |
| VFX local | 7 | 42 |
| Segmentos raster de referência | — | 3 |
| **Total indexado** | **154 clipes** | **927** |

Há 481 imagens corporais distintas entre os 882 quadros registrados. O restante consiste em reuso de poses em diferentes ações, loops e estados, incluindo a arte frontal original. Não se afirma que todos os 882 desenhos são inéditos.

## 3. Verificações executadas

O script independente validation/verificar.py reabre as texturas produzidas e lê os registros; não depende do gerador. Executado com sucesso durante a entrega.

| Verificação | Evidência |
|---|---|
| Formato e decodificação | 2.158 PNGs abertos em modo RGBA, validados por Pillow (integridade e decodificação). |
| Atlas e recortes | 27 atlas-base, 927 células ocupadas verificadas pixel a pixel contra os arquivos individuais. Índices únicos, dimensões e grade sem margem/espaçamento. Células de preenchimento transparentes. |
| Transparência | Os 882 quadros corporais têm alfa binário real 0/255; nenhum toca a borda da célula. VFX preservam alfa suave quando indicado. |
| Âncoras | 882 quadros 96 × 80 com pivô (48,40). Pontos do bico e de interação sobre pixel opaco em todas as poses. Bbox recalculado e igual ao registrado. |
| Escala | A arte corporal tem bbox de 41 a 68 px de largura e 20 a 52 px de altura (asas recolhidas e abertas). Menor margem transparente de 6 px. Frente idêntica à imagem de 72 × 58 dentro da célula. |
| Direções | Os oito rumos possuem oito quadros de hover, oito de flight e oito de laser. Índices de rumo e vetores coerentes; ponta no lado horizontal correspondente para E/NE/SE e W/NW/SW. Norte sem canal de olhos. Os estados de energia também possuem as oito direções. |
| Animações | 147 sequências corporais e sete de VFX com durações positivas, soma e ordem coerentes, referências existentes e variação de quadro. Manobras de 4 a 8 quadros. Ataque com disparo/sustentação de 200 ms em todas as direções. Off final idêntico ao on inicial para todos os rumos. |
| Máscaras | 216 atlas de máscara reabertos, sete categorias e união por atlas. 927 uniões individuais conferidas contra os recortes. Alfa nunca ultrapassa o corpo; cobertura por canal validada, canais sem sobreposição, união igual ao máximo dos canais. Para o corpo, conjunto emissivo igual à seleção documentada de material ciano (exceto desligado). VFX reproduzem o alfa. |
| Metadados | Sete JSON de integração e JSON auxiliares lidos por parser com detecção de chaves repetidas e validação de referências cruzadas, âncoras, tempos, índices e dimensões. |
| Pré-visualizações | Nove PNGs (oito cenas/pranchas e a prancha principal) e sete WebPs animados decodificados. O acompanhamento usa nearest neighbor 2×, verificado por recomposição exata de cada quadro. Demais sprites ampliados por nearest neighbor, textos explicativos somente nas pranchas. |
| Manifesto | SHA-256 de cada arquivo, exceto o próprio manifesto, conferido no fechamento; ZIP verificado por CRC, conteúdo e hashes. |
| approved/ | Vazio, inclusive na estrutura do ZIP. |

## 4. Continuidade e inspeção visual

A continuidade foi inspecionada por pranchas estáticas de direções e animações das famílias, além da medição objetiva de pares consecutivos, incluindo o retorno do loop quando aplicado. A âncora independe da abertura das asas; a pequena oscilação de corpo é deliberada.

| Família | Pares examinados | Pares idênticos | Maior variação da ponta do bico |
|---|---:|---:|---:|
| Hover | 64 | 0 | 3,00 px |
| Flight | 64 | 0 | 2,24 px |
| Manobras | 187 | 1 | 16,40 px |
| Laser | 56 | 0 | 2,24 px |
| Interação | 64 | 2 | 13,04 px |
| Energia | 344 | 8 | 7,28 px |
| VFX | 38 | 0 | n/a |

As maiores variações nas manobras/interações incluem troca de orientação da ponta, não movimento do pivô. Não são, isoladamente, uma garantia de suavidade perceptual. Os pares idênticos incluem pausas e estados sustentados; não são células ausentes. Recomenda-se avaliação quadro a quadro no tamanho efetivo, especialmente nas curvas norte/diagonais e na transição de retorno.

A paleta original em prata/violeta/ciano foi utilizada como referência, com ajuste de cores nas poses conceituais isoladas; a arte frontal original não recebeu alteração. Não existe uma prova algorítmica de identidade visual perfeita. A vista N usa novas placas dorsais e aproveita asas da arte frontal; E/W e SE/SW utilizam simetria de desenho; diagonais são propostas interpretativas de poses inclinadas. As divisões anatômicas das máscaras têm alinhamento por pixel medido, mas revisão semântica visual final permanece indicada.

## 5. Demonstrações

| Arquivo | Conteúdo |
|---|---|
| 01_ESCALA.png | Captura de referência e comparação com os sprites originais de Matteo. |
| 02_HOVER.png / .webp | Oito rumos de hover — 8 quadros / 800 ms. |
| 03_VOO.png / .webp | Oito rumos de avanço — 8 quadros / 640 ms. |
| 04_MANOBRAS.png / .webp | Transições de exemplo — 12 quadros / 1.185 ms. |
| 05_LASER.png / .webp | Laser separado do corpo — 8 quadros / 905 ms. |
| 06_INTERACAO.png / .webp | Terminal antigo e efeitos separados — 37 quadros / 4.270 ms. |
| 07_ENERGIA.png / .webp | Oito estados demonstrados — 6 quadros / 1.030 ms. |
| 08_ACOMPANHAMENTO.png / .webp | Matteo e Íon em movimento, composição offline — 64 quadros / 5.760 ms. |
| ION-A01_DIRECAO_VISUAL.png | Prancha de direção, com frente original, perfil e dorsal. |

As composições de ambiente usam as artes disponíveis de Matteo, superfícies/elementos de oficina T14 e terminal T11. Nenhum cenário é declarado mapa oficial novo. O WebP de acompanhamento demonstra composição de movimento, não a execução de IA real.

## 6. Limites e pendências

- Compatibilidade dimensional comprovada em relação aos PNGs legados; escala aparente antiga comprimia a largura do hover em 65/72. A sugestão 1:1 preserva a proporção da arte de origem e é cerca de 10,8% mais larga na frente que o hover comprimido. Conferir na câmera real.
- Interações estão preparadas para terminal à esquerda ou à direita; o retorno inclui outras orientações. A direção norte recebeu nova interpretação dorsal e deve ser aprovada junto às diagonais. Os oito estados de energia estão disponíveis nos oito rumos.
- O laser segue a cor e janela temporal do Canvas consultado, não foi disparado em execução real. O motor deve continuar controlando alvo, dano e comprimento.
- As máscaras estão geometricamente validadas, mas iluminação dinâmica, composição de emissividade, sobreposição com objetos e classificação anatômica detalhada pedem teste visual no motor.
- Não houve abertura de atlas no Tiled nem teste de Canvas, build, combate, acompanhamento real, ordenação de profundidade ou integração no jogo. Nenhum teste dessa natureza é declarado.
- O pacote não substitui recursos aprovados automaticamente. Código, mapa, cânone, colisões e Matteo não foram modificados. approved/ ficou vazio.

**Conclusão:** pacote estruturalmente validado, pronto para avaliação artística e integração experimental.
