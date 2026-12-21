"""Author the proposed 011 voices and their review reference; never edits maps."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TARGET = ROOT / 'assets/world/narrative/dialogues.json'

# Authored proposals, not canonical biographies. Technical IDs remain unchanged.
PROFILES = [
 dict(id='resident_rua9_01', dialogue='resident_initial', name='Davi', map='rua9', appearance='resident_a', occupation='Morador; acompanha a infraestrutura da rua', personality='Desconfiado e questionador', style='Perguntas curtas; separa observação de suspeita', concerns='Vigilância, manutenção e ausência de explicações', knowledge='Iluminação e passagem visíveis na Rua 9; sem acesso ao controle central',
 intro='Davi. Moro por aqui e tenho mais perguntas do que respostas. Uma rua habitada não devia sumir de um mapa.', repeat='Matteo, voltou para conferir alguma coisa? Eu continuo sem aceitar explicação pela metade.',
 off='Postes apagados, moradores aqui fora. Quem acompanha essa infraestrutura quando o sistema deixa de responder?', on='Os postes responderam. Ótimo. Agora eu queria saber por que pararam; luz acesa não é relatório de manutenção.',
 investigation='Você está tentando entender o que aconteceu com a Rua 9? Compare o que o sistema diz com o que existe aqui. Eu só posso responder pelo que vejo.', gate='A passagem leste está aberta agora. Abrir uma barreira resolve o acesso; não explica por que a rua deixou de constar no mapa.', archive='Se você recuperou um registro, confira a origem antes de aceitar a conclusão. Eu não li esse documento e não vou fingir que sei o que contém.',
 menu='Quer perguntar sobre a rua ou sobre o que ainda falta explicar?', end='Vou continuar observando por aqui. Se surgir uma explicação, eu também quero ouvi-la.',
 topics=[('energy','O que você observa na infraestrutura?','Reparo nos postes e nos acessos, daqui da calçada. Não tenho leitura da rede; seria fácil chamar uma suspeita de diagnóstico.'),('services','Por que você desconfia do sistema?','Porque nós estamos aqui. Se a informação diz o contrário, alguém precisa conferir como ela foi produzida. Isso não me diz quem errou.'),('access','O que sabe sobre a passagem leste?','Vejo a barreira daqui, mas não opero o controle. Não vou te indicar um comando que nunca testei.')]),
 dict(id='neighbor_rua9_01', dialogue='neighbor_initial', name='Lia', map='rua9', appearance='resident_b', occupation='Moradora; atenta aos vizinhos', personality='Empática e preocupada', style='Acolhedora, concreta e voltada às pessoas', concerns='Famílias isoladas e deslocamentos no escuro', knowledge='Entradas e vizinhança próxima; desconhece causas técnicas',
 intro='Sou Lia. Você está conseguindo se orientar? Com tanta preocupação, às vezes a gente esquece de perguntar como o outro está.', repeat='Oi de novo, Matteo. Pode falar; estou prestando atenção.',
 off='No escuro, até ir à porta do vizinho exige cuidado. Minha preocupação é com quem precisa fazer esse caminho sozinho.', on='Já consigo distinguir melhor as entradas. É um alívio, mas quero conferir se os vizinhos também estão bem.',
 investigation='Enquanto você procura respostas, lembra de olhar para quem continua vivendo aqui. Não tenho pistas técnicas; posso falar das dificuldades da vizinhança.', gate='A passagem aberta pode facilitar o caminho. Antes de chamar alguém, eu ainda conferiria se o trajeto está seguro.', archive='Você encontrou um registro sobre a rua? Se quiser me contar o que ele confirma, eu escuto. Só não quero transformar uma suposição em notícia para as famílias.',
 menu='Como posso ajudar a pensar nos vizinhos?', end='Vai com cuidado, Matteo. Ainda precisamos uns dos outros por aqui.',
 topics=[('energy','Como o apagão afeta as famílias?','Deslocamentos ficam difíceis e a preocupação cresce quando não se consegue ver a entrada de quem mora perto. Não posso falar por todas as casas.'),('services','O que podemos fazer pelos vizinhos?','Perguntar se precisam de companhia para um trecho escuro já ajuda. Antes de decidir por alguém, eu prefiro ouvir do que essa pessoa precisa.'),('access','Como conversar sem espalhar boatos?','Diga o que você viu e o que ainda está tentando descobrir. Uma certeza inventada assusta tanto quanto o silêncio.')]),
 dict(id='elder_rua9_01', dialogue='elder_initial', name='Seu Artur', map='rua9', appearance='elder', occupation='Morador idoso', personality='Experiente e reflexivo', style='Calmo; compara hábitos sem apresentar lembranças como prova', concerns='Autonomia e dependência tecnológica', knowledge='Vivência cotidiana no bairro; sem conhecimento secreto do passado',
 intro='Pode me chamar de Artur. Estou vendo essa rua no escuro e pensando em quanta coisa deixamos depender de uma máquina.', repeat='Matteo, ainda há tempo para uma conversa? Às vezes voltar a uma pergunta ajuda mais do que correr para outra.',
 off='Quando uma luz se apaga, percebemos o que já não sabemos fazer sem ela. Por isso fico onde reconheço o chão.', on='A claridade voltou. Espero que a vontade de conversar não desapareça junto com a urgência.',
 investigation='Um bairro não é apenas o desenho que fazem dele. Olhe as pessoas também. Isso é conselho de morador, não uma explicação para o desaparecimento no mapa.', gate='Agora se pode passar por ali. Eu ainda vou devagar: uma passagem aberta não tira todos os cuidados do caminho.', archive='Um registro pode guardar algo que a memória perde. Mas eu precisaria lê-lo para dizer qualquer coisa sobre ele; idade não me dá todas as respostas.',
 menu='O que você gostaria de conversar comigo?', end='Siga no seu passo. E não deixe de escutar quem encontra pelo caminho.',
 topics=[('energy','O que mais incomoda no apagão?','Depender de algo que não conseguimos verificar. Consigo reconhecer esta passagem, mas já não basta conhecer o chão para entender o que move a rua.'),('services','O bairro mudou na sua opinião?','Mudam os hábitos, muda o que parece indispensável. Não tenho uma data ou uma grande história para te dar; penso em como vivemos agora.'),('access','Como manter alguma autonomia?','Guardar caminhos na memória e conhecer os vizinhos ajuda. Máquina nenhuma precisa ser inimiga para que a gente aprenda a não depender só dela.')]),
 dict(id='community_rua9_01', dialogue='community_initial', name='Nara', map='rua9', appearance='community_resident', occupation='Integrante da comunidade', personality='Cooperativa e determinada', style='Convida à ação coletiva sem prometer recursos inexistentes', concerns='Ajuda mútua e organização local', knowledge='Necessidades locais a consultar; sem inventário confirmado ou autoridade oficial',
 intro='Nara. Estou tentando pensar com os moradores no que podemos fazer juntos. Esperar sem conversar não organiza ajuda.', repeat='Matteo, bom te ver de novo. Vamos separar o que já sabemos do que ainda precisa ser perguntado.',
 off='Sem luz, reunir as pessoas exige mais cuidado. Quero começar ouvindo o que cada uma precisa, sem prometer o que não temos.', on='Com iluminação, fica mais fácil nos encontrarmos. Ainda precisamos combinar quem pode ajudar e de que maneira.',
 investigation='A investigação é importante. Enquanto ela anda, podemos nos organizar aqui. Eu não tenho acesso aos registros da cidade.', gate='Com o acesso aberto, podemos avaliar outro caminho. Primeiro é preciso conferir as condições; ninguém deve ser mandado para lá às cegas.', archive='Se há um registro recuperado, vamos ouvir o que você conseguiu confirmar nele. Organização precisa de informação confiável, não de versões correndo pela rua.',
 menu='Vamos falar de ajuda, recursos ou organização?', end='Se voltar com informação confirmada, a gente conversa. Por aqui, seguimos nos organizando.',
 topics=[('energy','Como podemos organizar ajuda?','Começando por perguntas simples: quem precisa de companhia, quem pode escutar, quem consegue ajudar? Sem decidir pelas pessoas.'),('services','Que recursos estão disponíveis?','Ainda precisamos conferir isso com cada morador. Não vou anunciar comida, peças ou abrigo sem saber se existem e se podem ser compartilhados.'),('access','Como evitar desencontro entre moradores?','Combinar um ponto reconhecível e confirmar a mensagem com quem a recebeu. Um plano que ninguém entendeu não serve de apoio.')]),
 dict(id='merchant_rua9_01', dialogue='merchant_initial', name='Celina', map='mercado', appearance='merchant', occupation='Comerciante do mercado', personality='Prática e preocupada com o negócio', style='Fala de estoque, conservação e atendimento', concerns='Mercadorias e abastecimento', knowledge='Balcão e produtos do mercado; não conhece a causa da falha na rede',
 intro='Celina, do mercado. Pode perguntar, mas não vou prometer mercadoria ou entrega sem conferir primeiro.', repeat='Voltou, Matteo? Diga do que precisa saber; prefiro acertar a informação antes de passar adiante.',
 off='Sem energia, conservar mercadoria vira uma preocupação. Preciso conferir o que pode ficar no balcão e o que exige cuidado.', on='A energia voltou. Antes de considerar tudo resolvido, tenho de conferir as condições dos produtos.',
 investigation='Sobre a Rua 9, sei o que vejo daqui do mercado. Posso falar do atendimento; sobre o sistema da cidade, eu também preciso de respostas.', gate='Você conferiu como está o acesso leste? Daqui do balcão não consigo verificar a passagem nem garantir entregas por lá.', archive='Você diz que recuperou um registro. Se ele explica algo sobre a rua, quero entender o que está confirmado. Documento não repõe estoque por si só.',
 menu='Abastecimento, atendimento ou necessidades dos moradores?', end='Até mais, Matteo. Se precisar voltar ao assunto, estou por aqui no mercado.',
 topics=[('energy','Como está o abastecimento?','Não tenho uma próxima entrega confirmada para te passar. Trabalho com o que consigo conferir aqui; seria errado garantir reposição sem essa informação.'),('services','O mercado continuará atendendo?','Quero manter o atendimento, respeitando o que eu conseguir verificar com segurança. Não adianta vender um produto sem saber se está em boas condições.'),('access','Os moradores precisam de ajuda?','Conservar o que já temos e evitar desperdício é um começo. Para saber o que falta em cada casa, precisamos perguntar a quem mora nela.')]),
 dict(id='technician_rua9_01', dialogue='technician_initial', name='Ivo', map='eletronica', appearance='technician', occupation='Técnico de eletrônica', personality='Analítico e curioso', style='Distingue hipótese, medição e diagnóstico', concerns='Manutenção e limites dos sistemas automatizados', knowledge='Procedimentos de bancada; sem telemetria da rede ou solução nova para Robot',
 intro='Ivo. Cuido de eletrônica aqui na loja. Antes de dizer que algo queimou, prefiro entender em que condição deixou de funcionar.', repeat='Matteo, quer retomar algum ponto? Separamos observação de hipótese e fica mais fácil não nos perdermos.',
 off='Sem alimentação, um aparelho parado não prova defeito no circuito. Primeiro eu verificaria a fonte; só depois procuraria falhas nos componentes.', on='Com energia, já é possível comparar o comportamento. Isso permite testar; não garante que cada aparelho esteja pronto para uso.',
 investigation='Não tenho acesso ao controle da cidade. Posso explicar como examinar um dispositivo, mas não atribuir uma causa ao que ocorreu na Rua 9.', gate='Se a barreira foi liberada, o controle aceitou uma entrada. Isso descreve uma resposta do equipamento, não a causa do apagão.', archive='Você recuperou o Registro 19-A? Sem examinar o conteúdo, não posso confirmar hipótese alguma. Preserve a origem da informação ao descrevê-la.',
 menu='Qual parte você quer examinar comigo?', end='Traga observações verificáveis se quiser retomar. Um diagnóstico precisa delas.',
 topics=[('energy','Você sabe o que causou o apagão?','Não. Para distinguir falha de alimentação, comando e defeito físico, seriam necessárias medições que eu não tenho aqui. Culpar um sistema agora seria especulação.'),('services','Consegue recuperar algum equipamento?','Posso orientar uma inspeção: alimentação, conexões e resposta do aparelho, nessa ordem. Não estou oferecendo uma peça ou um reparo concluído sem examinar o equipamento.'),('access','Encontrou algo incomum nos sistemas?','Não tenho um achado confirmado para relatar. Um dispositivo responder a um nome exige usar a informação que ele fornece; adivinhar comandos não substitui observação.')]),
 dict(id='worker_rua9_01', dialogue='worker_initial', name='Bento', map='deposito', appearance='industrial_worker', occupation='Trabalhador do depósito industrial', personality='Direto e objetivo', style='Frases práticas; prioriza segurança no trabalho', concerns='Equipamentos, energia e interrupção das atividades', knowledge='Área do depósito; sem ordens ou causas inventadas',
 intro='Bento. Trabalho neste depósito. Quer saber daqui? Posso falar. Do controle da cidade, não.', repeat='Diga, Matteo. Se é sobre o depósito, vamos direto ao ponto.',
 off='Sem energia, nada de presumir que equipamento está pronto. Primeiro conferir. Trabalho interrompido já é problema; acidente seria outro.', on='Voltou a energia. Agora falta conferir as condições antes de retomar qualquer serviço.',
 investigation='Você procura respostas sobre a rua. Eu não vi o que houve no sistema. Não vou inventar testemunho para preencher essa falta.', gate='Você confirmou a abertura do acesso? Daqui do depósito não consigo verificar. Para movimentar carga, ainda seria preciso conferir o trajeto e as condições do trabalho.', archive='Recuperou um registro? Certo. Eu não li. O que posso fazer é ouvir o que você confirmou, sem acrescentar versão minha.',
 menu='Equipamento, segurança ou retomada do trabalho?', end='Certo. Vou ficar por aqui. Cuidado no trajeto.',
 topics=[('energy','O que depende de energia no trabalho?','O que usa alimentação precisa ser conferido antes de operar. Equipamento parado não informa sozinho se falta energia ou se há defeito.'),('services','Como evitar riscos no depósito?','Não mexer no que não conhece. Manter a passagem livre. Conferir antes de ligar. Parece pouco, mas evita muito problema.'),('access','As atividades podem ser retomadas?','Só depois da conferência. Não tenho prazo para te dar nem confirmação de que todos os equipamentos estão disponíveis.')]),
 dict(id='npc', dialogue='maia_context', name='Maia', map='rua9', appearance='legacy_maia', occupation='Moradora e interlocutora da investigação; sem nova biografia', personality='Atenta e preocupada com a comunidade', style='Observadora; liga a investigação aos moradores', concerns='Rua 9 ausente do mapa e segurança da comunidade', knowledge='Falas canônicas existentes; não conhece automaticamente o conteúdo do registro',
 intro='Matteo, podemos retomar o que sabemos da Rua 9. As pessoas continuam aqui; é por elas que precisamos entender essa ausência no mapa.', repeat='Estou ouvindo, Matteo. O que você quer conferir desta vez?',
 off='A rua apagada torna tudo mais difícil para quem continua vivendo aqui. Não quero que os moradores virem apenas uma pergunta no sistema.', on='Consigo ver a rua iluminada de novo. Isso ajuda os moradores, mas ainda precisamos entender por que deixaram de constar no mapa.',
 investigation='A Rua 9 continua habitada. Mas o mapa da cidade diz que aqui não mora ninguém.', gate='A passagem foi liberada. Continue atento ao que puder confirmar, Matteo; abrir o caminho ainda não explica a ausência da Rua 9 no mapa.', archive='Você recuperou o Registro 19-A. Antes de tirar conclusões, precisamos saber o que ele confirma sobre a Rua 9. Eu ainda não examinei seu conteúdo.',
 menu='Quer retomar os fatos, falar dos moradores ou conferir o próximo passo?', end='Cuide-se, Matteo. A comunidade continua aqui.',
 topics=[('energy','O que sabemos sobre a ausência da Rua 9?','A Rua 9 continua habitada. Mas o mapa da cidade diz que aqui não mora ninguém.'),('services','E os moradores que continuam aqui?','É neles que estou pensando. Investigue sem tratar quem mora aqui como se já tivesse desaparecido.'),('access','Pode repetir a orientação da barreira?','O droide da oficina conhece a variável. Use o computador ao lado da barreira.')]),
]

def build():
    old=json.loads(TARGET.read_text(encoding='utf8'))
    # Canonical graphs remain byte-for-byte equivalent as parsed data.
    result={'version':1,'identities':{},'dialogues':{k:old['dialogues'][k] for k in ('maia_initial','maia_repeat')}}
    for p in PROFILES:
        did=p['dialogue']; nodes=[]
        def line(id,text,next='question'):
            nodes.append(dict(id=id,text=text,next=next))
        line('intro',p['intro'])
        line('repeat',p['repeat'])
        line('off',p['off']);line('on',p['on'])
        line('return_off',p['repeat']+' '+p['off']);line('return_on',p['repeat']+' '+p['on'])
        line('gate',p['gate']);line('archive',p['archive']);line('investigation',p['investigation'])
        # A single graph retains historical IDs and selected-choice keys from 011 saves.
        starts=[{'when':{'unseen':did+'_intro'},'node':'intro'},
                {'when':{'archive':True,'unseen':did+'_archive'},'node':'archive'},
                {'when':{'gateOpen':True,'archive':False,'unseen':did+'_gate'},'node':'gate'},
                {'when':{'cityPowered':True,'unseen':did+'_on'},'node':'on'},
                {'when':{'cityPowered':False,'unseen':did+'_off'},'node':'off'},
                {'when':{'archive':True},'node':'archive'},
                {'when':{'gateOpen':True,'archive':False},'node':'gate'},
                {'when':{'cityPowered':True},'node':'return_on'},
                {'node':'return_off'}]
        choices=[dict(id=k,text=q,next=k) for k,q,a in p['topics']]
        choices += [dict(id='blackout',text='Retomar sua preocupação com o apagão.',next='off',when={'cityPowered':False}),
                    dict(id='restored',text='Como você avalia a volta da energia?',next='on',when={'cityPowered':True}),
                    dict(id='investigation',text='Posso te perguntar sobre a investigação?',next='investigation',when={'phaseMax':1}),
                    dict(id='investigation',text='Quero conversar sobre o acesso liberado.',next='gate',when={'gateOpen':True,'archive':False}),
                    dict(id='archive',text='Recuperei o Registro 19-A. Podemos conversar?',next='archive',when={'archive':True}),
                    dict(id='leave',text='Até mais, '+p['name']+'.',next='end')]
        # <= 8 choices per node; alternatives for investigation have unique stable IDs.
        choices[6]['id']='gate_progress'
        if p['id']=='npc':choices[2]['when']={'gateOpen':False}
        nodes.append(dict(id='question',text=p['menu'],choices=choices))
        for k,q,a in p['topics']:line(k,a,'followup')
        line('end',p['end'],None)
        nodes.append(dict(id='followup',text='Quer retomar outro assunto?',choices=[dict(id='more',text='Quero fazer outra pergunta.',next='question'),dict(id='leave',text='Por enquanto é só. Até mais.',next='end')]))
        # Context lines lead to a menu; reaching them records the actual context consulted.
        result['dialogues'][did]=dict(id=did,preliminary=True,start=starts,nodes=nodes)
        result['identities'][p['id']]={k:p[k] for k in ('id','dialogue','name','map','appearance','occupation','personality','style','concerns','knowledge')}
    TARGET.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    return result

def reference(data):
    out=['# Referência narrativa 011 — vozes individuais','',
         'Nomes e características novos são propostas sujeitas à aprovação do diretor. A aparência, as posições, os mapas e os IDs existentes são preservados. Maia conserva as duas conversas canônicas; suas extensões são preliminares. Nenhuma fala concede itens, missões ou soluções novas.','',
         '## Progressão e persistência','',
         'O primeiro encontro usa `intro`. Nos saves 011 anteriores, uma conversa já concluída também conta como primeiro contato. Depois têm prioridade os contextos ainda não vistos: registro, barreira, energia ligada/desligada. Cada fala contextual contém apenas observação local ou responde a informação trazida por Matteo. O menu permite retomar assuntos. `seen` guarda os nós consultados por personagem, `completed` as conversas concluídas e `choices` as escolhas (incluindo histórico por opção); esses campos acompanham salvar/continuar. Esc guarda o contato e os assuntos vistos sem marcar a conversa concluída. A energia e o progresso são consultados de novo a cada interação.','']
    for p in PROFILES:
        out += ['## '+p['name'],'',f"- ID: `{p['id']}`; conversa: `{p['dialogue']}`.",f"- Localização: `{p['map']}`; aparência preservada: `{p['appearance']}`.",f"- Ocupação: {p['occupation']}.",f"- Personalidade proposta: {p['personality']}.",f"- Comunicação: {p['style']}.",f"- Preocupações: {p['concerns']}.",f"- Conhecimento e limites: {p['knowledge']}.",'','### Entradas e condições','']
        d=data['dialogues'][p['dialogue']]
        for s in d['start']:out.append(f"- `{s['node']}`: `{json.dumps(s.get('when',{}),ensure_ascii=False)}`.")
        out += ['','### Falas completas e escolhas','']
        for n in d['nodes']:
            out += [f"**{n['id']}** — {n['text']}",'']
            for c in n.get('choices',[]):out.append(f"- {c['text']} → `{c['next']}`; condição: `{json.dumps(c.get('when',{}),ensure_ascii=False)}`.")
            if n.get('choices'):out.append('')
            else:out += [f"Segue para: `{n.get('next')}`.",'']
    out += ['## Maia — conteúdo canônico preservado','']
    for id in ('maia_initial','maia_repeat'):
        out += ['### '+id,'']
        for n in data['dialogues'][id]['nodes']:out += [f"{n['speaker']}: {n['text']}",'']
    (ROOT/'docs/IDENTIDADES_E_DIALOGOS_011.md').write_text('\n'.join(out),encoding='utf8')

if __name__=='__main__':reference(build())
