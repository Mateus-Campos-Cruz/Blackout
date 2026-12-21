# BLACKOUT — LUM-T10 v1.0 (candidato)

62 recursos, 4 atlas, 6 estruturas independentes. Desenho nativo por operações inteiras de pixels; originais são os atlas nativos, sem imagens conceituais intermediárias. PNG RGBA; alfa binário, sem sombras externas. Grade 32; A/B/D: 32×32, C: 64×96, E: dimensões variáveis. Margem e espaçamento zero. Prévias nearest neighbor.

## Integração futura
A e D são overlays; B, C e E são objetos independentes. Usar metadados de apoio e profundidade como sugestões, não colisões automáticas. C e E devem manter tamanho e âncora; copas podem ocluir áreas transitáveis. Componentes de árvores têm dimensões iguais às compostas; desenhar na ordem indicada. Nenhuma animação, luz ou mapa oficial foi produzido. Os atlas anteriores foram abertos em leitura.

## Limitações
Paleta vegetal ampliada com tons dessaturados (ver validacao.json). A arte é funcional e estilizada; compatibilidade estética e legibilidade em gameplay precisam de revisão humana. Demonstrações são composições de PNGs, sem validação no Tiled/Canvas. Transições de pisos das demonstrações não passaram por auditoria de bordas. Árvores sem raízes expostas ou sem copa não possuem arquivos vazios correspondentes. Apenas as trepadeiras 00–09 são modulares; 10–15 são overlays independentes. Tronco caído e conjunto de raízes são sprites completos, não possuem colisões implementadas. A pasta approved permanece vazia.
