# Planta da revisão 010 — Rua 9 aprovada e interiores

Decisão do diretor: conservar a planta e a composição externa aprovadas na 009, integrando os interiores aprovados da 010. A proposta anterior de exterior 72 × 50 foi rejeitada e deixou de ser a planta desta implementação.

## Exterior

Referência: `assets/world/lumen_artistic.tmj`; cópia da revisão: `assets/world/rua9_review_010.tmj`, 64 × 44, grade 32 pixels. Zero alterações de geometria ou Collision. A única alteração gráfica autorizada é a posição/orientação das faixas de pedestre na camada Details, sobre asfalto livre nas aproximações dos cruzamentos; ver o plano exato em `assets/world/definitive/crosswalks.json`. Preservados os 23 edifícios, as ruas e cruzamentos, as fachadas e telhados, a sinalização comercial, becos, vegetação, infraestrutura industrial e todos os dispositivos/inimigos da campanha.

| Área | Função preservada e evolução localizada |
| --- | --- |
| Residencial/oeste | Construções aprovadas, vegetação, circulação inicial e acesso à oficina |
| Comercial/norte | Placas e vitrines aprovadas; conexões com mercado, eletrônicos e residência |
| Central | Cruzamentos, encontros de campanha e circulação; sem novos muros de preenchimento |
| Industrial/leste | Portão, puzzle energético, equipamentos, inimigos, Registro 19-A e acesso original às Docas; conexão com depósito |

## Conexões autoradas no Tiled

O overlay `rua9_connections_010.tmj` acrescenta interações sem editar o TMJ exterior. Coordenadas são células a partir de zero. Cada retorno fica em célula livre e não dispara uma nova troca automaticamente.

| Ambiente | Porta exterior | Retorno | Chegada interior | Dimensões internas |
| --- | --- | --- | --- | --- |
| Oficina de Matteo | 4,9 | 4,10 | 14,20 | 30 × 22 |
| Mercado | 28,9 | 28,10 | 8,12 | 18 × 14 |
| Eletrônicos | 33,9 | 33,10 | 8,12 | 18 × 14 |
| Residência experimental | 24,9 | 24,10 | 10,13 | 21 × 15 |
| Depósito | 52,9 | 52,10 | 10,14 | 22 × 16 |

Não há necessidade de modificar a planta urbana para esses acessos. A oficina usa a calçada livre diante do degrau já bloqueado. A residência é a demonstração da 009, sem atribuição canônica a Matteo e Bruny.

## Oficina e prólogo futuro

O interior aprovado conserva programação/eletrônica ao norte e oeste, montagem robótica a oeste/sul, manutenção de Íon a leste, armazenamento nas bordas e circulação central. Humanoides e droide permanecem desligados. Os móveis, suas ocupações e âncoras não foram refeitos.

A janela exterior da oficina está referenciada em 176,240, voltada ao sul, para `district_03`. O ponto da vela fica em 144,752 com `floor: 3`, inativo. A representação explícita do terceiro andar e o enquadramento narrativo ainda exigem tratamento autorizado; a revisão não modifica a fachada aprovada para simular esse resultado. O impacto fica reservado em 192,144. As âncoras internas de janela, impacto, drone, tutorial e Íon continuam preparadas, sem executar acontecimentos da 012.

## Continuidade

Energia compartilhada, portão e campanha originais. Interiores mantêm seus estados locais; retorno preserva inimigos derrotados, itens e dispositivos. Namespace `blackout_rua9_010_revision_v1`, sem importar coordenadas do exterior rejeitado ou apagar salvamentos anteriores.

Ver [relatório consolidado](IMPLEMENTACAO_010.md) para integridade, limites, comparações do Canvas e regressão. A integração revisada aguarda avaliação manual.
