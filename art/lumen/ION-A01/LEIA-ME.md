# BLACKOUT · ION-A01 — Íon
## Directional Flight, Animation & Companion System · v1.0

**Estado:** produção artística candidata à aprovação humana; integração ainda não executada.

Este pacote desenvolve a animação direcional do falcão robótico existente. A imagem frontal do recurso em uso foi preservada, inclusive seus pixels visíveis. As vistas complementares foram construídas a partir da prancha original e das peças nativas, com poses, articulações e adaptações documentadas. O norte mostra a parte posterior da cabeça e da armadura, sem os olhos frontais.

## Inventário

| Família | Sequências | Quadros corporais |
|---|---:|---:|
| A — Hover | 8 | 64 |
| B — Flight | 8 | 64 |
| C — Turning & Maneuvers | 45 | 232 |
| D — Laser | 8 | 64 |
| E — Interaction | 14 | 74 |
| F — Energy & Reaction | 64 | 384 |
| **Total** | **147** | **882** |

Além dos 882 quadros corporais, há 42 quadros de VFX em sete sequências e três referências raster de segmento do feixe. São 927 recursos individuais indexados, 27 atlas (19 corporais, oito de VFX/segmentos), 216 atlas de máscaras (sete canais + união para cada atlas-base) e 927 máscaras de união individuais. Há sete metadados JSON de integração, um guia de compatibilidade, oito demonstrações estáticas, sete prévias animadas WebP e uma prancha principal. Os 24 PNGs originais de Íon e os dois anexos de referência são conservados em originals/.

## Uso

- Arte corporal: células de 96 × 80 px, RGBA, âncora (48,40), sem redimensionar. A célula é maior que o PNG legado de 72 × 58 por segurança de recorte, não por aumento integral do personagem.
- Ordem direcional: N, NE, E, SE, S, SW, W, NW. Os atlas principais `ion_hover_8dir.png`, `ion_flight_8dir.png` e `ion_laser_8dir.png` têm 768 × 640 px, oito linhas e oito colunas.
- Use `metadata/ION_SPRITE_REGISTRY.json` para localizar o quadro e `ION_ANIMATION_REGISTRY.json` para sua duração. Os recortes são [x,y,w,h] e os índices são locais, base zero.
- Consulte `metadata/ION_ASSET_COMPATIBILITY.md` para o posicionamento no Canvas, direção, âncoras, máscaras e reprodução do laser já existente.
- O feixe permanece separado do corpo. Use o traço procedural existente; os segmentos raster são opcionais. Nenhuma regra de dano, alvo, duração da habilidade ou IA do companheiro foi alterada.
- VFX são independentes do corpo, do terminal e do mapa. Não some a máscara de união com suas máscaras de componentes.
- Pré-visualizações ampliadas exclusivamente para inspeção; não usar como texturas de produção.
- O estado de desativação exclui emissividade; os quadros finais podem ser mantidos até a reativação pelo motor.

## Pastas

- originals/ — referências originais, poses-mestre, auditoria dos recortes e fontes de demonstração.
- atlas/ — texturas regulares de runtime.
- sprites/ — quadros corporais individuais.
- vfx/ — efeitos locais, segmentos e especificação visual do feixe legado.
- emissive/ — máscaras RGBA por canal e por união, recortes correspondentes.
- metadata/ — sete registros JSON e guia de integração.
- previews/ — oito demonstrações, sete WebPs animados, prancha de direção visual.
- validation/ — relatório, métricas e verificador portátil.
- approved/ — vazio, reservado ao diretor do projeto.

## Validação local

A partir do diretório ION-A01, com Python 3, Pillow e NumPy instalados:

```sh
python validation/verificar.py
sha256sum -c SHA256SUMS.txt
```

O manifesto exclui somente ele próprio. Não houve edição de código, mapas, colisões, narrativa, personagens humanos nem recursos anteriores do BLACKOUT. Nenhum teste de execução em Tiled/Canvas foi declarado. A aprovação final é exclusivamente do diretor do projeto.
