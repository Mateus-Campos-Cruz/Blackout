# BLACKOUT — LUM-T12
## Lighting & Atmospheric VFX v1.0 | Lúmen / Rua 9

Pacote de produção raster **candidato à aprovação artística**, destinado à integração experimental 008. Nenhum código, mapa, atlas anterior, colisão ou personagem foi modificado. Os recursos novos são independentes da iluminação global. `approved/` permanece vazia.

### 1. Inventário

| Família | Atlas PNG RGBA | Grade | Célula | Recursos |
|---|---|---:|---:|---:|
| A — Máscaras de luz | lumen_light_masks_12a.png | 4 × 2 | 128 × 128 | 8 |
| B — Emissividade | lumen_emissive_12b.png | 4 × 4 | 32 × 32 | 16 |
| C — Animações de luz | lumen_light_animations_12c.png | 6 × 4 | 32 × 32 | 24 frames |
| D — Atmosfera | lumen_atmosphere_12d.png | 6 × 8 | 32 × 32 | 48 frames |
| E — Reflexos | lumen_reflections_12e.png | 4 × 2 | 32 × 32 | 8 |

**Total:** cinco atlas, 32 overlays estáticos, 72 frames (12 animações × 6), 104 imagens individuais. Índices locais zero-based em ordem de leitura. Todos os atlas têm margem e espaçamento zero. Os PNGs de `originals/` são masters raster lossless nas dimensões nativas; não são imagens conceituais nem versões ampliadas.

### 2. Diretórios

- `atlas/`: arquivos de runtime (cinco).
- `tiles/A`, `tiles/B`, `tiles/E`: recortes estáticos, um PNG por recurso.
- `frames/C`, `frames/D`: recortes de animação, linha = animação, coluna = frame.
- `originals/`: masters raster 1:1 e sem reamostragem.
- `metadata/`: seis JSONs para futura implementação.
- `previews/`: atlas ampliados por nearest neighbor, 12 GIFs com tempos reais, prancha de correspondência B, quatro composições e comparação visual de estados.
- `validation/`: relatório, dados quantitativos, proveniência das referências, rastreabilidade das demonstrações e verificador independente.
- `approved/`: reservada ao diretor do projeto (vazia).

### 3. Contrato de integração proposto (não implementado)

1. Ler `TILE_REGISTRY_LUM_T12.json`; usar somente índices locais e retângulos XYWH com origem superior esquerda. Coordenadas em pixels da imagem, não GIDs. Configurar filtragem nearest, RGBA com alfa direto (straight).
2. Família A: RGB branco neutro, alfa = perfil de intensidade. Aplicar cor e intensidade em uma etapa de iluminação local; escalar pelo raio artístico sugerido. A-05 é um facho apontando para sul, âncora (64,12), rotacionável pelo motor; os demais têm âncora (64,64).
3. Família B: usar como superfície emissiva do sprite-pai, preservando o deslocamento de `source_crop_xyxy`. A- e B- são famílias separadas: o halo não é a própria superfície emissiva. Não substituir máscaras maiores do T06/T07/T08/T11. Se necessário, renderizar a superfície em buffer emissivo e adicionar halo em buffer separado, evitando dupla emissão.
4. B-00 a B-07 e B-10 a B-14 têm correspondências exatas verificadas; B-01 é um recorte parcial deliberado. B-08 (tubo), B-09 (grade) e B-15 (standby) são acentos novos examinado contra a geometria real, não máscaras emissivas antigas. B-15 tem intensidade de halo zero por padrão: não confundir standby com falta total de energia. Para apagão real, desabilitar emissão/halo; emergência pode usar alimentação independente.
5. Família C: substituir temporariamente a superfície B respectiva (não somar a duas cópias dela). Geometria preservada; variar opacidade por frame. ENERGY-SURGE tem repetição única e devolve ao overlay base quando termina, desde que energizado.
6. Família D: partículas, fumaça e vapor por alfa normal, localizados, sem colisão. Vapor e fumaça ancorados junto à origem; água/ondulação no chão. Eventos pontuais só iniciam quando solicitados, com ocultação ao final. Dispersar fases das animações em instâncias repetidas.
7. Família E: RGB branco neutro, alfa quebrado em grupos de pixels. Modular cor e intensidade, recortar pelo material do chão e reservar para piso molhado/metal/poças. Renderizar antes dos objetos.
8. Separar passes de chão, reflexo, água, objetos ordenados por Y, emissividade vinculada ao pai, VFX e buffer de iluminação. Não afetar HUD. Testar oclusão/sort order na implementação 008.

Os valores nos JSONs são sugestões artísticas não vinculantes. Raio nominal em pixels do mundo; intensidade normalizada. As cores e estados não substituem regras da narrativa/gameplay.

### 4. Demonstrações

`previews/demonstrations/`: três cenas nativas de 384×320 e uma comparação da mesma cena comercial, com a mesma geometria e ambiente, estados de energia alternados. As versões ampliadas são nearest neighbor. As composições foram feitas offline usando exclusivamente assets reais dos pacotes anteriores e os recursos T12 entregues; não são prints de jogo, não reproduzem o mapa oficial da Rua 9 e não equivalem a uma integração real. As fontes, posições, tintas e instâncias são rastreáveis em `validation/DEMONSTRATION_SOURCES.json`.

### 5. Verificação

Após extrair, na raiz LUM-T12:

```sh
sha256sum -c SHA256SUMS.txt
python validation/verify_package.py --sha
```

Para repetir a comparação contra os pacotes originais, disponibilize os 12 ZIPs de referência (T01–T11 e T02-C01) em um diretório:

```sh
python validation/verify_package.py --sha --references /caminho/dos/zips
```

O verificador requer Python 3, Pillow e NumPy. Ele não altera os arquivos sem a opção explícita `--write-results` (usá-la exige recalcular os hashes). Referências externas não foram incluídas no pacote; o histórico de comparação consta em JSON. Consulte `validation/VALIDACAO_LUM_T12.md` para resultados e pendências.

### 6. Estado de entrega

Produção e validação de arquivos concluídas. Aguardando aprovação artística e integração experimental 008. Não homologado no Tiled, Canvas ou motor de jogo.
