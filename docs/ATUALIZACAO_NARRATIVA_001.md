# Atualização narrativa 001 — conclusão e validação

O [cânone vigente](CANONE_BLACKOUT.md) incorpora as três decisões do criador e os trechos narrativos recuperados na conversa. A fonte original informada pelo criador permanece histórica; ela não foi encontrada como arquivo neste repositório nem modificada. A vela, a Mata de Vidro, o Complexo Orbital, os arquivos, os elementos comuns dos finais e G16 foram documentados como cânone futuro, sem afirmar que já estejam implementados no jogo. As condições específicas dos finais e os atributos não fornecidos de Bruny não foram inventados.

## Contagem dos testes JavaScript

Os **108** testes da referência 005-F3 são 89 testes independentes, quatro de composição, sete de `artistic-map.test.js` e oito de `multiatlas-operational.test.js`. Na execução posterior com **101**, passaram os mesmos 89 e quatro de composição mais oito novos testes 005-F4 (quatro de `artistic-entry.test.js` e quatro de `artistic-gameplay.test.js`): 89 + 4 + 8 = 101. Portanto, a diferença líquida de sete não representa sete testes identificáveis que sumiram: **15 testes anteriores ficaram fora da contagem** e oito novos foram acrescentados. Os sete de `artistic-map.test.js` foram bloqueados pelo subprocesso no hook; os oito multiatlas não foram reexecutados na execução de 101. Não foram removidos ou substituídos por cobertura equivalente. A aprovação de 108 da 005-F3 foi relatada pelo desenvolvedor em execução externa anterior.

Posteriormente, o desenvolvedor informou que a suíte completa passou externamente com 119 JavaScript, incluindo os 108 de referência, oito da 005-F4 e três narrativos; também informou 40 Python, 91 Chrome oficial e dez testes de imagens aprovados. A mesma execução informou 12 inicializações complementares, campanha oficial em 833 quadros e a comparação dos oito quadros com adaptação textual controlada. Esses resultados são relato externo e não foram repetidos pelo Codex nesta retomada.

Nesta conclusão passaram os três testes específicos `tests/narrative-001.test.js` e `git diff --check`. Na atualização anterior passaram 101 testes JavaScript em subconjuntos e 40 Python. Os testes Chrome e os 15 testes anteriores pendentes não foram executados nesta conclusão. Os três testes narrativos não substituem o teste visual real, nem os 15 testes anteriores.

## Validação externa

Na raiz do repositório, em PowerShell externo, com as ferramentas existentes:

```powershell
# Todos os arquivos de teste JavaScript presentes no diretório de trabalho.
$testes = @(Get-ChildItem tests -Filter '*.test.js' | ForEach-Object { $_.FullName })
node --test --test-isolation=none $testes

# Atualização narrativa isoladamente.
node --test --test-isolation=none tests/narrative-001.test.js

# Python e regressão Chrome oficial, incluindo save v1, campanha e oito quadros.
.\.venv\Scripts\python.exe -X utf8 -B -m unittest discover -s tests -p "test_*.py"
.\.venv\Scripts\python.exe -X utf8 -B -u tests/rehearse_promotion.py
git diff --check
```

`rehearse_promotion.py` usa perfis temporários e executa `tests/tiled-tests.js`, incluindo o save v1 e a comparação visual. Os arquivos históricos de `tests/fixtures/` não são sobrescritos. A comparação de oito quadros aplica exclusivamente as substituições de texto autorizadas às referências antigas **em memória** e então compara os pixels; não se afirma que os quadros novos sejam idênticos aos históricos sem adaptação, pois HUD e letreiro mudaram intencionalmente. O ensaio foi posteriormente informado pelo desenvolvedor como aprovado externamente; veja o encerramento abaixo. O teste de salvamento oficial usa dados controlados; os testes não acessam o perfil pessoal. A suíte JavaScript completa inclui os testes 005-F4 que já estavam presentes no diretório de trabalho; eles não são parte do commit narrativo pretendido.

## Separação anteriormente proposta para versionamento

A orientação abaixo registra a proposta anterior de separar os commits. O encerramento da 005 autoriza um commit conjunto da Atualização Narrativa 001 com a integração artística 005-F4/F5/G; consulte o registro de encerramento abaixo.

Partindo de `bccd5e1`, o conteúdo exclusivamente narrativo compreende `index.html`, `docs/ASSET_PIPELINE.md`, `docs/PROMPT_CODEX_ANTIGRAVITY.md`, `tests/tiled-tests.js`, `docs/CANONE_BLACKOUT.md`, `docs/ATUALIZACAO_NARRATIVA_001.md` e `tests/narrative-001.test.js`. `game.js`, `README.md` e `PROJECT_PROGRESS.md` contêm alterações narrativas e alterações preexistentes 005-F4: selecionar apenas os trechos narrativos em revisão interativa, inclusive por edição manual de hunk se necessário. Não selecionar os trechos de configuração de modo, save e carregamento artístico, o endereço experimental no README ou a seção de progresso 005-F4.

`artistic.html` é um arquivo inteiro ainda não versionado de 005-F4, cujo texto também recebeu a alteração narrativa. Ele deve ficar fora do commit narrativo e permanecer intacto no diretório de trabalho; sua versão futura de 005-F4 já contém o texto atualizado. São exclusivos de 005-F4 `map-adapter.js`, `docs/IMPLEMENTACAO_005F4.md`, `docs/INTEGRACAO_ARTISTICA_005F.md` e os arquivos novos `tests/artistic-entry.test.js`, `tests/artistic-gameplay.test.js`, `tests/artistic-playable-browser.js`, `tests/artistic-playable.html` e `tests/rehearse_artistic_playable.py`. Não incluir esses arquivos. A exclusão anterior de `reference/lumen_concept_asset_sheet.png`, a pasta `art/`, `how --stat 187732a` e `reference/Prancha de Desenvolvimento Ambiental Lúmen.png` são pessoais e devem permanecer fora.

Para um commit posterior, o desenvolvedor pode usar `git add -p` nos três arquivos compartilhados, inspecionar cada trecho e usar a edição manual de hunk quando necessário; adicionar separadamente apenas os arquivos narrativos identificados; e revisar `git diff --cached` e `git diff --cached --check` antes de qualquer commit. Um arquivo novo completo como `artistic.html` não deve ser incluído parcialmente como se já existisse na base. Nenhum desses comandos de staging, commit ou push foi executado nesta tarefa.


## Encerramento da implementação 005 — protótipo e narrativa

O criador aprovou os novos terrenos para o protótipo após testar a entrada artística no navegador, além de aprovar movimentação, combate, utilidade de Íon, intuitividade dos poderes e interesse pela exploração. Essa aprovação não encerra a direção artística definitiva da Rua 9. O cânone vigente preserva Matteo, sua esposa Bruny, Íon, Rua 9, Lúmen e Registro 19-A.

Na auditoria externa mais recente, o desenvolvedor informou sete testes aprovados e zero reprovados em tests/rehearse_artistic_playable.py: páginas e física, falha sem fallback, isolamento e validação de saves, campanha artística com combate, PEM, laser, save e continuação, restauração ao reabrir, mapa ampliado e medição do renderizador. A campanha experimental durou 833 quadros de caminhada. Houve aviso WinError 10053 durante uma conexão de style.css, sem impedir a aprovação informada. Evidências: diretório temporário blackout-f4-play-84b2e4b75b554463a10b50c98bf4211d. Esses resultados foram informados pelo desenvolvedor, não executados pelo Codex neste encerramento.

O inventário consolidado informado reúne 292 testes: 119 JavaScript, 40 Python, 91 Chrome oficial, dez de gerenciamento de imagens, oito de atlas artísticos, cinco de round trip artístico, cinco multiatlas sintético, sete de composição artística e sete do protótipo jogável. Os sete últimos são a auditoria externa mais recente; os demais são resultados registrados anteriormente. Mantêm-se 12 verificações complementares de inicialização. As suítes não foram repetidas neste encerramento.

Na medição preliminar informada, o oficial teve 2,4916666667 ms e 578 chamadas de desenho; o experimental teve 3,3233333339 ms e 589 chamadas. Não são garantias de desempenho: PERF-001 permanece aberto para avaliação em dispositivos reais. Permanecem as demais pendências técnicas já registradas e as limitações visuais das construções e objetos provisórios, iluminação e ordenação por Y futuras. A 006 não foi iniciada.

A inspeção de integridade deste encerramento confirmou zero diferenças nas 2.816 células de Collision entre os mapas oficial e artístico, além de 91 hashes da biblioteca ART-002 coincidentes e o hash registrado do relatório. Os recursos de mundo, sprites e collision.js versionados permanecem iguais ao commit de referência.
