# Implementação 007 — entidades configuráveis pelo Tiled

A entrada artística lê a object layer obrigatória `Entities` de `assets/world/lumen_artistic.tmj`. O adaptador rejeita sua ausência ou invalidez e não usa as posições internas como fallback. A entrada oficial continua com o mapa e os dados legados. As cinco camadas anteriores e os tilesets do mapa artístico foram comparados com o commit a710923 e não mudaram.

## Entidades e coordenadas

A migração criou 39 objetos: spawn, checkpoint, Maia, portão, interruptor, Registro 19-A, saída e melhoria; quatro drones, um cão e um humanoide; quatro árvores, seis caixas, 11 postes e quatro painéis. As posições foram comparadas com o legado. Íon segue Matteo e seu ponto inicial acompanha o spawn.

Cada objeto usa nome persistente único e tipo/classe autorizado: spawn, checkpoint, npc, drone, dog, humanoid, tree, lamp, crate, panel, gate, switch, archive, exit ou cell. As oito categorias singulares são obrigatórias. Para objetos de ponto, x/y são o próprio ponto de apoio; retângulos usam centro inferior. Coordenadas são pixels do mundo, sem rotação nem deslocamento de camada. Objetos gráficos com GID, formas poligonais, elipses e texto são rejeitados até existir um contrato seguro para sua integração; não há caminhos ou código arbitrário fornecidos pelo mapa.

Propriedades opcionais `depthOffset` (int ou float) alteram somente a âncora visual do objeto. Inimigos exigem `saveId` inteiro não negativo e único; os seis anteriores mantêm nomes enemy_0 a enemy_5 e IDs numéricos 0 a 5, com os tipos históricos. O interruptor exige `target` string com o nome de um portão. Referências, propriedades, nomes e tipos desconhecidos ou duplicados são rejeitados. Personagens e pontos interativos devem estar em célula física livre; o portão deve estar em célula bloqueada.

A camada Collision continua sendo a autoridade física. A célula do portão dinâmico é derivada da entidade e deve estar bloqueada na máscara; PEM, exceção temporária de laser e abertura seguem as regras existentes. A mudança de posição não redesenha a máscara: uma célula anteriormente bloqueada continua bloqueada. Spawn, NPC, objetos e inimigos alimentam a ordenação existente; Íon permanece aéreo. A futura representação de fachadas compostas deve definir grupos e âncoras compartilhadas antes de uso; LUM-T03 não foi integrado.

Os formatos e chaves dos saves continuam `blackout_lumen_v1` e `blackout_lumen_artistic_v1`. A ordenação dos objetos não determina IDs de inimigos; o teste carregou um save v1 com inimigos mortos e objetos reordenados. Alterar deliberadamente os IDs persistentes de entidades novas depois de salvar não é uma migração de save.

## Edição no Tiled

Abra `assets/world/lumen_artistic.tmj` no Tiled. Selecione a camada Entities e um objeto; arraste-o a uma célula compatível com Collision, sem alterar a máscara. O nome é o identificador persistente e o tipo/classe define seu comportamento. Para adicionar, crie um objeto de ponto, atribua nome único e um dos tipos autorizados; inimigos precisam de saveId não utilizado. Para um interruptor, target deve apontar ao nome do portão. As categorias obrigatórias singulares não podem ser duplicadas. Salve o mapa, inicie o servidor local e abra `http://127.0.0.1:8000/artistic.html`. Não salve uma cópia experimental sobre o mapa permanente.

## Validação executada

A suíte JavaScript completa passou com 140 testes e zero falhas. Inclui carregamento, rejeição de configurações inválidas, equivalência das posições, reordenação e save anterior, portão, PEM e laser, spawn e checkpoint. O ensaio em memória da campanha artística percorreu 833 quadros.

Chrome real, com perfis temporários e servidor local, executou 91 testes oficiais, sete do protótipo jogável e sete da composição, todos aprovados; também passaram seis testes normais de carregamento de imagens e seis de atlas artísticos. A campanha artística do teste de navegador percorreu 833 quadros. Uma demonstração separada serviu ao Chrome uma cópia temporária com Maia em outra posição; o motor carregou a nova coordenada e a interação abriu o diálogo. A cópia foi guardada em um diretório temporário, sem modificar o mapa permanente.

O Tiled real exportou e reabriu duas vezes uma cópia temporária do mapa. O leitor operacional comparou 39 entidades, quatro camadas gráficas, a máscara de 2.816 células e os descritores e imagens dos tilesets: zero divergências normalizadas. O comparador operacional foi ampliado para incluir entidades. A demonstração e o round trip não constituem aprovação visual manual.

A ferramenta de configuração Python desta sessão retornou `Unsupported dynamic tool namespace: null`; por isso os testes Python e os scripts PowerShell que os invocam não foram executados. Esses comandos foram posteriormente executados externamente; os resultados informados estão no encerramento abaixo:

```powershell
Set-Location C:\Mateus\Blackout
.\.venv\Scripts\python.exe -X utf8 -B -m unittest discover -s tests -p "test_*.py"
powershell -NoProfile -File scripts/validate-lumen.ps1 -Experimental -Map Artistic
$destino = Join-Path $env:TEMP ('blackout-007-roundtrip-' + [guid]::NewGuid().ToString('N'))
powershell -NoProfile -File scripts/test-multiatlas.ps1 -World assets/world -Destination $destino -Artistic
```

Uma tentativa inicial da regressão Chrome com servidor estático sem atlas sintéticos teve falhas de carregamento; a repetição com os recursos sintéticos exigidos passou. Nenhuma configuração de segurança foi alterada. A 008 não foi iniciada.


## Encerramento da 007 — validação externa

O desenvolvedor informou aprovação externa de 40/40 testes Python após a correção de tools/read-map.js, validação operacional do mapa artístico e dois ciclos Tiled sem divergências, preservando 39 entidades, cinco tilesets, 2.816 células físicas, 1.709 livres e 1.107 bloqueadas e os hashes de origem. Diretório informado: C:\\Users\\lilmu\\AppData\\Local\\Temp\\blackout-007-roundtrip-bae3496b1df342348f3d02a011e9c08e. A existência do diretório foi conferida; os testes não foram repetidos neste encerramento.

Na 007, foram executados anteriormente 140 testes JavaScript, 91 testes Chrome oficiais e sete do protótipo em Chrome, todos aprovados; uma demonstração independente no Chrome real carregou Maia reposicionada em cópia temporária e abriu seu diálogo. O inventário consolidado é de 313 testes: aos 301 registrados na 006 acrescentam-se os 12 testes JavaScript da 007; as 12 verificações complementares históricas permanecem separadas. Esse inventário combina execuções de etapas diferentes, não uma única execução nova.

A revisão de collision.js constatou a seleção da célula do portão pela entidade e validação de célula bloqueada, com posição histórica para mapas legados. Limites sólidos, máscara, abertura e exceção temporária do laser permanecem. Os testes existentes foram preservados, com adaptações de fixture e dependências e novos casos; as ferramentas passaram a comparar Entities. Em tools/read-map.js, a verificação antecipada de múltiplos tilesets foi restringida aos mapas com Entities, preservando a ordem e a mensagem históricas do validador oficial. A suíte Python externa informou 40 aprovações após a correção.

Objetos gráficos com GID seguem rejeitados: ainda não há contrato de recurso, geometria ou âncora compartilhada para fachadas. PERF-001 e as demais pendências técnicas permanecem abertas. A 008 não foi iniciada e LUM-T03 não foi integrado.
