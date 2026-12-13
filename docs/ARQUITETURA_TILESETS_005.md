# Arquitetura de múltiplos tilesets — 005-A

## 1. Resumo executivo

Este documento diagnostica o commit `300f9b2` e propõe contratos para a 005. O suporte descrito como futuro não está implementado. A proposta permite tiles de atlas diferentes na mesma camada sem usar `firstgid` como identidade permanente. A conversão será feita na carga e as células apontarão para uma tabela central normalizada. A física continuará independente.

Ambiente observado. Node.js 24.14.0, Python 3.11.9 na `.venv`, pip 24.0, setuptools 65.5.0, Tiled 1.12.2 e Chrome 158.0.8127.109. Os testes utilizam bibliotecas padrão, Node e ferramentas já instaladas, sem pacote adicional do projeto. As pastas existentes de assets incluem `world`, `sprites` e `atlases`. Os atlas de personagens e inimigos existentes não foram inspecionados como arte final de cenário.

A referência foi executada nesta etapa. Passaram 66 testes Node, 33 Python e 83 Chrome, total de 182, zero falhas e zero bloqueios. Passaram também oito verificações de inicialização, integração Tiled, migração histórica e exportação e reimportação multicamadas. O teste de mapa ampliado confirmou 2.816 células e a campanha restaurou o save v1.

## 2. Arquitetura atual

O oficial é `assets/world/lumen.tmj`, ortogonal finito de 64 × 44 células de 32 × 32. Contém `terrain` e `Collision`. O adaptador aceita as camadas opcionais `details`, `structures` e `foreground`. As quatro camadas gráficas compartilham o único atlas visual. `map.tiles` é a mesma matriz de terreno em `map.graphicLayers`. `map.collision` é uma máscara booleana separada. O legado é carregado explicitamente e fornece metadados do gameplay.

## 3. Inventário dos tilesets existentes

| Arquivo | Papel | Firstgid no oficial | Tiles / colunas | Tile | Imagem real | Margem / espaçamento |
| --- | --- | ---: | --- | --- | --- | --- |
| `lumen.tsj` | Gráfico `lumen` | 1 | 14 / 14 | 32 × 32 | `tileset.png`, 448 × 32 | 0 / 0 |
| `collision.tsj` | Lógico `collision` | 15 | 1 / 1 | 32 × 32 | `collision.png`, 32 × 32 | 0 / 0 |

Os tamanhos de imagem foram lidos dos cabeçalhos PNG locais. Ambos os TSJ referenciam suas imagens por caminhos relativos. O oficial tem propriedade `blackoutLegacy` com `lumen_map.json`. A referência histórica `tests/fixtures/lumen_terrain.tmj` usa apenas `lumen.tsj` com firstgid 1. O legado JSON tem 64 × 44 e índices locais, sem tabela Tiled de tilesets. Os TSJ atuais não declaram margem ou espaçamento diferentes de zero.

O adaptador aceita o tileset visual externo autorizado ou a forma visual incorporada com a imagem esperada. Exige o tileset lógico externo específico, um atlas de 14 peças em uma linha e um lógico de uma peça. Rejeita margens, espaçamento, transformações e configurações de tile não suportadas. Essas são restrições de runtime, não uma lista completa de recursos do editor Tiled.

## 4. Diagnóstico do carregamento

`BlackoutMaps.load()` chama `loadWorld` com o contrato físico obrigatório e solicita `lumen.tmj`. `loadTerrain()` seleciona explicitamente a referência de uma camada. `load('legacy')` carrega o JSON legado e gera sua máscara de compatibilidade. `loadWorld` valida `blackoutLegacy`, carrega JSON legado, TSJ visual e TSJ lógico em paralelo e usa `convertLayers`. O visual incorporado é transformado em objeto equivalente. `read` exige resposta HTTP bem-sucedida e recusa redirecionamentos.

`resource` exige caminho relativo, mesma origem, diretório de mundo permitido e extensão esperada. Proíbe traversal, barra invertida, escape percentual, query, fragmento e esquema no caminho. `validateTileset` exige caminhos e nomes de imagens específicos. `boot` chama `loadImg` em paralelo para o atlas e sprites, armazena resultados em `assets` por URL, seleciona `tilesImage` e exige imagem visual decodificada de 448 × 32. Uma falha bloqueia o menu. Falhas individuais de sprites retornam `null`, comportamento a avaliar separadamente.

O leitor operacional valida assinatura PNG, marcador IHDR e dimensões do cabeçalho. Isso não comprova a decodificação integral de PNG. O navegador decodifica a imagem visual via `Image.onload` e verifica `naturalWidth` e `naturalHeight`. A imagem lógica é verificada pelo leitor operacional, mas não é carregada para renderização pelo jogo.

## 5. Diagnóstico do renderizador

`drawGraphicLayer` usa `tilesImage` e calcula origem `(id*32,0)`, logo pressupõe um atlas em linha. Preserva `null`, opacidade e estado Canvas. `drawWorld` fornece o recorte e a câmera e desenha camadas inferiores, elementos procedurais e `foreground`. `drawHUD` e `render` usam `map.tiles` para mapas de interface. Não existe seleção de imagem por célula.

## 6. Mapeamento das funções afetadas

| Função e localização atual | Responsabilidade e dependência | Alteração futura recomendada |
| --- | --- | --- |
| `resource`, `map-adapter.js:38` | Restringe caminhos locais | Generalizar para diretório autorizado e identidades canônicas sem enfraquecer validação |
| `inspectStructure`, 65 | Camadas, ordem e exatamente um visual mais lógico | Classificar descritores por papel, validar unicidade e faixas de todos os tilesets |
| `validateTileset`, 109 | TSJ de uma linha e imagens fixas | Validar cada atlas e seus metadados, mantendo o lógico separado |
| `decodeLayer`, 131 | Confere GID e chama conversor | Resolver faixas na carga e rejeitar lacunas, flags e papel incorreto |
| `graphicDescriptor`, 141 | Fixa `tileset: 'lumen'` | Associar células à tabela central em vez de um atlas por camada |
| `convertLayers`, 146 e `convertTiled`, 181 | Convertem IDs locais e máscara | Normalizar pares atlas/índice em cada célula, preservando contratos antigos por modo explícito |
| `read`, 186 e `loadWorld`, 200 | Fetch seguro, TSJs e legado | Carregar todos os TSJs e descrever imagens sem fallback |
| `loadImg`, `game.js:17`, `boot`, 138 | Cria imagens e inicia jogo | Registro de imagens deduplicado, validação obrigatória e erro por recurso |
| `drawGraphicLayer`, 79 | Recorte, alpha e único atlas | Resolver entrada normalizada e usar coluna e linha do atlas já carregado |
| `drawWorld`, 92 | Ordem e substituição visual do portão | Preservar ordem e identificar explicitamente o atlas da peça de substituição |
| `drawHUD`, 122 e `render`, 129 | Minimapa e ampliado por índices locais | Usar categoria semântica ou tabela por identidade de atlas e índice |
| `readMap`, `tools/read-map.js:12` | Executa adaptador e valida cabeçalhos | Transportar todos os TSJs e PNGs autorizados e expor identidades das células |
| `read_map`, `compare_full`, `tools/validate_map.py` | Ponte Node e comparação | Comparar identidade e índice normalizados, sem duplicar regras GID |

## 7. Limitações atuais

O par de referências Tiled é posicional. `inspectStructure` exige exatamente dois tilesets no oficial. `validateTileset` aceita apenas 14 colunas visuais. `graphicDescriptor` nomeia `lumen` para a camada inteira. As matrizes atuais guardam apenas números locais, insuficientes para distinguir dois atlas. `tools/read-map.js` só fornece três JSON de recurso e verifica dois PNG fixos. Os scripts exportam dois TSJ com nomes fixos.

## 8. Contrato proposto de múltiplos tilesets

Permitir um ou mais atlas gráficos PNG e exatamente um tileset lógico no oficial. Uma camada pode misturar células de qualquer atlas gráfico. As camadas mantêm nomes, ordem, dimensões, visibilidade e opacidade da 004. O lógico permanece separado, com intervalo validado e exclusivamente associado a Collision.

Cada descritor de atlas terá identidade estável, nome, caminho TSJ canônico ou identidade incorporada, caminho PNG canônico, `firstgid` daquela instância do mapa, `tilecount`, `columns`, dimensões de tile e imagem, margem e espaçamento. O registro deve verificar dimensões e faixas antes de disponibilizar o mapa. O valor `firstgid` pertence à instância de mapa e pode mudar.

## 9. Identidade dos tilesets

Proposta inicial. Um identificador estável explícito e único em catálogo controlado aponta para um caminho de TSJ canônico relativo à raiz permitida. O nome legível é metadado, não é suficiente como chave. A forma incorporada histórica recebe identidade reservada equivalente a `lumen` somente após verificar seu conteúdo e imagem. O tileset lógico usa identidade reservada distinta. Rejeitar IDs duplicados com conteúdo ou papéis conflitantes e referências canônicas duplicadas incompatíveis. Renomear ou mover um TSJ exige migração explícita do catálogo, não deve alterar silenciosamente a identidade.

## 10. Resolução de GIDs

Na carga, validar números inteiros sem flags, positivos e até `0x0fffffff`. GID zero é vazio. Resolver todos os descritores, classificá-los por identidade e papel e calcular intervalos fechados `[firstgid, firstgid + tilecount - 1]`, conferindo limite e overflow. Ordenar uma cópia por `firstgid`, independentemente da ordem de declaração. Rejeitar firstgids duplicados, faixas sobrepostas e intervalos que excedam o limite.

Para cada GID não zero, localizar o intervalo cujo início é o maior não superior ao GID e verificar também seu fim. GIDs em lacunas ou acima do último fim são inválidos. Em camadas gráficas, rejeitar o intervalo lógico. Em Collision, aceitar somente vazio ou os valores físicos autorizados pelo contrato. O lógico pode estar entre faixas gráficas. Testar primeiro e último GID de cada faixa, lacunas e firstgids alternativos. Resolver uma vez ao converter o mapa, não durante cada quadro.

## 11. Representação interna das células

Objetos por célula `{tilesetId, localId}` são claros e fáceis de inspecionar, mas multiplicam objetos em mapas grandes. Matrizes paralelas de índices de atlas e índices locais reduzem objetos, mas exigem sincronização e sentinelas coerentes. Números locais sem um registro central são ambíguos. Recomenda-se uma tabela central de tiles normalizados e matrizes com chaves dessa tabela ou `null`.

```js
// Conceito futuro, sem implementação.
world.tilesets = {
  lumen: { id: 'lumen', imageUrl: '...', columns: 14, tileWidth: 32, tileHeight: 32 },
  detalhes: { id: 'detalhes', imageUrl: '...', columns: 8, tileWidth: 32, tileHeight: 32 }
};
world.tileCatalog = [
  { tilesetId: 'lumen', localId: 0 },
  { tilesetId: 'detalhes', localId: 0 }
];
layer.cells[y][x] = null; // vazio
layer.cells[y][x] = 0;    // entrada 0 do catálogo, tile local 0 de lumen
layer.cells[y][x] = 1;    // entrada 1, tile local 0 de detalhes
```

A tabela é construída uma vez, pode compartilhar entradas entre células e ser congelada. O índice normalizado só tem significado junto ao catálogo. Preservar `null` explicitamente e nunca usar teste de falsidade para identificar vazio. O custo de indirection e memória deve ser medido. O exemplo não determina se a tabela incluirá todos os tiles declarados ou apenas os usados. Essa decisão deve manter a igualdade semântica estável por identidade e índice, e não pelo número de entrada atribuído na carga.

## 12. Compatibilidade com map.tiles

Hoje `drawWorld`, `drawHUD` e `render` dependem de índices locais de `map.tiles`. Os testes de conversão, comparação histórica, gerador, Chrome e mapas de interface também os utilizam. Manter uma projeção numérica somente para mapas que usem exclusivamente o atlas histórico. Ela não pode representar de forma segura terreno com dois atlas que tenham o mesmo índice local.

Na migração, a entrada pública de produção deve continuar rejeitando mapas multitileset até carregamento, renderização e mapas de interface serem migrados juntos. A 005-B pode disponibilizar um modo experimental explícito para testes, mantendo o caminho oficial anterior. Não produzir fallback nem projeção numérica ambígua para um terreno misto. Antes de permitir esse formato em produção, migrar todos os consumidores para a identidade normalizada ou uma projeção semântica explícita. Manter mapas legado e de uma camada em testes.

## 13. Minimapa e mapa ampliado

`drawHUD` amostra terreno e associa IDs locais 2, 3 e 4 a cores. `render` percorre as 2.816 células e associa também o ID 6. A correção DEF-004 fornece largura e altura de 7 px. Atualmente ambos usam somente `map.tiles` e marcador do jogador. Não compõem as camadas opcionais e não derivam aparência de Collision.

Proposta. Definir categoria ou cor semântica por par `(tilesetId, localId)`, usando propriedades Tiled validadas ou catálogo versionado. Uma tabela específica de `lumen` preservará exatamente as cores históricas, inclusive as diferenças entre as duas interfaces. Para tile sem categoria, usar cor neutra definida no contrato e registrar a ausência no validador. Não interpretar local ID igual de outro atlas como se fosse `lumen`. Preservar marcadores, controles e 2.816 retângulos no mapa atual. Novas camadas não entram automaticamente.

## 14. Tratamentos especiais do portão

`drawGraphicLayer` substitui a célula de terreno em (34,18) pelo índice local 0 quando `game.gateOpen`, independentemente do ID visual anterior. O portão e o interruptor são também desenhados por primitivas. A máscara dinâmica e a exceção do laser são físicas e devem permanecer no modelo atual.

No novo contrato, representar a peça de substituição explicitamente como `(lumen, 0)` ou outro recurso configurado e validado. Não atribuir 0 ao atlas encontrado na célula, pois outro atlas pode ter um tile 0 diferente. Preservar a condição por posição e estado no mapa existente. O minimapa e o ampliado conservam sua política atual baseada no terreno. Não mover objetos procedurais para tiles sem migração explícita.

## 15. Gerenciamento de imagens

Criar um registro central por identidade, com metadados e referência à imagem já carregada. Deduplicar por URL canônica quando identidades diferentes compartilham PNG, mantendo seus metadados separados. Resolver TSJs e PNGs autorizados, iniciar carregamento assíncrono e aguardar todos os recursos obrigatórios antes de liberar o jogo. Recusar HTTP, redirecionamento, decodificação ou dimensões inválidas com erro que identifique o tileset e mantenha o menu bloqueado. Não usar atlas histórico como fallback.

Dimensionar memória em função de imagens efetivamente carregadas e versões decodificadas, evitando duplicar imagens. Não estimar memória apenas pelo tamanho comprimido do PNG. Usar o navegador para confirmar decodificação real e `naturalWidth/naturalHeight`; o leitor local também verificará cabeçalho e dimensões, sem alegar que isso prova integridade integral.

## 16. Renderização de atlas

Para cada célula não nula, buscar uma entrada do catálogo e o atlas carregado, sem pesquisar intervalos GID no quadro. Para índice local `i` e `columns` positivas, `col=i % columns` e `row=Math.floor(i/columns)`. Com margem e espaçamento zero, origem é `(col*32,row*32)`. O destino continua 32 × 32 no mundo. Se margem e espaçamento forem futuramente aceitos, origem deverá incluir `margin + col*(32+spacing)` e equivalente vertical, com validação explícita.

Preservar câmera, recorte, ordem, `save/restore`, alpha e `imageSmoothingEnabled=false`. Não agrupar por atlas de modo que altere a ordem visual ou a interação com entidades. Atlas em múltiplas linhas exigem conferir se cada retângulo de origem cabe na imagem e se `tilecount` e `columns` são coerentes.

## 17. Segurança e validação

Continuar recusando esquemas e origens não autorizados, traversal, referências com query ou fragmento, escapes e recursos fora do diretório permitido. A ampliação para subdiretórios deve validar a URL final normalizada e também o caminho real local, sem seguir links para fora da raiz. O leitor deve usar uma lista de recursos derivados de TSJs validados, não abrir caminhos arbitrários vindos do mapa.

Rejeitar identidades conflitantes, recursos ausentes, TSJs e imagens inválidos, duplicidades, intervalos sobrepostos, GIDs transformados e dados corrompidos antes da inicialização. Não usar fallback visual. Limitar contagens, dimensões e tamanhos por parâmetros justificados na implementação para evitar alocação não controlada. Não reduzir proteções do navegador.

## 18. Independência física

Nenhum atlas gráfico define solidez no oficial. Collision usa seu tileset lógico e o módulo `collision.js`. Adicionar, remover ou reordenar atlas gráficos, mudar suas faixas, visibilidade ou opacidade não muda a máscara. GIDs físicos são recusados nas camadas gráficas e vice-versa. Mapas legados mantêm sua derivação histórica somente nos modos explícitos de compatibilidade.

## 19. Integração operacional

`tools/read-map.js` executa o adaptador em VM, fornece recursos por lista fixa e checa cabeçalhos de dois PNG. Deverá fornecer cada TSJ e imagem validada e retornar identidade por célula. `tools/validate_map.py` compara matrizes e metadados já normalizados. Deverá comparar pares estáveis de identidade e índice, incluindo dois atlas com mesmo índice local, independentemente de firstgid e de índices internos do catálogo.

`validate-lumen.ps1` delega ao Python. `export-lumen.ps1` escolhe entre `lumen` e `collision`. `test-integration.ps1` copia e reimporta seis nomes fixos. Na 005-E deverão descobrir recursos a partir do registro validado, exportar todos os TSJs necessários para um diretório temporário e comparar conteúdo, identidades e propriedades. O transporte deve continuar confinado. `generate-collision.js` e `rehearse_promotion.py` preservam a migração histórica e não devem recalcular máscaras de mapas artísticos. `create-multilayer-example.js` terá fixture separada para novos atlas, sem sobrescrita.

Manter operações distintas de validação individual, round trip e comparação histórica. O primeiro não exige igualdade com o legado.

## 20. Pipeline de assets

Organização proposta, sujeita à compatibilidade dos caminhos existentes. Manter `assets/world/lumen.tsj` e `tileset.png` como atlas histórico. Para novas peças, usar `assets/world/tilesets/<regiao>/<categoria>/` com PNG, TSJ e catálogo revisado de IDs locais, sem mover recursos atuais. Categorias iniciais são terrenos, detalhes, construções, coberturas e objetos ambientais.

Usar nomes estáveis, minúsculos e descritivos. Associar identidade imutável ao TSJ e manter PNG e metadados versionados juntos. Reservar IDs antigos e acrescentar peças sem reorganizar índices já usados. Alterações incompatíveis devem gerar nova identidade ou migração verificável de mapas. A referência `reference/Prancha de Desenvolvimento Ambiental Lúmen.png` está disponível localmente. Sua presença não comprova que os assets finais estejam prontos.

Entregar tiles finais de 32 × 32 px, mesmo quando compostos artisticamente com submódulos de 16 × 16. Usar PNG sem antialiasing, transparência onde necessário, perspectiva top-down ortogonal, escala coerente com personagens e identidade cyberpunk de Lúmen. Verificar visualmente a arte e o encaixe antes de integrá-la.

## 21. Desempenho

A carga de mais imagens aumenta latência e memória decodificada. Deduplicar URLs e aguardar carregamento em paralelo com limite razoável. A resolução de intervalos acontece uma vez. Por quadro, reutilizar catálogo, imagens e recorte, ignorando vazios e camadas ocultas. Medir também o custo de alternar atlas sem mudar ordem. Comparar desktop e dispositivos móveis reais antes de garantir desempenho.

As medições locais da 004-C, de 2,21 ms com uma camada e 6,81 ms com quatro preenchidas, incluem instrumentação e não garantem FPS. Não introduzir WebGL, workers, OffscreenCanvas, cache complexo ou biblioteca adicional sem evidência.

## 22. Estratégia de testes

Criar fixtures temporárias com dois ou mais atlas na mesma camada, quantidades de colunas e linhas distintas e IDs locais 0 iguais em atlas diferentes. Testar primeiro e último GID, lacunas, sobreposição, duplicidade, firstgid alternativo e lógico entre faixas. Verificar `null`, transformações, recursos ausentes ou corrompidos, dimensões e caminhos inseguros.

No Canvas, conferir imagem e retângulo de origem por pixel, câmera, visibilidade, opacidade, estado restaurado, portão e ordem. Testar categorias do minimapa e ampliado sem confundir atlas, incluindo as 2.816 células do oficial. Alterar só arte e provar física inalterada. Repetir campanha e save v1 em memória. No Tiled, exportar todos os TSJs, reimportar e comparar pares estáveis mesmo com firstgids diferentes. Adicionar testes negativos por atlas e propriedades.

Para regressão visual, comparar quadros controlados do código futuro com `game.js` do commit `300f9b2` no mesmo navegador, mantendo a referência de 004-C existente intacta. Comparar pixels e explicar qualquer mudança autorizada. Um snapshot novo deve ser claramente identificado e preservado como fixture de teste, sem substituir o histórico.

## 23. Planejamento das etapas 005-B a 005-G

| Etapa | Objetivo, escopo e arquivos prováveis | Dependências, riscos, testes e aceite |
| --- | --- | --- |
| 005-B | Resolver TSJs, faixas GID e tabela central em `map-adapter.js`, com testes do adaptador e transporte isolado. | Após 005-A. Modo experimental explícito, produção rejeita mapas mistos até os consumidores estarem prontos. Testar faixas, lógico entre atlas, segurança e formatos antigos. Aceite exige ausência de ambiguidade e física intacta. Recuperação em commit de segurança anterior. |
| 005-C | Registro de imagens e carga em `game.js`, testes de inicialização. | Depende de B. Manter atlas único oficial e falhar com recurso obrigatório ausente. Testar HTTP, decodificação, dimensões e deduplicação. Aceite exige boot antigo e isolamento de save. Criar ponto de recuperação após B. |
| 005-D | Migrar `drawGraphicLayer`, portão e consumidores de mapas de interface para catálogo e categorias. | Depende de B e C. Testar atlas na mesma camada, várias linhas, alpha, câmera e cor semântica, além de equivalência visual e campanha. Aceite exige consumidores coordenados antes de habilitar terreno misto. Criar ponto de recuperação após C. |
| 005-E | Atualizar leitor, validador Python, scripts de exportação, integração e testes Tiled. | Depende de B a D. Validar cada TSJ, transporte confinado e round trip semântico com firstgids alterados. Aceite exige comparação por identidade e índice e preservação dos comandos históricos. Criar ponto de recuperação após D. |
| 005-F | Integrar experimentalmente um primeiro atlas artístico validado em mapa temporário e documentação do pipeline. | Depende de E e de recursos efetivamente disponíveis e aprovados. Testar encaixe, escala, aparência, colisões e portão. Não alterar o oficial sem autorização própria. Aceite exige inspeção e regressões documentadas. Criar ponto de recuperação após E. |
| 005-G | Auditoria final, suítes completas, campanha, Tiled, integridade e preparação para versionamento. | Depende das etapas anteriores. Verificar legado, save v1, segurança e referências do usuário. Aceite exige resultados reais, riscos documentados e revisão de arquivos. Criar ponto de recuperação antes de publicar. |

## 24. Riscos e decisões arquiteturais

Um índice local não identifica o atlas. A posição do tileset na lista não é identidade. Firstgids podem mudar sem mudar a cena. Projeções antigas não podem ocultar atlas mistos. O gerenciador deve rejeitar falhas antes do gameplay, inclusive imagens que têm cabeçalho plausível mas não decodificam. Identidades de paths podem mudar ao mover arquivos, por isso o catálogo exige migração explícita. O tile visual especial do portão deve apontar para o atlas histórico. A ordenação fixa de `foreground` ainda pode cobrir marcadores e efeitos.

## 25. Critérios de aceitação

A 005-B deve identificar corretamente pelo menos dois atlas na mesma camada, com firstgids e ordem variáveis, rejeitar sobreposição, lacunas usadas, GIDs físicos em arte e referências inseguras, preservar `null` e ID local 0, manter os mapas históricos e a máscara, e bloquear o uso de mapas mistos na produção até os consumidores estarem preparados. Deve possuir testes efetivamente executados e um ponto de recuperação.

A 005 completa também exige carga segura de imagens, atlas em múltiplas linhas, mapas de interface por identidade, portão, pixels de regressão, campanha, save v1 e exportação e reimportação de todos os recursos, com zero regressões bloqueantes.

## 26. Fora do escopo inicial

Propõe-se aceitar inicialmente atlas PNG estáticos, TSJ externos e o visual incorporado histórico, tiles 32 × 32, mapas ortogonais finitos e margem e espaçamento zero. Coleções de imagens individuais, animação Tiled, tamanhos heterogêneos, flags de transformação, grupos, object layers e mapas infinitos permanecem rejeitados. Ferramentas de terreno automático e Wang podem ser usadas no editor para produzir tiles finais, sem exigir interpretação em runtime.

DEF-001, DEF-002 e DEF-003 permanecem abertos. DEF-004 está corrigido. VIS-001 e PERF-001 permanecem no backlog. Nenhuma alteração de código ou mapa foi realizada na 005-A.

## Implementação 005-B — contrato experimental efetivo

A seção anterior registra o diagnóstico da 005-A. Foi adicionada a entrada explícita `BlackoutMaps.convertExperimental(map, descriptors, legacy, baseUrl)`. Ela apenas converte dados fornecidos pelo código chamador. Não busca TSJs, PNGs nem faz requisições. O retorno experimental não é um mundo para o renderizador atual e não fornece `map.tiles`, evitando uma projeção numérica ambígua. As entradas públicas `load()`, `load('legacy')`, `loadTerrain()` e `convertTiled()` mantêm os formatos anteriores.

### Catálogo e validação

O catálogo interno fixo autoriza `lumen.tsj → lumen`, `tilesets/experimental_a.tsj → experimental_a` e `tilesets/experimental_b.tsj → experimental_b`. `collision.tsj` é identificado separadamente pela referência exata. Os nomes e imagens dos descritores devem coincidir com a entrada controlada. Os caminhos passam por `resource`, sem traversal, URL externa, caminho absoluto, escape percentual, query ou fragmento. O chamador controla `baseUrl`; a função não acessa a rede. Os dois atlas experimentais existem somente como descritores sintéticos de teste, não como assets oficiais.

O registro contém identidade, nome, tipo, origem, URL normalizada da imagem, firstgid, contagem, colunas, dimensões do tile e da imagem, margem, espaçamento e cópia congelada das propriedades. Cada identidade é única. São aceitos atlas de 32 × 32 com múltiplas linhas, margem e espaçamento zero. A largura deve ser `columns × 32` e a altura `ceil(tilecount / columns) × 32`. Para limitar alocações nesta etapa, cada atlas tem no máximo 4.096 tiles e 256 colunas. A decodificação efetiva dos PNGs e as dimensões naturais serão tratadas na 005-C.

A função valida todos os intervalos `[firstgid, firstgid + tilecount - 1]` antes de converter células. Aceita referências em qualquer ordem, incluindo o tileset lógico entre faixas gráficas. Rejeita firstgids inválidos ou duplicados, sobreposição, overflow acima de `0x0fffffff`, GIDs de lacunas, flags e papel incorreto. Reutiliza `inspectStructure`, `validateLayer`, `validateLegacy` e a validação estrita do tileset lógico. Collision é obrigatória nessa entrada experimental.

### Tabela e células

`tileCatalog` contém **todos os tiles gráficos declarados**, ordenados pela identidade do catálogo e depois por índice local. Cada entrada congelada é `{tilesetId, localId}`. O índice no catálogo não é identidade persistente entre mapas. As matrizes de `graphicLayers` guardam índices dessa tabela ou `null`, com nomes, ordem, dimensões, visibilidade e opacidade. Collision é uma matriz booleana congelada independente. O registro e a coleção de descritores são congelados. As matrizes gráficas são novas, e os descritores de entrada não são compartilhados com o registro.

Exemplo real verificado em `tests/multi-tilesets.test.js`. As faixas são `lumen=1–14`, `collision=15`, `experimental_a=17–32` e `experimental_b=40–55`. O catálogo tem 46 entradas, em ordem lexical das identidades. A primeira linha de `details` usa os GIDs `[1,14,17,32,40,55,0]` e produz índices normalizados `[32,45,0,15,16,31,null]`. Seus pares são:

```text
32 → {tilesetId: "lumen", localId: 0}
45 → {tilesetId: "lumen", localId: 13}
 0 → {tilesetId: "experimental_a", localId: 0}
15 → {tilesetId: "experimental_a", localId: 15}
16 → {tilesetId: "experimental_b", localId: 0}
31 → {tilesetId: "experimental_b", localId: 15}
null → célula vazia
```

Os índices locais 0 dos três atlas são distintos, e o índice normalizado 0 também é um tile válido. O teste altera firstgids e GIDs correspondentes e compara os pares de identidade e índice, não os números internos. A máscara física permanece equivalente. As camadas opcionais podem misturar atlas, manter células vazias, visibilidade e opacidade.

### Proteção e compatibilidade

A carga padrão rejeita mais de dois tilesets antes de buscar recursos ou entregar o mapa ao jogo. `experimental:true`, nome de arquivo e dados do mapa não ativam a interface experimental. No navegador real, um mapa misto entregue como `lumen.tmj` produziu:

```text
Mapa BLACKOUT: múltiplos tilesets experimentais não estão habilitados na produção.
```

A tela informou erro de carregamento e manteve início e continuação desabilitados. O leitor operacional também rejeita explicitamente a estrutura experimental. A exportação Tiled executada nesta etapa valida apenas os formatos anteriores, não é evidência de round trip dos atlas experimentais. A ampliação das ferramentas pertence à 005-E.

No oficial e nos formatos históricos, `map.tiles` continua sendo a matriz de índices locais de terrain e a mesma referência do descritor gráfico. O jogo, minimapa, mapa ampliado e portão continuam com o contrato anterior. Um único atlas histórico também pode ser interpretado pela entrada experimental, que sempre retorna a estrutura experimental normalizada.

### Testes e limites

A referência desta etapa teve 66 testes Node, 33 Python e 83 Chrome, total 182. A execução final passou com **77 Node, 33 Python e 83 Chrome**, total **193 aprovados, zero falhas e zero bloqueios**, além das oito verificações anteriores e uma rejeição complementar de mapa misto. Os 11 testes novos verificam resolução de primeiro e último tile, atlas na mesma camada, índices locais coincidentes, vazios, firstgids alterados, limite numérico, cópias, física, referências inseguras, sobreposições, lacunas, formatos inválidos e bloqueio na produção. As suítes anteriores mantiveram suas expectativas.

O Tiled 1.12.2 passou na integração oficial e no round trip multicamadas anterior, sem divergências. O Chrome preservou as comparações visuais e a correção DEF-004. A campanha terminou em 833 quadros e o save v1 foi restaurado nas fases 3 e 4. As imagens e os mapas oficiais permaneceram inalterados.

### Preparação para a 005-C

`game.js:loadImg` e `boot` ainda carregam um único atlas visual em `assets` e `tilesImage`, com validação fixa de 448 × 32. A 005-C deverá criar registro de imagens por identidade, deduplicar URLs, aguardar decodificação e conferir dimensões naturais, relatando falhas antes de liberar o menu. A 005-D deverá adaptar `drawGraphicLayer`, portão e mapas de interface ao catálogo. O formato experimental permanece bloqueado no gameplay até todos esses consumidores e suas validações estarem prontos. Não há carregamento ou desenho de múltiplos atlas nesta etapa.

## Implementação 005-C — gerenciamento das imagens

O arquivo `tileset-images.js` concentra exclusivamente as imagens de tilesets; o nome distingue esse serviço do adaptador de mapas e do carregador dos sprites. `BlackoutTilesetImages.create({baseUrl})` cria um gerenciador, cujo método assíncrono `load(descriptors)` retorna, somente após todas as imagens gráficas estarem prontas, um registro congelado com `size`, `ids` e `get(id)`. Identidade desconhecida gera erro. A entrada é a lista produzida pelo próprio adaptador: `world.imageTilesets` nos formatos anteriores ou `world.tilesets` na conversão experimental. A entrada lógica `collision` é ignorada para a renderização.

O adaptador passou a autenticar objetos de descritor por identidade em um `WeakSet` interno e a expor `isValidatedImageDescriptor`. O objeto é congelado; cópias ou objetos forjados não são aceitos. Isso foi necessário para que a nova interface não aceite caminhos fabricados à margem do catálogo. O contrato anterior `map` e `imageUrl` foi mantido e um descritor gráfico autenticado foi acrescentado aos retornos históricos. Para testar deduplicação sem criar um arquivo oficial, o catálogo controlado também autoriza exatamente `shared.png` para os dois atlas experimentais; outros nomes continuam rejeitados.

Exemplo experimental usando os dados válidos já montados em `tests/tileset-images-browser.js`:

```js
const world = BlackoutMaps.convertExperimental(map, descriptors, legacy, baseUrl);
const loader = BlackoutTilesetImages.create({ baseUrl });
const images = await loader.load(world.tilesets);
const lumen = images.get('lumen');
const atlasA = images.get('experimental_a');
const atlasB = images.get('experimental_b');
```

O teste entrega o mapa e os TSJs ao adaptador real e serve as imagens sintéticas apenas em memória. O exemplo não habilita esse mapa no gameplay. O fluxo oficial continua rejeitando múltiplos tilesets antes de liberar os controles.

O carregamento usa `Image`, evento de erro, `decode()` quando disponível e, como alternativa, desenho e leitura em um Canvas de um pixel para forçar a decodificação. A validação separa o descritor da imagem efetivamente decodificada; não certifica que um arquivo é PNG apenas por ser decodificável. As dimensões naturais devem coincidir com largura, altura, colunas, contagem e tiles de 32 px informados pelo descritor. Atlas com mais de uma linha são aceitos. A origem e o diretório são verificados antes das requisições e o adaptador mantém as regras de catálogo e caminhos.

Cada instância mantém cache de promessas pela URL normalizada durante sua própria vida. Chamadas concorrentes e identidades autorizadas com a mesma URL compartilham imagem e decodificação, mas continuam com IDs distintos e cada descritor tem suas dimensões conferidas. Uma falha de carregamento ou decode remove a entrada do cache e permite nova tentativa. Um erro impede a entrega do registro inteiro; não há substituição automática. O cache não é global. Um erro de dimensão não invalida a imagem decodificada, que pode continuar útil para um descritor compatível.

Na inicialização, `boot` carrega o atlas histórico pelo gerenciador em paralelo com os 107 caminhos de sprites existentes; recupera `lumen`, preenche `tilesImage` e `assets[world.imageUrl]` e só então cria o estado e libera o menu. A ordem de scripts foi atualizada. `drawGraphicLayer`, `drawWorld`, `drawHUD` e `render` não foram modificadas. O jogo atual continua com um atlas, 107 caminhos de sprites e 108 imagens na verificação de boot.

### Evidências e comandos

A referência desta execução teve 77 testes Node, 33 Python e 83 Chrome, todos aprovados, além das nove verificações de boot e dos dois ensaios Tiled. Após as mudanças passaram **83 Node, 33 Python e 93 Chrome: 209 testes, zero falhas e zero bloqueios**. Os 93 Chrome incluem os 83 anteriores e dez novos testes reais de imagens. As 12 verificações complementares de boot compreendem as nove anteriores e ausência, corrupção e dimensões inválidas do atlas oficial.

```powershell
node --test --test-isolation=none tests/collision.test.js tests/collision-map.test.js tests/map-structure.test.js tests/map-conversion.test.js tests/graphic-layers.test.js tests/multi-tilesets.test.js tests/tileset-images.test.js
.\.venv\Scripts\python.exe -B -m unittest discover -s tests -p "test_*.py"
.\.venv\Scripts\python.exe -X utf8 -B -u tests/rehearse_promotion.py
powershell -NoProfile -File scripts/test-integration.ps1
git diff --check
```

O ensaio de integração foi repetido com o exemplo multicamadas gerado em diretório temporário, exportado e reimportado pelo Tiled 1.12.2: zero divergências. Essa verificação cobre os formatos operacionais anteriores; as ferramentas ainda rejeitam explicitamente mapas experimentais mistos. O ensaio também reproduziu a migração 003 sem modificar os originais. O navegador usou perfil isolado e servidor local.

No Chrome real, três imagens 448 × 32, 512 × 32 e 128 × 128 foram carregadas e decodificadas. Dois IDs com URL compartilhada resultaram em duas imagens no total contando o atlas histórico, mesmo com chamadas concorrentes. Nos cenários de 404, arquivo com cabeçalho PNG mas dados truncados e tamanho incorreto, dois atlas já tinham decodificado quando o terceiro falhou e nenhum registro foi entregue; uma falha transitória foi recuperada na mesma instância. A simulação adicional de rejeição de `decode()` confirmou a propagação. O atlas oficial falho manteve início e continuação desabilitados.

Oito quadros de 960 × 576 foram idênticos ao código corrigido do commit `300f9b2`, inclusive o mapa ampliado; a referência histórica da 004-C permanece preservada. O DEF-004 continua com 2.816 células. A campanha terminou em 833 quadros de caminhada, com save v1 restaurado nas fases 3 e 4. Os hashes anteriores e posteriores coincidiram para 127 arquivos de assets, 18 arquivos de referência presentes, `collision.js`, `style.css`, scripts, ferramentas e o arquivo pessoal não rastreado. A exclusão pessoal preexistente da imagem de referência permaneceu intacta.

Na medição local de uma execução Chrome headless em Windows, sem tempo virtual, os três carregamentos e decodificações concorrentes levaram aproximadamente 117,4 ms; a soma das durações individuais de `decode()` foi 319,3 ms, valores sobrepostos que não devem ser somados ao tempo de parede. Foram três instâncias e três chamadas de decode. O PNG original tem 1.679 bytes e os PNGs sintéticos de teste 220 e 360 bytes; as três imagens representam aproximadamente 188.416 bytes RGBA descomprimidos, sem contar estruturas e overhead do navegador. A medição não prevê desempenho de outros dispositivos.

### Preparação para 005-D

A futura migração deve resolver cada célula gráfica pela tabela central `tileCatalog`, obter `{tilesetId, localId}`, buscar a imagem no registro e calcular `coluna = localId % columns` e `linha = Math.floor(localId / columns)`; a origem é `(coluna * 32, linha * 32)` no contrato atual de margem e espaçamento zero. A composição e recorte das camadas devem permanecer iguais. Os consumidores de `map.tiles`, inclusive minimapa, mapa ampliado e a identificação histórica do tile do portão, precisam migrar para identidades sem depender do índice da tabela nem confundir tiles locais iguais de atlas diferentes. Mapas anteriores precisam de adaptação explícita e a proteção da produção só poderá ser revista depois da migração coordenada e testes. As ferramentas de múltiplos atlas continuam para a 005-E. DEF-001, DEF-002, DEF-003, VIS-001 e PERF-001 permanecem no backlog; DEF-004 segue corrigido.

## Implementação 005-D — composição de múltiplos atlas

`game.js:prepareGraphics` prepara uma tabela privada de referências de desenho depois do carregamento atômico das imagens e antes de publicar mapa e estado. O contrato histórico usa os índices locais do atlas `lumen` e é normalizado explicitamente; o contrato experimental usa `tileCatalog`, cujos índices se resolvem em `{tilesetId, localId}`. Os descritores são autenticados pelo adaptador e as imagens vêm do registro da 005-C. A preparação verifica a matriz, a existência do atlas, índices locais e a região do atlas, rejeitando falhas antes de liberar o menu.

Para cada referência, a tabela calcula uma vez `sx = (localId % columns) * tilewidth` e `sy = floor(localId / columns) * tileheight`, preservando dimensões de tile e grade de destino 32 × 32. O renderizador não procura intervalos de GIDs, cria imagens ou faz requisições por quadro. `drawGraphicLayer` usa a imagem e o retângulo preparados, distingue `null` de índice zero, mantém o recorte, visibilidade, opacidade e restauração do Canvas. Atlas parcialmente preenchidos na última linha são suportados conforme o contrato do adaptador.

O minimapa e o mapa ampliado leem `terrain` e compartilham `mapColor`. As cores históricas aplicam-se somente a `lumen` com o índice local correspondente. Outros atlas usam as cores neutras existentes: `#252d47` no minimapa e `#2f3a54` no ampliado. Os indicadores e a correção das 2.816 células do DEF-004 permanecem. Quando o portão abre na posição (34,18), o terreno histórico usa inequivocamente `lumen`, índice local 0; um tile de outro atlas nessa posição não é substituído. A física continua em `collision.js`, sem alteração.

A ordem permanece terrain, details, structures, elementos procedurais e dinâmicos, foreground, HUD e mapa ampliado. O fluxo de produção continua chamando `BlackoutMaps.load`, que bloqueia mapas mistos; o cenário de teste injeta somente em um iframe isolado o resultado real de `convertExperimental`, um mapa legado para propriedades e o gerenciador real. Não existe ativação experimental por URL ou propriedade de mapa. As ferramentas operacionais continuam compatíveis com formatos anteriores e rejeitam mapas mistos.

### Evidências da execução

A referência inicial executada passou com 83 Node, 33 Python e 93 Chrome, total 209, e 12 verificações complementares. Após a alteração passaram **83 Node, 33 Python e 101 Chrome: 217 testes aprovados, zero falhas e zero bloqueios**, mais 12 verificações complementares. O ensaio Chrome inclui os 83 testes anteriores de gameplay e Canvas, oito novos testes de composição e dez testes anteriores de imagens. Os dois ensaios Tiled 1.12.2, integração oficial e exportação/reimportação multicamadas histórica, passaram com zero divergências; a migração histórica 003 foi reproduzida em temporário.

O Chrome real desenhou `lumen`, `experimental_a` e `experimental_b` na mesma camada. Os atlas sintéticos existem somente como respostas em memória do servidor de teste. A leitura RGBA confirmou respectivamente A local 0 `[200,30,100,255]`, B local 0 `[50,30,100,255]`, B local 3 `[50,60,115,255]`, B local 4 na segunda linha `[50,70,120,255]` e B local 14 na última linha parcialmente preenchida `[50,170,170,255]`. O índice central zero e `null` foram testados separadamente. Os testes cobriram camadas, mistura de alfa, identidade no minimapa e mapa ampliado, recorte, validação de dados incorretos, física e portão.

Os oito quadros do oficial permaneceram pixel a pixel idênticos ao commit corrigido `300f9b2`. A campanha durou 833 quadros de caminhada e o save v1 foi restaurado nas fases 3 e 4. O mapa misto entregue pelo endereço oficial continuou rejeitado com controles desabilitados. As duas capturas reais em perfil isolado foram gravadas fora do projeto:

- `C:\Users\lilmu\AppData\Local\Temp\blackout-005d-evidence-6ssdxsou\official.png`
- `C:\Users\lilmu\AppData\Local\Temp\blackout-005d-evidence-6ssdxsou\mixed.png`

Os hashes dos 127 arquivos de assets, 18 referências existentes, `collision.js`, adaptador, gerenciador, scripts e ferramentas permaneceram iguais aos da referência inicial. As alterações pessoais já existentes foram preservadas. O mapa oficial tem SHA-256 `0e64932b4db78f118eacd6bd7c8b716f46f44914e80e185c551b55f87a5c1a86` antes e depois.

### Desempenho observado

Chrome headless local, Canvas 960 × 576, mesmo recorte de 30 × 19 células, dez quadros de aquecimento e 50 medições por cenário; tempos abaixo são médias de uma execução, não garantias de FPS. A comparação usa o código corrigido `300f9b2` e o atual com os mesmos dados históricos. O cenário misto só pode ser medido no renderizador atual.

| Cenário | Células percorridas | drawImage | Anterior ms | Atual ms |
| --- | ---: | ---: | ---: | ---: |
| Um atlas, uma camada | 570 | 570 | 1,566 | 1,418 |
| Quatro camadas preenchidas | 2.280 | 2.280 | 7,412 | 8,284 |
| Três camadas ocultas | 570 | 570 | 4,334 | 1,810 |
| Três camadas vazias | 2.280 | 570 | 3,954 | 1,744 |
| Três atlas, uma camada | 570 | 570 | não suportado | 2,108 |

As medições variam com o navegador e a máquina; não representam dispositivos móveis. O cenário histórico tem uma imagem de atlas e o misto tem três.

### Preparação para 005-E

A integração futura deverá ler e validar cada TSJ autorizado, exportar todos os atlas, comparar células por identidade e índice local em vez de firstgid, verificar equivalência semântica quando firstgids mudam, executar exportação e reimportação no Tiled real e validar imagens e referências. A liberação de mapas mistos dependerá dessas verificações operacionais, da preservação da física e dos testes completos de regressão e segurança. A 005-E não foi implementada. DEF-001, DEF-002, DEF-003, VIS-001 e PERF-001 permanecem no backlog; DEF-004 continua corrigido.

## Implementação 005-E — integração operacional multiatlas

O modo local `--experimental` é explícito e usa `BlackoutMaps.convertExperimental` como único intérprete de GIDs. `tools/read-multi-map.js:readMultiMap` resolve apenas `lumen.tsj`, `collision.tsj`, `tilesets/experimental_a.tsj` e `tilesets/experimental_b.tsj`; os caminhos reais devem ficar dentro da raiz do mapa, inclusive após resolução de links. O catálogo do adaptador e seus descritores autenticados permanecem intactos. O transporte devolve dimensões, camadas, propriedades, referências gráficas normalizadas em pares de identidade e índice local, máscara física, descritores e SHA-256 dos PNGs.

`validatePng` confere assinatura, IHDR, CRC dos chunks, dimensões, descompressão completa, tamanho das linhas e filtros. Aceita o formato usado neste fluxo, RGBA de 8 bits sem entrelaçamento; outros formatos não estão habilitados neste leitor. Essa verificação de estrutura e dados não substitui a decodificação do navegador: o ensaio Chrome usou o gerenciador real. O mesmo verificador agora protege os PNGs do fluxo histórico. O carregamento normal de gameplay e os formatos antigos continuam com as entradas anteriores e não aceitam atlas experimentais por nome, URL ou propriedade de mapa.

`tools/validate_map.py:compare_full` compara pares `{tilesetId, localId}`, `null`, ordem das camadas, metadados, propriedades, máscara física, descritores e hashes de imagens. `firstgid` e ordem de declaração de tilesets não definem identidade. Com os mapas temporários, `experimental_a, localId 0` no GID 20 e no GID 40 gerou zero divergências; trocar para `experimental_b, localId 0` foi reportado na célula (3,8). Exemplos de diferenças são limitados sem limitar a contagem. A validação individual não compara com referência histórica; a comparação de round trip é uma operação separada.

`scripts/create-multiatlas-example.js` cria somente em um diretório novo dentro do temporário um mapa de três atlas gráficos e Collision, cinco camadas, faixas separadas, células vazias, índice local zero, atlas de várias linhas, camada oculta, opacidade e propriedades. `scripts/test-multiatlas.ps1` valida, copia para staging isolado, executa o Tiled real para exportar TMJ e os quatro TSJs, monta destino temporário novo, compara e pede ao Tiled que reabra e exporte novamente o resultado, comparando-o outra vez. Nenhum arquivo de origem é sobrescrito.

O Tiled 1.12.2 normalizou ao exportar o TSJ do atlas B parcialmente preenchido, alterando `tilecount` de 15 para 16. A primeira comparação detectou uma divergência; o fluxo passou a preservar o TSJ original validado quando esse número muda e informa a normalização. As duas comparações finais tiveram **zero divergências**; o mapa e os outros descritores vêm das exportações reais. Essa preservação é necessária para não declarar um tile adicional e não é uma alteração do arquivo artístico.

O ensaio `tests/rehearse_multiatlas.py` serviu os arquivos realmente exportados, carregou TMJ → quatro TSJ → adaptador → três PNGs gráficos → gerenciador de imagens → preparação → Canvas da 005-D em Chrome com perfil e armazenamento isolados. Cinco testes verificaram boot, pixels RGBA de atlas e linhas, movimento, portão, minimapa, mapa ampliado e exclusão gráfica de Collision. A produção oficial segue rejeitando o mapa misto.

Referência executada: 83 Node, 33 Python e 101 Chrome. A primeira execução concorrente apresentou nove falhas derivadas de um sprite ausente; o ensaio isolado seguinte passou integralmente. Validação final: **91 Node, 37 Python e 106 Chrome = 234 aprovados, zero reprovados e zero bloqueados**, mais 12 verificações complementares. Integração histórica e multicamadas Tiled, reprodução 003, oito quadros idênticos a `300f9b2`, campanha em 833 quadros, save v1 e DEF-004 passaram. Conforme informado pelo desenvolvedor no encerramento, a inspeção manual no Tiled 1.12.2 e cinco capturas confirmaram a abertura do mapa experimental, orientação ortogonal, 64 × 44 células de 32 × 32 pixels, presença e ordem das cinco camadas, disponibilidade de `lumen`, `collision`, `experimental_a` e `experimental_b`, exibição individual dos atlas experimentais e do tileset lógico, alternância da visibilidade de Collision e sobreposição visual da geometria física. O desenvolvedor considerou essa inspeção suficiente para encerrar a etapa. Trata-se de evidência manual relatada pelo desenvolvedor, separada dos testes automatizados descritos acima.

Arquivos efetivos para inspeção: origem `C:\Users\lilmu\AppData\Local\Temp\blackout-005e-a-6c0208e54f4b4d2fb59ca0f99dcfc6f4\lumen.tmj`; resultado `C:\Users\lilmu\AppData\Local\Temp\blackout-005e-roundtrip-06a89aca5c1f4aab9f668de8d2d985bb\lumen.tmj`. São temporários e podem ser removidos pelo sistema. As capturas reais estão em `C:\Users\lilmu\AppData\Local\Temp\blackout-005e-evidence-2duaxzlc\world.png`, `mini.png` e `map.png`. O mapa oficial foi capturado pela regressão histórica em `C:\Users\lilmu\AppData\Local\Temp\blackout-005d-evidence-3_tfa_jb\official.png`.

Medição pontual local: leitura operacional do mapa e TSJs 14,6 ms, conversão 24,0 ms e verificação dos PNGs 16,0 ms; comparação completa com inicialização de processos 478,7 ms. No Chrome: leitura de TMJ/TSJs 103,6 ms, conversão 30,4 ms, boot incluindo imagens e sprites 192,7 ms. A exportação Tiled levou aproximadamente 1,0 s por processo nesta máquina. Não são custos por quadro nem garantias para dispositivos móveis.

**PERF-001:** manter a observação da 005-D: 1,42 ms para uma camada histórica, 2,11 ms para uma camada com três atlas, 7,41 ms no renderizador anterior e 8,28 ms no atual com quatro camadas históricas, aumento aproximado de 11,7% nessa medição pontual. Nenhuma otimização foi introduzida na 005-E.

### Preparação atualizada da 005-F

A biblioteca auditada contém LUM-T01 (16 tiles, 128 × 128), LUM-T02 (16, 128 × 128) e LUM-T02-C01 (8, 128 × 64), total de 40 tiles de 32 px. O [relatório artístico](../art/lumen/VALIDACAO_BIBLIOTECA_TERRENOS.md) registra suas ressalvas e hashes. Planejar inclusão **incremental** dos três atlas, após aprovação visual humana, preservando `lumen` histórico, índices locais por identidade, Collision e a semântica do minimapa. T01 00–11, T02 00–15 e C01 00–05 são terrain; T01 12–15 e C01 06–07 são details. Validar cada PNG, transparência, TSJ, identidade, caminhos e GIDs, round trip Tiled, Canvas, física e regressão antes da próxima inclusão. A 005-F deverá decidir a política controlada de catálogo e liberação, sem derivar colisões da arte. Nenhum TSJ artístico, cadastro ou integração foi criado aqui.

## Implementação 005-F1 — candidatos artísticos

As identidades experimentais controladas `lumen_terrain_01`, `lumen_terrain_02` e `lumen_terrain_02_completion` apontam para descritores futuros em `tilesets/lumen/` e imagens portáveis de mesmo nome. Seus tiles e dimensões são validados estritamente, preservando autenticação e limite de quatro atlas gráficos mais Collision. A carga oficial permanece bloqueada para mapas mistos. `game.js:mapColor` adiciona categorias e cores por identidade e índice local; as cores históricas e a física do portão foram preservadas.

Os 40 tiles foram verificados em Canvas real e os quatro atlas gráficos decodificados. A execução passou com 248 testes e 12 verificações complementares, mantendo os oito quadros oficiais e a campanha. Na época, T01 tinha aprovação experimental; posteriormente o desenvolvedor aprovou também T02 e C01. A ferramenta operacional ainda não aceita os caminhos artísticos e os TSJ definitivos ficam para a 005-F2. Registro, hashes, capturas e limitações em [Integração artística 005-F1](INTEGRACAO_ARTISTICA_005F.md).


## Implementação 005-F2 — descritores e mapa artístico

A lista operacional restrita passou a reconhecer os três TSJ artísticos já autorizados pelo catálogo da 005-F1. Os descritores externos e o mapa separado `assets/world/lumen_artistic.tmj` foram criados, com firstgids 1, 15, 16, 32 e 48 para lumen, collision e os três atlas artísticos. Terrain histórico e a máscara de 2.816 células permaneceram equivalentes; as demais camadas gráficas estão vazias e Collision inicia oculta.

O Tiled 1.12.2 exportou e reabriu o mapa preparado e uma demonstração temporária com tiles reais; as comparações semânticas e físicas tiveram zero divergências. O Chrome carregou os arquivos exportados e os desenhou pelo renderizador existente, incluindo overlays; o fluxo normal rejeitou a ativação. A execução final teve 262 testes aprovados e 12 verificações complementares. A inspeção manual foi posteriormente confirmada pelo desenvolvedor. Os TSJ artísticos mantiveram suas contagens completas, e a normalização 15 → 16 do caso sintético anterior continua tratada. Detalhes, comandos e planejamento sem execução da 005-F3 estão em [Integração artística 005-F](INTEGRACAO_ARTISTICA_005F.md).


## Encerramento 005-F1 e 005-F2 — inspeção e aprovação experimental

Conforme relato do desenvolvedor, as capturas da inspeção manual no Tiled confirmaram a abertura do mapa artístico, orientação ortogonal, 64 × 44 células de 32 × 32 pixels, as cinco camadas em ordem, o atlas histórico, os atlas LUM-T01 e LUM-T02 com 16 tiles cada e LUM-T02-C01 com oito, além da alternância de Collision e sua sobreposição sobre a geometria física. A inspeção é evidência manual relatada, distinta dos testes automatizados; não substitui a comparação integral da máscara.

O desenvolvedor aprovou os três atlas para integração experimental após avaliar as capturas reais do Canvas da 005-F1. A aprovação artística definitiva depende do cenário composto e do gameplay. Os resultados automatizados de 005-F1 e 005-F2 continuam os registrados acima; não são apresentados como nova execução. Após a inspeção, o validador operacional do mapa artístico passou: 2.816 células, 1.709 livres e 1.107 bloqueadas. A comparação direta com o oficial constatou zero divergências nas 2.816 células de Collision e de terrain. Permanecem as ressalvas da normalização de tilecount pelo Tiled e da instabilidade inicial dos testes Chrome. A 005-F3 não foi iniciada.

Na conferência de integridade, os 91 hashes listados na ART-002 coincidiram. O 92º arquivo é o próprio relatório art/lumen/VALIDACAO_BIBLIOTECA_TERRENOS.md: seu SHA-256 atual é 08cea12c6344963bcffd3de3e0cceb0b2997b83e28a8cd0c3b294a36a9349b68; não há hash anterior disponível no próprio relatório para comparar sua integridade histórica.
