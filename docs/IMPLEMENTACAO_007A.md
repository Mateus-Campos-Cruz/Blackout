# Implementação 007-A — fachadas experimentais LUM-T03

A entrada artística usa uma cópia sem alterações do atlas LUM-T03, em `assets/world/tilesets/lumen/lumen_facades_03.png`, e o descritor externo de 16 tiles 32 × 32. O SHA-256 é `c59c926ea8c4640f2f9d0df0a17396bd609a2509bf3539a76a01877eddd778cf`. A entrada oficial mantém seus próprios recursos.

## Composição e profundidade

Três fachadas frontais experimentais ocupam 12 células em structures, todas já bloqueadas por Collision: residencial em x=3–6, comercial em x=8–11 e industrial em x=13–16, na linha y=8. Foram utilizados oito índices distintos do atlas, em 12 posições. As outras quatro camadas e as 39 entidades anteriores permanecem iguais ao commit 485edd6; três entidades facade foram adicionadas. Collision permanece com 2.816 células, 1.709 livres e 1.107 bloqueadas.

Cada entidade facade é um retângulo Tiled alinhado à grade, com altura 32 e largura de dois a oito tiles. As células correspondentes de structures devem conter exclusivamente tiles do atlas autorizado, ocupar células bloqueadas e não se sobrepor a outras fachadas. As extremidades exigem índices locais 06 e 07, respectivamente à esquerda e à direita; índices 06 e 07 não são permitidos no interior. O adaptador rejeita tiles T03 não associados a um grupo, GIDs transformados, referências desconhecidas e composições incompatíveis. Objetos Tiled com GID arbitrário permanecem bloqueados.

No jogo, structures continua editável e visível no Tiled. Na renderização, as células associadas são omitidas da passagem de structures e desenhadas uma única vez como grupo na fila de profundidade, com âncora comum no centro inferior do retângulo; `depthOffset` é opcional e afeta apenas a profundidade visual. O recorte da câmera usa margem conservadora para a largura máxima. Íon e efeitos especiais mantêm as passagens existentes.

Para editar, no Tiled altere os tiles de uma fachada em structures mantendo as extremidades e as células bloqueadas; para movê-la, mova também o retângulo correspondente em Entities, alinhado aos tiles. Use nomes únicos e tipo facade. Não altere Collision para esta demonstração. Após salvar, recarregue artistic.html. Edições incompatíveis são rejeitadas em vez de recorrer a um fallback.

## Validação

A suíte JavaScript passou com 148 testes, incluindo oito novos de cadastro, 16 índices locais, composição, orientação, máscara, segurança, ordenação e recorte. Chrome real executou o ensaio do protótipo antes e depois, com oito aprovações em cada execução; a campanha teve 833 quadros. O teste adicional contou 12 desenhos T03 por quadro, uma vez para cada célula, e gerou capturas reais de Canvas comparáveis com a mesma posição. O cenário anterior foi obtido do commit 485edd6 em memória, com o descritor T03 acrescentado apenas para o carregador atual; nenhum arquivo histórico foi sobrescrito.

Capturas em diretório temporário: `C:\\Users\\lilmu\\AppData\\Local\\Temp\\blackout-007a-canvas-VqQVD7`. Os pares antes/depois mostram as três fachadas com Matteo. A validação da ordem em ambos os lados usa Canvas simulado: os blocos físicos existentes impedem uma demonstração jogável de passagem por trás das três fachadas colocadas.

O Tiled exportou e reabriu duas vezes uma cópia temporária com 42 entidades, seis tilesets, camadas e máscara sem divergências normalizadas. Também exportou os seis TSJs com contagens e dimensões preservadas. Uma cópia foi editada programaticamente em structures e exportada pelo Tiled, mantendo o novo índice e a máscara; isso não substitui a inspeção manual da interface do editor.

A ferramenta Python da sessão retornou `Unsupported dynamic tool namespace: null`. Assim, testes Python e scripts operacionais dependentes não foram executados aqui. A confirmação externa posterior está registrada abaixo. Comandos utilizados:

```powershell
Set-Location C:\\Mateus\\Blackout
.\\.venv\\Scripts\\python.exe -X utf8 -B -m unittest discover -s tests -p "test_*.py"
powershell -NoProfile -File scripts/validate-lumen.ps1 -Experimental -Map Artistic
$destino = Join-Path $env:TEMP ('blackout-007a-' + [guid]::NewGuid().ToString('N'))
powershell -NoProfile -File scripts/test-multiatlas.ps1 -World assets/world -Destination $destino -Artistic
```

A aprovação estética e a inspeção manual no Tiled continuam pendentes. O pacote fornece apenas uma faixa frontal de 32 pixels; não contém telhados, laterais ou cantos internos em planta. A arquitetura agrupa as células por fachada, mas novos pacotes como T04–T07 precisarão de contratos próprios; não estão integrados. A 008 não foi iniciada.


## Encerramento técnico — validação externa

O desenvolvedor informou 148 testes JavaScript aprovados, incluindo oito testes novos de fachada, e 40 testes Python aprovados em 14,989 segundos. Informou também validação operacional aprovada e duas exportações reais pelo Tiled sem divergências, com seis tilesets, mapa 64 × 44, 2.816 células físicas (1.709 livres e 1.107 bloqueadas) e SHA-256 de origem preservado. A campanha experimental foi preservada em 833 quadros. A existência do diretório de exportação informado foi conferida; as suítes não foram repetidas neste encerramento.

Os oito testes novos são casos distintos. O inventário numérico passa de 313 a 321 casos considerando-os, mas a equivalência integral da cobertura anterior não foi comprovada: a comparação direta de todos os metadados da camada structures foi removida do teste histórico ao adaptá-lo para as 12 células novas. Em verificação independente de leitura neste encerramento, os metadados atuais de structures coincidiram com o commit 485edd6. A restauração dessa verificação automatizada permanece pendente; o total de 321 não deve ser interpretado como prova de cobertura integral inalterada. Os resultados históricos e atuais pertencem a execuções distintas.

O atlas possui 16 tiles cadastrados, com oito tipos utilizados em três fachadas e 12 células previamente bloqueadas. A aprovação estética do desenvolvedor, a inspeção manual da interface do Tiled e a validação de passagem atrás das fachadas em gameplay real permanecem pendentes; a física atual limita essa passagem. PERF-001 e as demais pendências anteriores permanecem abertos. Não foram iniciadas as implementações 007-B ou 008.
