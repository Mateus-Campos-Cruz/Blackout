# BLACKOUT · Auditoria 003-C4

**Aprovada com ressalvas em 12/12/2026.** Não há defeito bloqueante na infraestrutura atual. Ela está preparada para a integração física da 003-D. O jogo ainda lê IDs visuais para decidir colisões. O mapa ativo continua sendo `assets/world/lumen.tmj`. O candidato permanece separado.

## Evidência da execução

| Suíte | Antes das correções | Execução final |
| --- | ---: | ---: |
| Node.js | 60/60 | 60/60 |
| Python da .venv | 24/24 | 27/27 |
| Chrome com perfil temporário | 48/48 | 48/48 |
| Total | 132/132 | 135/135 |

Nenhum teste final falhou ou ficou bloqueado. A integração com Tiled 1.12.2 passou à parte. Os quatro processos de exportação retornaram 0. Foram gerados 10.195 bytes para o mapa oficial, 20.642 para o candidato, 251 para o tileset visual e 254 para o lógico. O script carregou os mapas exportados com os TSJs exportados, executou `--evaluate` e confirmou SHA-256 inalterado nas sete fontes.

Tanto antes quanto depois da exportação, cada mapa apresentou 2.816 células, 1.709 livres e 1.107 bloqueadas. Oficial e candidato tiveram zero divergências físicas e visuais em relação ao legado. Essa equivalência é a referência da migração inicial. A validação individual aceita edições físicas intencionais.

## Arquitetura e problemas encontrados

- **Responsabilidades.** `collision.js:17–71` normaliza, copia e congela a máscara. `create` usa `fromLegacy` somente se não recebeu `collision`. Uma máscara inválida presente, inclusive nula, falha. `isSolid` rejeita coordenadas não inteiras, bloqueia fora dos limites e recebe o estado dinâmico por consulta. O adaptador depende do módulo e deve ser carregado depois dele. A ordem consta em `index.html` e `tests/tiled.html`. Não há dependência circular.
- **Conversão.** `map-adapter.js:11–159` valida legado, dimensões, camadas, IDs, dados e tilesets. O terreno usa GID menos o primeiro GID visual. Na camada física, apenas zero e o primeiro GID lógico são válidos. Há testes para 15 e 72, sobreposição, bits de transformação e visibilidade. `map.tiles[y][x]` permanece visual e `map.collision[y][x]` é booleana, independente e imutável. A cópia adicional de `create` deve ocorrer uma vez por mapa.
- **Leitura.** `load` (linhas 168–198) exige referências conhecidas, uma única propriedade de arquivo `blackoutLegacy` e impede redirecionamentos. `resource` restringe a origem, a pasta, a extensão e a sintaxe. O leitor local usa uma lista de nomes, confere o diretório real dos recursos e não acessa a rede. O Python chama o Node sem shell. O PowerShell propaga falhas e a integração trabalha sobre cópias. Os cinco IDs só estão duplicados no gameplay ainda legado e em referências de teste no fluxo auditado. O gerador usa `fromLegacy`.
- **Diferenças intencionais.** `inspectStructure` não decodifica células. `convertTiled` recebe recursos já fornecidos e não testa transporte. Só `load` exercita a seleção de arquivo e o carregamento dos metadados. No navegador o PNG lógico não é requisitado para calcular a física. O leitor local confere cabeçalhos e dimensões dos PNGs Tiled, sem decodificar todas as imagens. O jogo verifica a imagem visual de 448 × 32. Um erro HTTP interrompe a carga, inclusive o 404 de `collision.tsj`.
- **Prioridade média, corrigido.** O gerador aceitava qualquer nome simples de TSJ visual e validava parcialmente o lógico. Em cópias, tanto `other.tsj` quanto `name: "other"` no TSJ lógico produziram arquivos rejeitáveis com saída de sucesso. Os dois testes novos falharam antes da correção. Agora o gerador restringe a fonte visual a `lumen.tsj` e passa o resultado em memória pelo leitor do adaptador antes da criação exclusiva com `wx`. Um terceiro teste confirma que uma saída válida é legível e um destino existente fica intacto. A função pura `generate` prepara dados. A verificação de recursos em disco pertence à linha de comando.
- **Prioridade baixa, corrigido.** O teste de troca de tilesets em `map-structure.test.js` devolvia JSON legado na solicitação de `collision.tsj`. Poderia passar por uma razão diferente da anunciada. Agora entrega o TSJ visual nessa requisição, confirma que ela aconteceu e preserva a expectativa de rejeição.
- **Prioridade alta para a futura troca de mapa.** A obrigatoriedade de `Collision` é definida pelo papel do arquivo. `load` protege o nome do candidato. O leitor local protege também `lumen_collision_candidate_export.json`. Outro nome com duas camadas ainda usa a física explícita. Se ambas as referências físicas forem removidas de uma cópia renomeada sem papel definido, sua estrutura passa a ser a de um Tiled antigo válido. O oficial admite esse formato hoje. A promoção futura deve obrigar a camada no novo oficial, mantendo uma entrada deliberada para o formato antigo. Uma camada presente inválida nunca aciona conversão legada.
- **Prioridade alta para a 003-D.** O laser tem uma exceção por alvo além da exceção por célula. O teste histórico da missão pode passar mesmo se a linha do laser comum estiver errada. A matriz atual contém bloqueio no portão. Se uma futura edição o apagar, o módulo respeitará a célula livre mesmo com o portão fechado. Preservar o bloqueio estático como requisito da missão de Lúmen.
- **Prioridade baixa.** As mensagens de validação permitem identificar a maioria dos contratos violados. Dados não inteiros ou transformados incluem coordenadas, mas alguns erros de intervalo e de camada são genéricos. A comparação detalha as coordenadas. O teste de geração determinística compara bytes com LF. Neste checkout `core.autocrlf=true` e o candidato está em LF. Conferir a preservação de LF ao versionar para evitar falha em outro checkout. Nenhuma expectativa foi afrouxada.

## Mapa das consultas em game.js

Linhas do arquivo auditado, sem alterações. Na coluna de testes, **C** indica Chrome, **N** Node e **S** a sondagem em memória desta auditoria. **F** indica cobertura adicional recomendada para a 003-D.

| Função e linhas | Comportamento e dependências atuais | Ação futura e risco | Teste correspondente |
| --- | --- | --- | --- |
| `boot` 121–122 | Lê `?map` ou usa `tiled`. Aguarda `BlackoutMaps.load`, atribui o mapa, carrega imagens, cria estado e agenda o primeiro quadro. Erros chegam à tela. | Alto. Exigir a máscara convertida e criar um modelo por mapa antes de liberar o jogo. Evitar que sua ausência seja encoberta por `create`. | C boot e 108 imagens, N HTTP real e 404, F falha de máscara no boot. |
| `xy` 18, `generateEnemies` 23, `newState` 24 | Centro em (índice + 0,5) × 32. Seis inimigos fixos, Mateus e checkpoint em (10,12). Inicializa portão fechado e PEM inativo. | Médio. Manter coordenadas e conferir nascimentos livres. | C IDs, S posições, F reinício. |
| `start` 32, `restore` 25, `save` 26, ações 114–116 | Novo estado ou v1. Persiste posição, fases, mortes e `gateOpen`. Não grava máscara nem temporizador. Um save inválido pode resultar em novo jogo. | Alto. Consultar o estado atual a cada chamada, sem capturar o objeto antigo. Preservar esquema e chave. | C save v1 e ida e volta, F reinício e saves dos dois lados do portão. |
| `solidTile` 33 | Bloqueia fora de 64 × 44, lê `map.tiles[ty][tx]`, libera (34,18) aberto e testa os IDs 2, 3, 4, 10 e 11. | Alto. Delegar ao modelo com `gateOpen` atual. Manter limites e separar consulta de laser. | C todas as células nos dois estados, N quatro bordas, S quatro estados, F arte divergente em runtime. |
| `collides` 34 | Quatro cantos, semieixos padrão 10 e 9 px. Aplica `Math.floor(pixel / T)` por eixo e consulta `solidTile`. | Alto. Preservar arredondamento inclusive em negativos e semieixos por objeto. | C barreira, F cantos, bordas e diagonais. |
| `moveObj` 35 | Calcula deslocamentos por velocidade e tempo. Resolve X antes de Y via `collides`. | Alto. Manter ordem para preservar deslizamento. | C passagem no portão, F deslizamento junto a parede. |
| `frame` 113, `step` 57–59, `dodge` 51, entradas 114–120 | Quadro limitado a 0,033 s. Teclado e toque normalizados. Mateus usa 166 ou 440 px/s durante 0,21 s de esquiva. Invulnerabilidade não libera paredes. | Alto. Manter o mesmo caminho por `moveObj`. | C velocidade e esquiva, S passagem com velocidade de esquiva, F diagonal em parede. |
| `step` 60–61 | Íon interpola sua posição sem testar obstáculos. Sua posição inicia o laser. | Médio. Preservar voo e origem do raio. | C seguimento, F tiro com Íon do outro lado da barreira. |
| `step` 62, `dronePose` 21 | Perseguição abaixo de 250 px e patrulha passam por `moveObj` com 10 × 9. Cão usa 80 px/s, demais 52. Atordoamento interrompe avanço. Pose usa deslocamento efetivo. | Alto. Manter bloqueios via movimento e IA por distância. | C perseguição, contato e IDs, F patrulha e perseguição contra parede. |
| `step` 63–65 | Separação de pares de drones abaixo de 58 px testa cada destino diretamente em `collides`, sem `moveObj`. | Alto. Cobrir o caminho direto, inclusive quando só um drone pode se afastar. | F dois drones junto à parede e ao portão. |
| `step` 62, 66–67 | Projétil nasce no drone. Avança, perde vida útil e é eliminado por `collides(...,4,4)` antes de poder causar dano. | Alto. Usar passagem comum mesmo durante PEM. | C criação, S retenção ou remoção no portão, F dano atrás de parede. |
| `attack` 39, `defeat` 40, `emp` 41–44, contato em `step` 62 | Ataque, PEM e contato usam alcance, direção ou invulnerabilidade. Sem consulta de parede. Derrota salva IDs. | Médio. Não introduzir teste de linha em ataques por proximidade. | C ataque, PEM, derrota e contato. |
| `emp` 41–44 | Barreira em (34,18), proximidade e direção de Mateus, fase e relógio de jogo. | Alto. Preservar a janela de cinco segundos, sem abrir a passagem. | C missão, S início e expiração, F foco e pausa. |
| `isLineBlocked` 45 | Amostra pontos internos a cada até 13 px. Converte por piso, ignora a célula do portão durante o PEM e consulta `solidTile` nas demais. | Alto. Delegar cada amostra com `forLaser` e `gateStunned`, preservando extremos excluídos. | N exceção por célula, S linha, F obstáculo adicional contra inimigo. |
| `laser` 46–50 | Prioriza interruptor, filtra inimigos por distância e linha desde Íon. Há uma segunda exceção no teste final de visada. | Alto. Manter a exceção do interruptor no chamador, sem estendê-la aos inimigos. | C missão e derrota, S linha bloqueada até interruptor, F recarga e expiração. |
| `interact` 52–55, `nextDialogue` 29 | Distância a `map.props`, diálogos e fase liberam a missão, registro e saída. Não testam o terreno. | Médio. Preservar metadados, posições e salvamentos. | C Maia até saída, F caminho sem teletransporte. |
| `step` 69 | Ao morrer, repõe no checkpoint e salva sem testar ocupação. | Médio. Garantir checkpoint livre e estado do portão mantido. | S célula livre, F morte e retorno. |
| `drawWorld` 77–90, `drawHUD` 105–111, `render` 112 | Câmera limitada ao mundo. Desenha terreno e troca localmente o ID do portão aberto por 0. Minimap e mapa ampliado usam cores por ID. | Baixo. Manter leituras visuais e indicadores separados da máscara. | C câmera e imagem inicial, F portão aberto e minimapa. |

A busca por `map.tiles` encontrou apenas as linhas 33, 79, 110 e 112. A primeira é a única classificação física direta por ID. A interação, as distâncias de IA e os desenhos não introduzem outra classificação de terreno.

## Portão, barreira e interruptor

A célula (34,18) tem ID visual 4 e GID lógico 15. O centro fica em (1104,592) px. O interruptor fica em (37,18), centro (1200,592). O adaptador confere essas posições nos metadados. O jogo e o módulo ainda utilizam coordenadas fixas.

| Estado | Personagens e projéteis | Laser comum na célula | Interruptor |
| --- | --- | --- | --- |
| Fechado | Bloqueados | Bloqueado | Protegido |
| PEM ativo, fechado | Bloqueados | Livre | Pode abrir mesmo com outro obstáculo na linha |
| PEM expirado, fechado | Bloqueados | Bloqueado | Protegido |
| Aberto | Livres | Livre | Deixa de ser alvo prioritário |

Com fase ≥ 1 e portão fechado, o PEM amplo alcança 108 px. O concentrado alcança 216 px e exige produto escalar normalizado acima de 0,65 para a barreira. O limiar para inimigos é 0,78. O efeito dura enquanto `gateStun > game.time`, com expiração exata em cinco segundos de simulação. Pausa e diálogo suspendem o avanço desse relógio. O módulo espera o booleano `gateStunned`, não o instante numérico.

O laser recarrega em 1,5 s. O interruptor tem prioridade quando Mateus está a menos de 290 px e o portão está fechado. A origem do raio é Íon. Sem interruptor prioritário, entram na seleção inimigos vivos a menos de 275 px de Mateus e com linha livre. O disparo válido no interruptor durante o PEM abre o portão, eleva a fase a pelo menos 2 e salva. A exceção da linha 48 ignora o resultado bloqueado da linha inteira apenas nessa situação. `isSolid` resolve a célula e desconhece o alvo. Retirar essa condição mudaria o puzzle.

**Sondagem isolada.** Em uma cópia de `game.js` em memória com DOM mínimo, armazenamento simulado e inicialização automática substituída por acesso às funções, comparei as 2.816 células do legado com `create(legado).isSolid` em cada estado da tabela. As 11.264 consultas comuns coincidiram. Testei separadamente a linha de (1072,592) a (1136,592), o deslocamento de 440 px/s e um projétil junto ao portão. Com Mateus em (33,18), Íon em (33,16) e PEM ativo, `isLineBlocked` retornou verdadeiro até o interruptor, mas `laser` abriu o portão e atingiu a fase 2. Nenhuma alteração foi gravada em `game.js`.

Uma busca em quatro direções partindo de (10,12) alcançou 876 células com o portão fechado. A célula anterior (33,18) era acessível e o lado leste estava isolado. Com o portão aberto foram alcançadas 1.710 células, incluindo o portão, o interruptor, o registro e a saída. Os seis pontos iniciais dos inimigos estavam livres. A busca por centros de células é complementar aos testes de movimento com volume e não simula uma partida completa.

## Qualidade da cobertura

| Arquivo | Evidência | Limitação |
| --- | --- | --- |
| `tests/collision.test.js` | Consulta real, precedência da máscara, cópia, limites e opções do portão. | A opção de laser não executa a escolha do alvo. |
| `tests/collision-map.test.js` | Arquivo físico, PNG, metadados, equivalência e geração determinística. | A função pura não executa o CLI. A equivalência e o primeiro GID adjacente são próprios da referência inicial. |
| `tests/map-structure.test.js` | Estruturas intermediárias, rejeições e carga simulada. | Não testa HTTP real. A simulação do TSJ trocado foi corrigida. |
| `tests/map-conversion.test.js` | Conversão, alterações independentes, GID 72, visibilidade e servidor HTTP real com três formatos e erro 404 no TSJ lógico. | Exercita o adaptador em Node, sem iniciar o jogo. |
| `tests/test_validate_map.py` | Arquivos temporários, processo Node, CLI Python, comparação, erros e agora geração por linha de comando. | Python compartilha o adaptador. A igualdade entre ferramentas sozinha não prova a semântica. As mutações com valores esperados e a referência independente dos cinco IDs complementam a verificação. |
| `tests/tiled.html` e `tests/tiled-tests.js` | Chrome real, HTTP, imagens, execução instrumentada em iframe, memória no lugar do save, simulação de quadros, missão, save v1 e igualdade visual entre duas fontes. | Remove scripts do HTML e injeta o adaptador. Não verifica a ordem real de boot do HTML nem executa o candidato como gameplay. Com mapas equivalentes, uma leitura incorreta dos IDs passaria. A missão reposiciona o jogador, a IA testa criação do projétil e alguns casos negativos aceitam qualquer exceção. Dois renders iguais ainda podem compartilhar um defeito. |

O teste decisivo da 003-D será fornecer ao runtime um mapa em memória com arte e máscara divergentes, em ambos os sentidos, e observar as consultas reais, preservando o desenho. O iframe atual remove os scripts da página e fornece apenas `BlackoutMaps`. Ao introduzir a dependência física, disponibilizar também `BlackoutCollision` no contexto do jogo e verificar o boot de produção sem instrumentação.

## Promoção futura e recuperação

1. Criar posteriormente um ponto de recuperação revisado e uma cópia do oficial de uma camada. Preservar `lumen_map.json`, propriedades, IDs, posições e imagens. Manter um exemplar de terreno sem camada física para testar compatibilidade.
2. Antes de trocar arquivos, provar em memória a independência do gameplay, o portão nos quatro estados, o interruptor com obstáculo adicional, as bordas, os dois lados da barreira em saves v1, a volta ao checkpoint e as rotas da missão. Comparar matriz visual completa e imagem inicial.
3. Em diretório temporário, ensaiar a promoção do candidato para `lumen.tmj` junto a `lumen.tsj`, `collision.tsj`, respectivos PNGs e legado. Exigir o perfil físico no oficial promovido. Confirmar leitura HTTP do TSJ e falha explícita se faltar camada, referência ou conteúdo. Manter o antigo formato em teste específico.
4. Ajustar conjuntamente os consumidores abaixo. Separar a fotografia da migração das validações de mapas editados. Executar validação, exportação e reimportação pelo Tiled, suítes de dados e navegador, inclusive a abertura de saves anteriores. Só promover após o ensaio e autorização.
5. Se houver divergência inesperada, interromper a promoção e recuperar juntos o mapa, o contrato de carga, os scripts e os testes compatíveis a partir da cópia revisada. Repetir as verificações. Preservar o armazenamento do usuário e evitar restauração global da árvore de trabalho.

### Dependências de nomes e papéis

- `map-adapter.js` permite os dois nomes Tiled e exige a camada no candidato. `tools/read-map.js` trata também a exportação do candidato. `tools/validate_map.py` fixa os três nomes e formatos na comparação. Hoje ela rejeitaria o oficial promovido.
- `scripts/validate-lumen.ps1`, `scripts/export-lumen.ps1` e `scripts/test-integration.ps1` selecionam o nome ou radical do candidato para validar, exportar, copiar e verificar hashes. `scripts/open-lumen.ps1` só aponta para o oficial. `scripts/generate-collision.js` recebe o destino por argumento e precisa da fonte de uma camada.
- `tests/collision-map.test.js`, `tests/map-structure.test.js`, `tests/map-conversion.test.js` e `tests/test_validate_map.py` usam o nome do candidato. Preservar amostras separadas para as expectativas do oficial antigo, a geração inicial e o caso sem requisição do TSJ lógico. `tests/tiled-tests.js` depende indiretamente do formato antigo ao converter o oficial sem TSJ lógico. `tests/collision.test.js` depende do legado.
- O jogo usa o padrão do adaptador. O parâmetro de URL seleciona `legacy` ou `tiled` e não aceita nome arbitrário de mapa. O gerador inicial não deve ser reaplicado sobre um mapa editado.

## Arquivos para um futuro commit de segurança

Lista de inclusão proposta para 003-A até 003-C4, relativa à raiz. Conferir o diff de cada arquivo antes de qualquer versionamento.

```text
AGENTS.md
PROJECT_PROGRESS.md
docs/ASSET_PIPELINE.md
docs/AUDITORIA_003_C4.md
docs/TILED_INTEGRATION.md
assets/world/collision.png
assets/world/collision.tsj
assets/world/lumen_collision_candidate.tmj
collision.js
index.html
map-adapter.js
scripts/export-lumen.ps1
scripts/generate-collision.js
scripts/test-integration.ps1
scripts/validate-lumen.ps1
tests/collision-map.test.js
tests/collision.test.js
tests/map-conversion.test.js
tests/map-structure.test.js
tests/test_validate_map.py
tests/tiled.html
tools/read-map.js
tools/validate_map.py
```

A exclusão local de `reference/lumen_concept_asset_sheet.png` e a imagem não rastreada `reference/Prancha de Desenvolvimento Ambiental Lúmen.png` já existiam e têm conteúdo diferente. Não inferir renomeação. O arquivo não rastreado `how --stat 187732a` contém saída de histórico Git com códigos de cor e parece acidental. Os três permanecem fora da lista. O Git não comprova autoria de mudanças locais. Nenhuma dessas alterações foi desfeita.

## Reprodução na raiz do projeto

```powershell
node --test --test-isolation=none tests/collision.test.js tests/collision-map.test.js tests/map-structure.test.js tests/map-conversion.test.js
.\.venv\Scripts\python.exe -B -m unittest discover -s tests -p test_validate_map.py -v
.\.venv\Scripts\python.exe -B -m unittest discover -s tests -p test_validate_map.py -v -k test_generator
powershell -NoProfile -File scripts/validate-lumen.ps1 -Compare
powershell -NoProfile -File scripts/test-integration.ps1
node --check tools/read-map.js
node --check scripts/generate-collision.js
node --check tests/map-structure.test.js
git diff --check
```

O filtro `-k test_generator` repete três casos já incluídos nos 27. A integração usa a CLI do Tiled, sem inspeção manual do editor.

### Chrome isolado

O bloco PowerShell abaixo executa a suíte via Node em uma porta efêmera de loopback. Usa o Chrome instalado, um perfil novo na pasta temporária, proteções padrão e o resultado do DOM. O servidor encerra após o teste. O perfil descartável é removido após a verificação do caminho. A suíte espera 48 aprovações.

```powershell
@'
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFile}=require('node:child_process');
const server=http.createServer((req,res)=>{
 const file=new URL(req.url,'http://127.0.0.1').pathname.slice(1);
 if(!/^(tests\/tiled(-tests\.js|\.html)|index\.html|style\.css|game\.js|collision\.js|map-adapter\.js|assets\/(sprites|world)\/[\w.-]+\.(png|tmj|tsj|json))$/.test(file))return res.writeHead(404).end();
 fs.readFile(file,(err,data)=>{
   if(err)return res.writeHead(404).end();
   const type={'.js':'application/javascript','.html':'text/html','.css':'text/css','.png':'image/png'}[path.extname(file)]||'application/json';
   res.writeHead(200,{'Content-Type':type+'; charset=utf-8'}).end(data);
 });
});
server.listen(0,'127.0.0.1',()=>{
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'blackout-c4-'));
 const url='http://127.0.0.1:'+server.address().port+'/tests/tiled.html';
 execFile(path.join(process.env.ProgramFiles,'Google/Chrome/Application/chrome.exe'),['--headless','--no-first-run','--user-data-dir='+profile,'--virtual-time-budget=20000','--dump-dom',url],{timeout:35000,windowsHide:true},(err,stdout,stderr)=>{
  server.close();server.closeAllConnections();
  if(path.dirname(profile)===path.resolve(os.tmpdir()) && /^blackout-c4-[A-Za-z0-9]{6}$/.test(path.basename(profile))) fs.rmSync(profile,{recursive:true,force:true,maxRetries:5});
  const result=stdout.match(/<pre id="results">([\s\S]*?)<\/pre>/)?.[1];
  console.log(result||'No DOM');
  if(err||!result?.includes('48 passaram; 0 falharam')) {console.error(err?.message||'',stderr.slice(-1200));process.exitCode=1;}
 });
});
'@ | node -
```
