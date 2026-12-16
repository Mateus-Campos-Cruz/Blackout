# Validação técnica — LUM-T06

Comparações executadas com RGBA real de bordas adjacentes dos módulos de origem (não incluindo overlays). Igualdade de borda não é critério universal entre materiais distintos.

| Construção | Cobertura | Fachada H | Junção cobertura/fachada | Pixels de energia alterados |
|---|---|---|---|---|
| LUM-BLD-01 | 38/38 | 5/5 | 4/6 | 241 |
| LUM-BLD-02 | 17/17 | 3/3 | 2/4 | 117 |
| LUM-BLD-03 | 22/22 | 4/4 | 3/5 | 260 |
| LUM-BLD-04 | 17/17 | 3/3 | 2/4 | 265 |
| LUM-BLD-05 | 22/22 | 4/4 | 0/5 | 8 |
| LUM-BLD-06 | 38/38 | 5/5 | 0/6 | 1 |

- 89 PNGs verificados por Pillow. Todos os PNGs nativos: RGBA, dimensões múltiplas de 32, alfa binário, paleta contida na união das fontes. 8/8 recortes do atlas de detalhes idênticos.
- 6/6 composições com máscara alfa idêntica nos estados, recomposição exata por camada emissiva e alterações confinadas às máscaras de luz.
- 6/6 atlas anteriores com SHA-256 idêntico antes e depois.
- Cena: 916/916 fronteiras de terreno exatas. Diferenças entre estados coincidem exatamente com a união das máscaras das construções.
- Avaliação visual e perspectiva: candidata, sujeita a revisão artística; não testado no Tiled/Canvas 2D.
- A matriz de posicionamento e divergências está em validacao.json; diferenças na junção roof/facade não foram mascaradas nem alteradas nos atlas anteriores.
