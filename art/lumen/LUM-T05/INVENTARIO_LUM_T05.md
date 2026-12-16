# Inventário LUM-T05

| Índice | Recurso | Função |
|---|---|---|
| 00 | Concreto básico | Cobertura opaca |
| 01 | Concreto desgastado | Cobertura opaca |
| 02 | Metal industrial | Cobertura opaca |
| 03 | Metal desgastado | Cobertura opaca |
| 04 | Borda norte | Cobertura opaca |
| 05 | Borda sul | Cobertura opaca |
| 06 | Borda oeste | Cobertura opaca |
| 07 | Borda leste | Cobertura opaca |
| 08 | Canto superior esquerdo | Cobertura opaca |
| 09 | Canto superior direito | Cobertura opaca |
| 10 | Canto inferior esquerdo | Cobertura opaca |
| 11 | Canto inferior direito | Cobertura opaca |
| 12 | Ventilação | Overlay transparente |
| 13 | Ar-condicionado | Overlay transparente |
| 14 | Escotilha técnica | Overlay transparente |
| 15 | Módulo energético | Overlay transparente |

## Conexões previstas

Direções N/S/E/W em coordenadas do mapa. Para cada peça, os vizinhos previstos à direita (E) e abaixo (S) são os seguintes. A matriz matemática completa consta em validacao.json; igualdade casual não implica compatibilidade artística.

| Tile | E | S |
|---|---|---|
| 00 | 00, 01, 07 | 00, 01, 05 |
| 01 | 00, 01, 07 | 00, 01, 05 |
| 02 | 02, 03 | 02, 03 |
| 03 | 02, 03 | 02, 03 |
| 04 | 04, 09 | 00, 01 |
| 05 | 05, 11 |  |
| 06 | 00, 01 | 06, 10 |
| 07 |  | 07, 11 |
| 08 | 04 | 06 |
| 09 |  | 07 |
| 10 | 05 |  |
| 11 |  |  |

Bordas 04–07 e cantos 08–11 são exclusivos do concreto. Equipamentos 12–15 ficam sobre a cobertura; não são peças de continuidade.
