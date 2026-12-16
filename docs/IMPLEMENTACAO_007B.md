# Implementação 007-B — integração urbana experimental

## Recuperação e escopo

Referência: commit e3f283a. A entrada artística havia deixado de carregar porque o adaptador exigia 12 tilesets antes de o mapa declará-los. O contrato reconhece os conjuntos exatos de seis e de 12 referências autorizadas, sem fallback silencioso ou aceitação arbitrária. A comparação histórica integral dos metadados de structures foi restaurada e possui testes negativos.

## Recursos e composição

Foram incorporados seis pares PNG/TSJ: lumen_openings_04, lumen_roofs_05, lumen_building_extras_06, lumen_urban_props_07a, lumen_urban_equipment_07b e lumen_urban_tall_07c. Os cinco primeiros usam tiles 32 × 32; o último usa imagens 32 × 64, sem modificar a grade física. São 80 índices novos cadastrados e 65 tipos diretamente utilizados, além de variantes de estado. Foram colocadas 173 ocorrências: 17 aberturas, 113 coberturas, 11 complementos, 16 objetos 07a, 10 equipamentos 07b e seis objetos altos 07c.

Seis construções agrupadas ocupam células já bloqueadas: oficina, residência, mercado, eletrônica, subestação e armazém. Há 32 objetos urbanos. Os 42 objetos anteriores permanecem iguais e o mapa passa a ter 80 entidades. O terreno e foreground anteriores foram preservados; Collision foi comparada célula a célula com e3f283a: 2.816 iguais, 1.709 livres e 1.107 bloqueadas. O mapa oficial e os originais em art/ não foram alterados.

## Contrato técnico

Construções são objetos retangulares com preset LUM-BLD-01 a LUM-BLD-06. O adaptador valida geometria, materiais, sobreposição e células bloqueadas. Telhados, fachadas e aberturas são desenhados em conjunto na profundidade do prédio. Objetos urbanos são objetos Tiled com GID estritamente autorizado de 07a, 07b ou 07c, tamanho e âncora validados. O Y-sorting usa a base e o culling considera a extensão visual, inclusive sprites altos. Objetos sólidos exigem base bloqueada; somente os tipos decorativos expressamente autorizados podem ocupar células livres.

A propriedade state seleciona variantes on/off disponíveis; não representa iluminação dinâmica. Correções pontuais de pixels usam atlas autorizados e só são aplicadas quando o tile correspondente permanece na posição esperada. A edição no Tiled deve respeitar a geometria e o catálogo validados; sprites altos não são aceitos como tiles comuns de camadas 32 × 32. A placa da oficina é desenhada pelo jogo. Chaves dos saves e regras físicas existentes foram mantidas.

## Evidências e verificações

- A auditoria dos pacotes T04 a T07 conferiu respectivamente 28, 34, 99 e 69 hashes documentados; recursos nativos e atlas foram decodificados. Algumas prévias são RGB; os recursos nativos examinados são RGBA. Os tiles individuais foram comparados com os seis atlas, incluindo os oito complementos T06.
- A regressão JavaScript após os ajustes do renderizador executou 156 testes, todos aprovados; mensagens de falha controlada e save inválido são exercitadas pelos próprios testes. A verificação de sintaxe de game.js passou.
- Em Chrome real, antes dos últimos ajustes pontuais dos pixels dos estados, passaram 91 verificações oficiais, seis de imagens e seis de atlas artísticos; a campanha experimental e o ensaio de edição Tiled passaram, incluindo 833 quadros de caminhada. Saves isolados e falha controlada de carregamento foram exercitados. São execuções distintas, anteriores aos últimos ajustes visuais.
- Duas exportações reais pelo Tiled mantiveram os 12 tilesets, as 80 entidades, as camadas e as 2.816 células físicas na comparação normalizada. A edição em cópia temporária de estado e abertura foi exportada e lida pelo jogo. Evidências temporárias: %TEMP%/blackout-007b-final-c3a6891153d4476eb8c1ab829a548327.
- Capturas reais antes/depois do Canvas: %TEMP%/blackout-007b-delivery-yekwpD/; adicionais: %TEMP%/blackout-007b-current-yX5XF7/. Elas precedem os últimos ajustes pontuais dos estados. As posições são controladas para inspeção e não demonstram, isoladamente, um trajeto jogável até cada ponto.
- Medição preliminar em Chrome instrumentado: antes 2,973 ms e 597 chamadas de desenho; depois 3,132 ms e 692 chamadas. Não representa medição em dispositivos reais nem garante desempenho futuro; PERF-001 continua aberto.

## Pendências e limites

A suíte Python e os scripts dependentes dela não foram executados neste ambiente: a ferramenta de configuração Python apresentou indisponibilidade. As exportações Tiled e comparações descritas foram verificações independentes, não substituindo essas suítes. Permanecem pendentes a inspeção manual da interface do Tiled e a aprovação visual e de gameplay pelo desenvolvedor, inclusive passagem atrás das fachadas quando a física permitir. A 008 não foi iniciada. Nenhum commit ou push foi realizado.

Comando externo, a partir da raiz, usando o ambiente virtual existente:

```powershell
.\.venv\Scripts\python.exe -X utf8 -B -m unittest discover -s tests -p "test_*.py"
```

## Revisão posterior — escopo e diagnóstico (não encerrada)

A regra anterior de `AGENTS.md`, linha 7, dizia: “O único cenário editável é `assets/world/lumen.tmj`”. Aplicava-se a todo o repositório. O `git blame` atribui sua introdução ao commit `b5e28a4`, anterior à criação do mapa experimental em 005-F2 e à composição 005-F3 (`bccd5e1`). A 005-F4 passou a carregar o mapa experimental separadamente; o oficial permaneceu estável. A instrução não foi atualizada na época. Por orientação do desenvolvedor nesta revisão, `AGENTS.md` foi regularizado para distinguir o oficial do experimental, preservar a física e exigir validações próprias. Os documentos históricos não foram reescritos.

A inspeção posterior confirmou que a composição 007-B existente não resolve integralmente a revisão de level design: as seis construções ocupam a faixa norte e os 32 objetos urbanos estão principalmente em fileiras sobre grandes blocos tecnológicos. A captura real de nova partida mostra a oficina, mas também as fachadas provisórias e blocos repetidos. O culling para os novos objetos considera suas dimensões, com teste automatizado de borda; isso não comprova visibilidade nem passagem em gameplay em cada local. Os prédios agrupam estruturas e detalhes por profundidade; as células bloqueadas limitam a passagem por trás deles. Não foi verificado em gameplay o contorno de todos os objetos. O letreiro da oficina é desenhado pela engine e os objetos históricos procedurais permanecem.

Posições em células Tiled, com origem no canto superior esquerdo; medidas em largura × altura:

| Entidade | Uso previsto | Canto superior esquerdo | Tamanho |
| --- | --- | --- | --- |
| building_01 | oficina | (2, 3) | 6 × 5 |
| building_02 | residência | (23, 5) | 4 × 4 |
| building_03 | mercado | (28, 5) | 5 × 4 |
| building_04 | eletrônica | (33, 5) | 4 × 4 |
| building_05 | subestação | (44, 5) | 5 × 4 |
| building_06 | armazém | (50, 4) | 6 × 5 |

Uma busca em grade, com partida na célula (10, 12), encontrou 876 células acessíveis com portão fechado e 1.710 com a célula do portão aberta. Ela encontrou células próximas à fachada dos quatro primeiros prédios antes da abertura e dos seis após a abertura. Isso é uma aproximação pela máscara, não uma demonstração do movimento com as dimensões do personagem. Para explorá-los, avance ao leste pela região norte; residência, mercado e eletrônica ficam na faixa superior. Após abrir o portão durante a campanha, continue a leste para a subestação e o armazém. O ensaio de campanha caminhou até os objetivos normais, mas não percorreu individualmente todas as fachadas.

A [prévia integral](007b-revisao/mapa-referencia.png) é uma composição estática das camadas e dos GIDs urbanos, com contornos e rótulos. Ela não é captura do jogo: não inclui personagens, objetos procedurais, estados dinâmicos, patches de pixels, culling ou ordenação de profundidade. As capturas reais desta revisão incluem [nova partida](007b-revisao/nova-partida.png), [exploração](007b-revisao/exploracao.png) e [portão aberto](007b-revisao/portao-aberto.png); não demonstram todas as regiões solicitadas.

O validador experimental passou com 2.816 células, 1.709 livres e 1.107 bloqueadas. O script de round trip experimental executou duas exportações Tiled e comparação normalizada sem divergências, preservando hashes de origem. A campanha experimental no Chrome real passou 7/7 verificações, com 833 quadros, na versão atual do mapa; houve aviso WinError 10053 em style.css sem reprovação. Na verificação imediatamente anterior, passaram 156 testes JavaScript e 40 Python; o caso negativo dos metadados de `structures` está incluído na suíte JavaScript. O oficial e a fixture histórica não foram alterados.

Nenhuma alteração de composição ou física foi realizada nesta revisão. Permanecem pendentes redistribuição e composição dos bairros, redução efetiva dos blocos, avaliação jogável dos seis prédios, capturas específicas dos locais e de profundidade, e aprovação estética do desenvolvedor. A 007-B não está encerrada. A proposta de alterar a máscara física só deve ser formulada após verificar em jogo quais acessos e composições não podem ser resolvidos com a máscara atual.

## 007-B.1 — reformulação urbana

Na etapa seguinte o mapa artístico foi efetivamente editado: 15 construções modulares foram montadas com os atlas já integrados, mantendo as seis especiais e seus identificadores. As fachadas, aberturas e coberturas ocupam 302 células anteriormente exibidas como blocos históricos; os tiles subjacentes foram preservados em terrain e continuam cobertos pelas novas estruturas. Os 32 objetos urbanos existentes foram reposicionados, sem alterações nos 42 objetos históricos anteriores. Não houve edição do mapa oficial, legado ou Collision. Após a inspeção da primeira prévia, cinco equipamentos que apareciam sobre o canal foram movidos para células sólidas fora dele.

As construções especiais permanecem nas coordenadas da tabela anterior. As novas posições, em células Tiled e identificadas no mapa estático, são: `district_01` (9,3), `02` (13,3), `03` (2,20), `04` (6,20), `05` (10,20), `06` (2,26), `07` (6,26), `08` (43,23), `09` (48,23), `10` (53,22), `11` (2,37), `12` (8,38), `13` (14,38), `14` (23,37), `15` (29,38). As novas construções reutilizam modelos existentes; há repetição visual e ainda existem blocos provisórios entre e atrás dos edifícios. Não foi feita substituição de entidades procedurais.

O ensaio instrumentado em Chrome percorreu a pé, com as teclas normais e portão aberto durante a campanha, os pontos de observação (5,10), (24,10), (30,10), (33,10), (46,10), (53,10), (13,30) e (38,25), retornando a (45,30). As capturas `oficina`, `residencia`, `mercado`, `eletronica`, `subestacao`, `armazem`, `espaco-publico` e `mobiliario` correspondem a esses pontos, respectivamente. A rota visita as proximidades, não prova que cada fachada possa ser acessada por trás; Collision continua limitando essa passagem. O ensaio verifica colisão do personagem a cada passo e concluiu 7/7 verificações. O teste de campanha independente também passou em 833 quadros. Houve aviso WinError 10053 em style.css, sem reprovação.

As capturas reais finais e a comparação de nova partida estão em `%TEMP%/blackout-007b1-final-a36bc5ad046f4a59a1b7f4feb12f0d38/`; `mapa-estatico.png` nesse diretório é uma composição de referência das camadas, não renderização do jogo: não inclui sprites procedurais, estados, patches ou Y-sorting. `comparacao-inicio.png` combina a captura anterior 007-B com a captura final 007-B.1. A prévia estática permite identificar os prédios, mas não substitui a inspeção em gameplay. A captura denominada `mobiliario` mostra a região do ponto de rota e não valida individualmente os 32 objetos. Não foi produzida uma sequência comparativa específica de oclusão anterior/posterior para todos os objetos.

Na versão final passaram o validador experimental, 156 testes JavaScript e 40 Python, e duas exportações reais Tiled sem divergências normalizadas. A comparação direta com a cópia anterior encontrou zero divergências nas 2.816 células de Collision, com 1.709 livres e 1.107 bloqueadas. Os testes dos metadados de `structures`, culling e profundidade permanecem ativos. Os 12 tilesets foram mantidos e nenhum validador foi afrouxado. `tools/compose-007b1.py` registra a montagem inicial e recusa segunda aplicação; `tools/place-007b1-urban.py` registra as posições; `tools/render-007b1.py` produz a prévia com Pillow; o ensaio de percurso está em `tests/rehearse_007b1_exploration.py`.

A aprovação estética é do desenvolvedor. Permanecem limitações de repetição dos modelos, blocos históricos visíveis, objetos procedurais e falta de demonstração específica de oclusão em todas as fachadas. O mapa não deve ser considerado artisticamente aprovado apenas pelos testes; 007-C e 008 não foram iniciadas.
