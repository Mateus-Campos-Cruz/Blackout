# VALIDAÇÃO — LUM-PRO-C01 v1.0

Complementos artísticos para a implementação 012 — **A Rua que Desapareceu**.
Estado: candidato técnico; **não aprovado**. Nenhuma alteração no código, mapa, colisões ou recursos prévios.

## Verificações realmente executadas

| Verificação | Resultado | Evidência |
|---|---|---|
| Decodificação e formato | PASS | 60 PNGs RGBA verificados por verify() e load(). |
| Transparência real | PASS | 54 PNGs de runtime com alfa zero; alfa binário pixel art (máscaras inativas propositalmente vazias). |
| Dimensões e recortes | PASS | 2 atlas (96×64, 256×32); 14 recortes pixel a pixel; 3 fachadas 128×256. |
| Animação e âncoras | PASS | 8 frames distintos, todos os 14 sprites têm mesma silhueta (511 pixels opacos), apoio [16,27], sem deslocamento; pico no frame 03; duração 1320 ms, reprodução única. GIF verificado. |
| Máscaras do dispositivo | PASS | 28 máscaras independentes + 4 atlas de máscara, recortes exatos; nenhum pixel emissivo fora dos pixels alterados sobre a base inativa; máscaras core/indicators sem sobreposição. |
| Fachada e vela | PASS | Telhado (128×96) e base térrea (128×32) idênticos às camadas reais do mapa; 3 variantes com mesma silhueta. Máscara de janelas = 1016 pixels alterados; vela = 24 pixels de chama, exatos da máscara T13. Apagão/vela diferem somente na chama. |
| Proveniência | PASS | 7 arquivos de referência identificados no Git e 7 atlas/máscara conferidos com blob SHA-1 do repositório; plano de visão e entidade district_03 confirmados. PEM existente confirmado por inspeção das linhas 67 e 313; sem integração. |
| Metadados e aprovação | PASS | 5 JSON válidos; IDs, recortes, âncoras, emissores e referências cruzadas conferidos; approved/ vazia. Nenhum GID global novo. |


## Inspeção visual realizada

- Dispositivo: contorno original, estrutura assimétrica de três placas, metal grafite, núcleo violeta/ciano com inscrições abstratas em poucos pixels; não usa símbolos nem elementos de outras franquias. Estados diferem por emissão localizada, mantendo posição e corpo.
- Visualização das seis poses e oito frames com nearest neighbor; leitura do ciclo energético sem expansão explosiva. O pico de emissão é localizado.
- Fachada: três andares claramente separados na prancha; telhado e térreo preservados por comparação byte a byte. A janela-alvo é a direita do terceiro andar. O peitoril oculta parte do corpo da vela original, não da sua chama. Os estados apagados não recebem escurecimento global permanente.
- A compatibilidade estética é uma avaliação artística, não uma certificação de aprovação.

## Referências e limitação arquitetônica

Commit consultado: `29ecea6331712da965073b627dd8f4a7bcd5331c` (repositório Mateus-Campos-Cruz/Blackout).
Capturas reais examinadas: `docs/011-final/010-residencial-apagao.png`, `docs/011-final/010-residencial-energizada.png`, `docs/011-final/010-central-energizada.png`, `docs/011-final/010-cruzamento-sul-energizada.png` e `docs/009-revisao-visual/residencia-energizada.png`.
A captura incluída nas prévias é da zona residencial; ela **não identifica isoladamente district_03**. A identificação exata foi confirmada em `assets/world/definitive/level-plan.json` e `assets/world/lumen_artistic.tmj`: entidade 83, district_03, LUM-BLD-02, [64,640,128,128]. Antes do desenho, foi recomposto e examinado um recorte de suas camadas reais (T03/T04/T05/T06; terrain, structures, details, foreground); o par energizado usa a regra de par de janela 04→05, preservando a janela esquerda desligada, conforme game.js. Essa captura recomposta **não foi renderizada no motor**. Evidência: `previews/REFERENCIA_DISTRICT_03_PRO_C01.png`.

No original, há 96 px de telhado e apenas 32 px de fachada visível. Em vez de substituir a construção, foi criada uma **composição cinematográfica independente** 128×256 px (grade 32): telhado nativo 96, terceiro andar 64, segundo andar 64, térreo nativo 32. Os dois pavimentos superiores são uma adaptação artística nativa de alvenaria e caixilhos, não uma nova planta canônica. A vela T13 IDs F-13/F-14 coincide com os recortes do atlas de props; translação [65,126] e recorte de oclusão [72,117,90,145] (xyxy exclusivo); máscara de chama preserva o alfa original exatamente. O tamanho relativo da vela e as janelas superiores foram ajustados para leitura no enquadramento de cinema, não para substituir a escala do mapa.

## PEM e emissividade

O motor possui `effect(x,y,'emp',radius)` (game.js, linha 67; anel procedural renderizado na linha 313). A animação assinala um marcador visual no frame 03 para futura reutilização do anel. Não chama a habilidade de combate, não define alcance, dano, gatilho de gameplay nem regra canônica. Intensidades e raios de luz em LIGHT_EMITTERS são sugestões de arte. A máscara de janela-alvo é subconjunto da máscara geral: usar uma ou outra, não somar as duas. O brilho expansivo e a iluminação são responsabilidade do motor.

## Avaliações pendentes

- Aprovação estética definitiva pelo diretor.
- Enquadramento real a partir da janela da oficina, ritmo narrativo, luminosidade e contraste em resolução de jogo.
- Integração e execução em Canvas/Tiled, testes de regressão em mapa e sincronização de eventos: **não realizados**. Não houve alterações no jogo.

## Integridade

O manifesto SHA256SUMS.txt exclui apenas a si próprio. Após sua criação, a integridade de todos os arquivos listados e de seus equivalentes no ZIP é verificada automaticamente; a pasta approved/ é incluída vazia. O ZIP é a distribuição; nenhum arquivo conceitual é apresentado como runtime.
