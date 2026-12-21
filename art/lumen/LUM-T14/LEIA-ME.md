# BLACKOUT — LUM-T14 v1.0
## Commercial, Workshop, Industrial Interiors & Robotics Assembly

**Status:** produção técnica para avaliação do diretor do projeto. Não é aprovação definitiva.

Pacote original de pixel art 2D ortogonal para interiores de Lúmen, com foco na oficina de Matteo: programação, soldagem, manutenção, diagnóstico, plataforma de Íon, montagem de humanoides e pequeno robô de manutenção desativado. Os humanoides são equipamentos ambientais estáticos, sem comportamento autônomo, sem identidade narrativa nova. O robô compacto é uma criação original de BLACKOUT.

## Inventário

| Família | Atlas | Grade | Célula | Recursos |
|---|---|---|---|---:|
| A | lumen_commercial_surfaces_14a.png | 4×4 | 32×32 | 16 |
| B | lumen_commercial_furniture_14b.png | 4×4 | 64×64 | 16 |
| C | lumen_matteo_workshop_14c.png | 4×4 | 64×64 | 16 |
| D | lumen_industrial_equipment_14d.png | 4×4 | 64×64 | 16 |
| E | lumen_workshop_props_14e.png | 6×4 | 32×32 | 24 |
| F | lumen_interior_infrastructure_14f.png | 4×4 | 32×32 | 16 |
| G | lumen_workshop_structures_14g.png | 4×2 | 64×96 | 8 |
| H | lumen_robotics_assembly_14h.png | 4×2 | 64×96 | 8 |
| X | quatro arquivos independentes | — | 64×64 | 4 |
| **Total** | **8 atlas principais** | | | **124** |

42 máscaras emissivas individuais, 42 variantes desligadas correspondentes e atlas auxiliares de máscaras (B, C, D, E, F, G e H) são adicionais ao inventário-base.

## Organização e integração futura

- `atlas/`: oito PNGs RGBA, sem margem ou espaçamento. Índice local em ordem de leitura, começando em 00.
- `tiles/` e `sprites/`: masters em resolução nativa recortados exatamente de cada atlas; X00–X03 em `complements/`.
- `originals/`: manifesto de produção nativa e script de autoria (Python/Pillow/NumPy; usa referências locais dos pacotes prévios, não é código do jogo). Os masters canônicos para uso são os PNGs de runtime.
- `emissive/`: atlas auxiliares e máscaras brancas com alfa binário; fundo transparente, sem halo incorporado. `emissive/states/` contém as variantes estáticas desligadas.
- `metadata/`: registro, âncoras, ocupações físicas sugeridas, emissividade, emissores e compatibilidade. Coordenadas em pixels locais, origem no canto superior esquerdo. Região em XYWH e caixa visual XYXY com limite superior exclusivo.
- `previews/`: pranchas e montagens, versões nearest 2×/3×, comparação de telhado, comparação com oito sprites de Íon e descrições JSON das cenas. Prévias não são recursos de runtime.
- `validation/`: relatório, teste de encaixe de Íon e script de validação da produção, que depende das referências originais presentes durante a autoria.
- `approved/`: vazia até decisão humana.

## Recomendações ao integrador

1. Importar os atlas com células especificadas, filtro nearest, margem e espaçamento 0, sem GID fixo. Usar somente recortes compatíveis.
2. Reutilizar as paredes T13 e a porta adequada registrada em T13. Nenhuma parede duplicada em T14.
3. Aplicar y-sort nas âncoras locais dos objetos de piso; props de bancada herdam profundidade do móvel. Em estruturas altas, usar só o apoio e o retângulo físico sugerido, não a caixa visual inteira. Itens de parede/tecnologia e luzes podem ser montados conforme contexto.
4. Usar estado desligado quando a energia estiver ausente. Com energia, compor a máscara emissiva e iluminação local em buffers separados; os raios, intensidades e cores do JSON são sugestões. Sinalizador F14 admite barramento de emergência separado, a definir no motor.
5. C07: pad 56×44 dentro de sprite 64×64. Validação visual com o hover original de Íon em 65×58, não um teste de pouso.
6. X00/X01: substituir apenas a peça de telhado no evento futuro; X02 e X03 são aro e detritos opcionais. Não empilhar X01 e X02 automaticamente, pois representam a mesma abertura. Encaixe real e narrativa ficam para integração.
7. H00–H03/H06/H07 são props desativados; H04 bancada de montagem; H05 equipamento de diagnóstico com estado emissivo separado. Nenhum personagem jogável ou novo item narrativo.
8. As cinco cenas usam a família T14 e os recortes reais T13 de parede e porta; a oficina ligada e em apagão usa a mesma geometria, o mesmo ambiente-base e os mesmos objetos. Plantas meramente propostas, não canônicas.

Nenhum código, mapa, cânone ou pacote anterior alterado. Não houve teste de Tiled, Canvas ou gameplay. Não há conteúdo de T15. Consulte o relatório antes de integrar.
