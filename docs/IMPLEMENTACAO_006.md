# Implementação 006 — ordenação de profundidade

A fila dinâmica integra o renderizador compartilhado pelas entradas oficial e artística. Terrain, details e structures são desenhadas antes da fila; placas de edifícios mantêm sua passagem anterior. Foreground, HUD e mapa ampliado permanecem depois. Collision não é desenhada.

A fila inclui árvores, caixas, postes, painéis, Maia, barreira, interruptor, registro, saída, melhoria, inimigos e Matteo. A chave de profundidade é o apoio em coordenadas do mundo: jogador y+22 e inimigos y+18, independentes do quadro, direção ou largura de ataque; objetos procedurais usam a base das primitivas. Empates usam prioridade de tipo e ordem estável de inserção. A câmera só define um recorte conservador de 128 pixels. A fila e seus registros são reutilizados e ordenados uma vez por quadro. Íon permanece em passagem aérea posterior, com laser; projéteis, efeitos e marcadores também permanecem em passagem especial. Efeitos associados a inimigos são desenhados com o próprio inimigo. Não existem sombras separadas no renderizador anterior.

Foram executados 128 testes JavaScript, zero falhas, incluindo nove novos testes de ordenação e renderização com Canvas simulado. A regressão JavaScript inclui campanha experimental determinística de 833 quadros, combate, portão e save isolado, com APIs e imagens simuladas. O navegador real e os testes Python não foram executados nesta sessão: as ferramentas retornaram "Unsupported dynamic tool namespace: null". Na execução interna anterior não havia medição comparativa, capturas ou confirmação em Chrome; os resultados externos posteriores estão registrados abaixo. Mudanças de sobreposição são intencionais e não autorizam substituir referências automaticamente. A aprovação final depende desses testes e da avaliação manual.

Para validação externa no PowerShell, na raiz do repositório, em ambiente já configurado:

```powershell
$testes = @(Get-ChildItem tests -Filter '*.test.js' | ForEach-Object { $_.FullName })
node --test --test-isolation=none $testes
.\.venv\Scripts\python.exe -X utf8 -B -m unittest discover -s tests -p "test_*.py"
.\.venv\Scripts\python.exe -X utf8 -B -u tests/rehearse_promotion.py
.\.venv\Scripts\python.exe -X utf8 -B -u tests/rehearse_artistic.py
$capturas = Join-Path $env:TEMP ('blackout-006-' + [guid]::NewGuid().ToString('N'))
.\.venv\Scripts\python.exe -X utf8 -B -u tests/rehearse_artistic_playable.py $capturas
```

Os oito quadros históricos devem ser inspecionados para distinguir oclusões intencionais de defeitos; não atualizar snapshots sem revisão. Para avaliação manual, iniciar o servidor local e abrir http://127.0.0.1:8000/artistic.html. Cruzar árvores em ambos os sentidos, verificar Maia, inimigos e objetos urbanos, atacar perto de objetos altos e observar Íon. Também testar a entrada oficial, HUD, mapa ampliado, portão e save.

A futura 007 poderá fornecer objetos do Tiled ao mesmo mecanismo, após definição de identidades e âncoras persistentes e validação; isso ainda não foi implementado. PERF-001 continua aberto. Arquivos alterados nesta etapa: game.js, tests/depth-sort.test.js, PROJECT_PROGRESS.md e este documento. Mapas, física, combate, saves e recursos gráficos não foram alterados.


## Encerramento automatizado — validação externa

Conforme resultados fornecidos pelo desenvolvedor, a validação externa da 006 aprovou 284 testes: 128 JavaScript, 40 Python, 91 Chrome oficial, 10 de imagens, oito de atlas e sete do protótipo jogável, com zero reprovações. O inventário consolidado do projeto é de 301 testes e 12 verificações complementares. Esses resultados externos não foram reexecutados nesta atualização documental. As campanhas oficial e experimental tiveram 833 quadros de caminhada; os oito quadros históricos foram idênticos à referência 300f9b2 com adaptação dos textos canônicos em memória. Foram relatados 159 arquivos com hashes preservados. As capturas informadas estão no diretório temporário blackout-006-038b29c0d1744a689f5d84d071089ff5.

Medições preliminares informadas: na 005, oficial 2,492 ms e 578 chamadas e artística 3,323 ms e 589 chamadas; na 006, oficial 2,110 ms e 574 chamadas e artística 2,563 ms e 585 chamadas. São medições pontuais, sem garantia de ganho permanente. PERF-001 permanece aberto. A aprovação automatizada foi informada; a avaliação manual específica de profundidade ainda depende da confirmação do desenvolvedor. Os snapshots históricos devem ser preservados. A 007 não foi iniciada.
