# Referência narrativa 011 — vozes individuais

As identidades e conversas deste documento foram aprovadas manualmente pelo diretor em 21/12/2026 para o protótipo experimental, sem estabelecer biografias canônicas definitivas. A aparência, as posições, os mapas e os IDs existentes são preservados. Maia conserva as duas conversas canônicas; suas extensões mantêm a identificação de conteúdo preliminar do protótipo. Nenhuma fala concede itens, missões ou soluções novas.

## Progressão e persistência

O primeiro encontro usa `intro`. Nos saves 011 anteriores, uma conversa já concluída também conta como primeiro contato. Depois têm prioridade os contextos ainda não vistos: registro, barreira, energia ligada/desligada. Cada fala contextual contém apenas observação local ou responde a informação trazida por Matteo. O menu permite retomar assuntos. `seen` guarda os nós consultados por personagem, `completed` as conversas concluídas e `choices` as escolhas (incluindo histórico por opção); esses campos acompanham salvar/continuar. Esc guarda o contato e os assuntos vistos sem marcar a conversa concluída. A energia e o progresso são consultados de novo a cada interação.

## Davi

- ID: `resident_rua9_01`; conversa: `resident_initial`.
- Localização: `rua9`; aparência preservada: `resident_a`.
- Ocupação: Morador; acompanha a infraestrutura da rua.
- Personalidade proposta: Desconfiado e questionador.
- Comunicação: Perguntas curtas; separa observação de suspeita.
- Preocupações: Vigilância, manutenção e ausência de explicações.
- Conhecimento e limites: Iluminação e passagem visíveis na Rua 9; sem acesso ao controle central.

### Entradas e condições

- `intro`: `{"unseen": "resident_initial_intro"}`.
- `archive`: `{"archive": true, "unseen": "resident_initial_archive"}`.
- `gate`: `{"gateOpen": true, "archive": false, "unseen": "resident_initial_gate"}`.
- `on`: `{"cityPowered": true, "unseen": "resident_initial_on"}`.
- `off`: `{"cityPowered": false, "unseen": "resident_initial_off"}`.
- `archive`: `{"archive": true}`.
- `gate`: `{"gateOpen": true, "archive": false}`.
- `return_on`: `{"cityPowered": true}`.
- `return_off`: `{}`.

### Falas completas e escolhas

**intro** — Davi. Moro por aqui e tenho mais perguntas do que respostas. Uma rua habitada não devia sumir de um mapa.

Segue para: `question`.

**repeat** — Matteo, voltou para conferir alguma coisa? Eu continuo sem aceitar explicação pela metade.

Segue para: `question`.

**off** — Postes apagados, moradores aqui fora. Quem acompanha essa infraestrutura quando o sistema deixa de responder?

Segue para: `question`.

**on** — Os postes responderam. Ótimo. Agora eu queria saber por que pararam; luz acesa não é relatório de manutenção.

Segue para: `question`.

**return_off** — Matteo, voltou para conferir alguma coisa? Eu continuo sem aceitar explicação pela metade. Postes apagados, moradores aqui fora. Quem acompanha essa infraestrutura quando o sistema deixa de responder?

Segue para: `question`.

**return_on** — Matteo, voltou para conferir alguma coisa? Eu continuo sem aceitar explicação pela metade. Os postes responderam. Ótimo. Agora eu queria saber por que pararam; luz acesa não é relatório de manutenção.

Segue para: `question`.

**gate** — A passagem leste está aberta agora. Abrir uma barreira resolve o acesso; não explica por que a rua deixou de constar no mapa.

Segue para: `question`.

**archive** — Se você recuperou um registro, confira a origem antes de aceitar a conclusão. Eu não li esse documento e não vou fingir que sei o que contém.

Segue para: `question`.

**investigation** — Você está tentando entender o que aconteceu com a Rua 9? Compare o que o sistema diz com o que existe aqui. Eu só posso responder pelo que vejo.

Segue para: `question`.

**question** — Quer perguntar sobre a rua ou sobre o que ainda falta explicar?

- O que você observa na infraestrutura? → `energy`; condição: `{}`.
- Por que você desconfia do sistema? → `services`; condição: `{}`.
- O que sabe sobre a passagem leste? → `access`; condição: `{}`.
- Retomar sua preocupação com o apagão. → `off`; condição: `{"cityPowered": false}`.
- Como você avalia a volta da energia? → `on`; condição: `{"cityPowered": true}`.
- Posso te perguntar sobre a investigação? → `investigation`; condição: `{"phaseMax": 1}`.
- Quero conversar sobre o acesso liberado. → `gate`; condição: `{"gateOpen": true, "archive": false}`.
- Recuperei o Registro 19-A. Podemos conversar? → `archive`; condição: `{"archive": true}`.
- Até mais, Davi. → `end`; condição: `{}`.

**energy** — Reparo nos postes e nos acessos, daqui da calçada. Não tenho leitura da rede; seria fácil chamar uma suspeita de diagnóstico.

Segue para: `followup`.

**services** — Porque nós estamos aqui. Se a informação diz o contrário, alguém precisa conferir como ela foi produzida. Isso não me diz quem errou.

Segue para: `followup`.

**access** — Vejo a barreira daqui, mas não opero o controle. Não vou te indicar um comando que nunca testei.

Segue para: `followup`.

**end** — Vou continuar observando por aqui. Se surgir uma explicação, eu também quero ouvi-la.

Segue para: `None`.

**followup** — Quer retomar outro assunto?

- Quero fazer outra pergunta. → `question`; condição: `{}`.
- Por enquanto é só. Até mais. → `end`; condição: `{}`.

## Lia

- ID: `neighbor_rua9_01`; conversa: `neighbor_initial`.
- Localização: `rua9`; aparência preservada: `resident_b`.
- Ocupação: Moradora; atenta aos vizinhos.
- Personalidade proposta: Empática e preocupada.
- Comunicação: Acolhedora, concreta e voltada às pessoas.
- Preocupações: Famílias isoladas e deslocamentos no escuro.
- Conhecimento e limites: Entradas e vizinhança próxima; desconhece causas técnicas.

### Entradas e condições

- `intro`: `{"unseen": "neighbor_initial_intro"}`.
- `archive`: `{"archive": true, "unseen": "neighbor_initial_archive"}`.
- `gate`: `{"gateOpen": true, "archive": false, "unseen": "neighbor_initial_gate"}`.
- `on`: `{"cityPowered": true, "unseen": "neighbor_initial_on"}`.
- `off`: `{"cityPowered": false, "unseen": "neighbor_initial_off"}`.
- `archive`: `{"archive": true}`.
- `gate`: `{"gateOpen": true, "archive": false}`.
- `return_on`: `{"cityPowered": true}`.
- `return_off`: `{}`.

### Falas completas e escolhas

**intro** — Sou Lia. Você está conseguindo se orientar? Com tanta preocupação, às vezes a gente esquece de perguntar como o outro está.

Segue para: `question`.

**repeat** — Oi de novo, Matteo. Pode falar; estou prestando atenção.

Segue para: `question`.

**off** — No escuro, até ir à porta do vizinho exige cuidado. Minha preocupação é com quem precisa fazer esse caminho sozinho.

Segue para: `question`.

**on** — Já consigo distinguir melhor as entradas. É um alívio, mas quero conferir se os vizinhos também estão bem.

Segue para: `question`.

**return_off** — Oi de novo, Matteo. Pode falar; estou prestando atenção. No escuro, até ir à porta do vizinho exige cuidado. Minha preocupação é com quem precisa fazer esse caminho sozinho.

Segue para: `question`.

**return_on** — Oi de novo, Matteo. Pode falar; estou prestando atenção. Já consigo distinguir melhor as entradas. É um alívio, mas quero conferir se os vizinhos também estão bem.

Segue para: `question`.

**gate** — A passagem aberta pode facilitar o caminho. Antes de chamar alguém, eu ainda conferiria se o trajeto está seguro.

Segue para: `question`.

**archive** — Você encontrou um registro sobre a rua? Se quiser me contar o que ele confirma, eu escuto. Só não quero transformar uma suposição em notícia para as famílias.

Segue para: `question`.

**investigation** — Enquanto você procura respostas, lembra de olhar para quem continua vivendo aqui. Não tenho pistas técnicas; posso falar das dificuldades da vizinhança.

Segue para: `question`.

**question** — Como posso ajudar a pensar nos vizinhos?

- Como o apagão afeta as famílias? → `energy`; condição: `{}`.
- O que podemos fazer pelos vizinhos? → `services`; condição: `{}`.
- Como conversar sem espalhar boatos? → `access`; condição: `{}`.
- Retomar sua preocupação com o apagão. → `off`; condição: `{"cityPowered": false}`.
- Como você avalia a volta da energia? → `on`; condição: `{"cityPowered": true}`.
- Posso te perguntar sobre a investigação? → `investigation`; condição: `{"phaseMax": 1}`.
- Quero conversar sobre o acesso liberado. → `gate`; condição: `{"gateOpen": true, "archive": false}`.
- Recuperei o Registro 19-A. Podemos conversar? → `archive`; condição: `{"archive": true}`.
- Até mais, Lia. → `end`; condição: `{}`.

**energy** — Deslocamentos ficam difíceis e a preocupação cresce quando não se consegue ver a entrada de quem mora perto. Não posso falar por todas as casas.

Segue para: `followup`.

**services** — Perguntar se precisam de companhia para um trecho escuro já ajuda. Antes de decidir por alguém, eu prefiro ouvir do que essa pessoa precisa.

Segue para: `followup`.

**access** — Diga o que você viu e o que ainda está tentando descobrir. Uma certeza inventada assusta tanto quanto o silêncio.

Segue para: `followup`.

**end** — Vai com cuidado, Matteo. Ainda precisamos uns dos outros por aqui.

Segue para: `None`.

**followup** — Quer retomar outro assunto?

- Quero fazer outra pergunta. → `question`; condição: `{}`.
- Por enquanto é só. Até mais. → `end`; condição: `{}`.

## Seu Artur

- ID: `elder_rua9_01`; conversa: `elder_initial`.
- Localização: `rua9`; aparência preservada: `elder`.
- Ocupação: Morador idoso.
- Personalidade proposta: Experiente e reflexivo.
- Comunicação: Calmo; compara hábitos sem apresentar lembranças como prova.
- Preocupações: Autonomia e dependência tecnológica.
- Conhecimento e limites: Vivência cotidiana no bairro; sem conhecimento secreto do passado.

### Entradas e condições

- `intro`: `{"unseen": "elder_initial_intro"}`.
- `archive`: `{"archive": true, "unseen": "elder_initial_archive"}`.
- `gate`: `{"gateOpen": true, "archive": false, "unseen": "elder_initial_gate"}`.
- `on`: `{"cityPowered": true, "unseen": "elder_initial_on"}`.
- `off`: `{"cityPowered": false, "unseen": "elder_initial_off"}`.
- `archive`: `{"archive": true}`.
- `gate`: `{"gateOpen": true, "archive": false}`.
- `return_on`: `{"cityPowered": true}`.
- `return_off`: `{}`.

### Falas completas e escolhas

**intro** — Pode me chamar de Artur. Estou vendo essa rua no escuro e pensando em quanta coisa deixamos depender de uma máquina.

Segue para: `question`.

**repeat** — Matteo, ainda há tempo para uma conversa? Às vezes voltar a uma pergunta ajuda mais do que correr para outra.

Segue para: `question`.

**off** — Quando uma luz se apaga, percebemos o que já não sabemos fazer sem ela. Por isso fico onde reconheço o chão.

Segue para: `question`.

**on** — A claridade voltou. Espero que a vontade de conversar não desapareça junto com a urgência.

Segue para: `question`.

**return_off** — Matteo, ainda há tempo para uma conversa? Às vezes voltar a uma pergunta ajuda mais do que correr para outra. Quando uma luz se apaga, percebemos o que já não sabemos fazer sem ela. Por isso fico onde reconheço o chão.

Segue para: `question`.

**return_on** — Matteo, ainda há tempo para uma conversa? Às vezes voltar a uma pergunta ajuda mais do que correr para outra. A claridade voltou. Espero que a vontade de conversar não desapareça junto com a urgência.

Segue para: `question`.

**gate** — Agora se pode passar por ali. Eu ainda vou devagar: uma passagem aberta não tira todos os cuidados do caminho.

Segue para: `question`.

**archive** — Um registro pode guardar algo que a memória perde. Mas eu precisaria lê-lo para dizer qualquer coisa sobre ele; idade não me dá todas as respostas.

Segue para: `question`.

**investigation** — Um bairro não é apenas o desenho que fazem dele. Olhe as pessoas também. Isso é conselho de morador, não uma explicação para o desaparecimento no mapa.

Segue para: `question`.

**question** — O que você gostaria de conversar comigo?

- O que mais incomoda no apagão? → `energy`; condição: `{}`.
- O bairro mudou na sua opinião? → `services`; condição: `{}`.
- Como manter alguma autonomia? → `access`; condição: `{}`.
- Retomar sua preocupação com o apagão. → `off`; condição: `{"cityPowered": false}`.
- Como você avalia a volta da energia? → `on`; condição: `{"cityPowered": true}`.
- Posso te perguntar sobre a investigação? → `investigation`; condição: `{"phaseMax": 1}`.
- Quero conversar sobre o acesso liberado. → `gate`; condição: `{"gateOpen": true, "archive": false}`.
- Recuperei o Registro 19-A. Podemos conversar? → `archive`; condição: `{"archive": true}`.
- Até mais, Seu Artur. → `end`; condição: `{}`.

**energy** — Depender de algo que não conseguimos verificar. Consigo reconhecer esta passagem, mas já não basta conhecer o chão para entender o que move a rua.

Segue para: `followup`.

**services** — Mudam os hábitos, muda o que parece indispensável. Não tenho uma data ou uma grande história para te dar; penso em como vivemos agora.

Segue para: `followup`.

**access** — Guardar caminhos na memória e conhecer os vizinhos ajuda. Máquina nenhuma precisa ser inimiga para que a gente aprenda a não depender só dela.

Segue para: `followup`.

**end** — Siga no seu passo. E não deixe de escutar quem encontra pelo caminho.

Segue para: `None`.

**followup** — Quer retomar outro assunto?

- Quero fazer outra pergunta. → `question`; condição: `{}`.
- Por enquanto é só. Até mais. → `end`; condição: `{}`.

## Nara

- ID: `community_rua9_01`; conversa: `community_initial`.
- Localização: `rua9`; aparência preservada: `community_resident`.
- Ocupação: Integrante da comunidade.
- Personalidade proposta: Cooperativa e determinada.
- Comunicação: Convida à ação coletiva sem prometer recursos inexistentes.
- Preocupações: Ajuda mútua e organização local.
- Conhecimento e limites: Necessidades locais a consultar; sem inventário confirmado ou autoridade oficial.

### Entradas e condições

- `intro`: `{"unseen": "community_initial_intro"}`.
- `archive`: `{"archive": true, "unseen": "community_initial_archive"}`.
- `gate`: `{"gateOpen": true, "archive": false, "unseen": "community_initial_gate"}`.
- `on`: `{"cityPowered": true, "unseen": "community_initial_on"}`.
- `off`: `{"cityPowered": false, "unseen": "community_initial_off"}`.
- `archive`: `{"archive": true}`.
- `gate`: `{"gateOpen": true, "archive": false}`.
- `return_on`: `{"cityPowered": true}`.
- `return_off`: `{}`.

### Falas completas e escolhas

**intro** — Nara. Estou tentando pensar com os moradores no que podemos fazer juntos. Esperar sem conversar não organiza ajuda.

Segue para: `question`.

**repeat** — Matteo, bom te ver de novo. Vamos separar o que já sabemos do que ainda precisa ser perguntado.

Segue para: `question`.

**off** — Sem luz, reunir as pessoas exige mais cuidado. Quero começar ouvindo o que cada uma precisa, sem prometer o que não temos.

Segue para: `question`.

**on** — Com iluminação, fica mais fácil nos encontrarmos. Ainda precisamos combinar quem pode ajudar e de que maneira.

Segue para: `question`.

**return_off** — Matteo, bom te ver de novo. Vamos separar o que já sabemos do que ainda precisa ser perguntado. Sem luz, reunir as pessoas exige mais cuidado. Quero começar ouvindo o que cada uma precisa, sem prometer o que não temos.

Segue para: `question`.

**return_on** — Matteo, bom te ver de novo. Vamos separar o que já sabemos do que ainda precisa ser perguntado. Com iluminação, fica mais fácil nos encontrarmos. Ainda precisamos combinar quem pode ajudar e de que maneira.

Segue para: `question`.

**gate** — Com o acesso aberto, podemos avaliar outro caminho. Primeiro é preciso conferir as condições; ninguém deve ser mandado para lá às cegas.

Segue para: `question`.

**archive** — Se há um registro recuperado, vamos ouvir o que você conseguiu confirmar nele. Organização precisa de informação confiável, não de versões correndo pela rua.

Segue para: `question`.

**investigation** — A investigação é importante. Enquanto ela anda, podemos nos organizar aqui. Eu não tenho acesso aos registros da cidade.

Segue para: `question`.

**question** — Vamos falar de ajuda, recursos ou organização?

- Como podemos organizar ajuda? → `energy`; condição: `{}`.
- Que recursos estão disponíveis? → `services`; condição: `{}`.
- Como evitar desencontro entre moradores? → `access`; condição: `{}`.
- Retomar sua preocupação com o apagão. → `off`; condição: `{"cityPowered": false}`.
- Como você avalia a volta da energia? → `on`; condição: `{"cityPowered": true}`.
- Posso te perguntar sobre a investigação? → `investigation`; condição: `{"phaseMax": 1}`.
- Quero conversar sobre o acesso liberado. → `gate`; condição: `{"gateOpen": true, "archive": false}`.
- Recuperei o Registro 19-A. Podemos conversar? → `archive`; condição: `{"archive": true}`.
- Até mais, Nara. → `end`; condição: `{}`.

**energy** — Começando por perguntas simples: quem precisa de companhia, quem pode escutar, quem consegue ajudar? Sem decidir pelas pessoas.

Segue para: `followup`.

**services** — Ainda precisamos conferir isso com cada morador. Não vou anunciar comida, peças ou abrigo sem saber se existem e se podem ser compartilhados.

Segue para: `followup`.

**access** — Combinar um ponto reconhecível e confirmar a mensagem com quem a recebeu. Um plano que ninguém entendeu não serve de apoio.

Segue para: `followup`.

**end** — Se voltar com informação confirmada, a gente conversa. Por aqui, seguimos nos organizando.

Segue para: `None`.

**followup** — Quer retomar outro assunto?

- Quero fazer outra pergunta. → `question`; condição: `{}`.
- Por enquanto é só. Até mais. → `end`; condição: `{}`.

## Celina

- ID: `merchant_rua9_01`; conversa: `merchant_initial`.
- Localização: `mercado`; aparência preservada: `merchant`.
- Ocupação: Comerciante do mercado.
- Personalidade proposta: Prática e preocupada com o negócio.
- Comunicação: Fala de estoque, conservação e atendimento.
- Preocupações: Mercadorias e abastecimento.
- Conhecimento e limites: Balcão e produtos do mercado; não conhece a causa da falha na rede.

### Entradas e condições

- `intro`: `{"unseen": "merchant_initial_intro"}`.
- `archive`: `{"archive": true, "unseen": "merchant_initial_archive"}`.
- `gate`: `{"gateOpen": true, "archive": false, "unseen": "merchant_initial_gate"}`.
- `on`: `{"cityPowered": true, "unseen": "merchant_initial_on"}`.
- `off`: `{"cityPowered": false, "unseen": "merchant_initial_off"}`.
- `archive`: `{"archive": true}`.
- `gate`: `{"gateOpen": true, "archive": false}`.
- `return_on`: `{"cityPowered": true}`.
- `return_off`: `{}`.

### Falas completas e escolhas

**intro** — Celina, do mercado. Pode perguntar, mas não vou prometer mercadoria ou entrega sem conferir primeiro.

Segue para: `question`.

**repeat** — Voltou, Matteo? Diga do que precisa saber; prefiro acertar a informação antes de passar adiante.

Segue para: `question`.

**off** — Sem energia, conservar mercadoria vira uma preocupação. Preciso conferir o que pode ficar no balcão e o que exige cuidado.

Segue para: `question`.

**on** — A energia voltou. Antes de considerar tudo resolvido, tenho de conferir as condições dos produtos.

Segue para: `question`.

**return_off** — Voltou, Matteo? Diga do que precisa saber; prefiro acertar a informação antes de passar adiante. Sem energia, conservar mercadoria vira uma preocupação. Preciso conferir o que pode ficar no balcão e o que exige cuidado.

Segue para: `question`.

**return_on** — Voltou, Matteo? Diga do que precisa saber; prefiro acertar a informação antes de passar adiante. A energia voltou. Antes de considerar tudo resolvido, tenho de conferir as condições dos produtos.

Segue para: `question`.

**gate** — Você conferiu como está o acesso leste? Daqui do balcão não consigo verificar a passagem nem garantir entregas por lá.

Segue para: `question`.

**archive** — Você diz que recuperou um registro. Se ele explica algo sobre a rua, quero entender o que está confirmado. Documento não repõe estoque por si só.

Segue para: `question`.

**investigation** — Sobre a Rua 9, sei o que vejo daqui do mercado. Posso falar do atendimento; sobre o sistema da cidade, eu também preciso de respostas.

Segue para: `question`.

**question** — Abastecimento, atendimento ou necessidades dos moradores?

- Como está o abastecimento? → `energy`; condição: `{}`.
- O mercado continuará atendendo? → `services`; condição: `{}`.
- Os moradores precisam de ajuda? → `access`; condição: `{}`.
- Retomar sua preocupação com o apagão. → `off`; condição: `{"cityPowered": false}`.
- Como você avalia a volta da energia? → `on`; condição: `{"cityPowered": true}`.
- Posso te perguntar sobre a investigação? → `investigation`; condição: `{"phaseMax": 1}`.
- Quero conversar sobre o acesso liberado. → `gate`; condição: `{"gateOpen": true, "archive": false}`.
- Recuperei o Registro 19-A. Podemos conversar? → `archive`; condição: `{"archive": true}`.
- Até mais, Celina. → `end`; condição: `{}`.

**energy** — Não tenho uma próxima entrega confirmada para te passar. Trabalho com o que consigo conferir aqui; seria errado garantir reposição sem essa informação.

Segue para: `followup`.

**services** — Quero manter o atendimento, respeitando o que eu conseguir verificar com segurança. Não adianta vender um produto sem saber se está em boas condições.

Segue para: `followup`.

**access** — Conservar o que já temos e evitar desperdício é um começo. Para saber o que falta em cada casa, precisamos perguntar a quem mora nela.

Segue para: `followup`.

**end** — Até mais, Matteo. Se precisar voltar ao assunto, estou por aqui no mercado.

Segue para: `None`.

**followup** — Quer retomar outro assunto?

- Quero fazer outra pergunta. → `question`; condição: `{}`.
- Por enquanto é só. Até mais. → `end`; condição: `{}`.

## Ivo

- ID: `technician_rua9_01`; conversa: `technician_initial`.
- Localização: `eletronica`; aparência preservada: `technician`.
- Ocupação: Técnico de eletrônica.
- Personalidade proposta: Analítico e curioso.
- Comunicação: Distingue hipótese, medição e diagnóstico.
- Preocupações: Manutenção e limites dos sistemas automatizados.
- Conhecimento e limites: Procedimentos de bancada; sem telemetria da rede ou solução nova para Robot.

### Entradas e condições

- `intro`: `{"unseen": "technician_initial_intro"}`.
- `archive`: `{"archive": true, "unseen": "technician_initial_archive"}`.
- `gate`: `{"gateOpen": true, "archive": false, "unseen": "technician_initial_gate"}`.
- `on`: `{"cityPowered": true, "unseen": "technician_initial_on"}`.
- `off`: `{"cityPowered": false, "unseen": "technician_initial_off"}`.
- `archive`: `{"archive": true}`.
- `gate`: `{"gateOpen": true, "archive": false}`.
- `return_on`: `{"cityPowered": true}`.
- `return_off`: `{}`.

### Falas completas e escolhas

**intro** — Ivo. Cuido de eletrônica aqui na loja. Antes de dizer que algo queimou, prefiro entender em que condição deixou de funcionar.

Segue para: `question`.

**repeat** — Matteo, quer retomar algum ponto? Separamos observação de hipótese e fica mais fácil não nos perdermos.

Segue para: `question`.

**off** — Sem alimentação, um aparelho parado não prova defeito no circuito. Primeiro eu verificaria a fonte; só depois procuraria falhas nos componentes.

Segue para: `question`.

**on** — Com energia, já é possível comparar o comportamento. Isso permite testar; não garante que cada aparelho esteja pronto para uso.

Segue para: `question`.

**return_off** — Matteo, quer retomar algum ponto? Separamos observação de hipótese e fica mais fácil não nos perdermos. Sem alimentação, um aparelho parado não prova defeito no circuito. Primeiro eu verificaria a fonte; só depois procuraria falhas nos componentes.

Segue para: `question`.

**return_on** — Matteo, quer retomar algum ponto? Separamos observação de hipótese e fica mais fácil não nos perdermos. Com energia, já é possível comparar o comportamento. Isso permite testar; não garante que cada aparelho esteja pronto para uso.

Segue para: `question`.

**gate** — Se a barreira foi liberada, o controle aceitou uma entrada. Isso descreve uma resposta do equipamento, não a causa do apagão.

Segue para: `question`.

**archive** — Você recuperou o Registro 19-A? Sem examinar o conteúdo, não posso confirmar hipótese alguma. Preserve a origem da informação ao descrevê-la.

Segue para: `question`.

**investigation** — Não tenho acesso ao controle da cidade. Posso explicar como examinar um dispositivo, mas não atribuir uma causa ao que ocorreu na Rua 9.

Segue para: `question`.

**question** — Qual parte você quer examinar comigo?

- Você sabe o que causou o apagão? → `energy`; condição: `{}`.
- Consegue recuperar algum equipamento? → `services`; condição: `{}`.
- Encontrou algo incomum nos sistemas? → `access`; condição: `{}`.
- Retomar sua preocupação com o apagão. → `off`; condição: `{"cityPowered": false}`.
- Como você avalia a volta da energia? → `on`; condição: `{"cityPowered": true}`.
- Posso te perguntar sobre a investigação? → `investigation`; condição: `{"phaseMax": 1}`.
- Quero conversar sobre o acesso liberado. → `gate`; condição: `{"gateOpen": true, "archive": false}`.
- Recuperei o Registro 19-A. Podemos conversar? → `archive`; condição: `{"archive": true}`.
- Até mais, Ivo. → `end`; condição: `{}`.

**energy** — Não. Para distinguir falha de alimentação, comando e defeito físico, seriam necessárias medições que eu não tenho aqui. Culpar um sistema agora seria especulação.

Segue para: `followup`.

**services** — Posso orientar uma inspeção: alimentação, conexões e resposta do aparelho, nessa ordem. Não estou oferecendo uma peça ou um reparo concluído sem examinar o equipamento.

Segue para: `followup`.

**access** — Não tenho um achado confirmado para relatar. Um dispositivo responder a um nome exige usar a informação que ele fornece; adivinhar comandos não substitui observação.

Segue para: `followup`.

**end** — Traga observações verificáveis se quiser retomar. Um diagnóstico precisa delas.

Segue para: `None`.

**followup** — Quer retomar outro assunto?

- Quero fazer outra pergunta. → `question`; condição: `{}`.
- Por enquanto é só. Até mais. → `end`; condição: `{}`.

## Bento

- ID: `worker_rua9_01`; conversa: `worker_initial`.
- Localização: `deposito`; aparência preservada: `industrial_worker`.
- Ocupação: Trabalhador do depósito industrial.
- Personalidade proposta: Direto e objetivo.
- Comunicação: Frases práticas; prioriza segurança no trabalho.
- Preocupações: Equipamentos, energia e interrupção das atividades.
- Conhecimento e limites: Área do depósito; sem ordens ou causas inventadas.

### Entradas e condições

- `intro`: `{"unseen": "worker_initial_intro"}`.
- `archive`: `{"archive": true, "unseen": "worker_initial_archive"}`.
- `gate`: `{"gateOpen": true, "archive": false, "unseen": "worker_initial_gate"}`.
- `on`: `{"cityPowered": true, "unseen": "worker_initial_on"}`.
- `off`: `{"cityPowered": false, "unseen": "worker_initial_off"}`.
- `archive`: `{"archive": true}`.
- `gate`: `{"gateOpen": true, "archive": false}`.
- `return_on`: `{"cityPowered": true}`.
- `return_off`: `{}`.

### Falas completas e escolhas

**intro** — Bento. Trabalho neste depósito. Quer saber daqui? Posso falar. Do controle da cidade, não.

Segue para: `question`.

**repeat** — Diga, Matteo. Se é sobre o depósito, vamos direto ao ponto.

Segue para: `question`.

**off** — Sem energia, nada de presumir que equipamento está pronto. Primeiro conferir. Trabalho interrompido já é problema; acidente seria outro.

Segue para: `question`.

**on** — Voltou a energia. Agora falta conferir as condições antes de retomar qualquer serviço.

Segue para: `question`.

**return_off** — Diga, Matteo. Se é sobre o depósito, vamos direto ao ponto. Sem energia, nada de presumir que equipamento está pronto. Primeiro conferir. Trabalho interrompido já é problema; acidente seria outro.

Segue para: `question`.

**return_on** — Diga, Matteo. Se é sobre o depósito, vamos direto ao ponto. Voltou a energia. Agora falta conferir as condições antes de retomar qualquer serviço.

Segue para: `question`.

**gate** — Você confirmou a abertura do acesso? Daqui do depósito não consigo verificar. Para movimentar carga, ainda seria preciso conferir o trajeto e as condições do trabalho.

Segue para: `question`.

**archive** — Recuperou um registro? Certo. Eu não li. O que posso fazer é ouvir o que você confirmou, sem acrescentar versão minha.

Segue para: `question`.

**investigation** — Você procura respostas sobre a rua. Eu não vi o que houve no sistema. Não vou inventar testemunho para preencher essa falta.

Segue para: `question`.

**question** — Equipamento, segurança ou retomada do trabalho?

- O que depende de energia no trabalho? → `energy`; condição: `{}`.
- Como evitar riscos no depósito? → `services`; condição: `{}`.
- As atividades podem ser retomadas? → `access`; condição: `{}`.
- Retomar sua preocupação com o apagão. → `off`; condição: `{"cityPowered": false}`.
- Como você avalia a volta da energia? → `on`; condição: `{"cityPowered": true}`.
- Posso te perguntar sobre a investigação? → `investigation`; condição: `{"phaseMax": 1}`.
- Quero conversar sobre o acesso liberado. → `gate`; condição: `{"gateOpen": true, "archive": false}`.
- Recuperei o Registro 19-A. Podemos conversar? → `archive`; condição: `{"archive": true}`.
- Até mais, Bento. → `end`; condição: `{}`.

**energy** — O que usa alimentação precisa ser conferido antes de operar. Equipamento parado não informa sozinho se falta energia ou se há defeito.

Segue para: `followup`.

**services** — Não mexer no que não conhece. Manter a passagem livre. Conferir antes de ligar. Parece pouco, mas evita muito problema.

Segue para: `followup`.

**access** — Só depois da conferência. Não tenho prazo para te dar nem confirmação de que todos os equipamentos estão disponíveis.

Segue para: `followup`.

**end** — Certo. Vou ficar por aqui. Cuidado no trajeto.

Segue para: `None`.

**followup** — Quer retomar outro assunto?

- Quero fazer outra pergunta. → `question`; condição: `{}`.
- Por enquanto é só. Até mais. → `end`; condição: `{}`.

## Maia

- ID: `npc`; conversa: `maia_context`.
- Localização: `rua9`; aparência preservada: `legacy_maia`.
- Ocupação: Moradora e interlocutora da investigação; sem nova biografia.
- Personalidade proposta: Atenta e preocupada com a comunidade.
- Comunicação: Observadora; liga a investigação aos moradores.
- Preocupações: Rua 9 ausente do mapa e segurança da comunidade.
- Conhecimento e limites: Falas canônicas existentes; não conhece automaticamente o conteúdo do registro.

### Entradas e condições

- `intro`: `{"unseen": "maia_context_intro"}`.
- `archive`: `{"archive": true, "unseen": "maia_context_archive"}`.
- `gate`: `{"gateOpen": true, "archive": false, "unseen": "maia_context_gate"}`.
- `on`: `{"cityPowered": true, "unseen": "maia_context_on"}`.
- `off`: `{"cityPowered": false, "unseen": "maia_context_off"}`.
- `archive`: `{"archive": true}`.
- `gate`: `{"gateOpen": true, "archive": false}`.
- `return_on`: `{"cityPowered": true}`.
- `return_off`: `{}`.

### Falas completas e escolhas

**intro** — Matteo, podemos retomar o que sabemos da Rua 9. As pessoas continuam aqui; é por elas que precisamos entender essa ausência no mapa.

Segue para: `question`.

**repeat** — Estou ouvindo, Matteo. O que você quer conferir desta vez?

Segue para: `question`.

**off** — A rua apagada torna tudo mais difícil para quem continua vivendo aqui. Não quero que os moradores virem apenas uma pergunta no sistema.

Segue para: `question`.

**on** — Consigo ver a rua iluminada de novo. Isso ajuda os moradores, mas ainda precisamos entender por que deixaram de constar no mapa.

Segue para: `question`.

**return_off** — Estou ouvindo, Matteo. O que você quer conferir desta vez? A rua apagada torna tudo mais difícil para quem continua vivendo aqui. Não quero que os moradores virem apenas uma pergunta no sistema.

Segue para: `question`.

**return_on** — Estou ouvindo, Matteo. O que você quer conferir desta vez? Consigo ver a rua iluminada de novo. Isso ajuda os moradores, mas ainda precisamos entender por que deixaram de constar no mapa.

Segue para: `question`.

**gate** — A passagem foi liberada. Continue atento ao que puder confirmar, Matteo; abrir o caminho ainda não explica a ausência da Rua 9 no mapa.

Segue para: `question`.

**archive** — Você recuperou o Registro 19-A. Antes de tirar conclusões, precisamos saber o que ele confirma sobre a Rua 9. Eu ainda não examinei seu conteúdo.

Segue para: `question`.

**investigation** — A Rua 9 continua habitada. Mas o mapa da cidade diz que aqui não mora ninguém.

Segue para: `question`.

**question** — Quer retomar os fatos, falar dos moradores ou conferir o próximo passo?

- O que sabemos sobre a ausência da Rua 9? → `energy`; condição: `{}`.
- E os moradores que continuam aqui? → `services`; condição: `{}`.
- Pode repetir a orientação da barreira? → `access`; condição: `{"gateOpen": false}`.
- Retomar sua preocupação com o apagão. → `off`; condição: `{"cityPowered": false}`.
- Como você avalia a volta da energia? → `on`; condição: `{"cityPowered": true}`.
- Posso te perguntar sobre a investigação? → `investigation`; condição: `{"phaseMax": 1}`.
- Quero conversar sobre o acesso liberado. → `gate`; condição: `{"gateOpen": true, "archive": false}`.
- Recuperei o Registro 19-A. Podemos conversar? → `archive`; condição: `{"archive": true}`.
- Até mais, Maia. → `end`; condição: `{}`.

**energy** — A Rua 9 continua habitada. Mas o mapa da cidade diz que aqui não mora ninguém.

Segue para: `followup`.

**services** — É neles que estou pensando. Investigue sem tratar quem mora aqui como se já tivesse desaparecido.

Segue para: `followup`.

**access** — O droide da oficina conhece a variável. Use o computador ao lado da barreira.

Segue para: `followup`.

**end** — Cuide-se, Matteo. A comunidade continua aqui.

Segue para: `None`.

**followup** — Quer retomar outro assunto?

- Quero fazer outra pergunta. → `question`; condição: `{}`.
- Por enquanto é só. Até mais. → `end`; condição: `{}`.

## Maia — conteúdo canônico preservado

### maia_initial

MAIA: A Rua 9 continua habitada. Mas o mapa da cidade diz que aqui não mora ninguém.

MATTEO: O protocolo foi alterado depois que a Mesa entregou o controle ao REGENTE.

MAIA: O computador ao lado da barreira pede uma variável. Consulte o pequeno droide na oficina.

### maia_repeat

MAIA: O droide da oficina conhece a variável. Use o computador ao lado da barreira.
