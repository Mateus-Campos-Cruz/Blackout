# VALIDAÇÃO LUM-T14 — BLACKOUT v1.0

**Resultado:** pacote técnico validado localmente, pendente de aprovação artística e integração experimental. Data: 19/12/2026.

## Inventário
| Família | Recursos | Célula | Atlas |
|---|---:|---|---|
| A — superfícies | 16 | 32×32 | 128×128 |
| B — mobiliário comercial | 16 | 64×64 | 256×256 |
| C — oficina de Matteo | 16 | 64×64 | 256×256 |
| D — equipamento industrial | 16 | 64×64 | 256×256 |
| E — ferramentas e props | 24 | 32×32 | 192×128 |
| F — infraestrutura | 16 | 32×32 | 128×128 |
| G — estruturas grandes | 8 | 64×96 | 256×192 |
| H — montagem robótica | 8 | 64×96 | 256×192 |
| X — complementos de telhado | 4 | 64×64 | independentes |
| **Total** | **124** | | **8 atlas principais** |

Além dos 124 recursos-base: 42 máscaras emissivas neutras individuais, 42 estados desligados correspondentes e atlas auxiliares de emissão; não contabilizados como recursos-base. Os humanoides desligados H00–H03, H06 e o robô H07 são decoração ambiental.

## Verificações executadas
| Verificação | Resultado observado |
|---|---|
| Inventário e dimensões | 124 IDs únicos, contagem explícita por família, oito atlas exatos, quatro complementos. |
| PNG, RGBA e decodificação | 253 PNGs, todos RGBA, abertura, verify e load bem-sucedidos. |
| Recortes | 120/120 iguais pixel a pixel entre atlas e arquivo individual; margem e espaçamento zero. |
| Transparência | 17 bases opacas por função; 107 com transparência real; alfa binário em todos os 124 sprites-base. |
| Continuidade dos pisos | 32/32 comparações de borda oposta idênticas (16 pisos × 2 eixos); padrões de repetição inspecionados visualmente nas cenas. |
| Infraestrutura modular | 5/5 comparações de extremidades idênticas (canaleta, cabos e tubulações verticais/horizontais). |
| Compatibilidade de paleta | 37 cores RGB não transparentes, todas presentes nos atlas anteriores disponíveis (T01–T13; 213 cores de referência coletadas). |
| Âncoras e ocupações | 124 âncoras dentro da célula; retângulos sugeridos dentro dos limites; metadados coerentes entre tabelas. Não são colisões definitivas. |
| Máscaras e estados | 42/42 máscaras e estados com dimensões idênticas e alfa coerente; 5823 pixels emissivos exatos; diferença entre on/off restrita à máscara e correspondência exata com recorte auxiliar; slots sem emissão vazios. |
| Robótica | 8/8 recursos H no atlas, individuais, âncoras e ocupações; H00–H03/H06/H07 não emitem; H05 diagnóstico tem máscara. |
| Íon | 8/8 sprites hover originais do repositório conferidos em 65×58; encaixe visual dentro do pad C07 de 56×44. |
| Telhado | X00 idêntico ao recorte nativo de T06; X01 preserva quatro bordas e tem abertura alfa 0; X02 aro vazado e independente. |
| Cenas | 5 composições estáticas, IDs conferidos, uso dos recortes reais de T13; par oficina ligada/desligada com geometria idêntica e diferença luminosa; versões 2× nearest idênticas à ampliação dos nativos. Comparação extra de telhado entregue. |
| Integridade de referências | Atlas T12 e T13 locais comparados byte a byte com ZIPs anteriores; nenhum foi alterado. |
| JSON | 12 JSONs analisados sem erro; referências de registros, máscaras, composição e IDs coerentes. |
| SHA-256 | 270 entradas SHA-256, verificadas contra os bytes do ZIP; CRC de todos os membros aprovado; pasta approved/ explicitamente incluída e vazia. |

## Inspeção artística e limitações
Os atlas e as cinco cenas foram inspecionados em resolução nativa e em prévias nearest. Os recursos são originais em pixels nativos, com tecnologia funcional desgastada, tons de petróleo e metal, luz discreta, sem fundo conceitual em runtime. As marcas pequenas são padrões gráficos, não índices. Famílias verticais usam suporte na base; os humanoides são equipamentos estáticos, sem animação, IA ou função narrativa.

- Coerência visual, ergonomia dos espaços e aprovação artística final dependem do diretor do projeto; a composição da oficina é proposta não canônica.
- A malha das paredes e da porta é reutilizada do T13 apenas em prévias. O telhado deriva da textura real T06; encaixe exato com a fachada, posição de ruptura e evento narrativo devem ser definidos na integração futura.
- Encaixe de Íon prova apenas a caixa visível nos oito quadros hover, em escala do código consultado. Não comprova pouso, colisão, laser ou versão local mais recente.
- Máscaras definem posições; cor, intensidade, raio e dependência de energia são propostas artísticas. O efeito demonstrativo usa buffer analítico local e não representa iluminação real do motor.
- Não foram executados testes de Tiled, Canvas, desempenho, colisão ou gameplay. Nenhum código/mapa/pacote anterior editado, nenhum GID global definido.
- `approved/` está vazia. Não houve aprovação definitiva, e não há produção LUM-T15.

## Evidência adicional
Consulte `ION_FIT_CHECK.json`, prévias 2×/3×, manifestações de composição, registro de recursos, metadados e `SHA256SUMS.txt`.
