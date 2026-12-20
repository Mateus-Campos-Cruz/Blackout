# Contrato de mapas e portais — esquema 1 / saves 2

O catálogo é `assets/world/maps.json`. A entrada artística usa o gerenciador; a oficial conserva seu adaptador e save v1. Os mapas são ortogonais, finitos e usam grade 32 × 32. As dimensões vêm do descritor, sem exigir 64 × 44.

## Catálogo e carregamento

Cada descritor contém `id` estável, `name`, `kind`, `file`, `width`, `height`, `tileSize: 32`, `arrivals` e dependências. Mapas residenciais acrescentam `tilesets` com os descritores esperados, `resources`, `lights` e `lighting` (ambient, opacity, intensity). O catálogo tem `version: 1`, `initial` e `transitionMs` (240 ms por metade do fade).

`kind: artistic` identifica a Rua 9 preservada; o carregador residencial é o caminho reutilizável para novos cenários com recursos catalogados. Adicionar um cenário exige registrar suas dependências e atlas. Não há descoberta livre de arquivos nem geração de mapas.

Os caminhos são relativos a `assets/world/`, sem caminhos absolutos, URLs, barras invertidas, query strings, codificação percentual ou segmentos de navegação. Identificadores usam `[a-z][a-z0-9_]{0,63}`. Referências inexistentes, GIDs transformados ou sem atlas, dimensões divergentes e recortes incompatíveis interrompem a preparação. O cenário ativo só muda após a preparação obrigatória e validação da chegada. Uma falha conserva o cenário anterior e apresenta um toast.

## Edição no Tiled

A residência é `assets/world/residence_demo.tmj`. Possui `terrain`, `details`, `structures`, `foreground`, `Entities` e `Collision` oculta. A física é independente da arte. Sprites de objetos têm dimensões nativas e coordenadas Tiled de canto inferior esquerdo. O adaptador aplica `anchor_px` do recurso para ordenar por profundidade; objetos sobre móveis usam `parent` para compartilhar a ordenação do suporte.

A conexão da Rua 9 fica em `assets/world/rua9_connections.tmj`, um mapa auxiliar editável no Tiled, com as mesmas dimensões da Rua 9. O catálogo associa esse arquivo ao mapa artístico original. Isso mantém os bytes, as 2.816 células e todas as identidades anteriores intactos. Não copie as camadas gráficas ou físicas para o auxiliar. Nele, use objetos ponto na única camada `Entities`.

Exemplo de objeto portal (propriedades personalizadas no Tiled):

```json
{
  "id": 3, "name": "entrada_residencia", "type": "portal",
  "point": true, "x": 784, "y": 304,
  "properties": [
    {"name": "targetMap", "type": "string", "value": "residencia_demo"},
    {"name": "targetSpawn", "type": "string", "value": "entrada_principal"},
    {"name": "interaction", "type": "string", "value": "manual"},
    {"name": "enabled", "type": "bool", "value": true}
  ]
}
```

O `name` é a identidade persistente, única dentro do mapa. O ID numérico Tiled também deve ser único. O portal é usado com E a menos de 58 pixels; não é acionado pelo contato. Soltar e pressionar novamente, com intervalo de 350 ms após o fade, evita retornos involuntários.

Uma chegada usa `type: arrival`, `name` igual ao identificador declarado em `arrivals`, coordenadas em pixels e propriedades `direction` (`up`, `down`, `left`, `right`), `ionX` e `ionY` (offsets em pixels, até 96 por eixo). O corpo de Matteo precisa caber na física. Câmera e mapas da interface são recalculados a partir do cenário ativo. Cenários menores são centralizados sem redimensionar os sprites.

| Mapa | Chegada | Posição | Direção / Íon |
| --- | --- | --- | --- |
| rua9 | inicio | 336,400 | down / 24,-40 |
| rua9 | retorno_residencia | 784,336 | down / 0,32 |
| residencia_demo | entrada_principal | 336,432 | up / 0,-32 |
| residencia_demo | retorno_quarto | 112,352 | down / 0,32 |

O portal de saída fica em 336,464 e retorna a `rua9 / retorno_residencia`. A chegada está um passo antes da porta. Portais residenciais internos adicionais seguem o mesmo contrato; não exigem outra página HTML.

## Objetos domésticos

Um objeto gráfico referencia `resource` (ex.: `LUM-T13-D-00`) e seu GID local ao TMJ. `prop` é decorativo; `door` usa `open`; `toggle` usa `on`; `collectible` usa `collected`. Esses estados são booleanos. Porta fechada acrescenta bloqueio dinâmico sobre sua célula, sem reescrever Collision. Não se pode fechá-la sobre Matteo.

As seis portas usam as quatro orientações reais do T13. Os metadados escolhem os três estados explícitos. A interpolação gráfica usa o estado parcial por 120 ms; o pacote não fornece uma animação de porta com frames intermediários. Não se inventaram quadros. A física muda no comando; o estado parcial comunica a mudança. A porta externa prioriza o portal.

O equipamento `luz_residencial` alterna entre G-12 e G-11 e sua emissão acompanha `on`. Isso não cria uma rede elétrica nem desliga todas as luminárias. A caixa examinável é um estado de demonstração local, sem efeito na campanha.

Na revisão visual, a disponibilidade de energia passou a ser compartilhada: `global.cityPowered`, opcional no save v2, inicia em `false` e é conservada entre mapas. `window.blackoutWorld.setPower(boolean)` e o controle APAGÃO/ENERGIA LIGADA alteram esse estado. `on` continua sendo o comando local do equipamento; sem energia global, sua emissão de rede é suprimida. Íon, vela, emergência e os dispositivos essenciais da campanha independem desse estado. A chave LUZ não altera energia ou saves. As sete luminárias circulares G-04 foram retiradas da composição; os demais IDs permanecem estáveis. A paleta clara das paredes é uma transformação de apresentação em cache, sem modificar os atlas originais.

## Persistência e isolamento

`blackout_world_v2` armazena `version: 2`, `activeMap`, posição/vida/direção/modo de Matteo, posição de Íon, `global`, `maps` e timestamp. `global` contém os quatro campos narrativos existentes (`phase`, `upgrades`, `archive`, `complete`). `maps[mapId].entities[entityId]` contém estados booleanos locais; o checkpoint também é local. Inimigos usam suas identidades Tiled, mantendo a correspondência com os `saveId` históricos.

Entrar/sair salva o estado local em memória. P, menu, coletas e ações já persistentes gravam no navegador. HP parcial de inimigos, projéteis, efeitos e janela temporária de PEM não são estados permanentes; inimigos derrotados permanecem derrotados. Ataques ficam bloqueados durante a transição.

Na ausência do v2, o v1 artístico é validado e convertido. A origem `blackout_lumen_artistic_v1` permanece intacta; a conversão só grava na nova chave após validação. Um v2 inválido não faz fallback silencioso para v1. O save oficial `blackout_lumen_v1` não participa da migração. Dados inválidos são informados, sem remoção automática.

## Recursos e diagnóstico

O gerenciador deduplica preparações concorrentes, cancela ativações obsoletas e mantém até dois contextos. Atlas compartilhados são deduplicados por URL durante a sessão; buffers de iluminação pertencem ao cenário, são reinicializados na troca e descartados na expulsão do cache. Não há segundo RAF ou timers de transição: o fade usa o ciclo existente.

`window.blackoutWorld.diagnostics()` informa mapas em cache, pendências, imagens e tempos. `window.blackoutLighting` sempre aponta para o cenário ativo. Os controles LUZ/qualidade continuam disponíveis, com ambiente independente para o interior. A cache de imagens dura a sessão; uma política de orçamento de texturas para mundos muito maiores ainda poderá ser necessária.

Validação: `node --test tests/world.test.js`, `python -X utf8 tests/roundtrip_world.py` e `python -X utf8 tests/rehearse_world.py docs/009-evidencias`. O preparador de arte é `tools/prepare-residence.py`; ele é reprodutível, mas recria os novos arquivos da residência: não o rode sobre edições abertas ou alterações manuais que queira preservar.
