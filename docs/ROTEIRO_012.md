# Roteiro efetivamente implementado ? 012

Fonte can?nica: B?blia Narrativa Oficial v1.1, cap?tulos 5, 6 e 8. Esta lista descreve o c?digo entregue; n?o antecipa atos posteriores.

## Etapas e gatilhos

| Estado | Apresenta??o / objetivo | Progress?o |
| --- | --- | --- |
| `title` | PRÓLOGO — A RUA QUE DESAPARECEU | 2.5 s -> explore |
| `explore` | A oficina ainda está acordada | moved -> desk |
| `desk` | Os equipamentos respondem | inspect_workbench -> blackout |
| `blackout` | 18h43 · A rede da Rua 9 foi interrompida | 3 s -> terminal |
| `terminal` | Alguma coisa deixou de responder | inspect_terminal -> administrative |
| `administrative` | 18h44 · Consulte o mapa administrativo | confirm -> window |
| `window` | O mapa não conta toda a história | observe_window -> candle |
| `candle` | Ainda há pessoas ali | 7 s -> impact |
| `impact` | Um impacto no telhado da oficina | 2.4 s -> drone |
| `drone` | Uma máquina atravessa a abertura | 2.2 s -> pulse_charge |
| `pulse_charge` | O dispositivo acumula energia | 0.43 s -> pulse |
| `pulse` | O objeto interrompe a máquina | 1.77 s -> patrol |
| `patrol` | O drone reinicia · transmissão de patrulha | 2.4 s -> clue |
| `clue` | Uma ordem se repete entre os ruídos | inspect_drone -> device |
| `device` | Há algo entre os detritos | take_device -> pem |
| `pem` | Dispositivo de pulso · K | use_pem -> station |
| `station` | Íon aguarda na plataforma | activate_ion -> reactivation |
| `reactivation` | Íon · inteligência artificial local reativada | 2.5 s -> combat |
| `combat` | Combate · J / esquiva · SHIFT | use_attack -> laser |
| `laser` | Íon: comando de laser · L | use_laser -> save |
| `save` | O progresso pode ser guardado · P | save_checkpoint -> exit |
| `exit` | A Rua 9 espera | leave_workshop -> street |
| `street` | Investigue a ausência da Rua 9 · converse com os moradores | Fim do prologo; exploracao e conversas preservadas |

## Falas e mensagens completas

### workbench

MATTEO · Programação e manutenção. Os equipamentos estão respondendo.

### recognition

MATTEO · Reconheço essa mensagem de desligamento.

Escrevi a primeira versão para distribuir energia durante apagões, priorizando hospitais e serviços essenciais.

A Rua 9 continua aqui. O sistema deixou de reconhecer o lugar.

### candle

MATTEO · Uma vela. Ainda há gente naquele prédio.

### patrol

DRONE · Ordem de patrulha: Docas de Ferrugem.

### pickup

MATTEO · Foi este objeto que interrompeu a máquina.

### ion

ÍON · Sistema local reativado.

### street

PRÓLOGO CONCLUÍDO · Matteo e Íon iniciam a investigação da Rua 9.

## Recursos e limites

O roteiro encerra quando Matteo e Ion deixam a oficina. Robot permanece acessivel como sistema anterior; nao foram acrescentadas missoes, regioes ou encontros da 013. As indicacoes de destino foram retiradas por orientacao do diretor; os comandos de habilidades permanecem contextuais.
