# Cena da vela — construção, âncora e enquadramento

A referência é `district_03`, preset `LUM-BLD-02`, em `assets/world/rua9_review_010.tmj`. A exportação usa os recortes reais das camadas `structures` e `details`, compostos no Canvas, sem iluminação ou redimensionamento do PNG isolado.

- [Construção isolada — 128 × 128 px nativos](012-final/vela-district-03-native.png).
- [Construção e âncoras anotadas — apresentação 1:1](012-final/vela-district-03-anchors.png).
- [Cena no Canvas com três pavimentos C01](012-final/012-candle.png).

O retângulo Tiled possui canto superior esquerdo **(64,640)**, largura **128** e altura **128**; seus limites são x ∈ [64,192) e y ∈ [640,768). O adaptador converte o retângulo para a referência de renderização pela base central **(128,768)**. Esses dois sistemas não podem ser misturados.

A âncora `vela_terceiro_andar`, do overlay `rua9_connections_010.tmj`, está em **(144,752)** no mundo. Sua coordenada local na construção é **(80,112)**, correspondente à janela na faixa inferior da fachada. Portanto, a âncora está corretamente contida no prédio.

O diagnóstico inicial de incompatibilidade tratou erroneamente as coordenadas brutas do retângulo como se já fossem uma base central. Isso produziria os limites falsos (0,512)–(128,640). A conferência no adaptador e a exportação nativa corrigiram essa interpretação; o ensaio automatizado verifica o resultado.

## Correção localizada proposta

`assets/world/campaign/staging.json` explicita `coordinateSystem: tiled_rectangle_top_left`, os limites reais e as coordenadas local/mundial. A correção mantém o ponto **(144,752)**, com `anchorRelocated: false`, e identifica a projeção como `independent_c01_cinematic_elevation`. Em vez de aplicar coordenadas locais da imagem 128 × 128 diretamente a uma imagem 128 × 256, o metadado conecta a mesma janela referenciada à região cinematográfica **[72,117,18,28]**, com chama em **[81,134]** e âncora de enquadramento **[64,255]**, conforme o registro C01.

Nenhum tile, edifício, camada, Collision ou ponto do overlay aprovado foi modificado. Os metadados são exclusivos da campanha e permanecem sujeitos à avaliação manual. Não é necessária uma correção numérica da âncora original.

## Complemento C01 integrado

A fachada top-down tem uma única faixa vertical de janelas; não demonstra três pavimentos arquitetônicos distintos. Essa lacuna foi suprida pelo **LUM-PRO-C01 v1.0**, que fornece uma composição cinematográfica independente de **128 × 256 px**: 96 px de telhado, terceiro e segundo andares de 64 px cada e térreo de 32 px. O roof e a faixa térrea preservam a referência nativa de `district_03`. O estado apagado e o estado com vela diferem na chama original T13, com o peitoril incorporado na arte.

A versão final usa as três faixas arquitetônicas reais da composição, não apenas uma anotação sobre o prédio top-down. A vela acende após a primeira fração da cena; a máscara de chama tem 24 pixels e independe da energia da cidade. As três variantes — energizada, apagada e apagada com vela — estão disponíveis no runtime, sem substituição de tiles no mapa. A proposta anterior de uma elevação menor ficou superada pelo pacote entregue.

O render usa nearest neighbor e escala inteira; o recorte superior do quadro permite mostrar os três pavimentos completos na resolução de jogo. A inspeção no Chrome verificou a composição. Aprovação estética final e eventuais ajustes de ritmo continuam com o diretor, sem pendência de recurso essencial provisório nesta cena.
