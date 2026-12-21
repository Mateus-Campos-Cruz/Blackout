# BLACKOUT — Relatório de validação LUM-T12
**Versão:** 1.0 · **Data:** 19/12/2026 · **Estado:** candidato à integração experimental 008

## 1. Parecer técnico

**PASSOU na validação de arquivos raster, metadados e correspondências externas testadas.** Não representa aprovação artística, integração no mapa nem homologação do pipeline de iluminação.

O pacote contém 104 recursos de runtime individuais, cinco atlas, cinco masters raster, 12 animações, seis JSONs de integração e quatro demonstrações offline. Os assets T01–T11 e a conclusão T02-C01 foram usados como referências sem alterações.

## 2. Testes executados

| Família | Atlas | Grade | Célula | Recortes idênticos | Transparência |
|---|---:|---:|---:|---:|---:|
| A | 512 × 256 | 4 × 2 | 128 × 128 | 8/8 | 8/8 |
| B | 128 × 128 | 4 × 4 | 32 × 32 | 16/16 | 16/16 |
| C | 192 × 128 | 6 × 4 | 32 × 32 | 24/24 | 24/24 |
| D | 192 × 256 | 6 × 8 | 32 × 32 | 48/48 | 48/48 |
| E | 128 × 64 | 4 × 2 | 32 × 32 | 8/8 | 8/8 |
| **Total** | **5 atlas** | | | **104/104** | **104/104** |

- PNG: integridade estrutural por decodificação/verificação Pillow; RGBA obrigatório para atlas, masters, tiles e frames.
- Cada um dos 104 PNGs individuais foi comparado byte a byte **em pixels RGBA decodificados** com sua região no atlas. Todas as dimensões, regiões, limites visíveis, índices e âncoras coincidiram.
- A/E: apenas RGB branco nos pixels não transparentes; alfa gradual real (mínimo de 159 níveis de alfa em A e 11 em E, contando zero). Todas as células têm pixels transparentes e pixels visíveis.
- B/C/D/E: sprites de escala nativa e bordas deliberadas. Inspeção visual dos cinco atlas em resolução nativa e ampliada; previews de A em 3× e B–E em 6× validados por igualdade com nearest neighbor. Masters raster iguais aos atlas.
- Exceção de borda deliberada: B-03/B-04 e C-06 a C-11 tocam os limites da célula nos néons modulares originais T08. O recorte reconstitui precisamente o sprite-fonte; não há invasão de célula adjacente. Todas as demais células têm bordas transparentes.
- Os seis JSONs foram analisados sintaticamente, com IDs cruzados, contagem, índices, âncoras, durações, referências de luz e faixa de intensidade verificados. Não há GIDs definidos. A pasta approved está vazia.
- Verificação de SHA-256 dos 12 ZIPs de referência e dos 46 PNGs source efetivamente utilizados. Manifesto SHA-256 do pacote abrange cada arquivo, exceto o manifesto em si. ZIP testado por CRC e pela extração/validação dos hashes.
- Não foram incorporados texto, índices, pisos, objetos sólidos, marca-d'água ou fundos decorativos nas máscaras de runtime.

## 3. Correspondência de emissividade (Família B)

Teste independente reabriu os ZIPs originais, conferiu hash dos arquivos, comparou máscaras de referência ou diferenças powered/unpowered em RGBA na resolução nativa e verificou sua posição sobre o sprite original. **13/16 têm máscara original/delta exato; 3/16 são acentos novos, sem alegação de correspondência emissiva histórica.**

| IDs | Resultado | Fonte / observação |
|---|---|---|
| B-00 | Exato | T04, janela ligada − apagada; correspondência secundária exata com o recorte de máscara T06 residência. |
| B-01 | Exato, parcial | T06 electronics: metade selecionada da janela comercial, recorte (32,96). |
| B-02 | Exato | T06 market: vitrine, recorte (64,96). |
| B-03 / B-04 | Exato | T08, néons horizontal e vertical completos. |
| B-05 | Exato | T07 poste: metade superior de sprite 32×64. Não centrar sobre o pé. |
| B-06 | Exato | T08 indicador eletrônico. |
| B-07 | Exato | T11 painel tecnológico. |
| B-08 | Geometria nova | T09 tubo: acento sobre realces físicos existentes, sem estado ligado original correspondente. |
| B-09 | Geometria nova | T01 grade: linhas novas sobre a geometria do piso; definir energia pelo mapa. |
| B-10 | Exato | T08 faixa luminosa. |
| B-11 | Exato | T11 terminal eletrônico. |
| B-12 / B-13 | Exato | T08 sinalizador vermelho e sinalizador industrial âmbar. |
| B-14 | Exato | T07 indicador ativo. |
| B-15 | Standby novo | T07 indicador inativo: mesmo local do LED ativo, brilho opcional; desativar em apagão total. |

Para cada máscara, 100% dos pixels visíveis estão sobre a geometria opaca do recorte-fonte. Nos 13 casos exatos, os pixels correspondem à máscara original/delta, incluindo alfa. Nos três casos novos, cobertura geométrica não equivale à validação de um estado energizado anterior. Consulte `EMISSIVE_MASKS_LUM_T12.json` e a prancha `comparacao_emissividade_16.png`.

## 4. Paleta e acabamento

Foram amostradas 212 cores RGB distintas visíveis nas texturas nativas dos pacotes anteriores (excluídas prévias, testes, demos e masters). Todas as cores RGB visíveis de B (15), C (6) e D (10) encontram correspondência exata na paleta de referência. A/E são brancos neutros por design, moduláveis pelo motor. Ciano, magenta, âmbar, vermelho e azul-petróleo nas demonstrações e recomendações são efeitos de composição, não mudanças nos atlas anteriores.

## 5. Animações e continuidade

Cada sequência tem seis frames distintos registrados e ancorados; 72/72 recortes conferidos. Nos GIFs de prévia, foram lidos seis frames e verificados os tempos declarados. Em C, a posição dos pixels visíveis e o RGB são idênticos à máscara B associada, variando somente o alfa. Em D, formas evoluem dentro da célula, sem recorte pelos limites. Eventos de execução única encerram por fading/ocultação, sem loop forçado.

| Animação | Duração dos frames (ms) | Total (ms) | Repetição |
|---|---|---:|---|
| LIGHT-FLICKER | 220, 120, 250, 170, 220, 420 | 1400 | Loop |
| NEON-UNSTABLE | 280, 190, 240, 180, 280, 420 | 1590 | Loop |
| EMERGENCY-PULSE | 180, 180, 200, 230, 200, 180 | 1170 | Loop |
| ENERGY-SURGE | 150, 150, 160, 200, 180, 220 | 1060 | Única |
| Poeira suspensa | 210, 210, 210, 210, 210, 210 | 1260 | Loop |
| Partículas luminosas | 170, 170, 170, 170, 170, 170 | 1020 | Loop |
| Vapor de tubulação | 150, 150, 150, 150, 150, 150 | 900 | Loop |
| Fumaça industrial | 190, 190, 190, 190, 190, 190 | 1140 | Loop |
| Faíscas | 90, 90, 100, 130, 150, 220 | 780 | Única |
| Gotas de água | 90, 90, 100, 100, 120, 180 | 680 | Única |
| Ondulações | 130, 130, 140, 150, 170, 190 | 910 | Única |
| Fragmentos de energia | 110, 110, 130, 150, 170, 200 | 870 | Única |

Continuidade quantitativa: diferença absoluta média de alfa por pixel entre frames consecutivos; nos loops, transição último→primeiro não apresenta outlier acima do limite diagnóstico (1,25 × maior transição interna + 0,05). Dados por animação em `validacao.json`. Esse teste não é prova de qualidade perceptual no motor. Nenhum recurso é uma animação de tela cheia; testar combinações, contraste, redução de movimento e sensibilidade à luz no jogo.

## 6. Demonstrações

- Rua 9 parcialmente apagada: poste ativo/inativo e janela residencial que conserva a correspondência T06.
- Comercial: ciano, magenta e reflexos de pisos úmidos, com fachada T06 e néons T08.
- Industrial: vermelho de emergência, âmbar e pontos ciano, tubo, vapor, fumaça e infraestrutura T09.
- Comparativo: mesma cena comercial, mesma geometria e ambiente, usando estados ligado/desligado e VFX T12.

As cenas foram renderizadas offline com recursos reais, visualmente inspecionadas, e não constituem um mapa existente ou screenshot de engine. A posição dos sprites/vfx e origem dos recursos estão registradas em `DEMONSTRATION_SOURCES.json`. Os halos usam A real, os reflexos E reais, e os overlays C/B/D entregues. Não se desenharam novos edifícios nas cenas.

## 7. Pendências explícitas

- Aprovação artística pelo diretor do projeto, inclusive intensidade e discretização das partículas.
- Importação e validação no Tiled/Canvas, atribuição de GIDs, uso de integral snapping, ajuste de renderização da cena em escala real.
- Testes de ordem de profundidade e oclusão, color space, blending, iluminação dinâmica, raio e intensidade por câmera, custo de múltiplas fontes, estados de energia e interação efetiva.
- Validação de acessibilidade e efeitos temporais no motor, inclusive opção de reduzir movimento.
- Avaliação da Rua 9 no mapa oficial, com a narrativa e regras de gameplay, na implementação 008.

**Nenhum código ou mapa do BLACKOUT foi modificado. Nenhum teste Tiled ou Canvas foi executado. Não avançado para LUM-T13.**

---

Reprodução: `python validation/verify_package.py --sha --references /pasta/dos/zips` a partir da raiz LUM-T12. Sem referências externas, o verificador reproduz os testes internos e emite a limitação. `validacao.json` contém a execução com fontes; `REFERENCE_PROVENANCE.json` registra hashes de origem.
