# BLACKOUT — LUM-T07 v1.0

Candidato à aprovação artística. Produção direta em pixels nativos com Pillow, sem redimensionar os recursos finais. Três PNGs RGBA de 128×128, sem margem nem espaçamento. A/B: 4×4 células 32×32; C: 4×2 sprites 32×64. Não dividir C como objetos de 32×32: use objetos/imagens ou tileset próprio de 32×64 com ajuste de ancoragem. Origem superior esquerda; âncoras locais em pixels. Base física sugerida não é colisão implementada. Camadas e Y-sorting dependem de integração.

As quatro camadas emissivas reproduzem os estados ativos por composição exata sobre os inativos; são substituições de pixels, não mapas de intensidade luminosa. Sem halos, sombras externas, filtros ou textos no atlas.

Demonstrações são composições offline usando as duas cenas originais LUM-T06, com os objetos sobrepostos; não são capturas do jogo. Nenhuma alteração nos arquivos anteriores. A pasta approved permanece vazia.

Limitações: não testado no Tiled ou Canvas; profundidade, colisão e escala com personagem precisam de playtest; mobiliário tem acabamento compacto e discreto. A paleta foi derivada dos sete atlas, com extensão controlada de duas cores vegetais e um ciano suave, pois a paleta real anterior não contém esses tons adequados. A geometria dos objetos altos é ortogonal com face frontal visível.
