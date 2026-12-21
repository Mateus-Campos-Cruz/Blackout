# BLACKOUT — LUM-T13
## Residential Interiors v1.0 | Lúmen

Pacote artístico raster modular candidato à aprovação. Produzido para a implementação 009 e a futura integração com múltiplos mapas, profundidade e iluminação dinâmica 008. Nenhum código ou mapa do BLACKOUT foi modificado, nenhum recurso anterior substituído. Não é a planta canônica da residência de Matteo e Bruny.

## Inventário

| Família | Atlas | Grade | Célula | Recursos |
|---|---|---:|---:|---:|
| A — Pisos residenciais | lumen_interior_floors_13a.png | 4×4 | 32×32 | 16 |
| B — Paredes internas | lumen_interior_walls_13b.png | 8×4 | 32×32 | 32 |
| C — Portas | lumen_interior_doors_13c.png | 4×3 | 32×64 | 12 |
| D — Mobiliário | lumen_interior_furniture_13d.png | 4×4 | 64×64 | 16 |
| E — Cozinha e banheiro | lumen_interior_utilities_13e.png | 4×4 | 64×64 | 16 |
| F — Objetos pessoais | lumen_interior_personal_props_13f.png | 6×4 | 32×32 | 24 |
| G — Tecnologia doméstica | lumen_interior_technology_13g.png | 4×4 | 32×32 | 16 |
| | **Total** | | | **132** |

15 máscaras emissivas adicionais (13 de G + 2 de F), dois atlas auxiliares de emissão. Todos os recursos são PNG RGBA em resolução nativa, com alfa binário (pisos intencionalmente opacos), margem e espaçamento zero. Sem índices ou texto nos atlas de runtime. Os recursos são separados e reutilizáveis.

## Estrutura

- `atlas/`: sete atlas principais.
- `originals/`: sete masters raster lossless nativos (idênticos aos atlas); não são arte conceitual ampliada.
- `tiles/A` e `tiles/B`: 48 PNGs individuais de piso e parede.
- `sprites/C` a `sprites/G`: 84 PNGs individuais de portas, móveis, utilidades, props e tecnologia.
- `emissive/`: 15 máscaras individuais + dois atlas de emissão, mesmas células/registro do sprite-fonte.
- `metadata/`: seis JSONs de integração e guia de composição com a tabela de modularidade definitiva.
- `previews/`: prévias nearest neighbor, cinco demonstrações (seis estados de cena nativos), pranchas de atlas/emissividade e testes visuais de pisos, rede de paredes e portas/batentes.
- `validation/`: relatório, dados quantitativos, rastreabilidade de fontes, composições e verificador independente.
- `approved/`: permanece vazia até aprovação do diretor.

## Integração sugerida

Leia `metadata/ROOM_COMPOSITION_GUIDE_LUM_T13.md`. IDs locais não são GIDs globais. Âncoras, áreas de suporte, largura/altura visual e ordenação constam nos JSONs. Colisões não foram geradas. Para portas, reservar o vão de 32 px em uma célula lógica; a parte inferior da textura 32×64 corresponde a essa célula. Batentes ficam nos tiles de parede adjacentes. Fases e passagem física são responsabilidade do motor. Não aplicar iluminação permanente aos recursos-base.

Os 37 RGB visíveis do T13 estão exatamente contidos nas 213 cores amostradas dos atlas anteriores T01–T12. As fontes anteriores foram referenciadas pela paleta, mas nenhuma imagem anterior foi copiada nas demonstrações. Os sete atlas e máscaras são novos recursos produzidos no pacote.

## Validação reproduzível

A partir da raiz LUM-T13:

```sh
sha256sum -c SHA256SUMS.txt
python validation/verify_package.py --sha
```

O verificador requer Python 3, Pillow e NumPy. Para repetir a comparação de paleta e integridade das referências, forneça os ZIPs T01–T11 (incluindo T02-C01) e o ZIP T12:

```sh
python validation/verify_package.py --sha --references /pasta/referencias --t12 /pasta/BLACKOUT_LUM-T12_v1.0.zip
```

O relatório `validation/VALIDACAO_LUM_T13.md` documenta o que foi realmente verificado. O modo `--write-results` atualiza o JSON de resultado; recalcule hashes se optar por escrever novamente. As referências externas não foram incluídas no pacote.

**Estado:** recursos e validações offline concluídos. Aguardando aprovação artística e testes do motor, Tiled/Canvas e integração experimental 009.
