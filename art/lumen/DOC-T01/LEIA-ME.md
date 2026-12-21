# BLACKOUT — DOC-T01 v1.1
## Rust Docks & Industrial Harbor

Primeiro pacote artístico para implementação 014. Candidato técnico; aprovação humana pendente.

| Família | Inventário |
|---|---:|
| A | 16 terrenos |
| B | 24 tiles água/borda/canto + 4 frames de água |
| C | 48 módulos, 16 portas e 24 compostos (88 recursos) |
| D | 52 módulos e 6 construções completas (58 recursos) |
| E | 16 máquinas 64×64 |
| F | 28 peças de trilho, cerca e barreira |
| G | 8 grandes estruturas independentes |
| H | 24 objetos ambientais |
| X (suplementar) | 6 peças de atracação e iluminação |

Total: 268 recursos registrados; 9 atlas regulares, 55 máscaras emissivas individuais, 6 atlas de união, 39 variantes apagadas e 55 emissores sugeridos. 12 frames de VFX e 1 máscara de luz reaproveitados literalmente de LUM-T12. Seis demonstrações com seus recursos reais, mais uma montagem compacta e uma prévia de referência com os personagens originais.

## Organização

- originals/: matrizes de autoria nativa idênticas aos atlas.
- atlas/: A, B, C módulos e portas, D, E, F, H, X suplementar. G independente.
- tiles/ e sprites/: recortes, compostos, variantes desligadas.
- animations/: atlas e frames de água + reuso de LUM-T12.
- emissive/: máscaras alinhadas, atlas de união e máscara circular T12.
- metadata/: registro, âncoras, hints físicos, emissividade, emissores, animações e guia de compatibilidade.
- previews/: cenas nativas + ampliações nearest ×2, pranchas, escala de referência e GIF.
- validation/: relatório, resultados e lista de colocações das cenas.
- approved/: vazia até aprovação humana.

Leia metadata/ASSET_COMPATIBILITY_DOC_T01.md e os JSONs para montagem. Nenhum GID global, colisão definitiva, mapa ou alteração de código. O guindaste é ambiental, não Guindaste-9. DOC-T02 não iniciado.

## Alterações v1.1

Direção visual revista conforme a imagem fornecida: água profunda azul, concreto cinza-violeta texturizado, cais com face de contenção mais espessa, contêineres corroídos, guindaste de lança articulada em amarelo industrial, cabeços e iluminação âmbar. 262 IDs, dimensões e índices locais anteriores preservados; 6 novos recursos X. G-00 mudou âncora e sugestão de ocupação para o pedestal. A versão v1.0 continua intacta.
