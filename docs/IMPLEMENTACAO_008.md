# Implementação 008 — aprovada e encerrada para o protótipo experimental
## Estado e base

O diretor confirmou a aprovação manual da 008 para o protótipo experimental. A etapa está encerrada nesse escopo, com as limitações e ressalvas técnicas deste relatório preservadas. Base de desenvolvimento em `8ed5a79`, com a 007-C aprovada, encerrada e enviada ao GitHub antes das alterações. O diretor autorizou posteriormente o commit e o envio da seleção técnica da 008 ao GitHub, antes das alterações da 009.

Os resultados consolidados na seção de validação pertencem à execução técnica anterior. Neste encerramento foram conferidos o Git, a documentação e a seleção de arquivos, sem repetir as suítes. A aprovação manual não amplia a medição de desempenho para outros equipamentos. Continuam registrados os tempos de 3,415 ms sem iluminação, 4,555 ms em alta e 4,640 ms em baixa na cena industrial medida. A qualidade baixa não demonstrou ganho nessa cena e o desempenho mobile permanece sem homologação.

O mapa artístico, o oficial, o JSON legado, Collision e a fixture histórica permaneceram sem alterações. As 2.816 células físicas coincidem integralmente entre oficial e artístico, com 1.709 livres e 1.107 bloqueadas. A limitação artística do portão aceita na 007-C permanece.

## Inventário auditado

Foram conferidos os 155 hashes do manifesto LUM-T12. O pacote contém cinco atlas RGBA e 104 regiões, com 32 overlays estáticos e 72 quadros de 12 animações. Foram lidos os seis JSONs de integração, o LEIA-ME e o relatório raster. A validação artística fornecida pelo pacote continua distinta dos testes executados no motor. As 149 entradas anteriores de emission.json foram conferidas e todas as máscaras referenciadas existem.

| Família | Atlas | Célula | Regiões |
| --- | --- | --- | --- |
| A | 512 × 256 | 128 × 128 | 8 |
| B | 128 × 128 | 32 × 32 | 16 |
| C | 192 × 128 | 32 × 32 | 24 quadros |
| D | 192 × 256 | 32 × 32 | 48 quadros |
| E | 128 × 64 | 32 × 32 | 8 |

`tools/prepare-lighting.py` verifica os hashes, as durações e as referências, copia os cinco atlas e 61 máscaras anteriores efetivamente utilizadas por 160 regras de encaixe. Os 66 PNGs do runtime somam 40.724 bytes, sem contar o JSON. As imagens mantêm dimensões nativas. Originais, previews e demonstrações não são carregados pelo jogo.

As regras usam identidade de tileset, recorte XYWH e preset do pai. Não há atribuição nova de GIDs. Máscaras T12 comerciais B-01/B-02 são aplicadas aos presets e recortes correspondentes. Máscaras grandes dos pacotes anteriores continuam sendo usadas para terminais, sinalização e equipamentos.

## Arquitetura e composição

`lighting.js` recebe mapa, catálogo gráfico validado, sprites e configuração. A entrada experimental carrega o módulo e os recursos antes de habilitar a campanha. Falhas do módulo ou das imagens são apresentadas como erro de carga. A entrada oficial mantém seu carregamento.

São reutilizados três canvases auxiliares para luz, halo e emissividade. O mapa de luz combina ambiente RGB, intensidade, máscaras de atenuação e fontes locais. A composição do mundo usa multiply, seguido de halos discretos e superfícies emissivas em screen. As superfícies podem ser ativadas independentemente da intensidade dos halos.

Durante drawWorld, a observação temporária de drawImage acompanha os recortes reais do renderizador. As emissões anteriores são apagadas pela silhueta alfa dos sprites posteriores, preservando a ordem por Y, os espelhamentos e a transparência. A observação é restaurada antes da interface. O HUD, o minimapa e o mapa ampliado são desenhados depois dos passes do mundo. Os fundos da interface experimental ficaram opacos para manter a leitura durante a alternância de luz.

Reflexos T12-E são desenhados sobre asfalto molhado, metal e água reconhecidos pelo catálogo, antes dos objetos. Usam a cor, o alcance e a visibilidade da fonte próxima. Nenhum piso seco é convertido em material refletivo. O conjunto de fontes do quadro anterior é reutilizado nesse passe, produzindo até um quadro de atraso ao mudar bruscamente de cena.

## Fontes e estados

- Íon recebe uma fonte ciano que acompanha sua posição. O laser aumenta sua luz e cria um halo orientado ao alvo. O PEM cria luz local temporária a partir do horário real do poder. Alcance, dano, colisão, recargas e duração dos poderes permanecem iguais.
- Postes ativos usam a máscara superior T12-B-05 e a animação LIGHT-FLICKER com os tempos documentados. O halo é centrado na luminária, preservando o sprite de 32 × 64.
- Construções apagadas não emitem por suas janelas. Residências acesas usam a diferença exata de estado T12-B-00. Comércios usam os recortes de vitrine e as máscaras anteriores dos letreiros.
- O terminal junto ao portão, o interruptor, o checkpoint, o Registro 19-A e a saída usam as superfícies dos respectivos sprites e estados. Disponível, processando, sucesso e acesso ativo continuam derivados da campanha e do PEM.
- Equipamentos industriais e segmentos de tubulação selecionados usam máscaras ou acentos documentados. Nenhuma rede elétrica global foi adicionada.
- Estados mudam com interpolação exponencial de intensidade. Ao ligar a opção de diagnóstico, a luz é atualizada imediatamente. Fontes podem ser desativadas ou ajustadas por identidade na API de diagnóstico.

Há regras para NEON-UNSTABLE e EMERGENCY-PULSE quando os respectivos recursos existem na cena. O mapa aprovado não contém instâncias dos overlays neon correspondentes. Essas regras estão preparadas, sem alegar demonstração dessas animações durante a exploração. ENERGY-SURGE não foi disparada em dispositivos de geometria diferente do seu pai B-07. Os quadros não foram reaproveitados sobre sprites incompatíveis.

## Sombras e atmosfera

São usados 105 retângulos arquitetônicos extraídos de construções, fachadas, telhados expostos e equipamentos altos identificados pela arte. Collision não cria oclusores automaticamente. Cada fonte é recortada por uma aproximação de visibilidade com raios contra retângulos próximos. As fontes sobre fachadas são projetadas para o exterior do próprio edifício. Reflexos respeitam o mesmo polígono.

Oclusão é geométrica e aproximada, com bordas duras e amostragem angular. Não reproduz penumbra física nem a silhueta exata de árvores ou objetos orgânicos. Podem existir pequenas diferenças em quinas e portas. A prova isolada de Canvas mediu canal verde 67 atrás da parede com oclusão, contra 78 sem oclusão, mantendo a mesma fonte.

Vapor e fumaça usam âncoras reais de tubos e equipamentos. Poeira está distribuída nas regiões, com fases distintas. Faíscas respondem ao laser e fragmentos de energia ao PEM. Os eventos têm quadros e durações documentados, desaparecendo ao final. Há até 12 eventos reutilizáveis, com prioridade de desenho sobre as instâncias estáticas. O limite visível é 8 no modo alto e 4 no baixo, com alfa 0,32. Redução de movimento congela as animações luminosas e oculta a atmosfera animada.

Gotas e ondulações de água não receberam emissores permanentes. Não foi criada chuva ou uma nova superfície de água. Os reflexos de água usam o material existente. Fumaça e vapor são overlays discretos após os objetos, recortados ao mundo, sem simulação volumétrica.

## Configuração e diagnóstico

O botão LUZ alterna a composição. O seletor oferece qualidade alta ou baixa.

- `artistic.html?lighting=off` permite a comparação com a iluminação desativada.
- `artistic.html?quality=low` usa luz em meia resolução, até 24 fontes, 40 raios e até 4 efeitos visíveis. Dispensa o passe de halo adicional.
- `artistic.html?motion=off` ativa redução de movimento.
- `window.blackoutLighting.configure({ambient:'#434f76',opacity:0.88,intensity:1.6})` ajusta a composição.
- As opções `emissive`, `atmosphere`, `reflections` e `occlusion` podem ser alternadas separadamente.
- `diagnostics()` informa fontes, cache, reflexos, efeitos e tempo do passe. `setSource(id,{enabled:false})` permite avaliar uma fonte isolada.

O modo alto limita a 48 fontes e 72 raios. Fontes fora da câmera são descartadas. Máscaras tintadas e polígonos de fontes estáticas ficam em cache. O buffer emissivo evita apagamentos durante a fase em que ainda está vazio. Os sprites permanecem em escala nativa e com nearest neighbor.

## Validação e medições

| Verificação executada | Resultado |
| --- | --- |
| Suíte JavaScript | 169 aprovados |
| Suíte Python | 40 aprovados |
| Chrome oficial | 91/91 e 10 casos de imagens |
| Inicializações oficiais | 12 verificações complementares |
| Quadros oficiais | Oito idênticos à referência histórica com adaptação textual canônica |
| Campanha oficial | 833 quadros, save v1 e continuação |
| Campanha experimental e iluminação | 9/9 verificações Chrome, 833 quadros |
| Validador artístico | Aprovado |
| Round trip artístico Tiled | Dois ciclos, zero divergências, hash de origem preservado |
| Collision | Zero diferenças nas 2.816 células |

Foi corrigida a posição do contorno do interruptor durante o PEM na entrada oficial, que havia divergido da referência durante a 007-C. O gráfico experimental conserva seu alinhamento artístico. A regressão oficial inicialmente apontou essa diferença e passou após a correção.

A medição usa a mesma posição industrial, o mesmo estado, resolução interna 960 × 576 e o mesmo navegador. Cada modo recebe aquecimento e cinco amostras de 20 renders, sem avanço da simulação. O número abaixo é a mediana dessas médias de renderização completa.

| Composição | Milissegundos por quadro |
| --- | --- |
| Iluminação desativada | 3,415 |
| Qualidade alta | 4,555 |
| Qualidade baixa | 4,640 |

Os dados completos estão em [lighting.json](008-evidencias/lighting.json). Na cena medida, a qualidade baixa não apresentou ganho de tempo. Ela reduz buffers e limites, mas o custo de composição e o navegador podem prevalecer. Não se declara melhoria geral nem aprovação mobile. Medições em dispositivos reais permanecem necessárias.

O teste verifica emissividade com intensidade de halo zero, ativação/desativação de fonte, sombra no Canvas, permanência do estado de gameplay, redução de movimento e comparação do HUD. A tolerância média para rasterização do HUD é inferior a 0,5 nível por canal, com amostras adicionais das barras e do fundo em até dois níveis. As capturas usam poses transitáveis verificadas. A campanha e o percurso regional anteriores no mesmo ensaio usam movimento normal. O aviso ocasional WinError 10053 em style.css não impediu a aprovação do ensaio final.

## Entrega visual

| Região | Sem iluminação | Com iluminação |
| --- | --- | --- |
| Residencial | [Antes](008-evidencias/008-residencial-antes.png) | [Depois](008-evidencias/008-residencial-depois.png) |
| Comercial | [Antes](008-evidencias/008-comercial-antes.png) | [Depois](008-evidencias/008-comercial-depois.png) |
| Industrial | [Antes](008-evidencias/008-industrial-antes.png) | [Depois](008-evidencias/008-industrial-depois.png) |
| Área apagada | [Antes](008-evidencias/008-apagada-antes.png) | [Depois](008-evidencias/008-apagada-depois.png) |

Outras evidências mostram [PEM](008-evidencias/008-pem.png), [laser](008-evidencias/008-laser.png), [terminal em sucesso](008-evidencias/008-terminal-sucesso.png), [vapor industrial](008-evidencias/008-vapor-industrial.png) e [reflexos](008-evidencias/008-reflexos.png). A exposição e a intensidade foram aprovadas manualmente para o protótipo experimental.

## Arquivos para futuro versionamento

A seleção técnica conferida de 125 arquivos está em [008_VERSION_FILES.txt](008_VERSION_FILES.txt). Inclui módulo, integração HTML/JS/CSS, configuração, os 66 PNGs necessários ao runtime, preparador, testes, relatório e evidências finais. Para executar o jogo, a seleção contém todos os recursos exigidos pela iluminação. Para regenerar o runtime, o preparador exige o pacote original completo LUM-T12, cuja auditoria verifica o manifesto inteiro. Os originais permanecem no diretório de arte e podem ser arquivados separadamente como fonte.

As pastas de ensaios intermediários 008-inicial, 008-avaliacao*, 008-validacao* e 008-final* não fazem parte da seleção final. As alterações pessoais e os demais pacotes não relacionados permanecem preservados.
