# Validação técnica LUM-T11 v1.0

## Verificações objetivas executadas

- Recursos principais: 62; recortes exatos: 56/56; atlas principais com dimensões esperadas: 4/4.
- PNGs íntegros e RGBA reabertos: 435; alfa binário real e extremidades transparentes nos 62 recursos principais: 62/62.
- Pares powered/unpowered: 62/62 com geometria, composição exata, máscara interna e igualdade à diferença pixel a pixel.
- Máscaras emissivas de estados: 75/75 dentro da silhueta do estado e correspondentes aos pixels daquele estado; pontos emissores: 75/75.
- Âncoras dentro do canvas: 62/62; sobre pixels opacos: 60/62; portão e barreira usam centro de vão, propositalmente transparente.
- Quadros e ordem dos spritesheets: 24/24; cinco sequências, quatro preservam máscara alfa, abertura do portão altera geometria intencionalmente.
- Portão PEM: folhas idênticas ao estado fechado: True. Campo modular: bordas E/O idênticas: True.
- Paleta principal: 22 cores; cores novas: nenhuma.
- ZIPs anteriores: 11 preservados por SHA-256. Atlas anteriores encontrados pelo padrão *atlas.png: 18 preservados.
- Referências de estado, componente, animação e máscaras verificadas: True.

## Animações

- checkpoint_activation: 5 quadros de 64×64, 120 ms/quadro, loop=False. Inativo → indicadores progressivos → ativado. Tempo gráfico apenas.
- terminal_processing: 4 quadros de 64×96, 120 ms/quadro, loop=True. Ciclo de pontos; estrutura fixa. Estado processing estático é uma referência, não primeiro quadro obrigatório.
- gate_opening: 6 quadros de 96×64, 95 ms/quadro, loop=False. Folhas deslizam para trás dos pilares; colisão não definida pela animação.
- emp_disruption: 5 quadros de 96×64, 100 ms/quadro, loop=False. Retorno visual ao estado fechado normal, sem alterar as folhas. Não define a duração do PEM.
- collectible_indicator: 4 quadros de 32×32, 140 ms/quadro, loop=True. Pulso de cor local no módulo; silhueta fixa.

## Avaliação visual e limitações

- Não houve acesso aos sprites/mapas do protótipo em execução; candidatos precisam de conferência de escala, regras e colisões.
- Fachadas e terrenos anteriores disponíveis; cenas compostas offline, sem auditoria nova de encaixe do piso.
- Animações locais, duração gráfica sugerida, sem teste de execução no motor.
- Âncoras e footprints são sugestões; alguns centros de portões são transparentes.
- Máscaras binárias são overlays de pixels luminosos, não mapas fotométricos.
- Não foi avaliada legibilidade com personagem/HUD real.
- As duas âncoras centrais do portão e da barreira ficam entre os pilares (transparência intencional); os apoios físicos são separados.
- Estética simplificada para continuidade com os atlas atuais. Não se garante a qualidade da referência conceitual definitiva.
- Não testado no Tiled nem Canvas 2D; não implementa gameplay.
- As máscaras especiais não implicam que todos os estados possam ser reconstruídos a partir do desenergizado; alguns mudam geometria ou símbolos.
- Os grupos A e B usam algumas famílias de chassis semelhantes, com detalhes e silhuetas funcionais distintas; verificar leitura em gameplay.
- As conexões de campo foram verificadas somente em segmentos horizontais; transições e alcance definitivos dependem do motor.