# Embarque nas Docas

A campanha reutiliza a barcaça `DOC-T01-G-04`: após a derrota de Guindaste-9, seu sprite aproxima-se pela água e desacelera até a posição original em oito segundos. Mapas Tiled, colisão, escala e assets permanecem intactos. A animação avança enquanto as Docas externas estão ativas e o jogo não está pausado.

`campaign.docks.boatArrival` guarda o progresso (0–1); a atracação salva automaticamente. Saves anteriores recebem progresso zero e iniciam a chegada se `craneDefeated` já estiver marcado. `mataUnlocked` continua sendo o desbloqueio persistente da viagem, concedido pelo manifesto, sem repetir a recompensa.

Após o manifesto, o objetivo é “Embarque para a Mata de Vidro”. E junto a `poi_quay` exige atracação e manifesto. O embarque chama a transição existente, com fade, para `mata_vidro/entrada` quando registrado no catálogo. Hoje esse destino não existe: a interação informa que o embarque está preparado e mantém Matteo nas Docas. Nenhum mapa provisório foi criado.

Validação direcionada: `node --test --test-isolation=none tests/docks-boat.test.js` — seis testes cobrem animação, save intermediário e atracado, migração, manifesto, proximidade, destino ausente, transição real com destino simulado em memória, falha de carregamento e acesso ao cais pela colisão existente. Sem ensaio visual em navegador nesta alteração.
