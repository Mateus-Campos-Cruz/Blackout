# Validação objetiva

- 3 atlas 128×128 RGBA, 40 recortes correspondentes pixel a pixel.
- 40/40 sprites com alfa 0/255 e margem transparente interna nos quatro lados; nenhum toca a fronteira.
- 40/40 âncoras dentro da caixa visual; regiões físicas propostas dentro da célula.
- 4/4 pares: máscara alfa idêntica, alterações restritas a regiões energéticas, recomposição exata.
- 7 atlas anteriores e 2 cenas originais conferidos antes/depois via SHA-256.
- PNGs verificados por decodificação e integridade.
- Paleta: 15 cores opacas, extensão: #43584D, #5499A3, #728764.

Avaliação visual: perspectiva frontal/top-down e escala estimadas pelas referências; a aprovação artística, Y-sorting real, Tiled, colisão e legibilidade com personagem permanecem pendentes.

Resultados completos e hashes dos originais em validacao.json.
