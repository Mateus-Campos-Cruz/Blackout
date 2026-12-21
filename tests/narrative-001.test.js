'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('cânone registra vínculos, eventos recuperados e limites da atualização 001',()=>{
 const s=read('docs/CANONE_BLACKOUT.md');
 for(const phrase of ['Bruny é esposa de Matteo','A Rua que Desapareceu','terceiro andar','apagão do vale','posto de saúde','três setores','G16 — Bruny participa da narrativa','conversas entre Matteo, Bruny e Íon'])assert(s.includes(phrase),phrase);
 assert(s.includes('não define aparência'));assert(s.includes('condições que diferenciam os finais não foram alteradas'));
});
test('textos jogáveis atuais usam o cânone preservando o identificador e sprites técnicos',()=>{
 const game=read('game.js'),page=read('index-legacy.html');
 for(const s of [game,page]){assert(!s.includes('Rua 19'));assert(!s.includes('RUA 19'));assert(!s.includes('MATEUS'));assert(s.includes('Rua 9'))}
 assert(game.includes('REGISTRO 19-A'));assert(game.includes("spriteKey('mateus'"));assert(game.includes('OFICINA 9'));
});
test('comparação visual conserva referências históricas e adapta apenas textos em memória',()=>{
 const old=read('tests/fixtures/game-005c-baseline.js'),testCode=read('tests/tiled-tests.js');
 assert(old.includes('RUA 19'));assert(old.includes('OFICINA 19'));
 assert(testCode.includes("replaceAll('RUA 19','RUA 9')"));assert(testCode.includes("replaceAll('OFICINA 19','OFICINA 9')"));
 assert(testCode.includes('equal(outputs[1],outputs[2])'));
});
