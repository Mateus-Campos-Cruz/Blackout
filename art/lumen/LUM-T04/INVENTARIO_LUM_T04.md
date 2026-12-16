# Inventário LUM-T04

Todos os módulos são sobreposições RGBA, com alfa binário.

| ID | Recurso | Base recomendada LUM-T03 |
|---|---|---|
| 00 | Porta residencial fechada | 00/01 residencial |
| 01 | Porta comercial fechada | 02 comercial |
| 02 | Porta industrial reforçada | 04/05 industrial |
| 03 | Porta tecnológica energizada | 04/05 industrial |
| 04 | Janela residencial apagada | 00/01 residencial |
| 05 | Janela residencial iluminada | 00/01 residencial |
| 06 | Janela residencial protegida | 00/01 residencial |
| 07 | Janela danificada | 00/01 residencial |
| 08 | Vitrine modular esquerda | 02 comercial |
| 09 | Vitrine central apagada | 02 comercial |
| 10 | Vitrine modular direita | 02 comercial |
| 11 | Vitrine central iluminada | 02 comercial |
| 12 | Porta de enrolar fechada | 02 comercial |
| 13 | Janela industrial | 04/05 industrial |
| 14 | Porta tecnológica desenergizada | 04/05 industrial |
| 15 | Janela comercial protegida | 02 comercial |

Vitrines: 08 + (09 e/ou 11) + 10; 08+10 também encaixa em largura mínima. 08 abre à direita, 10 à esquerda; 09/11 abrem nos dois lados. Os demais têm bordas laterais transparentes e não exigem um vizinho específico. A base da porta ocupa até y=27 (0-based); as janelas residenciais ocupam y=8–23, com molduras iguais nos pares.
