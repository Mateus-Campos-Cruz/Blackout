# BLACKOUT — primeiro enigma de programação

Implementado no protótipo `definitive.html`, sobre a revisão 010. Alteração solicitada pelo diretor: consultar no pequeno droide uma variável e informá-la no computador ao lado da barreira. Sem iniciar a 011 ou a 012.

## Funcionamento entregue

Na oficina de Matteo, aproximar-se do pequeno droide e pressionar **E** abre uma telinha abaixo do minimapa. O menu oferece **CONSULTAR VARIÁVEL** e **LIGAR/DESLIGAR DROIDE**. Consultar mostra:

```js
let Robot = true;
```

A explicação informa que `Robot` é o nome da variável e `true` é seu valor. Consultar não muda o estado ligado/desligado. O movimento, o som de ativação, os sinais a cada 30 segundos e a persistência do droide continuam disponíveis pela segunda opção do menu.

O computador é o terminal existente `panel_1`, à esquerda da barreira, próximo da célula **32,18** da Rua 9. **E** abre a mesma simulação de tela abaixo do minimapa. O trecho apresenta uma variável faltante:

```js
if (_____) {
  abrirBarreira();
}
```

O `input` recebe cinco letras. **↑/↓** percorrem o alfabeto, **E** confirma a letra atual e **L** apaga a última. A primeira letra é apresentada em maiúscula e as seguintes em minúsculas, formando `Robot`. Também existem botões para mouse/toque. **Esc** fecha a telinha; sair e reabrir limpa apenas a entrada incompleta.

Uma resposta errada mantém a barreira fechada e permite corrigir com L. Ao confirmar `Robot`, o trecho fica `if (Robot)`, a barreira abre e a campanha avança para a etapa de recuperar o Registro 19-A. O estado aberto usa o salvamento e a identidade persistente já existentes; não cria uma chave de save ou migração nova. Saves anteriores com a barreira aberta continuam abertos.

## Integração e preservação

Na entrada 010, o computador substitui o requisito anterior de PEM + laser para abrir esta barreira. PEM e laser continuam disponíveis para combate. A entrada oficial e `artistic.html` conservam o puzzle original de PEM + laser. Maia e o objetivo da 010 agora orientam a consulta ao droide e o uso do computador, sem adicionar acontecimentos do prólogo.

Enquanto a telinha está aberta, o mundo fica pausado: não há movimentação, dano ou poderes involuntários. **L apaga no terminal e volta a ser laser fora dele.** Repetição automática de E não confirma várias letras acidentalmente. O terminal físico mantém as apresentações disponível, processando e sucesso do mecanismo existente.

O código mostrado é uma simulação didática controlada; nenhum texto digitado é executado por `eval` ou `Function`. O exercício verifica somente a variável prevista e chama a abertura existente. Nenhum mapa, Collision, atlas, interior aprovado ou identificador persistente foi alterado por este acréscimo. A correção das faixas inferiores, já aberta na mesma árvore de trabalho, foi preservada.

## Arquivos técnicos

- `programming-terminal.js`: exercício, seleção de letras, consulta, menu do droide e montagem da interface.
- `programming-terminal.css`: telinha abaixo do minimapa, exclusiva da entrada 010.
- `game.js`: integração dos comandos, pausa modal, terminal físico, objetivo e abertura da barreira.
- `world-session.js`: consulta ao droide, preservando o controle de ligar/desligar e seus saves.
- `definitive.html`: carregamento dos novos recursos.
- `tests/programming-terminal.test.js`: alfabeto, consulta, resposta incorreta/correta, L e cancelamento.
- `tests/review-010-browser.js` e `tests/rehearse_010_review.py`: percurso real e evidências.
- `tests/chrome-real.js`: capturas opcionais da interface real e diagnóstico de execução.

Documentação e seleção consolidadas em `PROJECT_PROGRESS.md`, `docs/IMPLEMENTACAO_010.md` e `docs/010_VERSION_FILES.txt`.

## Validação

191 testes JavaScript e 50 Python aprovados. O Chrome da revisão passou em 7/7 verificações, incluindo consulta ao droide, resposta errada, apagamento por L sem disparar laser, resposta correta, bloqueio do bypass pelo laser, abertura, Registro 19-A, conclusão e salvamento/continuação. O controle anterior de ligar/desligar o droide também foi testado pelo novo menu. A regressão da entrada 009 passou em 8/8 verificações, preservando seu puzzle anterior. A regressão oficial passou nas 91 verificações, campanha, boot e casos de imagens; os 414 arquivos de produção/referência monitorados pelo ensaio permaneceram iguais.

As comparações gráficas preservam as quatro regiões anteriores e o cruzamento inferior; o comparador exclui o cabeçalho de objetivos, cujo texto foi alterado intencionalmente, e permite somente as diferenças de pintura já documentadas. Não foram refeitos round trips por este acréscimo, pois nenhum TMJ foi alterado; os sete round trips aprovados na correção anterior continuam como evidência dessa geometria.

Capturas reais do Chrome: [consulta ao droide](010-programacao/droide-consulta.png) e [input do computador](010-programacao/computador-input.png). As duas mostram o Canvas do jogo e a interface DOM sobreposta, percorridos pelo teste; não são montagens. [Métricas e resultados de estado](010-programacao/metrics.json).

Estado: pronto para avaliação manual. Versionamento deste acréscimo autorizado pelo diretor; a aprovação pedagógica e visual não é presumida pelo envio. A aprovação pedagógica e visual permanece com o diretor.
