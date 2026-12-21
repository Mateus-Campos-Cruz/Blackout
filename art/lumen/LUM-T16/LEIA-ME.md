# BLACKOUT — LUM-T16 v1.0
## Citizens of Lúmen — NPC Character Collection

**Status:** produção técnica para avaliação artística e integração futura. Não aprovado definitivamente.

### Inventário
- 8 NPCs originais, 8 atlas independentes de 512 × 320 px.
- 256 quadros individuais (32 por NPC), todos recortados dos respectivos atlas.
- 8 retratos 96 × 96 px, com alfa real.
- 96 sequências explícitas (8 NPCs × 4 direções × 3 estados).
- 5 metadados artísticos JSON, pranchas estáticas, APNGs e GIFs demonstrativos.
- Relatório técnico, métricas e hashes SHA-256. `approved/` vazia.

| ID | Arquétipo | Arquivo de spritesheet |
|---|---|---|
| NPC-01 | Maia | `lumen_npc_01_maia.png` |
| NPC-02 | Morador adulto | `lumen_npc_02_resident_a.png` |
| NPC-03 | Moradora adulta | `lumen_npc_03_resident_b.png` |
| NPC-04 | Pessoa idosa | `lumen_npc_04_elder.png` |
| NPC-05 | Comerciante | `lumen_npc_05_merchant.png` |
| NPC-06 | Técnico de eletrônica | `lumen_npc_06_technician.png` |
| NPC-07 | Trabalhador industrial | `lumen_npc_07_industrial_worker.png` |
| NPC-08 | Integrante da comunidade | `lumen_npc_08_community_resident.png` |

### Integração de arte
Células 64 × 80 px nativas, 8 colunas, 4 linhas, margem 0 e espaçamento 0. Origem superior esquerda, y positivo para baixo, IDs locais zero-based. Linha 0 sul (down), 1 oeste (left), 2 leste (right), 3 norte (up). Colunas 0–1 idle, 2–5 walk, 6–7 talk.

| Estado | Quadros | Duração por quadro | Loop sugerido |
|---|---:|---|---|
| Idle | 2 | 650, 650 ms | Enquanto em repouso |
| Walk | 4 | 135 ms cada | Enquanto houver movimento |
| Talk | 2 | 360, 440 ms | Enquanto conversação estiver ativa |

- Pivô local de todos os 256 frames: **(32,73)**, em coordenadas de borda de pixel (última linha opaca 72). Posicione o canto superior esquerdo em `(worldX-32, worldY-73)`; y-sort a partir do ponto de apoio. O motor atual de Matteo aplica deslocamento próprio; não atribua automaticamente seu offset ao NPC.
- Recomenda-se 64 × 80 px de desenho mundial para 1×, filtro nearest. A área visível varia por personagem e pose; as ocupações no JSON são sugestões, não colisões.
- Todos os estados de luz devem ser calculados pelo motor, sem luz global ou sombra incorporada nas texturas.
- A renderização em mapa permanece futura; não há GIDs, IA, rotinas, missões ou diálogos implementados.

### Diretórios
- `spritesheets/`: imagens canônicas de runtime.
- `frames/NPC-XX/`: recortes pixel a pixel, individualmente identificados por direção, estado e quadro.
- `portraits/`: retratos sem moldura, texto, UI ou fundo.
- `metadata/`: registro de NPCs, animações, âncoras, retratos e colisões sugeridas.
- `originals/`: direção artística, paletas, referências/hashes e scripts de autoria em Python/Pillow; não são código de BLACKOUT. Autoria em resolução nativa, sem reduzir imagem gerada em alta resolução.
- `previews/`: oito pranchas de sheet, pranchas coletivas, comparação com Matteo, evidência de Maia, APNG (cor/exatidão/durações) e GIF (paleta/tempo aproximado para compatibilidade), Rua 9 e interiores. Os GIFs são apenas visualizadores.
- `validation/`: relatório, métricas JSON, script de verificações. Os scripts de produção/validação requerem as referências locais do workspace original para reproduzir a comparação e cenas; os PNGs e JSONs de runtime são autossuficientes.
- `approved/`: vazia.

### Identidade e fontes
Matteo original foi examinado em 12 frames idle/walk de quatro orientações no repositório BLACKOUT, todos 64 × 80 RGBA, preservado integralmente. Maia tinha representação simples programada em `game.js`. A nova aparência é **proposta artística**, preserva os quatro tons do placeholder, não redefine biografia nem substitui automaticamente a representação existente. Não foram produzidos novos sprites de Matteo, Íon ou Bruny.

Rua 9: montagem estática usando as camadas e assets reais do mapa `assets/world/lumen_artistic.tmj` lido de main, sem reprodução do runtime (não inclui todos os elementos procedurais/estados/iluminação). Coordenadas de NPCs de demonstração são propostas, não gravação de mapa. Interiores: montagens sobre as duas composições T14 existentes (mercado e loja de eletrônicos), não plantas oficiais nem capturas do jogo. Consulte `previews/ORIGEM_CENAS_LUM_T16.json`.

Não houve modificação de código, mapas, cânone ou outros pacotes. Nenhum avanço para outro pacote. Aprovação estética definitiva: diretor do projeto.
