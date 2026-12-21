<div align="center">

# BLACKOUT

### LÚMEN · ATO I: VOZES FORA DA REDE

**Uma rua desapareceu do mapa. Seus moradores continuam lá.**

Uma aventura de ação em pixel art sobre memória, controle e as pessoas que uma cidade decidiu apagar.

![Estado](https://img.shields.io/badge/estado-vertical%20slice-ef4c8d?style=for-the-badge)
![Plataforma](https://img.shields.io/badge/plataforma-navegador-50d7e9?style=for-the-badge)
![Tecnologia](https://img.shields.io/badge/tecnologia-Canvas%202D-8267b6?style=for-the-badge)

![Prévia de BLACKOUT: Lúmen](docs/gameplay_preview.jpeg)

*Captura do protótipo jogável; a arte em jogo continua em evolução.*

</div>

---

## Campanha narrativa — Ato I

A campanha mais recente está em **[campaign.html](campaign.html)**. Na implementação **013**, a história continua após a saída da oficina e acompanha a investigação da Rua 9: conversa com Maia, barreira Robot, área restrita, Registro 19-A e encerramento em Lúmen. **Continuar** usa o save `blackout_campaign_012_v1` e migra o progresso 012 sem reiniciar o prólogo. O botão **PISTAS · I** ou a tecla **I** abre as descobertas. No celular, use a tela horizontal; o direcional, habilidades, interação e **P** para salvar aparecem na tela.

Consulte [Implementação 013](docs/IMPLEMENTACAO_013.md) e [progressão e salvamentos](docs/013_PROGRESSAO_E_SALVAMENTOS.md). A entrada experimental [definitive.html](definitive.html) e os saves anteriores continuam separados.


A implementacao **014** acrescenta as **Docas de Ferrugem** apos a conclusao de Lumen. Explore armazens, patios, trilhos, cais e registros logisticos; as pistas ficam no caderno **PISTAS | I**. A regiao salva e permite retorno a Rua 9. O manifesto e Guindaste-9 permanecem para o momento canonico posterior. Veja [IMPLEMENTACAO_014.md](docs/IMPLEMENTACAO_014.md), a [planta](docs/014_PLANTA_PRELIMINAR.md) e as [capturas do Canvas](docs/014-capturas/014-docks-entry.png).

## Prólogo: A Rua que Desapareceu

O prólogo interativo 012 continua como início da campanha, seguido agora pela investigação 013. Começa na oficina, possui **Nova campanha / Continuar** e salvamento independente. WASD/setas movem, E interage e Esc pausa; as habilidades são introduzidas durante a história. Luz e som podem ser configurados no cabeçalho. Use **Ctrl+F5** após atualizar os arquivos.

O [protótipo aprovado da 011](definitive.html) continua disponível com seus saves próprios. Consulte [relatório e capturas da 012](docs/IMPLEMENTACAO_012.md) e [entrega da 013](docs/IMPLEMENTACAO_013.md).

### 18h43 · Rua 9

Os postes se apagam. Um minuto depois, a Rua 9 desaparece do mapa oficial. Mas o bairro não está vazio — e o apagão não parece ter sido um acidente.

**Matteo**, autor do primeiro protocolo de emergência, volta às ruas de **Lúmen** acompanhado de **Íon**, seu falcão robótico. Para descobrir o que aconteceu, os dois precisarão atravessar uma cidade vigiada, enfrentar máquinas e recuperar um registro que aponta para as Docas de Ferrugem. Bruny é esposa de Matteo; sua participação na história ainda não está representada nesta versão jogável.

> A Rua 9 era só o começo.

## Sobre o jogo

BLACKOUT é um protótipo jogável de aventura e ação com visão superior. Esta versão apresenta uma **vertical slice de Lúmen**, a primeira região da história: um trecho independente para experimentar exploração, combate, diálogo e um puzzle de energia.

- Explore a cidade e converse com Maia para iniciar a investigação.
- Combine ataques, esquiva e **PEM** para interromper máquinas e sistemas.
- Use o laser de **Íon** para atingir alvos e acionar mecanismos.
- Enfrente drones, cães cibernéticos e um humanoide automatizado.
- Encontre uma melhoria opcional e salve o progresso no navegador.

## Comece a jogar

Você precisa de um navegador moderno e de **Python 3** instalado. O jogo em si não precisa de pacotes externos.

```bash
git clone https://github.com/Mateus-Campos-Cruz/Blackout.git
cd Blackout
python -m http.server 8000
```

Abra **[localhost:8000](http://localhost:8000/)** no navegador. Se o comando `python` não funcionar no seu sistema, tente `python3` ou `py`.

Para explorar o cenário composto, abra **[localhost:8000/artistic.html](http://localhost:8000/artistic.html)**: **BLACKOUT — Lúmen: Rua 9 e Arredores — Protótipo Experimental**. Ele cobre a Rua 9 e seus arredores, não toda Lúmen, e compartilha o motor e os controles com a entrada oficial, usando salvamento independente. O criador aprovou os terrenos e o teste jogável do protótipo; os resultados e limitações estão em [Implementação 005-F4](docs/IMPLEMENTACAO_005F4.md). A missão disponível é um recorte experimental da campanha, não seu desfecho narrativo definitivo.

O servidor local é necessário porque o jogo carrega o mapa JSON via `fetch`. Abrir o arquivo HTML diretamente pelo explorador de arquivos não é suficiente.

Também é possível usar um servidor local como a extensão Live Server do VS Code. Em dispositivos móveis, há joystick e botões na tela; a orientação horizontal é recomendada.

## Controles

| Tecla | Ação |
| :--- | :--- |
| **WASD / setas** | Mover Matteo |
| **J** | Ataque corpo a corpo |
| **K** | Pulso eletromagnético (PEM) |
| **L** | Laser de Íon com mira automática |
| **Shift** | Esquiva |
| **Q** | Alternar PEM amplo e concentrado |
| **E / Enter** | Interagir e avançar diálogos |
| **M** | Abrir ou fechar o mapa |
| **P** | Salvar manualmente |
| **Esc** | Pausar |

O progresso é guardado no `localStorage` do navegador, no próprio dispositivo. Limpar os dados do navegador pode apagá-lo.

## Sua missão em Lúmen

1. Encontre **Maia** perto da oficina na Rua 9.
2. Siga até a barreira a leste e use o **PEM** para interrompê-la.
3. Enquanto a barreira estiver instável, use o **laser de Íon** para ativar o interruptor.
4. Recupere o registro do desligamento e encontre a passagem para as **Docas de Ferrugem**.
5. Opcionalmente, procure a **Célula de Pulso** nos jardins para reduzir a recarga do PEM.

## O que existe nesta versão

O protótipo inclui mapa com colisões, câmera, combate, inimigos com perseguição, diálogos, objetivos, checkpoints, salvamento local, controles de toque e efeitos sonoros sintetizados. O mapa tem **64 × 44 células**, com tiles de **32 × 32 pixels**.

O jogo usa **JavaScript e Canvas 2D**, sem framework ou etapa de build. As imagens de personagens e inimigos foram preparadas a partir dos materiais em `reference/`; os arquivos individuais usados pelo jogo ficam em `assets/sprites/`.

### Em desenvolvimento

- As animações e os recortes de arte ainda precisam de revisão e acabamento quadro a quadro.
- O cenário oficial usa o tileset procedural inicial; a entrada artística experimental usa os atlas de terrenos aprovados para teste.
- A inteligência dos inimigos é básica, os efeitos sonoros são sintetizados e ainda não há trilha musical.
- As Docas e as demais regiões, chefes e finais ainda não estão implementados.

## Estrutura do projeto

```text
Blackout/
├── index.html                  # página e interface do jogo
├── style.css                   # apresentação e controles de toque
├── game.js                     # lógica, renderização e interação
├── assets/
│   ├── sprites/                # imagens usadas em jogo
│   ├── atlases/                # imagens agrupadas e metadados
│   └── world/                  # mapa, tileset e colisões
├── reference/                  # referências visuais do projeto
├── docs/                       # pipeline de arte e próximos passos
├── rebuild_characters.py       # gera sprites de Matteo e Íon
├── rebuild_enemies.py          # gera sprites do cão e do humanoide
├── rebuild_drone.py            # gera os cinco sprites do drone
├── pack_atlases.py             # recompõe os atlases
├── build_map.py                # gera o mapa de Lúmen
└── create_assets.py            # pipeline original de assets e tiles
```

Os scripts de geração de imagens exigem **Pillow**; ele não é necessário para jogar. Consulte [o pipeline de arte](docs/ASSET_PIPELINE.md) antes de regenerar os arquivos: `create_assets.py` é o pipeline original e pode sobrescrever sprites atualizados. Para a direção técnica futura, veja [o documento de continuidade](docs/PROMPT_CODEX_ANTIGRAVITY.md).

## Rua 9 aprovada com interiores — revisão 010

Abra **[localhost:8000/definitive.html](http://localhost:8000/definitive.html)** para jogar a campanha na Rua 9 aprovada da 009 e visitar os interiores da 010. Construções, placas, vegetação, inimigos e dispositivos foram preservados. A correção solicitada das faixas de pedestre está somente na cópia da revisão; o mapa artístico anterior permanece intacto.

A partida começa na Rua 9. Para entrar na oficina, siga à entrada da fachada noroeste (célula 4,9) e pressione **E** pela calçada (4,10). Mercado (28,9), eletrônicos (33,9), residência (24,9) e depósito (52,9) também possuem entradas funcionais. **P** salva; **M** abre o mapa ativo; ENERGIA alterna os estados para avaliação. O namespace desta revisão preserva os saves anteriores.

A oficina mantém os interiores aprovados, LUM-T14-H, humanoides desligados e plataforma de Íon. O pequeno droide começa desligado no canto inferior esquerdo: aproxime-se, use **E** e escolha ligar/desligar no menu. Ao ligar, emite um sinal de confirmação; depois circula e emite sons eletrônicos a cada 30 segundos ativos; sair, voltar e continuar preservam seu estado. O prólogo não é executado; terceiro andar da vela e enquadramento narrativo permanecem preparação documentada. A integração revisada está pronta para avaliação manual. Consulte [relatório, limites e comparações do Canvas](docs/IMPLEMENTACAO_010.md). A versão aprovada da 009 continua em **[artistic.html](http://localhost:8000/artistic.html)**.

Na revisão 010, a barreira agora usa um primeiro exercício de programação: consulte a variável no droide da oficina e acesse com E o computador à esquerda da barreira. Na telinha abaixo do minimapa, ↑/↓ escolhem as letras, E confirma e L apaga. O nome correto é `Robot`. A consulta e o controle de ligar/desligar aparecem no menu do droide. [Funcionamento e relatório técnico](docs/PROGRAMACAO_BARREIRA.md).

## Moradores e conversas — 011

Em **[definitive.html](http://localhost:8000/definitive.html)**, use **E** perto dos moradores, do comerciante no mercado, do técnico na loja e do trabalhador no depósito. **↑/↓** escolhem respostas, **E/Enter** confirmam e **Esc** encerra. Falas variam com a energia e as interações anteriores; escolhas e posições ficam no save. Conversas não começam em situação de combate.

Maia mantém sua aparência e suas falas. O droide da oficina, seu menu e o input `Robot` continuam funcionando, com **L** para apagar. As interfaces não recebem comandos simultaneamente. A 011 e os diálogos individuais foram aprovados manualmente pelo diretor para o protótipo experimental. [Relatório e evidências](docs/IMPLEMENTACAO_011.md), [contrato Tiled e diálogos](docs/NPCS_E_DIALOGOS.md), [personagens e conversas completas](docs/IDENTIDADES_E_DIALOGOS_011.md).

## Residência experimental e múltiplos mapas — 009

Em `artistic.html`, a entrada residencial na rua ao norte do início (célula 24,9; pixels 784,304) permite entrar com **E**, explorar sala, quarto, cozinha e banheiro e retornar pela porta inferior. Use **P** para salvar dentro da residência e **CONTINUAR** para retomar nesse cenário. O aviso de interação aparece próximo à entrada. Os gráficos são os atlas nativos LUM-T13, com portas, profundidade e iluminação própria.

A demonstração não define a casa canônica de Matteo e Bruny. A entrada oficial, a física da Rua 9 e o save oficial permanecem preservados. O save experimental v1 é migrado para `blackout_world_v2` sem apagar a origem. Consulte o [relatório 009](docs/IMPLEMENTACAO_009.md) e o [contrato de mapas e portais no Tiled](docs/MAPAS_E_PORTAIS.md).

A cidade e a residência começam em apagão e compartilham o controle **APAGÃO / ENERGIA LIGADA**, com estado salvo. **LUZ** é apenas diagnóstico. A revisão remove as luminárias circulares e apresenta paredes claras; Íon, emergência e dispositivos da campanha preservam seu funcionamento.

Para servir localmente: `./scripts/serve-game.ps1`; abra `http://localhost:8000/artistic.html`. A 009 foi aprovada manualmente e encerrada para o protótipo experimental, com as ressalvas técnicas e de desempenho documentadas preservadas.

## Arte e referências

Os materiais em `reference/` registram estudos visuais e conceitos do projeto. As pranchas geradas por IA são referências e seus recortes ainda não representam uma entrega final de produção.

---

<div align="center">

**BLACKOUT** · Lúmen ainda está no mapa de quem vive aqui.

</div>
