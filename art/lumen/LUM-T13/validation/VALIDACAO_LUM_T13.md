# BLACKOUT — Relatório de validação LUM-T13
**Residential Interiors v1.0 · 19/12/2026**

**Resultado: passou a validação técnica dos arquivos e da modularidade offline.** Não é aprovação artística definitiva. Não representa execução no Tiled, Canvas ou motor do BLACKOUT.

## 1. Inventário e formatos

| Família | Dimensões do atlas | Grade | Célula | Recortes RGBA exatos |
|---|---:|---:|---:|---:|
| A | 128×128 | 4×4 | 32×32 | 16/16 |
| B | 256×128 | 8×4 | 32×32 | 32/32 |
| C | 128×192 | 4×3 | 32×64 | 12/12 |
| D | 256×256 | 4×4 | 64×64 | 16/16 |
| E | 256×256 | 4×4 | 64×64 | 16/16 |
| F | 192×128 | 6×4 | 32×32 | 24/24 |
| G | 128×128 | 4×4 | 32×32 | 16/16 |
| **Total** | **7 atlas** | | | **132/132** |

O verificador independente reabriu todos os PNGs, conferiu integridade estrutural, modo RGBA obrigatório nos recursos de runtime, dimensões, índices, retângulos e igualdade **pixel a pixel** entre cada imagem individual e seu atlas, incluindo alfa. Os sete masters raster são iguais aos sete atlas. Todos os 116 sprites convencionais B–G têm alfa binário real e área transparente; os 16 pisos são intencionalmente opacos. D/E/F/G preservam margem visual interna, sem recortes pelos limites. B e C podem deliberadamente atingir bordas para conexão/fechamento de vão. Margem/espaçamento entre células: zero. Nenhum texto ou índice incorporado ao runtime.

Todos os sete atlas foram visualmente inspecionados em resolução nativa e ampliada. A/B/C/F/G têm prévias 4×, D/E 3×, comparadas automaticamente com a reamostragem nearest neighbor. Também foram comparadas nove prévias de cenas/testes com a ampliação nearest do respectivo PNG nativo. Os arquivos de prévias rotuladas são artefatos de inspeção, não runtime.

## 2. Pisos — continuidade

- 16/16 materiais verificados nas duas direções: bordas opostas RGBA idênticas, total 32 pares de borda.
- Montagem 3×3 de cada piso, reconstituída independentemente e comparada com o teste visual de repetição.
- Os veios, rejuntes e emendas de tábuas pertencem à textura e são intencionais. A continuidade avaliada é a repetição do mesmo tile; encontro entre materiais diferentes não é uma transição automática. O tile desgastado/danificado repete a mesma marca ao ser instanciado; distribuir variantes conscientemente.

## 3. Paredes e portas — encaixe modular

- 32 tiles B com conexões explícitas N/E/S/W, incluindo cantos internos e externos, quatro terminais, quatro encontros T, cruzamento, divisórias, desgastados, rodapés, tubo e quatro batentes.
- Todas as arestas cardinais conectáveis têm extensão visível de 16 px nos índices locais 8..23. Arestas não conectadas são transparentes, salvo as quatro faces terminais de batente que finalizam no limite da célula adjacente ao vão.
- **481 pares de bordas compatíveis comparados exatamente em RGBA** (N–S e E–W). A escolha de variantes de acabamento não muda a assinatura externa da conexão.
- 12 sprites C distintos, quatro orientações explícitas × três estados, dispostos conforme a especificação. Âncora constante (16,48) e abertura no retângulo lógico (0,32,32,32). Os batentes terminam dentro da própria célula; o espaço entre suas faces é exatamente 32 px. A folha fechada alcança ambas as faces; a aberta libera a região gráfica central. A passagem efetiva depende do estado e colisão do motor.
- Teste visual independente reconstituiu 12 montagens de porta/batente com recursos reais e comparou pixels com `door_jambs_4x3_native.png`.
- As seis redes (cinco cenas + rede de teste) tiveram a topologia de cada tile confrontada com as conexões dos vizinhos, os batentes confrontados com os respectivos vãos e as extensões visuais dos objetos dentro do canvas.

| Montagem | Paredes | Vãos |
|---|---:|---:|
| Sala | 37 | 1 |
| Quarto | 37 | 1 |
| Cozinha | 37 | 1 |
| Banheiro/corredor | 43 | 2 |
| Residência completa | 108 | 6 |
| Teste de rede | 73 | 5 |

Os testes visuais incluem retângulos, corredores, cruzamentos, T, canto, extremidade, diferentes estados de portas e divisórias. Não equivalem a teste de navegação, colisão ou interação do personagem.

## 4. Emissividade e identidade visual

15 máscaras individuais verificadas em RGBA exato: 13 na família G e duas suplementares na F (vela acesa e luminária de mesa). Cada pixel luminoso é subconjunto idêntico do sprite-fonte na mesma coordenada, com toda a área restante transparente. Os dois atlas de emissão têm o mesmo layout dos atlas F/G; as células de itens não emissivos estão vazias. Os pares F-13/F-14 e G-11/G-12 foram comparados também por diferença completa de estado: somente os pixels declarados na máscara mudam.

Amostragem independente: os 37 RGB visíveis do T13 pertencem à paleta de 213 cores visíveis de referência T01–T12. Foram reabertos e conferidos por SHA-256 13 ZIPs anteriores (T01–T11, conclusão T02-C01, T12). A coerência numérica de paleta não substitui aprovação de estilo pelo artista/diretor.

Os recursos-base não possuem iluminação global gravada permanentemente; a luz aparente nos exemplos é calculada offline com raio, cor e intensidade dos emissores T13, usando máscara exata e falloff analítico. Não é a execução do sistema 008. Em cutaway de teto aberto, as luminárias de teto produzem iluminação mas a geometria do teto/luminária não é desenhada no piso.

## 5. Metadados e profundidade

Seis JSONs validados sintaticamente; 132 registros únicos, 132 âncoras e 132 registros de sugestão de ocupação. Os retângulos, bounds, dimensões e referências cruzadas de emissores e máscara foram confrontados com os PNGs. Os IDs são locais, sem GID global atribuído. Os objetos altos têm indicação de oclusão e ponto de apoio no piso; objetos de superfície herdam profundidade do pai; objetos montados em parede ou teto são categorizados separadamente. Para o box E-11, recomendamos separar frente e traseira/laterais na integração, sem criar colisão fixa ou simular personagem neste pacote. A validade da ordem de renderização no motor permanece pendente.

## 6. Demonstrações

Cinco composições offline construídas exclusivamente com os tiles/sprites realmente entregues. Quatro cômodos de 384×288 e uma residência completa de 672×480 com sala, quarto de casal, cozinha, banheiro, área de serviço, corredor e entrada. A composição residencial está disponibilizada iluminada e parcialmente apagada; mantém geometria e luz ambiente iguais, alterando emissores locais e representação apagada dos pixels luminosos (estado desligado explícito quando disponível). Não há nova planta canônica, personagens, screenshots de jogo ou mapas existentes alterados.

Veja `previews/PRANCHA_DEMONSTRACOES_LUM_T13.png`; as prévias individuais estão em `previews/demonstrations/`. O manifesto `DEMO_COMPOSITION_SOURCES.json` registra origem/IDs e posicionamento. Todas as demonstrações foram visualmente inspecionadas offline.

## 7. Integridade e limites

- SHA-256: manifesto dos arquivos do pacote, exceto o próprio manifesto; verificações após extração do ZIP. CRC do ZIP verificado.
- `approved/` vazia. Não foi declarada aprovação definitiva, não houve alteração do código, mapas, colisões ou recursos anteriores; não avançado para LUM-T14.
- Limitações explícitas: apenas uma amostra de composição visual; não foram testados Tiled, Canvas, regras de múltiplos mapas, transições de cenas, colisões, profundidade com Matteo, estados dinâmicos, oclusão, desempenho e iluminação em execução. Também não foram testadas combinações de todos os móveis possíveis ou circulação real. As áreas físicas são sugestões, não regras implementadas.
- A aprovação artística definitiva cabe ao diretor. O pacote está apto à revisão e futura integração experimental.

**Reprodução:** `python validation/verify_package.py --sha` para verificações internas. Para auditoria externa, acrescente `--references /referencias --t12 /BLACKOUT_LUM-T12_v1.0.zip`. Resultados quantitativos em `validacao.json`, proveniência de referência em `REFERENCE_PROVENANCE.json`.
