/* Small, deterministic programming exercise. Displayed code is never executed. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.BlackoutProgrammingTerminal=api;})(globalThis,()=>{
'use strict';
const ALPHABET='ABCDEFGHIJKLMNOPQRSTUVWXYZ',ANSWER='Robot';
function create({onSolve=()=>{},onClose=()=>{},onChange=()=>{}}={}){
 let mode=null,selected=0,index=0,value='',message='',solved=false,droidOn=false,toggle=null;
 const notify=()=>onChange(view());
 function close(){mode=null;onClose();notify();}
 function openComputer(open=false){mode='computer';index=0;value=open?ANSWER:'';solved=open;message=open?'Barreira já liberada.':'input(): informe a variável (5 letras).';notify();}
 function openDroid(on,action){mode='droid';selected=0;droidOn=on;toggle=action;message='';notify();}
 function letter(){const char=ALPHABET[index];return value.length===0?char:char.toLowerCase();}
 function key(code){if(!mode)return false;
  if(code==='Escape'){close();return true;}
  if(mode==='droid'){
   if(code==='ArrowUp'||code==='ArrowDown')selected=1-selected;
   if(code==='KeyE'||code==='Enter'){if(selected===0){mode='clue';message='Robot é uma variável. Seu valor é true.';}else{toggle?.();close();return true;}}
  }else if(mode==='clue'){
   if(code==='KeyE'||code==='Enter'){mode='droid';message='';}
  }else if(solved){if(code==='KeyE'||code==='Enter')close();}
  else if(code==='ArrowUp'||code==='ArrowDown'){index=(index+(code==='ArrowUp'?-1:1)+26)%26;message='input(): escolha e confirme cada letra.';}
  else if(code==='KeyL'){value=value.slice(0,-1);index=0;message='Última letra apagada.';}
  else if(code==='KeyE'||code==='Enter'){
   if(value.length<ANSWER.length){value+=letter();index=0;}
   if(value.length===ANSWER.length){if(value===ANSWER){onSolve();solved=true;message='Robot vale true. Barreira liberada.';}else message='Variável não reconhecida. L apaga.';}
  }
  notify();return true;
 }
 function view(){return {active:mode!==null,mode,selected,value,letter:letter(),solved,message,
  title:mode==='computer'?'COMPUTADOR // BARREIRA':'DROIDE // CONSULTA',
  code:mode==='clue'?'let Robot = true;':mode==='computer'?'if ('+(value||'_____')+') {\n  abrirBarreira();\n}':'',
  options:['CONSULTAR VARIÁVEL',droidOn?'DESLIGAR DROIDE':'LIGAR DROIDE']};}
 return {openComputer,openDroid,close,key,view,get active(){return mode!==null;}};
}
function mount({host,onSolve,onClose}){
 const doc=host.ownerDocument,panel=doc.createElement('section');panel.id='programming-terminal';panel.className='hidden';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Terminal de programação');
 panel.innerHTML='<header><strong></strong><button type="button" data-key="Escape" aria-label="Fechar terminal">×</button></header><div class="terminal-options"></div><pre></pre><p class="terminal-input"></p><p class="terminal-message" aria-live="polite"></p><div class="terminal-buttons"><button type="button" data-key="ArrowUp">↑</button><button type="button" data-key="ArrowDown">↓</button><button type="button" data-key="KeyE">E · CONFIRMAR</button><button type="button" data-key="KeyL">L · APAGAR</button></div><small>ESC · FECHAR</small>';
 host.append(panel);
 const model=create({onSolve,onClose,onChange:v=>{
  panel.classList.toggle('hidden',!v.active);panel.querySelector('strong').textContent=v.title;
  panel.querySelector('pre').textContent=v.code;panel.querySelector('.terminal-options').textContent=v.mode==='droid'?v.options.map((o,i)=>(i===v.selected?'▶ ':'  ')+o).join('\n'):'';
  panel.querySelector('.terminal-input').textContent=v.mode==='computer'&&!v.solved?'input > '+v.value.padEnd(5,'_')+'   ['+v.letter+']':v.mode==='clue'?'Use o nome Robot no computador.':'';
  panel.querySelector('.terminal-message').textContent=v.message;
  panel.querySelector('[data-key="KeyE"]').textContent=v.mode==='clue'?'E · VOLTAR':v.solved?'E · FECHAR':'E · CONFIRMAR';
  panel.querySelector('[data-key="KeyL"]').hidden=v.mode!=='computer'||v.solved;
  for(const key of ['ArrowUp','ArrowDown'])panel.querySelector('[data-key="'+key+'"]').hidden=v.mode==='clue'||v.solved;
 }});
 for(const button of panel.querySelectorAll('[data-key]'))button.addEventListener('click',()=>model.key(button.dataset.key));
 return model;
}
return {create,mount};
});
