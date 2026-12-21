# BLACKOUT — LUM-PRO-C01 v1.0

Complementos de produção artística para a implementação 012: **A Rua que Desapareceu**.
Candidato técnico sujeito à aprovação do diretor; nenhum recurso anterior foi substituído.

## Inventário

| Família | Conteúdo | Dimensões |
|---|---|---|
| Dispositivo | 6 sprites e atlas 3×2 | 32×32 / 96×64 |
| Ativação | 8 frames e atlas 8×1 | 32×32 / 256×32 |
| Cena da vela | 3 sprites de fachada cinematográfica separada | 128×256 |
| Emissividade | 31 máscaras individuais + 4 atlas de máscara | iguais às bases |
| Metadados | 5 JSONs de registro, animações, âncoras, emissividade e emissores | — |
| Pré-visualizações | 6 PNGs de demonstração/referência + 1 GIF | nearest neighbor para sprites |

## Uso proposto

- `atlas/`: PNGs RGBA nativos, células regulares, zero margem/espaçamento. `sprites/` e `frames/`: recortes idênticos aos atlas, mais três fachadas independentes. Não tratar a fachada cinematográfica como tileset ou substituição de district_03.
- Dispositivo: âncora de apoio [16,27]. Usar o estado e a animação indicados nos JSONs. O percurso de ativação é único, duração sugerida de 1.320 ms, marcador de PEM no frame 03; o efeito expansivo existente é externo. Não interpretar estados como novas regras de gameplay.
- `emissive/`: branco neutro com alfa de cobertura. Composição aditiva e cor/intensidade controladas pelo motor; núcleo e indicadores separados, máscaras inativas vazias por intenção. Para a fachada energizada, máscara geral de janelas ou máscara da janela-alvo (subconjunto). Chama da vela em máscara autônoma, copiada pixel a pixel da vela T13.
- `metadata/`: coordenadas locais em pixels com origem superior esquerda; recortes xywh, bboxes xyxy exclusivos. Sem GIDs globais. A âncora da fachada é apenas de enquadramento, não física.
- `previews/`: pranchas ampliadas, GIF, demonstração de impacto (montagem com recursos T14) e referências. Não usar estas imagens como assets de runtime.
- `validation/`: relatório e resultados dos testes executados. `approved/`: vazia até aprovação humana.

## Cena da vela

O plano de níveis consultado identifica `district_03` (LUM-BLD-02), referência da âncora `vela_terceiro_andar`. A composição separada mantém o roof e faixa térrea originais e acrescenta dois andares visuais para a cena. A janela-alvo é a direita do terceiro andar. A vela original LUM-T13 é incorporada sem redimensionamento, parcialmente ocluída pelo peitoril. Todas as versões usam a mesma arquitetura. Não há escurecimento global permanente.

Veja `validation/VALIDACAO_PRO_C01.md` para identificação das fontes, limitações e verificações. Nenhum teste de integração no motor, Tiled ou Canvas foi realizado.
