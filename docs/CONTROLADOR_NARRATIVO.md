# Controlador narrativo — campanha 012

`sequence-controller.js` é um grafo determinístico sem DOM, RAF, áudio, mapas ou código executável nos dados. `assets/world/campaign/prologue.json` contém os estados, objetivos, eventos permitidos, transições temporizadas e textos. `campaign-session.js` adapta esse grafo ao motor existente; `campaign-art.js` valida e apresenta os recursos C01.

## API e eventos

- `BlackoutSequence.create(graph)` valida versão, identificadores, referências e durações antes de preparar a sequência.
- `send(event, id)` aceita somente o evento previsto no estado ativo. O mesmo ID não produz uma segunda transição. Eventos fora de ordem não alteram o estado.
- `tick(dt)` usa o tempo de jogo, em incrementos de até 250 ms. A duração acumulada pertence ao estado atual e fica no checkpoint. O motor real fornece quadros limitados a 33 ms.
- `snapshot()` produz versão, estado, tempo parcial e histórico ordenado. `restore()` reproduz e valida o histórico antes de substituir o estado vivo, rejeitando saltos e referências incompatíveis.

O histórico é limitado a 256 transições. O grafo entregue é progressivo, sem ciclos de recompensa. O controlador não avalia JavaScript de arquivos nem invoca habilidades a partir de strings. A adaptação converte apenas interações e posições conhecidas em eventos autorizados.

## Adaptação ao jogo

`campaign-session.js` reutiliza a sessão de mapas existente, por composição, sem segundo RAF ou timers de progressão. A campanha começa dentro de `oficina_matteo`; a entrada 011 continua em `definitive.html`. A extensão opcional `world.attachExtension()` acrescenta somente o campo `campaign` aos saves da sessão 012; sessões sem extensão preservam seu comportamento.

Os estados derivam energia, abertura visual do telhado, presença/posição do drone narrativo, dispositivo recolhido, pista recuperada, Íon e habilidades disponíveis. Os eventos temporizados controlam câmera, transições e sons; os gatilhos por posição/interação controlam movimento inicial, equipamentos, janela, coleta, estação e saída. Os NPCs e sua persistência permanecem no sistema 011.

O drone do prólogo usa a aparência original, tem trajetória controlada e não executa IA de combate. Não bloqueia o corpo de Matteo nem recebe dano convencional. Serve como alvo do tutorial de laser, mantendo o laser existente. Os inimigos das entradas anteriores não têm esse marcador narrativo e conservam suas regras.

O primeiro PEM é um acontecimento do dispositivo: a carga dura 430 ms; o ingresso em `pulse` corresponde ao frame 03 do C01. O anel usa a representação `ring/emp` existente, com raio 108 e duração visual de 480 ms. A habilidade do jogador não é chamada; ela só é liberada depois da coleta. O drone retoma a transmissão na etapa seguinte.

## Persistência e interrupções

Chave independente: **`blackout_campaign_012_v1`**. O envelope continua sendo o save v2 de mapas; `campaign` contém `version: 1`, `graphVersion: 2`, sequência/histórico, flags, objetivo e checkpoint. Posição, mapa, portas, droide e conversas continuam nos campos existentes. As flags registram impacto, dispositivo recolhido, pista, Íon e encerramento do capítulo.

Ao continuar, o adaptador valida a campanha e a localização antes de carregar o mundo; reconstrói apresentação e atores a partir do estado. Efeitos e animações usam o tempo parcial salvo, sem disparar outra recompensa, reativação ou som de impacto. O objetivo é recalculado pelo ID estável, permitindo revisar o texto sem invalidar o save.

Saves de desenvolvimento da 012 anteriores ao C01, que ligavam `drone` diretamente a `pulse`, recebem a etapa de carga no histórico por uma migração idempotente. A emissão já concluída e as recompensas permanecem concluídas. Chaves dos protótipos não são lidas, importadas ou apagadas pela campanha.

## Câmera, apresentação e acessibilidade

A câmera da oficina permite margem acima da parede norte para que a janela fique abaixo do HUD. A cena da vela usa uma elevação cinematográfica independente; ela não muda o tamanho ou a posição da construção no mundo. Redução de movimento desativa o tremor breve do impacto. Não há flashes de tela inteira.

Por orientação posterior do diretor, não há setas de destino, trilhas, círculos ou rótulos de ação nos equipamentos. As frases de objetivo são discretas; os comandos de habilidades surgem gradualmente. O mapa administrativo é uma interface narrativa separada: minimapa, geometria e Collision continuam funcionais.

Os sons da sequência são síntese original com Web Audio, ativada a partir do início/continuação/interação do usuário. O controle de som da sequência não substitui os controles independentes do droide já aprovado. A avaliação subjetiva de timbre e volume e a homologação mobile permanecem com o diretor.
