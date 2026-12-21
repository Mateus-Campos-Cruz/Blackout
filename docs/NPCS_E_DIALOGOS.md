# Contrato de NPCs e diálogos — 011

Os NPCs da entrada `definitive.html` são definidos em overlays TMJ separados. O campo opcional `npcs` de cada descritor em `assets/world/maps_010.json` aponta para o overlay correspondente. O mapa gráfico, Collision e os interiores aprovados não são modificados.

## Configuração no Tiled

Overlay ortogonal finito, grade 32 × 32, dimensões iguais às do cenário, sem tilesets, com uma camada de objetos chamada `Entities`. Cada NPC é um objeto ponto: sua posição é o apoio dos pés. O `name` é a identidade persistente; o `id` numérico é o ID local do editor. Ambos devem ser únicos dentro do overlay. Identidade e aparência são independentes.

Exemplo real equivalente ao comerciante, em `mercado_npcs_011.tmj`:

```json
{
  "id": 1, "name": "merchant_rua9_01", "type": "npc",
  "point": true, "x": 208, "y": 176,
  "properties": [
    {"name":"label","type":"string","value":"Comerciante"},
    {"name":"appearanceId","type":"string","value":"merchant"},
    {"name":"behaviorId","type":"string","value":"merchant"},
    {"name":"dialogueId","type":"string","value":"merchant_initial"},
    {"name":"direction","type":"string","value":"down"},
    {"name":"enabled","type":"bool","value":true},
    {"name":"area","type":"string","value":"{\"x\":160,\"y\":128,\"w\":128,\"h\":96}"},
    {"name":"route","type":"string","value":"[]"},
    {"name":"speed","type":"int","value":32}
  ]
}
```

`area` é um retângulo em pixels; `route` é uma lista JSON de pontos `{x,y}` em pixels, exigida para patrulhas. As propriedades string permitem edição no Tiled sem executar scripts. Direções: `up/down/left/right`; os aliases `north/south/west/east` são normalizados. Velocidade: até 64 px/s; comportamentos móveis exigem valor positivo.

Comportamentos: `stationary`, `patrol`, `wander`, `merchant`, `community_resident`. Atores fixos podem ceder espaço ao jogador dentro da área permitida. NPCs não acrescentam colisões para Matteo. A navegação usa o corpo de referência de 20 × 18 px, a máscara física e as portas atuais, independentemente dos pixels do sprite. Caminhos são locais à área autorada; portais e chegadas reservam 64 px. Há no máximo duas buscas por atualização, com intervalo mínimo de 0,8 s por ator, sem timers próprios.

Validação rejeita identidades duplicadas/reservadas, modelos e conversas não registrados, posições bloqueadas, áreas inválidas, rotas incompatíveis, sobreposição inicial e ocupação dos acessos. Maia usa `legacy_maia` apenas no ID original `npc`, na Rua 9: sua aparência não é substituída. Os demais modelos autorizados estão em `narrative/appearances.json`.

## Animação e profundidade

O registro deriva dos metadados reais do LUM-T16. Sete spritesheets 512 × 320, células 64 × 80, âncora (32,73), escala mundial 1:1. Cada direção tem dois quadros idle (650/650 ms), quatro walk (135 ms cada) e dois talk (360/440 ms). Índices e recortes vêm do pacote; não há transformações de GID. Cada ator participa da fila de profundidade pelo apoio dos pés. Conversação usa o gesto talk; retratos de 96 × 96 ficam na interface, fora da iluminação do mundo.

## Grafo de diálogos

Fonte: `assets/world/narrative/dialogues.json`. `version: 1`, dicionário `dialogues`, cada conversa com `id`, `preliminary`, `start` e `nodes`.

```json
{
  "id":"example", "preliminary":true,
  "start":[{"when":{"cityPowered":true},"node":"on"},{"node":"off"}],
  "nodes":[
    {"id":"on","text":"A iluminação ajuda a conferir o caminho.","next":"question"},
    {"id":"off","text":"É preciso cuidado no escuro.","next":"question"},
    {"id":"question","text":"Continuar?","choices":[
      {"id":"yes","text":"Continuar.","next":"end"},
      {"id":"leave","text":"Até depois.","next":null}
    ]},
    {"id":"end","text":"Cuide-se.","next":null}
  ]
}
```

`start` escolhe a primeira condição satisfeita e termina com uma entrada incondicional. `next: null` encerra. O interlocutor vem do NPC; `speaker` opcional permite preservar as sequências existentes de Maia e Matteo. Retrato vem da aparência registrada. Não há código executável, ações livres ou expressões JavaScript nos dados.

Condições autorizadas: booleanos `cityPowered`, `gateOpen`, `archive`; limites inteiros `phaseMin/phaseMax` (0–4); `map` e `completed` (ID de conversa já concluída pelo mesmo NPC); `seen` e `unseen` (chave `conversa_nó` consultada ou ainda não consultada pelo NPC). Todas as condições presentes são combinadas por AND. `when` também pode filtrar escolhas. Nós e referências inexistentes, condições não autorizadas e ciclos sem caminho de saída são rejeitados. Há até dez alternativas cadastradas por nó, incluindo variantes mutuamente exclusivas por contexto; os menus entregues exibem no máximo seis simultaneamente.

E/Enter/Espaço avançam ou confirmam; ↑/↓ escolhem; Esc ou × encerram sem marcar a conversa incompleta como concluída. Escolhas são registradas ao confirmar. Conversas novas aparecem como **DIÁLOGO PRELIMINAR**. Nenhum diálogo novo muda energia, portão, inventário ou campanha. Maia conserva seu conteúdo e o callback de missão existente por uma ponte de compatibilidade.

## Interações e combate

Somente uma interface fica ativa: a entrada de programação conserva seus comandos, incluindo L para apagar sem laser. Diálogos não recebem teclas enquanto o terminal está aberto. Na exploração, computador, portais, droide e dispositivos existentes têm precedência sobre conversas próximas; NPCs são escolhidos pela proximidade, com preservação da interação original de Maia.

Conversas novas e Maia não iniciam com inimigo vivo a menos de 250 px, projétil ativo a menos de 280 px ou ataque/laser recente (1 s). O bloqueio não altera vida ou invulnerabilidade. Fora de combate, a conversa pausa o mundo; a animação de fala continua na renderização. A pausa já existente do enigma Robot permanece independente e preservada.

## Persistência e eventos

O save continua v2, na mesma chave experimental da 010. Campo opcional:

```json
{"narrative":{"version":1,"maps":{"mercado":{"merchant_rua9_01":{
  "x":208,"y":176,"direction":"down","enabled":true,
  "completed":["merchant_initial"],
  "choices":{"merchant_initial_question":"services"}
}}}}}
```

Saves antigos sem `narrative` continuam válidos. Posição, direção, habilitação, conversas e escolhas são locais ao par mapa/ID; aparência não é identidade. Registros inválidos, posições bloqueadas ou fora da área e referências ausentes são informados, sem apagar saves ou reiniciar a campanha. Alterações futuras de áreas devem considerar posições já persistidas. Caminhos temporários e relógios de animação não são persistidos.

`window.blackoutWorld.npcs.subscribe(listener)` emite somente `conversation_completed` e `choice_selected`, com IDs de mapa, NPC e conversa. A inscrição retorna uma função de remoção. A fila de diagnóstico é limitada a 128 eventos; conclusões e escolhas persistidas são a fonte durável. Essa interface prepara objetivos futuros, sem adicionar missões secundárias. Conversas poderão fornecer pistas de programação no futuro; nenhum novo enigma foi criado na 011.

`diagnostics()` informa mapa ativo, atores, buscas, custo de atualização, eventos e 14 imagens compartilhadas. Somente o cenário ativo executa rotinas. `enabled` permite comparação de diagnóstico com os novos NPCs ocultos/suspensos; não altera saves nem substitui Maia.

O preparador `tools/prepare-npcs.py` foi usado para importação inicial. Ele reproduz overlays e diálogos: não o execute sobre edições abertas ou personalizadas sem cópia de recuperação. Os TMJs auxiliares e JSONs entregues são as fontes de autoria. Validação: testes de narrativa, `node tools/validate-definitive.js` e round trip com `python -X utf8 tests/roundtrip_world.py --definitive`.

## Refinamento de identidade da 011

`dialogues.json` também contém `identities`, indexado pelo ID persistente de cada ator: `id`, `name`, `map`, `appearance`, `dialogue`, `occupation`, `personality`, `style`, `concerns` e `knowledge`. O perfil é independente do spritesheet. O carregamento rejeita perfil incompatível com mapa, aparência ou conversa do ator. Maia usa `maia_context` após a conversa inicial; os grafos canônicos continuam presentes e inalterados. Os nomes novos são propostas, indicadas pela marca de diálogo preliminar.

Cada registro narrativo aceita `seen: ["elder_initial_intro", "elder_initial_on"]`, opcional, único e limitado a 256 entradas. A sessão verifica referências contra os nós reais do catálogo. Visitar uma fala registra esse nó; cancelar por Esc também salva essa memória. Isso permite reconhecer o contato sem marcar uma conversa cancelada como concluída. Nos saves anteriores, `completed` serve para reconhecer apresentações já concluídas.

Além da chave anterior `conversa_nó: opção`, as escolhas guardam `conversa_nó_opção: opção`. Assim, consultar um segundo assunto preserva o primeiro. A validação aceita ambas as formas e rejeita referências ausentes. Não há mudança de versão ou chave do save. O catálogo mantém os IDs de conversas, nós e escolhas anteriores necessários para a continuação.

Fonte autoral das propostas: `tools/refine-narrative-011.py`, que produz exclusivamente o JSON de diálogos e a [referência completa](IDENTIDADES_E_DIALOGOS_011.md); não escreve TMJ. Não executar o importador inicial para atualizar essas conversas. Testes direcionados: `node --test tests/narrative.test.js tests/narrative-identity.test.js` e `python -X utf8 tests/rehearse_identity.py docs/011-identidades`.
