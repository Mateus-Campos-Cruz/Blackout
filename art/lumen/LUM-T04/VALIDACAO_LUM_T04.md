# Validação LUM-T04

- PNG RGBA e dimensões: 16/16 recortes 32×32; atlas 128×128.
- Alfa: todos os 16 possuem pixels transparentes e opacos, exclusivamente 0 e 255.
- Correspondência recorte/atlas: 16/16 exatos; margem/espaçamento zero; preview 8× exato.
- Paleta: 16 cores opacas, todas presentes nas referências.
- Vitrines: 9 pares compatíveis × 32 pixels = 288/288 exatos tanto no overlay quanto na composição sobre fachada 02.
- Bordas fechadas: 130 verificações de preservação dos pixels da fachada (5 bases), todas exatas.
- Estados de energia: [{'pair': [3, 14], 'changed_pixels': 5, 'alpha_equal': True, 'outside_light_mask_equal': True}, {'pair': [4, 5], 'changed_pixels': 117, 'alpha_equal': True, 'outside_light_mask_equal': True}, {'pair': [9, 11], 'changed_pixels': 260, 'alpha_equal': True, 'outside_light_mask_equal': True}]; máscaras alfa iguais e nenhuma alteração fora das regiões luminosas previstas.
- Integridade dos quatro atlas anteriores: SHA-256 antes/depois iguais.
- Inspeção de integração no Tiled e renderização em jogo: não executadas.
- Aprovação artística: pendente. A continuidade matemática não garante por si só a qualidade estética.

SHA-256 do atlas: 6c2725ebf71c94aeeedbc82906a72705e0e8588d09a01d788614528a94d9c4b4

Os dados de validação detalhados estão em validacao.json.
