'use strict';
// Run an isolated Chrome page in real time and return its completed test DOM.
const {spawn}=require('node:child_process'),fs=require('node:fs'),path=require('node:path');
const [chrome,profile,url,screenshots,mode]=process.argv.slice(2);
const child=spawn(chrome,['--headless','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 let port;for(let i=0;i<200;i++){try{port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];break}catch{await sleep(50)}}
 if(!port)throw Error('Chrome não abriu DevTools');
 const targets=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
 const socket=new WebSocket(targets[0].webSocketDebuggerUrl);await new Promise((ok,fail)=>{socket.onopen=ok;socket.onerror=fail});
 let id=0;const waiting=new Map();
 socket.onmessage=e=>{const m=JSON.parse(e.data);if(waiting.has(m.id)){const p=waiting.get(m.id);waiting.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result)}};
 const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;waiting.set(n,{resolve,reject});socket.send(JSON.stringify({id:n,method,params}))});
 if(screenshots)await send('Emulation.setDeviceMetricsOverride',{width:1000,height:850,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url});
 let html='',progress='';for(let i=0;i<900;i++){
  await sleep(50);const r=await send('Runtime.evaluate',{expression:"({text:document.querySelector('#results')?.textContent || '',boot:document.querySelector('#save-state')?.textContent || '',html:document.documentElement.outerHTML})",returnByValue:true});
  const v=r.result.value;if(v)progress=mode==='boot'?v.boot:v.text;if(v&&(mode==='boot'?['SISTEMA PRONTO','ERRO NO CARREGAMENTO'].includes(v.boot):v.text.includes(' passaram; ')||v.text.includes('FATAL:'))){html=v.html;break}
 }
 if(!html)throw Error('Página não concluiu em 45 segundos. Último resultado: '+progress);
 if(screenshots){const cases=await send('Runtime.evaluate',{expression:'window.blackoutScreenshotCases||[]',returnByValue:true});fs.mkdirSync(screenshots,{recursive:true});for(const name of cases.result.value){if(!/^[a-z0-9-]+$/.test(name))throw Error('Nome de captura inválido');const prepared=await send('Runtime.evaluate',{expression:'window.blackoutPrepareScreenshot('+JSON.stringify(name)+')',awaitPromise:true});if(prepared.exceptionDetails)throw Error(JSON.stringify(prepared.exceptionDetails));const shot=await send('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:1000,height:850,scale:1}});fs.writeFileSync(path.join(screenshots,name+'.png'),Buffer.from(shot.data,'base64'));}}
 process.stdout.write(html);await send('Browser.close').catch(()=>{});socket.close();
})().catch(e=>{console.error(e.stack);child.kill();process.exitCode=1});
