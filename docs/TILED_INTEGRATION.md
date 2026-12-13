# Integração BLACKOUT × Tiled

## Operação após a promoção 003-D4

`assets/world/lumen.tmj` é o único mapa editável. A cópia técnica do candidato foi retirada. A grade ortogonal finita de 64 × 44 células de 32 × 32 px cobre 2048 × 1408 px. Mantenha `terrain`, as camadas opcionais `details`, `structures` e `foreground` nessa ordem, e `Collision` ao final. Todas são `tilelayer`, sem deslocamentos ou transformações, com 2.816 GIDs em arrays JSON sem compressão.

| Camada | Tileset | Edição |
| --- | --- | --- |
| `terrain` | `lumen.tsj` e `tileset.png`, 14 peças | Bloqueie a camada lógica e pinte somente a arte. Mantenha o terreno visível. |
| `details`, `structures`, `foreground` | `lumen.tsj` e `tileset.png` | Opcionais, editáveis com células vazias, visibilidade e opacidade próprias. |
| `Collision` | `collision.tsj` e `collision.png`, uma peça | Bloqueie o terreno. Mostre a camada lógica, pinte a peça para bloquear ou apague para liberar. Oculte antes de salvar. |

O adaptador converte a arte em IDs locais. A matriz física congelada aceita apenas zero e o `firstgid` lógico sem sobreposição com a faixa visual, inicialmente 15. A visibilidade no editor não afeta o desenho. `BlackoutMaps.load()` e `load('tiled')` exigem física explícita antes da conversão. Erros interrompem a inicialização com os controles desabilitados. O jogo cria o modelo em `boot`. O portão em (34, 18) permanece sólido até a abertura. O PEM permite a visada prevista e a exceção do interruptor permanece em `laser`.

`blackoutLegacy` aponta para `lumen_map.json`, com propriedades e IDs persistentes. `load('legacy')` e `loadTerrain()` são entradas explícitas de compatibilidade. Somente elas derivam a máscara dos IDs locais antigos. A referência congelada `tests/fixtures/lumen_terrain.tmj` mantém os bytes do antigo oficial. A entrada histórica resolve as dependências relativas em `assets/world/`. Nunca edite a referência para acompanhar alterações do mapa.

## Ferramentas

- `assets/world/lumen.tmj`: mapa editável, JSON Tiled.
- `assets/world/lumen.tsj`: tileset externo.
- `assets/world/tileset.png`: imagem oficial, 448×32, 14 tiles.
- `assets/world/lumen_map.json`: metadados legados e posições persistentes ainda usados pelo jogo.
- `tiled/BLACKOUT.tiled-project`: projeto Tiled portátil, com extensões relativas.
- `tiled/scripts/blackout-smoke.js`: demonstração mínima da API de scripting.
- `tools/validate_map.py` e `tools/read-map.js` validam os arquivos locais com Python da `.venv` e Node.js no `PATH`, sem pacotes adicionais.
- `scripts/`: atalhos PowerShell para abrir, exportar, validar e testar.

Na raiz do projeto, abra o cenário e valide o arquivo salvo. A integração usa o Tiled 1.12.2 em cópias temporárias e compara o oficial com sua própria reimportação usando os dois TSJs exportados.

```powershell
.\scripts\open-lumen.ps1
.\scripts\validate-lumen.ps1
.\scripts\test-integration.ps1
```

Para exportação manual, os comandos geram respectivamente `lumen_export.json`, `lumen_export.tsj` e `collision_export.tsj`. Cada destino deve estar livre. Use `-World` para apontar a uma cópia completa dos recursos.

```powershell
.\scripts\export-lumen.ps1
.\scripts\export-lumen.ps1 -ExportTileset
.\scripts\export-lumen.ps1 -ExportTileset -Collision
```

## Compatibilidade e regressão da migração

```powershell
.\scripts\validate-lumen.ps1 -Map Legacy
.\scripts\validate-lumen.ps1 -Map Terrain
.\scripts\validate-lumen.ps1 -Compare
node --test --test-isolation=none tests/collision.test.js tests/collision-map.test.js tests/map-structure.test.js tests/map-conversion.test.js
.\.venv\Scripts\python.exe -B -m unittest discover -s tests -p test_validate_map.py -v
.\.venv\Scripts\python.exe -X utf8 -B -u tests/rehearse_promotion.py
```

`-Compare` e as expectativas históricas das suítes verificam a transição inicial. Para edições intencionais posteriores, use o validador individual e a integração cotidiana. Eles permitem alterar uma matriz sem exigir igualdade com o legado. O gerador `scripts/generate-collision.js` aceita origem de uma camada, legado e destino novo na mesma pasta dos recursos compatíveis. Valida antes de criar e recusa sobrescrita. Nunca o aplique sobre a geometria já editada.

O executor Python regenera a migração em uma pasta temporária e testa a produção atual em perfis Chrome descartáveis. A suíte `tests/tiled.html` usa armazenamento em memória. Para recuperar a versão anterior, siga a [seção 10 do plano](PLANO_PROMOCAO_LUMEN.md#10-procedimento-de-recuperação) com `c3bae3c`, preservando o trabalho local.

## Registro histórico anterior à promoção

## Validação física 003-D2

A execução de referência passou nos 148 testes existentes. A execução final passou em 60 casos Node, 27 Python e 72 Chrome, sem falhas ou bloqueios. A integração Tiled 1.12.2 foi executada separadamente nas duas rodadas. O oficial, o legado e o candidato mantiveram 1.709 células livres e 1.107 bloqueadas. A comparação com o legado registrou zero divergências antes e depois das quatro exportações. Os sete arquivos de origem mantiveram seus hashes SHA-256.

### Cobertura reaproveitada e ampliada

Os 48 testes históricos e os 13 da 003-D1 permanecem na suíte. Estes últimos já verificavam o uso de um modelo nos três formatos, erros de máscara ausente ou inválida, edição independente das duas camadas, quatro estados do portão, reinício, save v1 e a exceção do interruptor. A 003-D2 acrescenta 11 cenários em [tiled-tests.js](../tests/tiled-tests.js). Cada cenário carrega o candidato via HTTP em um iframe isolado, usa armazenamento em memória e verifica uma única criação do modelo. Os casos de geometria controlada modificam somente a resposta JSON em memória.

| Cenários novos | Evidência |
| --- | --- |
| 3 de Mateus | Cada canto do volume com semieixos de 10 × 9 px detectou a peça isolada. O passo diagonal manteve a velocidade normalizada, deslizou pela parede e parou na quina. A esquiva respeitou o corredor de 32 px, a parede invisível e os quatro limites. |
| 3 de inimigos | Drone, cão e humanoide patrulharam, respeitaram a borda, perseguiram no corredor e atravessaram o portão apenas após a abertura. Pares de drones se separaram sem terminar dentro da parede ou sair do mapa, inclusive partindo de posições coincidentes. |
| 1 de projéteis | O disparo atravessou a peça apenas visual e foi removido na parede invisível ou nos limites. O impacto na parede prevaleceu quando a verificação de dano também alcançaria Mateus. |
| 1 de Íon | Com PEM ativo, o laser não acertou o inimigo atrás da parede física. Atingiu o alvo livre atrás da peça somente visual. A exceção do interruptor continua restrita ao alvo da missão. |
| 1 de transições | O laser comum atravessou a barreira em 4,983 s e voltou a ser bloqueado em 5,016 s. A reativação abriu o portão. Após dano fatal, o personagem retornou ao checkpoint (10,12) e o estado aberto persistiu na continuação. |
| 2 do candidato | Comparação visual com a camada lógica visível e campanha completa no arquivo original do candidato. |

O corredor, a esquiva nos limites e os projéteis foram exercitados com passos de 1/120 s, 1/60 s e 0,033 s. O último é o teto de `frame`. Nesse intervalo, a esquiva a 440 px/s percorre no máximo 14,52 px e o projétil a 195 px/s percorre 6,435 px. Nos cenários frontais testados, nenhum deles atravessou a parede de 32 px. Isso não garante a detecção de uma interseção curta numa diagonal.

### Partida e comparação visual

A campanha utiliza `start`, controles de direção em `pressed`, `step(1/60)`, ações reais e diálogos. O teste não atribui posição, fase, vida, mortes, flags de missão nem estado do portão. A rota sai de (10,12), conversa com Maia a partir de (18,12), alcança (33,18), cruza o portão e segue por (42,18) e (42,30) até o registro em (45,30). Após continuar o save, alcança (45,35) e a saída em (59,35). O roteiro aguarda a recarga do laser após o combate antes de acionar o interruptor.

O Chrome registrou 833 quadros de caminhada, fases 0 → 1 → 2 → 3 → 4, inimigos derrotados 0, 2, 3 e 4 e 3 pontos de vida ao final. O teste restaurou o save v1 em memória após o registro e após a conclusão. A igualdade integral dos PNGs obtidos por `canvas.toDataURL()` confirmou a mesma imagem inicial de 960 × 576 no legado, oficial e candidato com `Collision` oculta ou visível. A verificação de pixels abrange o quadro inicial. A partida automatizada verifica estados e consultas físicas ao longo da rota.

### Limitações preexistentes reproduzidas

Em sondagens adicionais, executei o código de `git show eaa5c61:game.js` e o da 003-D1 em contextos Node isolados, com o mesmo terreno, máscara equivalente, DOM mínimo e save em memória. O teste chamou as funções reais de simulação sem alterar arquivos. Os resultados abaixo foram iguais nas duas versões e ficam fora da contagem de testes aprovados. A quina examinada é a superior direita da célula sólida (13,20), em (448,640) px.

| Caso | Reprodução e impacto |
| --- | --- |
| Projétil, prioridade média | Posicione um drone a (449 − 6d, 635 − 6d), com d = 195 × 0,033 / √2, e Mateus 20d adiante nos dois eixos. Simule 0,66 s. A 33 ms por quadro, o disparo passa de (449,635) a aproximadamente (453,55; 639,55) sem testar o ponto intermediário em que o volume toca a parede. A vida cai de 6 para 5. A 16,5 ms, o disparo desaparece no quadro 13 e a vida permanece 6. |
| Laser, prioridade média | Com Mateus em (390,608), Íon em (428,623) e o único drone em (470,665), o segmento cruza a parede por cerca de 4,24 px entre amostras. O raio atinge o drone, que passa de 2 para 1 de vida. Deslocar Íon e o alvo 5 px para baixo faz a linha detectar a parede e o drone mantém 2 de vida. |
| Separação dos drones, prioridade baixa | Use dois drones atordoados em (451,628) e (431,608), com passo de 33 ms. O primeiro termina perto de (461,51; 638,51). As duas posições finais são livres. O volume ocuparia parte do obstáculo no ponto médio do deslocamento linear. A separação verifica apenas os destinos. |

Não houve correção de gameplay na 003-D2. Os três casos merecem decisão separada sobre colisão contínua e interseção de segmentos. A promoção futura ainda exige ajustar a obrigatoriedade de `Collision` no oficial e preservar o teste do formato antigo.

## Operação multicamadas 004-D

Para o procedimento atualizado de edição, validação individual, exportação, comparação integral e inspeção de um exemplo temporário, consulte o [contrato operacional 004-D](ARQUITETURA_GRAFICA_004.md#implementação-004-d--integração-operacional-multicamadas). O script `test-integration.ps1` aceita `-World` para validar uma cópia e compara as camadas gráficas, metadados e Collision por meio do adaptador. A comparação histórica permanece separada. Até a 004-D, a inspeção manual não havia sido confirmada. Veja a atualização da 004-E abaixo.

## Inspeção manual informada na 004-E

Conforme relato do usuário, quatro capturas do Tiled 1.12.2 confirmaram a abertura do exemplo, ordem e composição das cinco camadas, tilesets, orientação e dimensões, visibilidade e sobreposição de Collision, opacidade de details em 50% e 100% e ativação de structures. A opacidade 0% foi verificada por testes automatizados, sem demonstração nas capturas. A orientação informada foi fechar o exemplo sem salvar. A exportação e reimportação automatizadas foram executadas separadamente e passaram. Ver [encerramento da 004](ENCERRAMENTO_IMPLEMENTACAO_004.md).

## Fluxo experimental multiatlas — 005-E

O gerador cria um diretório novo no temporário com imagens sintéticas; não escreve em `assets/world`. A autorização é explícita em `-Experimental` / `--experimental`. O mapa oficial e o carregamento normal não são habilitados para atlas experimentais. A validação confere CRC, descompressão e dimensões dos PNGs RGBA8 sem entrelaçamento; o teste Chrome confirma decodificação real.

```powershell
Set-Location C:\Mateus\Blackout
$source = Join-Path $env:TEMP ('blackout-005e-manual-' + [guid]::NewGuid().ToString('N'))
$export = Join-Path $env:TEMP ('blackout-005e-export-' + [guid]::NewGuid().ToString('N'))
node scripts/create-multiatlas-example.js $source
powershell -NoProfile -File scripts/validate-lumen.ps1 -Experimental -World $source
powershell -NoProfile -File scripts/test-multiatlas.ps1 -World $source -Destination $export
Start-Process -FilePath (Join-Path $env:ProgramFiles 'Tiled\tiled.exe') -ArgumentList ('"' + (Join-Path $export 'lumen.tmj') + '"')
```

O destino do ensaio deve ser novo e estar diretamente na pasta temporária. O Tiled exporta o mapa e quatro TSJ, reabre o mapa exportado e o exporta novamente; ambas as comparações exigem zero divergências. Em atlas parcialmente preenchido o Tiled 1.12.2 pode normalizar o número de tiles; o script relata a mudança e preserva o TSJ de origem validado se a contagem mudou. As imagens são copiadas sem alteração e hashes da origem são verificados.

Nesta execução, origem: `C:\Users\lilmu\AppData\Local\Temp\blackout-005e-a-6c0208e54f4b4d2fb59ca0f99dcfc6f4`; exportação: `C:\Users\lilmu\AppData\Local\Temp\blackout-005e-roundtrip-06a89aca5c1f4aab9f668de8d2d985bb`. Para testar o resultado real em Canvas isolado:

```powershell
.\.venv\Scripts\python.exe -X utf8 -B tests/rehearse_multiatlas.py $export
```

O ensaio sintético cobre `lumen`, `experimental_a`, `experimental_b` e `collision`; ele não integra a biblioteca artística. A abertura visual interativa do exemplo 005-E foi posteriormente confirmada pelo desenvolvedor.

Comandos de regressão usados nesta etapa, incluindo as suítes novas:

```powershell
node --test --test-isolation=none tests/collision.test.js tests/collision-map.test.js tests/map-structure.test.js tests/map-conversion.test.js tests/graphic-layers.test.js tests/multi-tilesets.test.js tests/tileset-images.test.js tests/multiatlas-operational.test.js
.\.venv\Scripts\python.exe -X utf8 -B -m unittest discover -s tests -p "test_*.py"
.\.venv\Scripts\python.exe -X utf8 -B -u tests/rehearse_promotion.py
.\.venv\Scripts\python.exe -X utf8 -B -u tests/rehearse_multiatlas.py $export
git diff --check
```


## Mapa artístico experimental — 005-F2

O mapa preparado é `assets/world/lumen_artistic.tmj`, separado do oficial. Para validar e executar round trip real com Tiled em um diretório temporário novo:

```powershell
Set-Location C:\Mateus\Blackout
powershell -NoProfile -File scripts/validate-lumen.ps1 -Experimental -Map Artistic
$dest = Join-Path $env:TEMP ('blackout-f2-export-' + [guid]::NewGuid().ToString('N'))
powershell -NoProfile -File scripts/test-multiatlas.ps1 -World (Join-Path (Get-Location) 'assets/world') -Destination $dest -Artistic
Start-Process -FilePath (Join-Path $env:ProgramFiles 'Tiled\tiled.exe') -ArgumentList '"C:\Mateus\Blackout\assets\world\lumen_artistic.tmj"'
```

O Tiled processa quatro atlas gráficos e Collision; as cinco camadas e a máscara são comparadas com a origem. Os três TSJ artísticos completos mantiveram suas contagens; a ressalva do TSJ sintético parcialmente preenchido permanece. O mapa preparado não tem composição artística aplicada e não é carregado pelo jogo normal. A inspeção visual do desenvolvedor ainda não foi confirmada; conferir os cinco tilesets, a ordem das camadas e Collision e fechar sem salvar alterações acidentais.

O ensaio de demonstração usa `scripts/create-artistic-demonstration.js <novo-diretorio-temporario>`, `scripts/test-multiatlas.ps1 -Artistic` e `tests/rehearse_artistic_roundtrip.py <diretorio-exportado>`. Os comandos das suítes incluem adicionalmente `tests/artistic-map.test.js` no Node, `tests/test_artistic_map.py` no unittest e o ensaio Chrome artístico; nenhum deles exige modificar o mapa preparado.
