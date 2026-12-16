# BLACKOUT — LUM-T05 v1.0 (candidato)

Telhados, coberturas e estruturas superiores. Raster nativo 32×32, atlas 128×128 PNG RGBA, 4×4, margem e espaçamento 0. Sem transformações GID. Original criado diretamente na grade; cópia do original preservada. Todos os pixels opacos usam cores dos cinco atlas anteriores. Sem iluminação externa incorporada.

## Uso
- 00–01: concreto; 02–03: metal repetível sem perímetro próprio; 04–11: bordas e cantos do concreto. 12–15: equipamentos com alfa binário sobre qualquer superfície.
- Use as coberturas acima da fachada frontal (structures ou foreground conforme política de oclusão futura). Equipamentos em camada separada. Colisão e Y-sorting independentes.
- Demonstrações montadas somente com tiles reais dos seis atlas. Não são mapas oficiais.
- Tiled: Based on Tileset Image, largura/altura 32, margem 0, spacing 0, colunas 4, 16 peças.

## Limitações
Parapeito de 7 px para concreto; metal tem superfícies repetíveis, mas não dispõe de bordas/cantos próprios. Demonstração industrial sem parapeito. Não há paredes laterais, cantos internos de cobertura ou empilhamento vertical. O contorno externo da arquitetura não representa colisão. Equipamento energético sem variação apagada ou animação. Prévia usa escala inteira nearest neighbor. Nenhuma validação no Tiled/Canvas 2D foi realizada. Aprovação visual pendente; approved/ vazia. Nenhum atlas anterior, código ou mapa modificado.
