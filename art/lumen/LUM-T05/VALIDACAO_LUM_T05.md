# Validação técnica LUM-T05

Comparação exata RGBA das 32 amostras por fronteira, antes das sobreposições.

| Composição | Bordas iguais |
|---|---|
| 3x3 | 12/12 |
| 4x3 | 17/17 |
| 5x4 | 31/31 |
| 6x5 | 49/49 |
| metal_4x3 | 17/17 |

Pares direcionais previstos e variantes: 36/36. Borda sul (05) com topo das fachadas base 00–05: 6/6.

16/16 PNGs RGBA 32×32 verificados e iguais aos recortes. 00–11 opacos, 12–15 alfa 0/255. Atlas 128×128 validado. Paleta contida nas referências; hashes anteriores iguais antes e depois. Matriz completa em validacao.json.

Avaliação estética e integração real no Tiled/Canvas pendentes. A equivalência matemática não prova ausência de padrões visuais em mapas extensos.

SHA-256 atlas: `a3d7c2fc8988fc0d4e8b64df2ae334f3051cfba187c67a566327c6aad986f14d`
