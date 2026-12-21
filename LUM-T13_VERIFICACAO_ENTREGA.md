# BLACKOUT — conferência da entrega LUM-T13 v1.0

## Origem e escopo

O diretório art/lumen/LUM-T13 já continha o pacote completo quando esta solicitação foi iniciada. A entrega reaproveita esses recursos, preservando os arquivos de origem. Não foram geradas novas imagens nesta execução. Não houve alteração de código, mapas, colisões, personagens ou recursos anteriores. A residência demonstrativa não define a casa canônica de Matteo e Bruny.

## Verificações executadas nesta entrega

O verificador independente fornecido no pacote foi executado com Python, Pillow e NumPy, usando a opção --sha e sem a opção de escrita de resultados. O resultado foi aprovado.

- Sete atlas nas dimensões solicitadas, com 132 recursos e recortes RGBA idênticos aos sprites individuais.
- 194 PNGs examinados pelo verificador, com pisos opacos e transparência binária nos sprites convencionais.
- 16 pisos com bordas opostas idênticas e montagem de repetição 3 × 3 conferida.
- 481 pares de bordas compatíveis, seis redes modulares e montagem de portas nas quatro orientações e três estados.
- 15 máscaras emissivas alinhadas exatamente aos pixels do sprite correspondente.
- JSONs, âncoras, limites visuais, ocupação sugerida, estados e prévias nearest neighbor conferidos.
- Os 207 hashes do manifesto de origem coincidiram antes do empacotamento.

Foi feita uma comparação adicional contra 63 atlas disponíveis localmente nos pacotes T01–T12. As 37 cores opacas do T13 estão integralmente contidas nas 211 cores desses atlas, sem cores externas. A auditoria anterior descrita no relatório fornecido usava ZIPs de referência e registrava 213 cores. Essa comparação histórica com os ZIPs não foi repetida nesta execução. O conjunto local e o conjunto histórico de referências têm abrangências distintas.

As pranchas de atlas, demonstrações e portas/batentes foram inspecionadas visualmente nesta execução. A inspeção confirma a presença dos cinco estudos, incluindo os dois estados de iluminação da residência completa. A avaliação artística definitiva continua com o diretor.

## Empacotamento

O ZIP contém uma pasta LUM-T13 com os atlas, masters, recortes, máscaras, metadados, demonstrações, verificador e relatório. Esta conferência e seus dados quantitativos foram acrescentados à cópia de entrega. O manifesto interno foi recalculado para incluir esses registros. A pasta approved permanece vazia.

## Limitações mantidas

Os testes são offline. Não foi declarada integração no Tiled, no Canvas ou no motor. As luzes das demonstrações são composições offline, sem comprovação de execução no sistema 008. Âncoras, passagem, estados, colisões sugeridas e separação de componentes altos precisam ser avaliados durante a integração. O box de banheiro exige atenção à ordem de desenho de frente e laterais. Texturas danificadas podem evidenciar repetição quando usadas extensivamente.

Não foram atribuídos GIDs globais, geradas colisões definitivas, introduzidos personagens nas fotografias ou iniciados recursos LUM-T14. O pacote permanece candidato à aprovação artística.
