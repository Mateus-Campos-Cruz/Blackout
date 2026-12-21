# BLACKOUT — Implementação 014
## Ato I: Docas de Ferrugem

**Estado:** integração técnica concluída e regressão executada para avaliação manual. Não houve commit ou push. A aprovação estética final permanece com o diretor.

## Escopo entregue

As Docas estão disponíveis na campanha em `campaign.html`, após a conclusão da investigação de Lúmen. O mapa é independente e não reescreve `assets/world/lumen.tmj`, as conexões existentes nem Collision de Lúmen. A chegada e o retorno usam o gerenciador de mundos atual.

O mapa finito `assets/world/docks/docas_ferrugem_014.tmj` tem 64 × 44 células de 32 px, camadas `terrain`, `details`, `structures`, `foreground` e `Collision`, nove referências de atlas e uma camada `Entities`. A entrada fica no sudoeste, armazéns compõem a borda norte, pátios e trilhos ocupam o plano médio, cais e água ficam ao sul. Uma rota de circulação atravessa os pátios sem passar por cima das pilhas.

![Chegada real do jogador nas Docas](014-capturas/014-docks-entry.png)

![Composição de armazéns e pátio DOC-T01 no Canvas](014-capturas/014-docks-warehouses.png)

![Registro de pistas após explorar as Docas](014-capturas/014-docks-clues.png)

Capturas do prólogo e da investigação 013, reutilizadas pela regressão, também ficam em `docs/014-capturas/`. Resultados e métricas de Chrome estão em `results.txt` e `metrics.json`.

## Arte e composição

O pacote DOC-T01 v1.1 foi validado antes da integração. `tests/verify_doc_t01.py` confere os 439 arquivos listados em `SHA256SUMS.txt`: nenhum ausente ou extra, hashes corretos. O diretório original `art/lumen/DOC-T01/` foi preservado sem edição. Os atlas de runtime foram copiados para `assets/world/docks/`.

Foram integrados terreno industrial, água animada, módulos de contêiner, portas, nove atlas e seus metadados Tiled, três composições nativas de armazém, equipamento, trilho, cerca, objetos portuários, máscara emissiva de um contêiner refrigerado e regra de iluminação. A animação `doc_water_01` usa quatro quadros de 32 × 32 a cada 210 ms e para quando movimento reduzido está ativo. O mapa minimizado e a janela de mapa maior mostram o nome da região e a paleta industrial.

As três entidades arquitetônicas usam suas âncoras de base DOC-T01:

| Construção | Âncora nativa | Dimensões |
| --- | ---: | ---: |
| Armazém portuário | `(112,159)` | 224 × 160 px |
| Depósito logístico | `(96,127)` | 192 × 128 px |
| Escritório de operações | `(80,127)` | 160 × 128 px |

O atlas D contém 52 IDs catalogados dentro de uma imagem 8 × 7. O Tiled reserva 56 GIDs pela grade e normaliza o `firstgid` seguinte. Os quatro tiles adicionais são transparentes, sem ID narrativo ou uso no mapa. O `.tmj` e o adaptador usam 56 como capacidade de grade para manter GIDs válidos e um round trip sem deslocar as famílias seguintes.

## Exploração e progressão

Depois de `game.complete` em Lúmen, o portal de ida aparece no ponto de saída que já existia no mapa. O destino `docas_ferrugem` recebe Matteo e Íon em uma chegada livre, junto ao checkpoint. O portal no cais volta a `retorno_oficina`, uma chegada já existente no catálogo de Lúmen. Portais e mapas usam transição, cache e salvamento do gerenciador atual.

Há inspeção ambiental no armazém, pátio, terminal, cais e limite operacional. O terminal apresenta lacunas nos registros logísticos; a exploração registra duas pistas adicionais no caderno, sem duplicá-las ao rever pontos. O caderno **PISTAS · I** e a tecla **I** continuam disponíveis nas Docas.

A área operacional futura está cercada graficamente e bloqueada na camada `Collision`. Não há entidade, script ou encontro de Guindaste-9 nesta implementação. A Bíblia situa a recuperação do manifesto após o confronto com Guindaste-9; por isso o terminal público oferece indícios de movimentação e registros incompletos, mas não o manifesto. O acesso e a conclusão da investigação em Lúmen permanecem salvos e o jogador pode voltar.

## Save e migração

O save permanece em `blackout_campaign_012_v1`. O snapshot narrativo recebe um campo `docks` aditivo com entrada, pistas, áreas visitadas e objetivo. `world-session.js` continua armazenando posição, checkpoint e entidades por mapa. Saves sem o campo novo são carregados com valores iniciais das Docas; saves 012/013 preservam prólogo, Robot, Registro 19-A e progresso anterior.

Íon acompanha a direção atual de Matteo com uma órbita suave entre quatro posições laterais, em vez de manter um único deslocamento à direita. O sprite e as habilidades permanecem os mesmos; a mudança afeta somente o ponto de acompanhamento.

O teste real encontrou que ativar um mapa diferente durante a continuação podia substituir o estado da barreira do mapa anterior. A restauração agora lê a barreira salva de Rua 9 antes de ativar o destino e não tira snapshot do mapa inicial temporário durante migração. A regressão verifica Robot e Registro 19-A antes e após a travessia.

## Testes e resultados

- `python -X utf8 tests/verify_doc_t01.py`: **439/439 hashes corretos**.
- `node tests/docks_014.test.js`: atlas, sprites nativos, animação, emissivo, dimensões, chegada, rotas alcançáveis, cerca física, retorno e ausência de chefe aprovados.
- `python -X utf8 tests/roundtrip_docks_014.py`: dois ciclos reais de import/export com Tiled 1.10; dimensões, cinco camadas, GIDs, atlas, entidades, propriedades e coordenadas permanecem iguais.
- `python -X utf8 tests/rehearse_prologue.py docs/014-capturas`: **6 grupos passaram, 0 falharam** em Chrome real. Inclui nova campanha, sequência 012, diálogos/Robot/Registro 19-A, travessia, inspeção das Docas, pistas, save/continue, retorno e save legado do protótipo.
- `node --test tests/*.test.js`: **219 testes passaram, 0 falharam** na regressão JavaScript completa. Inclui cobertura do acompanhamento de Íon nas quatro direções.
- `python -X utf8 -m unittest discover -s tests`: **53 testes passaram** na regressão Python completa.
- `node --check` passou para os módulos e testes JavaScript alterados.

Não foi feita sessão em dispositivo móvel físico. A revisão visual em Chrome e a aprovação de composição pelo diretor permanecem pendentes.

## Arquivos de referência

- [Planta integrada](014_PLANTA_PRELIMINAR.md) e [esquema visual](014-planta-composicao-preliminar.svg).
- [Seleção técnica de versionamento](014_VERSION_FILES.txt).
- `assets/world/maps_010.json` — descritor de mapa, atlas, sprites e animação.
- `assets/world/docks/` — mapa, nove atlas/TSJ, sprites compostos, Collision, luz e água.
- `world-maps.js`, `world-session.js`, `campaign-session.js`, `game.js` — carga, mapas, migração, narrativa e apresentação.
- `tests/docks_014.test.js`, `tests/roundtrip_docks_014.py`, `tests/verify_doc_t01.py` e `tests/prologue-browser.js` — validação direcionada e Chrome.
