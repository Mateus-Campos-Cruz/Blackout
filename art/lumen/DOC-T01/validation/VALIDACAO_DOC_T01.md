# VALIDAÇÃO DOC-T01 — v1.1

**BLACKOUT — Docas de Ferrugem / implementação 014**  
Estado: candidato técnico, aguardando direção artística humana.

## Verificações reais executadas

| Verificação | Resultado | Evidência |
|---|---|---|
| Integridade de imagens | PASS | 426 PNGs verificados com verify() e load(), todos RGBA. |
| Dimensões, atlas e recortes | PASS | 230 células comparadas pixel a pixel com 9 atlas e matrizes nativas. A/B/E dimensões exatas. 268 IDs únicos; células não usadas transparentes. |
| Transparência e escala nativa | PASS | Terreno/água sólidos (alfa 255 por intenção); sprites/props/máquinas com alfa real 0/255; dimensões múltiplas de 32. Módulos de teto/parede podem ser sólidos. |
| Terrenos repetíveis | PASS | 16 pisos testados em 2×2 (recortes idênticos); faixa amarela contínua e perigo com periodicidade de 8px. Juntas e mudança de material intencionais. |
| Cantos, bordas e rampas | PASS | 320 encaixes com assinatura de material compatível; 104 pares mistos com perfil de friso idêntico. 4 retas, 4 externos, 4 internos, 4 metal, 2 danificados, 2 rampas. Diagonais alternadas requerem decomposição em cantos. |
| Animação aquática | PASS | 4 frames únicos 32×32 (atlas 128×32); 840 ms, ciclo contínuo. Primeiro frame idêntico à água profunda; bordas RGBA iguais nos 4 frames; GIF validado. |
| Contêineres modulares | PASS | 64 pares de junção RGBA idêntica; 24 composições reconstituídas pixel a pixel: 16 portas abertas/fechadas, 4 pilhas, 4 exemplos de 2/5 células. |
| Arquitetura modular | PASS | 6 construções recompostas pixel a pixel com 52 módulos; 36 pares verticais de teto com cobertura alfa contínua. |
| Junções rail | PASS | 98 pares de extremidades iguais pixel a pixel. |
| Junções fence | PASS | 32 pares de extremidades iguais pixel a pixel. |
| Âncoras e ocupações | PASS | 268 âncoras e 268 ocupações verificadas por limites. Sugestões físicas, guindaste com apoio da base marcado e ponte como deck de solo. |
| Emissividade | PASS | 55 máscaras independentes de cor, 6 atlas de união, 39 variantes desligadas com diferença restrita aos pixels de máscara, 55 emissores sugeridos. Alinhamento exato. |
| Compatibilidade e reuso | PASS | 9 referências conferidas por SHA; 12 frames T12 vapor/ondulação + 1 máscara de luz copiados byte a byte. Matteo 64×80 (visível 40×62); Íon 72×58 (visível 61×38), prancha comparativa. |
| Demonstrações | PASS | 6 cenas obrigatórias + 1 estudo compacto, ampliações nearest ×2 comparadas pixel a pixel; 4298 colocações referenciam recursos realmente entregues. Panorama é proposta, não mapa. |
| Compatibilidade v1.0 → v1.1 | PASS | 262 IDs, dimensões e índices locais preservados; 6 novas peças X. G-00 mudou sua âncora e ocupação para a base do novo guindaste. Personagens usados apenas em composição de referência; pixels originais preservados. |
| JSONs e status | PASS | 6 JSONs válidos (inclui animações), IDs/recortes/emissores/proveniência cruzados; approved/ vazia; sem GIDs globais ou colisões definitivas. |


## Inspeção artística

Foram examinados atlas de água, máquinas, construções, trilhos e cercas, pranchas de arquitetura/grandes estruturas e as seis composições; a escala foi comparada a Matteo e Íon originais. A revisão segue a referência visual fornecida pelo diretor: água azul-marinho com reflexos ciano, concreto cinza-violeta granulado, contêineres de maior contraste com ferrugem, guindaste de lança articulada âmbar, cais em camadas, cabeços e corrimãos portuários. A montagem de referência é uma adaptação original, não réplica pixel a pixel. Estética e proporções são avaliação visual, não aprovação definitiva.

As seis cenas e a sétima montagem compacta usam recursos entregues, com simulação separada de luz ambiente e emissividade com máscara circular T12. O panorama não constitui mapa oficial. Não há chefe, personagens, pistas ou manifesto narrativo. Os documentos são genéricos. Personagens de referência aparecem somente na prancha de escala e em prévia separada de direção visual.

## Limitações e avaliações pendentes

- C: orientação horizontal modular, comprimentos n≥2; orientação vertical independente não incluída.
- B: formas diagonais alternadas não possuem tile único; usar cantos em células adjacentes. Rampas têm extensão visual local e requerem revisão de ocupação no mapa.
- F: curvas ortogonais com raios comprimidos em um tile, não modelagem física ferroviária.
- Intensidades, âncoras e retângulos de ocupação são propostas de integração, não colisão ou regra definitiva.
- Não executados: integração Tiled/Canvas, regressão do motor, passagem de personagens, ordenação dinâmica real, implantação da implementação 014.
- Aprovação definitiva pendente, approved/ vazia.
- Nenhum código, mapa, cânone ou pacote anterior foi modificado; v1.0 preservado; DOC-T02 e Guindaste-9 não foram desenvolvidos.

## Integridade

SHA256SUMS.txt lista cada arquivo do pacote exceto o manifesto. Depois de gerar, cada hash é conferido contra arquivo local e entrada do ZIP; CRC e pasta approved vazia são verificados.
