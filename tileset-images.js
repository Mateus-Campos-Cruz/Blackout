/* Atomic image registry for adapter-validated graphical tilesets. */
(function(root,factory){
  'use strict';
  const api=factory(root);
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.BlackoutTilesetImages=api;
})(typeof window!=='undefined'?window:globalThis,function(root){
  'use strict';
  function create(options={}){
    const base=options.baseUrl || root.document?.baseURI;
    const ImageClass=options.ImageClass || root.Image;
    const adapter=root.BlackoutMaps;
    if(!base || typeof ImageClass!=='function' || typeof adapter?.isValidatedImageDescriptor!=='function')
      throw Error('Gerenciador de imagens indisponível.');
    const world=new URL('assets/world/',base);
    if(root.document && world.origin!==new URL(root.document.baseURI).origin)
      throw Error('Origem de imagens não autorizada.');
    const cache=new Map();
    function fetchImage(url){
      if(cache.has(url))return cache.get(url);
      const promise=new Promise((resolve,reject)=>{
        const image=new ImageClass();
        image.onload=async()=>{
          try{
            if(typeof image.decode==='function')await image.decode();
            else{
              if(!root.document)throw Error('Decodificação indisponível');
              const canvas=root.document.createElement('canvas');canvas.width=canvas.height=1;
              const context=canvas.getContext('2d');context.drawImage(image,0,0,1,1);context.getImageData(0,0,1,1);
            }
            resolve(image);
          }catch(error){reject(Error('Falha na decodificação de '+url+': '+error.message));}
        };
        image.onerror=()=>reject(Error('Falha ao carregar imagem '+url));
        image.src=url;
      });
      cache.set(url,promise);
      promise.catch(()=>{if(cache.get(url)===promise)cache.delete(url);});
      return promise;
    }
    async function load(descriptors){
      if(!Array.isArray(descriptors)||!descriptors.length)throw Error('Descritores de imagens ausentes.');
      const ids=new Set(),graphics=[];
      for(const item of descriptors){
        if(!adapter.isValidatedImageDescriptor(item))throw Error('Descritor de tileset não validado.');
        if(item.type==='logical')continue;
        if(item.type!=='graphic'||typeof item.id!=='string'||ids.has(item.id))
          throw Error('Identidade gráfica inválida ou duplicada.');
        ids.add(item.id);
        const expected=new URL(item.imageUrl);
        if(expected.origin!==world.origin || !expected.pathname.startsWith(world.pathname) ||
          expected.search || expected.hash || /%|\\\\/.test(expected.pathname))
          throw Error('Imagem fora do diretório autorizado.');
        const {tilewidth:tw,tileheight:th,tilecount:n,columns:c,imagewidth:w,imageheight:h}=item;
        if(!((tw===32&&(th===32||(item.id==='lumen_urban_tall_07c'&&th===64)))||(item.id==='lumen_urban_trees_10c'&&tw===64&&th===96))||!Number.isSafeInteger(n)||n<1||!Number.isSafeInteger(c)||c<1||c>n||
          !Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w!==c*tw||h!==Math.ceil(n/c)*th||
          item.margin!==0||item.spacing!==0)throw Error('Dimensões do descritor inválidas: '+item.id);
        graphics.push(item);
      }
      if(!graphics.length)throw Error('Nenhum tileset gráfico autorizado.');
      const images=await Promise.all(graphics.map(async item=>{
        const image=await fetchImage(item.imageUrl);
        if(image.naturalWidth!==item.imagewidth||image.naturalHeight!==item.imageheight)
          throw Error('Dimensões incompatíveis para tileset '+item.id+'.');
        return [item.id,image];
      }));
      const registry=new Map(images);
      return Object.freeze({
        size:registry.size,
        ids:Object.freeze([...registry.keys()]),
        get(id){if(!registry.has(id))throw Error('Tileset gráfico não registrado: '+id);return registry.get(id);}
      });
    }
    return Object.freeze({load});
  }
  return Object.freeze({create});
});
