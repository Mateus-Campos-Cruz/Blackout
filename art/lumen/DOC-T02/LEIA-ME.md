# BLACKOUT · DOC-T02
## Guindaste-9 · Docas de Ferrugem

Versão 1.0 para estudo da implementação 015. Aprovação artística pendente.

Abra **previews/GUINDASTE-9_EM_ACAO.webp** para assistir à montagem. A prancha **GUINDASTE-9_DOC-T02.png** reúne a máquina e os quatro principais sinais de leitura. As oito demonstrações numeradas mostram operação, escala, preparação, contato, exposição, resposta aos poderes, segunda fase e derrota. A arena é uma proposta.

### Primeiro uso

1. Para exibir o chefe parado, procure **D00** no registro de sprites. Posicione a imagem de 256 × 256 em (X − 82, Y − 220), sendo X e Y o apoio no mundo. A posição descentralizada reserva espaço para a lança.
2. Para animar, leia a sequência e os tempos do registro de animação. Os quadros compostos conservam esse apoio. A declaração de pivôs oferece uma segunda opção para montar a máquina peça por peça.
3. Aplique apenas a máscara de emissão correspondente ao nível de composição escolhido. Mantenha os efeitos de contato separados e os sinais de antecipação sobre o chão.
4. Para a derrota, use I00 e, se desejado, I01 por cima. I02 exemplifica a sobreposição. A apresentação visual não decide quando iniciar uma ação.

### Conteúdo

| Local | Uso |
|---|---|
| originals | Três artes editáveis em OpenRaster, paleta, montagem da prévia e hashes de referência |
| atlas | 33 folhas com recortes declarados no registro |
| sprites | Estrutura, peças móveis, energia, arena e destroços |
| animations | 14 sequências C00–C13 em 94 quadros individuais |
| vfx | 12 sequências de seis quadros cada |
| telegraphs | Seis geometrias em duas opacidades |
| ui | Cinco camadas independentes da barra |
| emissive | Máscaras individuais e folhas alinhadas |
| metadata | Dez registros JSON e guia de compatibilidade |
| validation | Relatório, métricas, pranchas de sequência e verificador |
| approved | Pasta reservada à aprovação humana |

A arte foi criada em resolução nativa. Use amostragem pelo vizinho mais próximo. O guia **metadata/ASSET_COMPATIBILITY_DOC_T02.md** explica os encaixes, recortes, níveis de profundidade e limites da proposta. Para repetir os testes locais, execute **python validation/verificar.py** a partir desta pasta com Pillow e NumPy disponíveis. Para conferir somente os bytes, use **sha256sum -c SHA256SUMS.txt**.
